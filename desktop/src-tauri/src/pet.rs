//! Mèo đi dạo trên thanh tác vụ (phần D). Bật trong Cài đặt › Ứng dụng (cfg.pet, mặc định tắt).
//!
//! Khi cửa sổ chính bị thu nhỏ hoặc thu vào khay, một cửa sổ nhỏ không viền, trong suốt, luôn trên cùng, không có trên
//! taskbar (nhãn "pet", trang web/taskbar.html) đứng ngay trên mép trên của thanh tác vụ ở màn hình chính. Cửa sổ chỉ to
//! bằng con mèo và được luồng `walk` dời qua lại (nên không chặn chuột ở chỗ khác); lúc có việc thì nới ra chứa bong bóng.
//!
//! - Khung hình: trang game vẽ bằng catCv rồi gửi qua mx_pet_frames ({name, walk[], sit[]}, dataURL PNG). Lõi giữ bản cuối,
//!   đưa vào cửa sổ mèo bằng initialization_script (window.__PETD) và window.__petSet(d) khi đổi bé.
//! - Trạng thái gửi sang trang mèo: window.__pet({walk, dir, cx, say:{t,b}|null}); cx là chỗ con mèo trong cửa sổ (px logic).
//! - Bong bóng: luồng hẹn giờ thông báo (desk.rs) gọi `say` khi một mục của lịch notifyPlan tới hạn.
//! - Bấm con mèo: trang mèo gọi mx_pet_click (capability mx-pet, chỉ cửa sổ "pet", chỉ trang nội bộ) → hiện cửa sổ chính.
//! - `sync` quyết mở hay đóng: cfg.pet, đã có khung hình, cửa sổ chính không hiện, chưa thoát, thanh tác vụ nằm ngang ở đáy.
//!   Thanh tác vụ dọc hoặc ở trên: không mở, lý do ở cfg.petErr.

use crate::{ctx_of, desk, main_win};
use serde::Deserialize;
use std::{
    sync::{
        atomic::{AtomicU64, Ordering},
        Mutex,
    },
    time::{Duration, Instant, SystemTime, UNIX_EPOCH},
};
use tauri::{AppHandle, Manager, PhysicalPosition, PhysicalSize, WebviewUrl, WebviewWindowBuilder};

pub const PET: &str = "pet";
/// Cỡ cửa sổ (px logic): chỉ con mèo; có bong bóng.
const CAT_W: f64 = 64.0;
const CAT_H: f64 = 56.0;
const BUB_W: f64 = 230.0;
const BUB_H: f64 = 150.0;
/// Tốc độ đi (px logic mỗi giây), nhịp dời cửa sổ, bong bóng hiện bao lâu.
const SPEED: f64 = 28.0;
const TICK: Duration = Duration::from_millis(40);
const SAY_FOR: Duration = Duration::from_secs(45);
const MAX_FRAME: usize = 256 * 1024;

#[derive(Default)]
pub struct Pet {
    /// JSON {name, walk, sit} do trang game gửi (đã kiểm).
    data: Mutex<Option<String>>,
    say: Mutex<Option<(String, String, Instant)>>,
    /// Thế hệ cửa sổ: tăng khi đóng, luồng `walk` cũ thấy khác thì dừng.
    gen: AtomicU64,
    /// Lý do không đi dạo được (thanh tác vụ dọc…), hiện trong Cài đặt qua cfg.petErr.
    pub(crate) err: Mutex<Option<String>>,
}

/* ---------------- vị trí ---------------- */

/// Làn đi (px thật): con mèo đứng có đáy ở `bottom`, x trong [x0, x1).
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Lane {
    pub x0: i32,
    pub x1: i32,
    pub bottom: i32,
    pub scale: f64,
}

/// Từ khung màn hình và vùng làm việc (px thật) suy ra làn đi ngay trên thanh tác vụ.
/// Thanh tác vụ ở đáy hoặc tự ẩn (vùng làm việc bằng cả màn hình): đáy vùng làm việc. Dọc hoặc ở trên: lỗi.
pub fn lane(mon: (i32, i32, u32, u32), work: (i32, i32, u32, u32), scale: f64) -> Result<Lane, String> {
    let scale = if scale.is_finite() && scale > 0.0 { scale } else { 1.0 };
    let (mx, my, mw) = (mon.0, mon.1, mon.2 as i32);
    let (wx, wy, ww, wh) = (work.0, work.1, work.2 as i32, work.3 as i32);
    if wx > mx || wx + ww < mx + mw {
        return Err("Thanh tác vụ đang dựng dọc nên bé chưa đi dạo được. Chuyển thanh tác vụ xuống đáy màn hình để dùng.".into());
    }
    if wy > my {
        return Err("Thanh tác vụ đang nằm trên đỉnh màn hình nên bé chưa đi dạo được. Chuyển thanh tác vụ xuống đáy màn hình để dùng.".into());
    }
    if (ww as f64) < CAT_W * scale * 4.0 || wh <= 0 {
        return Err("Màn hình quá hẹp để bé đi dạo.".into());
    }
    Ok(Lane { x0: wx, x1: wx + ww, bottom: wy + wh, scale })
}

