//! Tự cập nhật (tauri-plugin-updater). Endpoint và khóa công khai ở tauri.conf.json (plugins.updater).
//! - `mx_upd_check` → {ok, err?, avail, version?, notes?, cur, installed}. `installed=false` là bản chạy luôn (portable, không có
//!   uninstall.exe cạnh exe): trình cài sẽ cài một bản riêng chứ không thay file đang chạy, nên trang chỉ mở trang tải về.
//! - `mx_upd_install`: trang đã lưu xong (dlgSaveAll) mới gọi. Tải bộ cài (báo tiến độ qua `window.__mxUpd({n, t})`), kiểm chữ ký,
//!   lưu vị trí cửa sổ, gỡ biểu tượng khay rồi chạy bộ cài NSIS ở chế độ passive; plugin tự thoát tiến trình và bộ cài mở lại app.
use crate::{ctx_of, main_win, save_window};
use serde::Serialize;
use std::sync::{atomic::Ordering, Mutex};
use std::time::{Duration, Instant};
use tauri::{AppHandle, Manager};
use tauri_plugin_updater::{Update, UpdaterExt};

/// Bản mới tìm thấy ở lần kiểm tra gần nhất (install dùng lại, không hỏi mạng lần nữa).
pub struct UpdState(pub Mutex<Option<Update>>);

#[derive(Serialize, Default)]
pub struct CheckRes {
    ok: bool,
    #[serde(skip_serializing_if = "Option::is_none")]
    err: Option<String>,
    avail: bool,
    #[serde(skip_serializing_if = "Option::is_none")]
    version: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    notes: Option<String>,
    cur: String,
    installed: bool,
}

pub fn installed() -> bool {
    std::env::current_exe()
        .ok()
        .and_then(|p| p.parent().map(|d| d.join("uninstall.exe").is_file()))
        .unwrap_or(false)
}

fn vi_err(e: impl std::fmt::Display) -> String {
    let s = e.to_string();
    let l = s.to_lowercase();
    if l.contains("signature") || l.contains("minisign") {
        "Bản tải về không đúng chữ ký của Mèo Xu nên app không cài.".into()
    } else if l.contains("dns") || l.contains("connect") || l.contains("timed out") || l.contains("network") || l.contains("request") {
        "Không kết nối được tới máy chủ cập nhật (mất mạng?).".into()
    } else {
        format!("Lỗi cập nhật: {}", s.chars().take(200).collect::<String>())
    }
}

#[tauri::command]
pub async fn mx_upd_check(app: AppHandle) -> CheckRes {
    let mut r = CheckRes { cur: app.package_info().version.to_string(), installed: installed(), ..Default::default() };
    // Mở lại app không kèm tham số của lần chạy này: bản được Windows khởi động bằng --tray mà giữ tham số thì cập nhật xong không hiện cửa sổ.
    let b = app.updater_builder().timeout(Duration::from_secs(15)).restart_after_install(false).installer_arg("/R");
    let up = match b.build() {
        Ok(u) => u,
        Err(e) => {
            r.err = Some(vi_err(e));
            return r;
        }
    };
    match up.check().await {
        Ok(found) => {
            r.ok = true;
            if let Some(u) = &found {
                r.avail = true;
                r.version = Some(u.version.clone());
                r.notes = u.body.clone().map(|b| b.chars().take(2000).collect());
            }
            *app.state::<UpdState>().0.lock().unwrap() = found;
        }
        Err(e) => r.err = Some(vi_err(e)),
    }
    r
}

static INSTALLING: std::sync::atomic::AtomicBool = std::sync::atomic::AtomicBool::new(false);

struct InstallGuard;
impl Drop for InstallGuard {
    fn drop(&mut self) {
        INSTALLING.store(false, Ordering::SeqCst);
    }
}

#[tauri::command]
pub async fn mx_upd_install(app: AppHandle) -> Result<(), String> {
    if !installed() {
        return Err("Bản chạy luôn (portable) không tự cập nhật được. Hãy tải bản mới.".into());
    }
    if INSTALLING.swap(true, Ordering::SeqCst) {
        return Err("Đang tải bản cập nhật rồi.".into());
    }
    let _guard = InstallGuard;
    let Some(u) = app.state::<UpdState>().0.lock().unwrap().clone() else {
        return Err("Chưa có bản mới để cài. Hãy kiểm tra lại.".into());
    };
    let (mut got, mut last) = (0u64, None::<Instant>);
    let h = app.clone();
    let bytes = u
        .download(
            move |n, t| {
                got += n as u64;
                if last.map_or(true, |l| l.elapsed() >= Duration::from_millis(150)) {
                    last = Some(Instant::now());
                    progress(&h, got, t);
                }
            },
            || {},
        )
        .await
        .map_err(vi_err)?;
    progress(&app, bytes.len() as u64, Some(bytes.len() as u64));
    // Từ đây là thoát: lưu vị trí cửa sổ, không cho hộp "đóng app?" chen vào, gỡ biểu tượng khay (không để bóng ma).
    let ctx = ctx_of(&app);
    ctx.desk.quitting.store(true, Ordering::SeqCst);
    drop(ctx.persist.lock().unwrap_or_else(|e| e.into_inner())); // chờ lần ghi bản lưu đang dở
    if let Some(w) = main_win(&app) {
        if w.is_visible().unwrap_or(false) {
            save_window(&w.as_ref().window(), &ctx);
        }
    }
    let _ = app.remove_tray_by_id("meoxu");
    // Trên Windows install() chạy bộ cài rồi thoát tiến trình; trả về tức là lỗi.
    u.install(bytes).map_err(|e| {
        ctx.desk.quitting.store(false, Ordering::SeqCst);
        // cài lỗi, app chạy tiếp: dựng lại khay (chế độ đóng "thu vào khay" cần nó)
        let a = app.clone();
        let _ = app.run_on_main_thread(move || {
            if a.tray_by_id("meoxu").is_none() {
                let _ = crate::desk::build_tray(&a);
            }
        });
        vi_err(e)
    })
}

fn progress(app: &AppHandle, n: u64, t: Option<u64>) {
    if let Some(w) = main_win(app) {
        let t = t.map(|v| v.to_string()).unwrap_or_else(|| "0".into());
        let _ = w.eval(format!("try{{window.__mxUpd&&window.__mxUpd({{n:{n},t:{t}}})}}catch(e){{}}"));
    }
}