fn lane_now(app: &AppHandle) -> Result<Lane, String> {
    let m = app.primary_monitor().ok().flatten().ok_or_else(|| "Không tìm thấy màn hình chính.".to_string())?;
    let (p, s, w) = (m.position(), m.size(), m.work_area());
    lane((p.x, p.y, s.width, s.height), (w.position.x, w.position.y, w.size.width, w.size.height), m.scale_factor())
}

/// Ô cửa sổ (x, y, rộng, cao, chỗ con mèo trong cửa sổ) cho con mèo có mép trái ở `x`.
/// Có bong bóng thì cửa sổ rộng hơn, đặt cho con mèo ở giữa nhưng không lọt khỏi làn.
pub fn rect(l: &Lane, x: i32, bubble: bool) -> (i32, i32, i32, i32, i32) {
    let cw = (CAT_W * l.scale).round() as i32;
    let ch = (CAT_H * l.scale).round() as i32;
    if !bubble {
        return (x, l.bottom - ch, cw, ch, 0);
    }
    let (bw, bh) = ((BUB_W * l.scale).round() as i32, (BUB_H * l.scale).round() as i32);
    let wx = (x + cw / 2 - bw / 2).clamp(l.x0, (l.x1 - bw).max(l.x0));
    (wx, l.bottom - bh, bw, bh, x - wx)
}

/* ---------------- khung hình ---------------- */

#[derive(Deserialize)]
pub struct PetData {
    name: String,
    walk: Vec<String>,
    sit: Vec<String>,
}

fn frame_ok(s: &str) -> bool {
    s.len() <= MAX_FRAME
        && s.strip_prefix("data:image/png;base64,")
            .is_some_and(|b| !b.is_empty() && b.bytes().all(|c| c.is_ascii_alphanumeric() || matches!(c, b'+' | b'/' | b'=')))
}

/// Kiểm rồi giữ khung hình; cửa sổ mèo đang mở thì đổi ngay. Trả false nếu dữ liệu sai.
pub fn set_frames(app: &AppHandle, d: PetData) -> bool {
    if d.walk.is_empty() || d.walk.len() > 12 || d.sit.is_empty() || d.sit.len() > 4 {
        return false;
    }
    if !d.walk.iter().chain(d.sit.iter()).all(|f| frame_ok(f)) {
        return false;
    }
    let name: String = d.name.trim().chars().take(40).collect();
    let json = serde_json::json!({ "name": name, "walk": d.walk, "sit": d.sit }).to_string();
    *ctx_of(app).desk.pet.data.lock().unwrap() = Some(json.clone());
    if let Some(w) = app.get_webview_window(PET) {
        let _ = w.eval(format!("try{{window.__petSet&&window.__petSet({json})}}catch(e){{}}"));
    }
    sync(app);
    true
}

/// Một việc tới hạn: bé dừng lại và hiện bong bóng (chỉ khi cửa sổ mèo đang mở).
pub fn say(app: &AppHandle, title: &str, body: &str) {
    if app.get_webview_window(PET).is_none() {
        return;
    }
    let line: String = body.lines().next().unwrap_or("").chars().take(90).collect();
    let t: String = title.chars().take(60).collect();
    *ctx_of(app).desk.pet.say.lock().unwrap() = Some((t, line, Instant::now()));
}

/* ---------------- mở, đóng ---------------- */

/// Xét lại có cần cửa sổ mèo không (gọi khi cửa sổ chính hiện, ẩn, thu nhỏ; khi đổi cài đặt; khi có khung hình mới).
pub fn sync(app: &AppHandle) {
    let a = app.clone();
    let _ = app.run_on_main_thread(move || apply(&a));
}

fn apply(app: &AppHandle) {
    let ctx = ctx_of(app);
    let on = ctx.cfg().pet;
    let ln = if on { Some(lane_now(app)) } else { None };
    let e = ln.as_ref().and_then(|r| r.as_ref().err().cloned());
    let changed = {
        let mut g = ctx.desk.pet.err.lock().unwrap();
        let c = *g != e;
        *g = e;
        c
    };
    if changed {
        desk::push_cfg(app);
    }
    let hidden = main_win(app).is_some_and(|w| !desk::is_shown(&w));
    let data = ctx.desk.pet.data.lock().unwrap().clone();
    let quitting = ctx.desk.quitting.load(Ordering::SeqCst);
    let open = app.get_webview_window(PET);
    match (ln, data) {
        (Some(Ok(l)), Some(d)) if hidden && !quitting => {
            if open.is_none() {
                build(app, l, &d);
            }
        }
        _ => {
            if let Some(w) = open {
                ctx.desk.pet.gen.fetch_add(1, Ordering::SeqCst);
                *ctx.desk.pet.say.lock().unwrap() = None;
                let _ = w.destroy();
            }
        }
    }
}

fn seed() -> u64 {
    SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_nanos() as u64).unwrap_or(7) | 1
}

fn rnd(s: &mut u64) -> f64 {
    *s ^= *s << 13;
    *s ^= *s >> 7;
    *s ^= *s << 17;
    (*s >> 11) as f64 / (1u64 << 53) as f64
}

fn build(app: &AppHandle, l: Lane, data: &str) {
    let ctx = ctx_of(app);
    let Ok(u) = ctx.base.join("taskbar.html") else { return };
    let base = ctx.base.clone();
    let mut r = seed();
    let cw = (CAT_W * l.scale).round() as i32;
    let x = l.x0 + ((l.x1 - l.x0 - cw).max(1) as f64 * (0.15 + 0.7 * rnd(&mut r))) as i32;
    let (wx, wy, _, _, _) = rect(&l, x, false);
    *ctx.desk.pet.say.lock().unwrap() = None;
    let gen = ctx.desk.pet.gen.fetch_add(1, Ordering::SeqCst) + 1;
    let built = WebviewWindowBuilder::new(app, PET, WebviewUrl::External(u))
        .title("Mèo Xu")
        .inner_size(CAT_W, CAT_H)
        // màn hình chính có góc (0, 0) nên px logic = px thật / hệ số
        .position(wx as f64 / l.scale, wy as f64 / l.scale)
        .resizable(false)
        .maximizable(false)
        .minimizable(false)
        .decorations(false)
        .shadow(false)
        .transparent(true)
        .skip_taskbar(true)
        .always_on_top(true)
        .focused(false)
        .data_directory(ctx.dir.join("WebView"))
        .additional_browser_args(crate::BROWSER_ARGS)
        .initialization_script(format!("window.__PETD={data};"))
        .on_navigation(move |u| crate::same_origin(u, &base))
        .build();
    if built.is_ok() {
        let a = app.clone();
        std::thread::spawn(move || walk(a, gen, l, x, r));
    }
}

/// Luồng dời cửa sổ: đi qua lại, thỉnh thoảng ngồi nghỉ, có việc thì đứng lại với bong bóng.
/// Không giữ khóa nào lúc gọi API cửa sổ.
fn walk(app: AppHandle, gen: u64, l: Lane, x0: i32, mut r: u64) {
    let ctx = ctx_of(&app);
    let cw = (CAT_W * l.scale).round() as i32;
    let (lo, hi) = (l.x0 as f64, (l.x1 - cw) as f64);
    let mut x = x0 as f64;
    let mut dir: i32 = if rnd(&mut r) < 0.5 { -1 } else { 1 };
    let mut last = Instant::now();
    let mut until = last + Duration::from_secs_f64(5.0 + 9.0 * rnd(&mut r)); // hết lượt đi hoặc nghỉ
    let mut resting = false;
    let mut shown: Option<(i32, i32, i32, i32)> = None;
    let mut sent = String::new();
    loop {
        std::thread::sleep(TICK);
        if ctx.desk.pet.gen.load(Ordering::SeqCst) != gen {
            return;
        }
        let Some(w) = app.get_webview_window(PET) else { return };
        let now = Instant::now();
        let dt = now.duration_since(last).as_secs_f64().min(0.2);
        last = now;
        let say = {
            let mut g = ctx.desk.pet.say.lock().unwrap();
            if g.as_ref().is_some_and(|s| s.2.elapsed() >= SAY_FOR) {
                *g = None;
            }
            g.clone()
        };
        if say.is_none() {
            if now >= until {
                resting = !resting;
                if !resting && rnd(&mut r) < 0.5 {
                    dir = -dir;
                }
                let s = if resting { 2.0 + 3.0 * rnd(&mut r) } else { 5.0 + 9.0 * rnd(&mut r) };
                until = now + Duration::from_secs_f64(s);
            }
            if !resting {
                x += dir as f64 * SPEED * l.scale * dt;
                if x <= lo {
                    x = lo;
                    dir = 1;
                } else if x >= hi {
                    x = hi;
                    dir = -1;
                }
            }
        }
        let walking = say.is_none() && !resting;
        let (rx, ry, rw, rh, cx) = rect(&l, x.round() as i32, say.is_some());
        if shown.map(|s| (s.2, s.3)) != Some((rw, rh)) {
            let _ = w.set_size(PhysicalSize::new(rw as u32, rh as u32));
        }
        if shown != Some((rx, ry, rw, rh)) {
            let _ = w.set_position(PhysicalPosition::new(rx, ry));
            shown = Some((rx, ry, rw, rh));
        }
        let st = serde_json::json!({
            "walk": walking,
            "dir": dir,
            "cx": (cx as f64 / l.scale).round(),
            "say": say.map(|s| serde_json::json!({ "t": s.0, "b": s.1 })),
        })
        .to_string();
        if st != sent {
            let _ = w.eval(format!("try{{window.__pet&&window.__pet({st})}}catch(e){{}}"));
            sent = st;
        }
    }
}

/// Bấm con mèo: mở lại game.
pub fn click(app: &AppHandle) {
    desk::show_main(app);
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn taskbar_bottom() {
        // 1920×1080, thanh tác vụ cao 40 ở đáy
        let l = lane((0, 0, 1920, 1080), (0, 0, 1920, 1040), 1.0).unwrap();
        assert_eq!(l, Lane { x0: 0, x1: 1920, bottom: 1040, scale: 1.0 });
        let (x, y, w, h, cx) = rect(&l, 100, false);
        assert_eq!((x, y, w, h, cx), (100, 1040 - 56, 64, 56, 0));
    }

    #[test]
    fn hidpi_scale() {
        // 2560×1440 ở 150%: cửa sổ mèo 96×84 px thật
        let l = lane((0, 0, 2560, 1440), (0, 0, 2560, 1380), 1.5).unwrap();
        assert_eq!(l.bottom, 1380);
        let (_, y, w, h, _) = rect(&l, 500, false);
        assert_eq!((w, h, y), (96, 84, 1380 - 84));
        // có bong bóng sát mép trái: không lọt ra ngoài, con mèo vẫn ở chỗ cũ
        let (bx, by, bw, bh, cx) = rect(&l, 10, true);
        assert_eq!((bx, bw, bh, by), (0, 345, 225, 1380 - 225));
        assert_eq!(bx + cx, 10);
        // sát mép phải
        let (bx, _, bw, _, cx) = rect(&l, 2560 - 96, true);
        assert_eq!(bx + bw, 2560);
        assert_eq!(bx + cx, 2560 - 96);
    }

    #[test]
    fn autohide_uses_screen_bottom() {
        let l = lane((0, 0, 1366, 768), (0, 0, 1366, 768), 1.0).unwrap();
        assert_eq!(l.bottom, 768);
    }

    #[test]
    fn vertical_or_top_taskbar_refused() {
        assert!(lane((0, 0, 1920, 1080), (62, 0, 1858, 1080), 1.0).is_err()); // trái
        assert!(lane((0, 0, 1920, 1080), (0, 0, 1858, 1080), 1.0).is_err()); // phải
        assert!(lane((0, 0, 1920, 1080), (0, 40, 1920, 1040), 1.0).is_err()); // trên
    }

    #[test]
    fn bad_scale_falls_back() {
        assert_eq!(lane((0, 0, 1920, 1080), (0, 0, 1920, 1040), f64::NAN).unwrap().scale, 1.0);
        assert_eq!(lane((0, 0, 1920, 1080), (0, 0, 1920, 1040), 0.0).unwrap().scale, 1.0);
    }

    #[test]
    fn frames_checked() {
        assert!(frame_ok("data:image/png;base64,iVBORw0KGgo="));
        assert!(!frame_ok("data:image/svg+xml;base64,PHN2Zz4="));
        assert!(!frame_ok("data:image/png;base64,\"/><script>"));
        assert!(!frame_ok("data:image/png;base64,"));
    }
}
