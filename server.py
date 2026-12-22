#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Máy chủ nhỏ cho Mèo Xu: phục vụ file game và giữ bản lưu của từng người chơi để Admin theo dõi, quản lý.

Chạy:   python server.py            (cổng 8765, mọi máy trong mạng LAN vào được)
        python server.py 9000       (đổi cổng)
Dữ liệu nằm trong thư mục data/ cạnh file này (không commit):
    data/admin_key.txt      mã quản trị, tự sinh lần đầu, in ra màn hình khi khởi động
    data/players/<id>.json  hồ sơ, bản lưu, hàng lệnh chờ và nhật ký của từng người chơi
    data/coop.json          việc chung hằng tuần: loại việc, số người, tổng đã góp, phần của từng người
    data/vapid.json         cặp khóa của máy chủ để gửi thông báo đẩy (Web Push), tự sinh lần đầu
Đặt biến môi trường MEOXU_DATA để dùng thư mục dữ liệu khác (tiện khi thử).
Thông báo đẩy: game (js/pwa.js) gửi lên "kế hoạch" các việc sắp xong (viễn chinh về, bát đổ lại được, mèo con chào đời);
tới giờ mà người chơi đã tắt game thì máy chủ gửi một thông báo đẩy không kèm nội dung, service worker (sw.js) nhận được sẽ hỏi lại
nội dung ở /api/push/pull. Trình duyệt chỉ cho đăng ký nhận đẩy khi game được mở bằng localhost hoặc HTTPS, và máy chủ phải ra được Internet.
Chống gian lận: máy chủ giữ bản lưu hợp lệ cuối cùng của mỗi người chơi làm gốc. Mỗi lần đồng bộ, trọng tài tools/guard.js
(chạy nền bằng Node, dùng đúng mã game) so bản mới với bản gốc: mèo không được đổi, mèo gacha phải khớp hạt giống máy chủ phát,
tài sản và kinh nghiệm không được tăng nhanh hơn mức chơi thật. Bản lưu sai bị từ chối, máy người chơi được trả về bản gốc.
Máy không có Node thì chỉ kiểm cơ bản (in cảnh báo lúc khởi động).
Bảo mật: chỉ phục vụ file game (index.html, manifest.json, sw.js, js/, css/, icons/), không liệt kê thư mục, header chống nhúng khung
và chặn nội dung lạ (CSP), giới hạn số yêu cầu, số lần tạo hồ sơ và số lần nhập sai mã quản trị theo từng địa chỉ IP.
Chỉ dùng thư viện chuẩn của Python 3.8+ (và Node cho trọng tài).
"""
import base64, copy, gzip, hashlib, hmac, http.client, json, math, os, queue, re, secrets, shutil, subprocess, sys, threading, time
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs, unquote

ROOT = os.path.dirname(os.path.abspath(__file__))
DATA = os.environ.get('MEOXU_DATA') or os.path.join(ROOT, 'data')
PDIR = os.path.join(DATA, 'players')
KEYF = os.path.join(DATA, 'admin_key.txt')
VAPF = os.path.join(DATA, 'vapid.json')
COF = os.path.join(DATA, 'coop.json')
WXF = os.path.join(DATA, 'wx_seed.txt')   # hạt giống thời tiết chung của nhóm (tự sinh lần đầu)
LOCK = threading.Lock()
ID_RE = re.compile(r'^[0-9a-f]{12}$')
MAX_BODY = 4 * 1024 * 1024
LOG_MAX = 300
ONLINE = 90            # giây: đồng bộ gần hơn mức này thì coi là đang chơi
JUMP = 20000           # xu tăng quá mức này giữa hai lần đồng bộ mà không phải quà thì ghi cảnh báo
CMD_TYPES = {'coins', 'tickets', 'cat', 'msg', 'reset'}
PUSH_IDLE = 100        # giây: không đồng bộ lâu hơn mức này thì coi là đã tắt game, lúc đó mới gửi thông báo đẩy (game còn mở thì tự báo)
PUSH_LATE = 1800       # giây: việc quá hạn lâu hơn mức này (máy chủ vừa bật lại) thì bỏ, không báo muộn
PUSH_HOSTS = ('fcm.googleapis.com', 'push.services.mozilla.com', 'notify.windows.com', 'push.apple.com')   # chỉ gửi tới dịch vụ đẩy của các trình duyệt
PUSH_SUB = 'mailto:meoxu@example.com'   # địa chỉ liên hệ ghi trong khóa VAPID; đổi ở trường "sub" của data/vapid.json nếu muốn
PLAN_AT = {}           # id người chơi -> thời điểm của việc sớm nhất trong kế hoạch thông báo (để vòng lặp không phải đọc mọi hồ sơ)
EP_OF = {}             # địa chỉ đăng ký đẩy -> id người chơi
RQ_N = 30              # số lượt gacha phát sẵn cho mỗi người chơi
STATIC_FILES = {'', 'index.html', 'manifest.json', 'sw.js'}
STATIC_DIRS = ('js/', 'css/', 'icons/', 'audio/', 'legal/')
AUDIO_MIME = {'.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.m4a': 'audio/mp4', '.wav': 'audio/wav'}
CSP = ("default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; "
       "media-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; worker-src 'self'; manifest-src 'self'; "
       "object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'")
SEC_HEADERS = (('X-Content-Type-Options', 'nosniff'), ('X-Frame-Options', 'DENY'), ('Referrer-Policy', 'no-referrer'),
               ('Cross-Origin-Opener-Policy', 'same-origin'), ('Cross-Origin-Resource-Policy', 'same-origin'),
               ('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()'), ('Content-Security-Policy', CSP))
LIM_API = (240, 60)        # tối đa 240 yêu cầu API mỗi 60 giây mỗi IP
LIM_JOIN = (5, 3600)       # tối đa 5 hồ sơ mới mỗi giờ mỗi IP
LIM_ADMFAIL = (8, 900)     # nhập sai mã quản trị 8 lần trong 15 phút thì khóa IP đó 15 phút
LIM_XFAIL = (5, 900)       # nhập sai mã chuyển máy 5 lần trong 15 phút thì khóa IP đó 15 phút
LIM_XFAIL_ALL = (40, 900)  # cả máy chủ: quá 40 lần sai trong 15 phút thì tạm khóa nhập mã (chống dò mã từ nhiều IP)
LIM_XNEW = (10, 3600)      # tối đa 10 lần tạo mã (chuyển máy, khôi phục) mỗi giờ mỗi người chơi
XF_TTL = 600               # giây: mã chuyển máy hết hạn sau 10 phút
XF_AGAIN = 120             # giây: nhập lại đúng mã vừa dùng trong khoảng này thì nhận lại khóa vừa cấp (câu trả lời lần đầu bị mất)
XF_ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'   # không có I, O, 0, 1 cho khỏi nhầm khi gõ
# ---- thăm nhà bạn và bảng xếp hạng (js/friend.js) ----
FR_LV = 3                  # mở từ cấp 3 (cấp lấy từ bản lưu hợp lệ máy chủ đang giữ, không tin số máy người chơi gửi)
LIM_FR = (60, 60)          # tối đa 60 yêu cầu thăm nhà, bảng xếp hạng mỗi phút mỗi người chơi
FR_HOST_MAX = 8            # chủ nhà nhận xu tối đa 8 lượt khách mỗi ngày (chống lập nhiều hồ sơ để tự thăm mình)
FR_GUEST_MAX = 10          # khách nhận quà (xu, tem) tối đa 10 nhà mỗi ngày; nhà dưới cấp FR_LV không cho quà (chống lập hồ sơ phụ để nuôi quà)
FR_SET = 5                 # 5 tem đổi một lần thưởng
FR_CACHE = 20              # giây: danh sách người chơi và bảng xếp hạng tính lại sau mỗi khoảng này
FR_TOP = 20                # mỗi bảng xếp hạng trả 20 người đầu
FR_TZ = 7 * 3600           # ngày thăm tính theo giờ Việt Nam
fr_guest_xu = lambda lv: 15 + 5 * min(max(lv, 1), 18)        # khách: 30 xu ở cấp 3, 105 xu ở cấp 18, mỗi nhà một lần mỗi ngày
fr_host_xu = lambda lv: 10 + 3 * min(max(lv, 1), 18)         # chủ nhà mỗi lượt khách: 19 xu ở cấp 3, 64 xu ở cấp 18
FR_SWAP = {'mix': {'xu': 50, 've': 1, 'n': 'Bộ 5 tem bất kỳ'}, 'set': {'xu': 100, 've': 2, 'n': 'Bộ 5 tem của 5 nhà khác nhau'}}
# ---- việc chung hằng tuần (js/coop.js; tên và câu chuyện của từng loại nằm ở đó) ----
# loại việc -> (các bộ đếm trong S.st được tính, mức một người mỗi tuần). Mức này cũng là trần góp MỖI NGÀY của một người:
# chơi chăm cả ngày thường chưa tới một nửa, còn người sửa S.st (trọng tài không kiểm) cũng chỉ góp thêm được chừng đó.
CO_KIND = {'trip': (('trip',), 40), 'feed': (('feed',), 30), 'pet': (('pet',), 150), 'catch': (('catch',), 35),
           'mini': (('mini', 'match'), 20), 'wish': (('wish',), 15), 'tripcoin': (('tripcoin',), 5000)}
CO_MARK = (30, 60, 100)    # ba mốc, phần trăm mục tiêu chung
CO_MIN = 10                # phải góp ít nhất 10% mức một người mới nhận được quà mốc
CO_PPL = 30                # mục tiêu tính cho tối đa 30 người
CO_TOP = 10
co_rew = lambda m, lv: ((50, 100, 300)[m] + (20, 40, 100)[m] * min(max(lv, 1), 18), m + 1)   # (xu, vé); cả ba mốc ở cấp 18: 3.330 xu, 6 vé


class Rate:
    """Đếm số lần theo khóa (loại, IP) trong một cửa sổ thời gian."""
    def __init__(self):
        self.h, self.lk = {}, threading.Lock()

    def _win(self, key, win):
        t = time.time()
        a = [x for x in self.h.get(key, ()) if t - x < win]
        self.h[key] = a
        if len(self.h) > 20000:
            self.h = {k: v for k, v in self.h.items() if v}
        return a, t

    def hit(self, key, lim):          # ghi một lần; trả False nếu đã quá giới hạn
        with self.lk:
            a, t = self._win(key, lim[1])
            if len(a) >= lim[0]:
                return False
            a.append(t)
            return True

    def over(self, key, lim):         # chỉ xem đã quá giới hạn chưa, không ghi
        with self.lk:
            return len(self._win(key, lim[1])[0]) >= lim[0]


RATE = Rate()


class Judge:
    """Trọng tài tools/guard.js chạy nền bằng Node; tự khởi động lại khi mã game hoặc trọng tài đổi."""
    FILES = ('js/data.js', 'js/wx-data.js', 'js/pw-data.js', 'js/med-data.js', 'js/garden-data.js', 'js/event-data.js', 'js/visit-data.js', 'js/story-data.js', 'js/price.js', 'js/game.js', 'js/event.js', 'js/roomup.js', 'js/bond.js', 'js/train.js', 'js/wallpaper.js', 'js/loot.js', 'tools/guard.js')

    def __init__(self):
        self.node = shutil.which('node')
        self.proc, self.q, self.mt, self.lk = None, None, None, threading.Lock()

    @property
    def on(self):
        return bool(self.node)

    def _mtime(self):
        return tuple(os.path.getmtime(os.path.join(ROOT, f)) for f in self.FILES)

    def stop(self):
        if self.proc:
            try:
                self.proc.kill()
            except OSError:
                pass
        self.proc = None

    @staticmethod
    def _read(proc, q):
        for line in proc.stdout:
            q.put(line)
        q.put(None)

    def _start(self):
        self.stop()
        self.proc = subprocess.Popen([self.node, os.path.join(ROOT, 'tools', 'guard.js')], cwd=ROOT, stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                                     stderr=subprocess.DEVNULL, text=True, encoding='utf-8', bufsize=1)
        self.q = queue.Queue()
        threading.Thread(target=self._read, args=(self.proc, self.q), daemon=True).start()
        self.mt = self._mtime()
        if not (self.q.get(timeout=20) or '').startswith('{"ready"'):
            raise RuntimeError('trọng tài không khởi động được')

    def call(self, req):
        if not self.node:
            return None
        with self.lk:
            try:
                if self.proc is None or self.proc.poll() is not None or self._mtime() != self.mt:
                    self._start()
                self.proc.stdin.write(json.dumps(req, ensure_ascii=False) + '\n')
                self.proc.stdin.flush()
                line = self.q.get(timeout=15)
                if line is None:
                    raise RuntimeError('trọng tài dừng đột ngột')
                return json.loads(line)
            except Exception as e:                              # lỗi, quá giờ: báo "bận", không nhận cũng không từ chối bản lưu
                sys.stderr.write('Trọng tài lỗi: %s\n' % e)
                self.stop()
                return None


JUDGE = Judge()


def now():
    return int(time.time())


def admin_key():
    os.makedirs(PDIR, exist_ok=True)
    k = ''
    if os.path.exists(KEYF):
        with open(KEYF, encoding='utf-8') as f:
            k = f.read().strip()
    if not k:                                             # chưa có hoặc file rỗng: mã rỗng nghĩa là ai cũng vào được, phải sinh mã mới
        k = secrets.token_hex(8)
        with open(KEYF, 'w', encoding='utf-8') as f:
            f.write(k)
    return k


def ppath(pid):
    return os.path.join(PDIR, pid + '.json')


class PBusy(Exception):
    """File hồ sơ có mà không đọc được (đang bị khóa, hỏng dở): KHÔNG phải "không có", người chơi phải thử lại chứ không bị coi là đã xóa."""


FROM_BAK = set()                                          # hồ sơ đang đọc từ .bak vì file chính hỏng


def pload(pid):
    if not ID_RE.match(pid or ''):
        return None
    try:
        with open(ppath(pid), encoding='utf-8') as f:
            p = json.load(f)
        FROM_BAK.discard(pid)
        return p
    except FileNotFoundError:
        return None
    except OSError as e:                                  # đọc lỗi tạm thời (khóa, quyền): báo bận, KHÔNG dùng .bak (lần lưu sau sẽ chép bản cũ đè lên file chính còn tốt)
        raise PBusy(pid) from e
    except ValueError as e:
        try:                                              # file chính hỏng (mất điện, cụt): dùng bản trước đó, lần lưu sau ghi lại file chính
            with open(ppath(pid) + '.bak', encoding='utf-8') as f:
                p = json.load(f)
        except (OSError, ValueError):
            raise PBusy(pid) from e
        if pid not in FROM_BAK:
            FROM_BAK.add(pid)
            sys.stderr.write('Hồ sơ %s hỏng, dùng bản sao lưu .bak\n' % pid)
        return p


def replace_retry(src, dst):
    """os.replace trên Windows ném PermissionError khi file đích đang bị chương trình khác mở (diệt virus, sao lưu): thử lại vài lần."""
    for i in range(8):
        try:
            return os.replace(src, dst)
        except PermissionError:
            if i == 7:
                raise
            time.sleep(0.05)


def psave(p):
    tmp = ppath(p['id']) + '.tmp'
    with open(tmp, 'w', encoding='utf-8') as f:
        json.dump(p, f, ensure_ascii=False)
        f.flush()
        os.fsync(f.fileno())                              # mất điện giữa chừng không để lại file hồ sơ cụt
    path = ppath(p['id'])
    from_bak = p['id'] in FROM_BAK
    if not from_bak and os.path.exists(path):             # giữ đúng một bản trước đó để pload dùng khi file chính hỏng
        try:
            shutil.copyfile(path, path + '.bak')
        except OSError:
            pass
    replace_retry(tmp, path)
    if from_bak:                                          # chỉ xóa cờ sau khi ghi đè file chính thành công
        FROM_BAK.discard(p['id'])


def pall():
    out = []
    for fn in os.listdir(PDIR):
        if fn.endswith('.json'):
            try:
                p = pload(fn[:-5])
            except PBusy:                                 # file đọc không được thì bỏ qua lần này
                sys.stderr.write('Không đọc được hồ sơ %s\n' % fn)
                continue
            if p:
                out.append(p)
    return out


# ---- Web Push (VAPID) chỉ bằng thư viện chuẩn: chữ ký ECDSA trên đường cong P-256 ----
P256_P = 0xffffffff00000001000000000000000000000000ffffffffffffffffffffffff
P256_N = 0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551
P256_G = (0x6b17d1f2e12c4247f8bce6e563a440f277037d812deb33a0f4a13945d898c296, 0x4fe342e2fe1a7f9b8ee7eb4a7c0f9e162bce33576b315ececbb6406837bf51f5)


def ec_add(p, q):
    if p is None:
        return q
    if q is None:
        return p
    (x1, y1), (x2, y2) = p, q
    if x1 == x2:
        if (y1 + y2) % P256_P == 0:
            return None
        lam = (3 * x1 * x1 - 3) * pow(2 * y1, -1, P256_P) % P256_P
    else:
        lam = (y2 - y1) * pow(x2 - x1, -1, P256_P) % P256_P
    x3 = (lam * lam - x1 - x2) % P256_P
    return x3, (lam * (x1 - x3) - y1) % P256_P


def ec_mul(k, p):
    r = None
    while k:
        if k & 1:
            r = ec_add(r, p)
        p = ec_add(p, p)
        k >>= 1
    return r


def ec_sign(d, msg):
    """Chữ ký ES256 dạng r||s (64 byte) của msg bằng khóa riêng d."""
    z = int.from_bytes(hashlib.sha256(msg).digest(), 'big')
    while True:
        k = secrets.randbelow(P256_N - 1) + 1
        r = ec_mul(k, P256_G)[0] % P256_N
        s = pow(k, -1, P256_N) * (z + r * d) % P256_N
        if r and s:
            return r.to_bytes(32, 'big') + s.to_bytes(32, 'big')


def b64u(b):
    return base64.urlsafe_b64encode(b).rstrip(b'=').decode()


def vapid():
    os.makedirs(DATA, exist_ok=True)
    if not os.path.exists(VAPF):
        d = secrets.randbelow(P256_N - 1) + 1
        x, y = ec_mul(d, P256_G)
        with open(VAPF, 'w', encoding='utf-8') as f:
            json.dump({'d': '%064x' % d, 'pub': b64u(b'\x04' + x.to_bytes(32, 'big') + y.to_bytes(32, 'big')), 'sub': PUSH_SUB}, f)
    with open(VAPF, encoding='utf-8') as f:
        v = json.load(f)
    v['d'] = int(v['d'], 16)
    return v


JWT = {}


def vapid_auth(v, aud):
    t = now()
    c = JWT.get(aud)
    if not c or c[0] < t + 3600:               # khóa ký dùng lại trong nhiều giờ, khỏi ký lại mỗi lần gửi
        head = b64u(json.dumps({'typ': 'JWT', 'alg': 'ES256'}, separators=(',', ':')).encode())
        body = b64u(json.dumps({'aud': aud, 'exp': t + 12 * 3600, 'sub': v.get('sub') or PUSH_SUB}, separators=(',', ':')).encode())
        c = JWT[aud] = (t + 12 * 3600, head + '.' + body + '.' + b64u(ec_sign(v['d'], (head + '.' + body).encode())))
    return 'vapid t=%s, k=%s' % (c[1], v['pub'])


def push_host_ok(ep):
    try:
        u = urlparse(ep)
        host = (u.hostname or '').lower()
        port = u.port
    except ValueError:
        return False
    return (u.scheme == 'https' and port in (None, 443) and u.username is None and u.password is None
            and len(ep) <= 1000 and any(host == x or host.endswith('.' + x) for x in PUSH_HOSTS))


def push_send(v, ep):
    """Gửi một thông báo đẩy không kèm nội dung tới địa chỉ đăng ký ep; trả về mã HTTP (0 nếu không kết nối được)."""
    u = urlparse(ep)
    host = (u.hostname or '').lower()
    conn = http.client.HTTPSConnection(host, 443, timeout=10)
    try:
        conn.request('POST', (u.path or '/') + ('?' + u.query if u.query else ''), body=b'',
                     headers={'Authorization': vapid_auth(v, 'https://' + host), 'TTL': '1800', 'Urgency': 'high', 'Topic': 'meoxu', 'Content-Length': '0'})
        r = conn.getresponse()
        r.read()
        return r.status
    except (OSError, http.client.HTTPException):
        return 0
    finally:
        conn.close()


def set_plan(p, raw):
    """Thay kế hoạch thông báo của người chơi bằng danh sách game vừa gửi: [{d: mili giây nữa, body: nội dung}]."""
    t = now()
    out = [e for e in (p.get('plan') or []) if e.get('force')]      # thông báo thử đang chờ thì giữ lại
    if isinstance(raw, list):
        for e in raw[:12]:
            if isinstance(e, dict) and isinstance(e.get('d'), (int, float)) and 0 <= e['d'] <= 7 * 86400 * 1000 and isinstance(e.get('body'), str) and e['body'].strip():
                out.append({'t': t + int(e['d'] / 1000), 'body': re.sub(r'[\x00-\x09\x0b-\x1f]', ' ', e['body']).strip()[:300]})
    p['plan'] = out
    if out:
        PLAN_AT[p['id']] = min(e['t'] for e in out)
    else:
        PLAN_AT.pop(p['id'], None)


def push_loop(v):
    """Chạy nền: tới giờ của một việc trong kế hoạch mà người chơi đã tắt game thì gửi thông báo đẩy."""
    while True:
        time.sleep(5)
        try:
            t = now()
            jobs = []
            with LOCK:
                for pid in [k for k, at in list(PLAN_AT.items()) if at <= t]:
                    try:
                        p = pload(pid)
                    except PBusy:                         # để lần sau thử lại
                        continue
                    if not p:
                        PLAN_AT.pop(pid, None)
                        continue
                    plan = p.get('plan') or []
                    due = [e for e in plan if t - PUSH_LATE <= e['t'] <= t]
                    p['plan'] = [e for e in plan if e['t'] > t]
                    if p['plan']:
                        PLAN_AT[pid] = min(e['t'] for e in p['plan'])
                    else:
                        PLAN_AT.pop(pid, None)
                    if due and p.get('subs') and (any(e.get('force') for e in due) or t - p.get('last', 0) > PUSH_IDLE):
                        p['pmsg'] = {'title': 'Mèo Xu', 'body': due[-1]['body'], 't': t}
                        jobs.append((pid, list(p['subs'])))
                    psave(p)
            for pid, eps in jobs:
                for ep in eps:
                    st = push_send(v, ep)
                    if st in (404, 410):                      # trình duyệt đã hủy đăng ký này
                        with LOCK:
                            try:
                                p = pload(pid)
                            except PBusy:
                                p = None
                            if p:
                                p['subs'] = [x for x in p.get('subs', []) if x != ep]
                                psave(p)
                            EP_OF.pop(ep, None)
                    elif st not in (200, 201, 202):
                        sys.stderr.write('%s Thông báo đẩy cho %s không gửi được (mã %d)\n' % (time.strftime('%H:%M:%S'), pid, st))
        except Exception as e:                                # vòng lặp nền không được chết vì một hồ sơ lỗi
            sys.stderr.write('push_loop: %r\n' % (e,))


def xf_code(n):
    return '-'.join(''.join(secrets.choice(XF_ABC) for _ in range(4)) for _ in range(n // 4))


def xf_hash(code):
    c = re.sub(r'[^A-Z0-9]', '', str(code or '').upper())
    return hashlib.sha256(('meoxu-xfer:' + c).encode()).hexdigest() if len(c) in (8, 12) else ''


def tok_hash(tok):
    return hashlib.sha256(('meoxu-tok:' + str(tok)).encode()).hexdigest()


def tok_check(p, tok):
    """None nếu khóa đúng; 'moved' nếu là khóa cũ của máy đã chuyển hồ sơ sang máy khác; 'bad' nếu sai."""
    tok = str(tok or '')
    if hmac.compare_digest(tok.encode(), p['tok'].encode()):
        return None
    return 'moved' if tok and tok_hash(tok) in p.get('oldtok', []) else 'bad'


def clean_name(s):
    s = re.sub(r'[\x00-\x1f<>]', '', str(s or '')).strip()[:20]
    return s or 'Người chơi'


def log(p, msg, warn=False):
    p.setdefault('log', []).append({'t': now(), 'm': msg, 'w': 1 if warn else 0})
    del p['log'][:-LOG_MAX]


def summarize(save):
    """Rút gọn bản lưu thành các con số Admin cần xem. Không phụ thuộc vào data.js của game."""
    cats = [c for c in (save.get('cats') or []) if isinstance(c, dict)]
    stars = [0] * 6
    for c in cats:
        s = c.get('star')
        if isinstance(s, int) and 1 <= s <= 5:
            stars[s] += 1
    num = lambda k, d=0: save.get(k) if isinstance(save.get(k), (int, float)) else d
    return {
        'coins': int(num('coins')), 'tickets': int(num('tickets')), 'level': int(num('level', 1)), 'xp': int(num('xp')),
        'ncat': len(cats), 'stars': stars[1:],
        'rare': sum(1 for c in cats if str(c.get('coat') or '').startswith('r_')),
        'rooms': len(save.get('rooms') or {}), 'items': len(save.get('items') or []),
        'trips': sum(1 for t in (save.get('trips') or []) if t), 'pity': int(num('pity')),
        'released': int(num('released')), 'inf': bool((save.get('adm') or {}).get('inf')),
        'cats': [{'uid': c.get('uid'), 'sp': c.get('sp'), 'star': c.get('star'), 'coat': c.get('coat'), 'name': str(c.get('name') or '')[:20],
                  'room': c.get('room')} for c in cats][:400],
    }


def diff_log(p, old, new):
    """So hai lần đồng bộ liên tiếp để ghi nhật ký: lên cấp, mèo hiếm mới, phóng sinh, xu tăng bất thường."""
    if not old:
        log(p, 'Bắt đầu chơi: cấp %d, %d xu, %d mèo' % (new['level'], new['coins'], new['ncat']))
        return
    if new['level'] > old['level']:
        log(p, 'Lên cấp %d' % new['level'])
    seen = {c['uid'] for c in old.get('cats', [])}
    for c in new['cats']:
        if c['uid'] in seen:
            continue
        rare = str(c.get('coat') or '').startswith('r_')
        if (c.get('star') or 0) >= 5 or rare:
            log(p, 'Có mèo mới: %s %s★%s (%s)' % (c.get('sp'), c.get('star'), ' màu hiếm ' + c['coat'] if rare else '', c.get('name')))
    if new['ncat'] < old['ncat'] and new['released'] > old.get('released', 0):
        log(p, 'Phóng sinh %d bé' % (new['released'] - old.get('released', 0)))
    gain = new['coins'] - old['coins'] - p.pop('gift', 0)
    if gain > JUMP:
        log(p, 'Xu tăng bất thường: +%d trong một lần đồng bộ' % gain, True)
    if new['inf'] and not old.get('inf'):
        log(p, 'Bật "xu vô hạn" của bảng Admin', True)
    if new['level'] < old['level'] or (new['ncat'] <= 1 and old['ncat'] > 3):
        log(p, 'Bản lưu bị đặt lại hoặc lùi (cấp %d → %d, mèo %d → %d)' % (old['level'], new['level'], old['ncat'], new['ncat']), True)


def public(p, full=False):
    s = dict(p.get('sum') or {})
    if not full:
        s.pop('cats', None)
    o = {'id': p['id'], 'name': p['name'], 'created': p.get('created'), 'last': p.get('last'), 'play': p.get('play', 0),
         'online': now() - p.get('last', 0) < ONLINE, 'pending': len(p.get('cmds', [])), 'sum': s, 'ip': p.get('ip', ''),
         'warn': sum(1 for e in p.get('log', []) if e.get('w')), 'trust': bool(p.get('trust')), 'rej': p.get('rej', 0),
         'rc': bool(p.get('rc')), 'mvat': p.get('mvat', 0)}
    if full:
        o['log'] = p.get('log', [])[-120:]
        o['cmds'] = p.get('cmds', [])
        o['ua'] = p.get('ua', '')
    return o


# ---- thăm nhà bạn và bảng xếp hạng ----
FR_C = {'t': 0, 'rows': []}         # bộ nhớ đệm: mỗi người chơi có bản lưu một dòng số liệu (không có bản lưu thô)


def fr_day(t=None):
    return time.strftime('%Y-%m-%d', time.gmtime((t or now()) + FR_TZ))


def fr_of(p):
    fr = p.get('fr')
    if not isinstance(fr, dict):
        fr = p['fr'] = {}
    return fr


def fr_load(p):
    """Bản lưu hợp lệ máy chủ đang giữ (đã qua trọng tài), hoặc None."""
    try:
        sv = json.loads(p.get('save') or 'null')
    except ValueError:
        return None
    return sv if isinstance(sv, dict) else None


def fr_int(v, d=0):
    return v if isinstance(v, int) and not isinstance(v, bool) else d


def fr_cup(sv):
    """Điểm bài dự thi hôm nay của Cuộc thi mèo (js/contest.js: S.ct = {d: 'năm-tháng-ngày' giờ Việt Nam, không có số 0 đầu, e: {b: điểm lúc gửi}}).
    Chưa gửi bài hôm nay thì None. Chỉ để xếp hạng cho vui, máy chủ không phát thưởng theo điểm này."""
    ct = sv.get('ct')
    if not isinstance(ct, dict) or not isinstance(ct.get('e'), dict):
        return None
    t = time.gmtime(now() + FR_TZ)                         # ngày theo giờ Việt Nam, như js/contest.js
    v = ct['e'].get('b')
    if ct.get('d') != '%d-%d-%d' % (t.tm_year, t.tm_mon, t.tm_mday) or not isinstance(v, (int, float)) or isinstance(v, bool):
        return None
    return int(max(0, min(v, 1000)))


def fr_mascot(sv):
    """Bé đại diện của nhà (in lên tem): bé nhiều sao nhất, cùng sao thì bé màu hiếm, rồi bé về sớm nhất."""
    cats = [c for c in (sv.get('cats') or []) if isinstance(c, dict) and isinstance(c.get('sp'), str)]
    if not cats:
        return {'sp': '', 'coat': ''}
    c = max(cats, key=lambda c: (fr_int(c.get('star')), str(c.get('coat') or '').startswith('r_'), -fr_int(c.get('uid'))))
    return {'sp': c['sp'][:40], 'coat': str(c.get('coat') or '')[:40]}


def fr_row(p):
    sv = fr_load(p)
    if not sv:
        return None
    cats = [c for c in (sv.get('cats') or []) if isinstance(c, dict)]
    ach = sv.get('ach') if isinstance(sv.get('ach'), dict) else {}
    seen = sv.get('seen') if isinstance(sv.get('seen'), dict) else {}
    m = fr_mascot(sv)
    return {'id': p['id'], 'name': p['name'], 'last': p.get('last', 0), 'lv': fr_int(sv.get('level'), 1), 'xp': fr_int(int(sv.get('xp') or 0) if isinstance(sv.get('xp'), (int, float)) else 0),
            'ncat': len(cats), 'n5': sum(1 for c in cats if c.get('star') == 5), 'seen': len(seen), 'ach': len(ach), 'cup': fr_cup(sv),
            'sp': m['sp'], 'coat': m['coat'], 'nr': len(sv.get('rooms') or {}) if isinstance(sv.get('rooms'), dict) else 0}


def fr_rows():
    t = now()
    if t - FR_C['t'] >= FR_CACHE:
        FR_C['rows'] = [r for r in (fr_row(p) for p in pall()) if r]
        FR_C['t'] = t
    return FR_C['rows']


FR_ITEM_KEYS = ('iid', 'fid', 'room', 'x', 'y', 'flip', 'broken', 'left', 'food', 'fl', 'fp', 'w', 'wl', 'off', 'gd', 'bat')


def fr_small(v, depth=0):
    """Chỉ giữ số, chữ ngắn, mảng và đối tượng nhỏ (trạng thái vẽ của nội thất: mức đầy bát, chậu cây, hồ cá)."""
    if isinstance(v, bool) or v is None or isinstance(v, (int, float)):
        return v
    if isinstance(v, str):
        return re.sub(r'[<>\x00-\x1f]', '', v)[:24]
    if depth > 1:
        return None
    if isinstance(v, list):
        return [fr_small(x, depth + 1) for x in v[:16]]
    if isinstance(v, dict):
        return {str(k)[:8]: fr_small(x, depth + 1) for k, x in list(v.items())[:12]}
    return None


def fr_home(p):
    """Phần bản lưu của một nhà đủ để vẽ: phòng, nội thất đang đặt, mèo. Không có xu, vé, khóa, mã, nhật ký hay bản lưu thô."""
    sv = fr_load(p) or {}
    rooms = [r for r in (sv.get('rooms') or {}) if isinstance(r, str)][:30] if isinstance(sv.get('rooms'), dict) else []
    away = set()
    for tr in (sv.get('trips') or []):
        if isinstance(tr, dict) and isinstance(tr.get('uid'), int):
            away.add(tr['uid'])
    for k in ('hosp', 'stray'):
        o = sv.get(k)
        if isinstance(o, dict):
            away.update(int(u) for u in o if str(u).isdigit())
    items = []
    for it in (sv.get('items') or [])[:1500]:
        if isinstance(it, dict) and isinstance(it.get('room'), str) and it['room'] in rooms and isinstance(it.get('fid'), str) \
                and isinstance(it.get('x'), (int, float)) and isinstance(it.get('y'), (int, float)):
            items.append({k: fr_small(it[k]) for k in FR_ITEM_KEYS if k in it})
    cats = []
    for c in (sv.get('cats') or [])[:1500]:
        if not isinstance(c, dict) or not isinstance(c.get('sp'), str):
            continue
        cats.append({'uid': fr_int(c.get('uid')), 'sp': c['sp'][:40], 'coat': str(c.get('coat') or '')[:40] or None, 'star': fr_int(c.get('star'), 1),
                     'sex': 'f' if c.get('sex') == 'f' else 'm', 'name': clean_name(c.get('name'))[:20], 'room': str(c.get('room') or '')[:20],
                     'born': fr_int(c.get('born')), 'away': 1 if c.get('uid') in away else 0})
    return {'id': p['id'], 'name': p['name'], 'lv': fr_int(sv.get('level'), 1), 'rooms': rooms, 'items': items, 'cats': cats,
            'online': now() - p.get('last', 0) < ONLINE, 'wp': fr_wp(sv, rooms)}


WP_ID = re.compile(r'^[a-z][a-z0-9_]{0,23}$')


def fr_wp(sv, rooms):
    """Mẫu tường, sàn đang dùng của từng phòng (js/wallpaper.js): chỉ id mẫu, game tự bỏ id không hợp lệ."""
    out = {}
    for r in rooms:
        st = (sv.get('rooms') or {}).get(r)
        wp = st.get('wp') if isinstance(st, dict) else None
        if isinstance(wp, dict):
            o = {k: wp[k] for k in ('w', 'f') if isinstance(wp.get(k), str) and WP_ID.match(wp[k])}
            if o:
                out[r] = o
    return out


def fr_cmd(p, typ, amt, text):
    """Xếp quà vào hàng lệnh chờ đúng như lệnh "coins"/"tickets" của quản trị viên: máy người chơi nhận ở lần đồng bộ sau,
    trọng tài tính là phần biết trước (gift) nên không từ chối bản lưu."""
    p['nn'] = p.get('nn', 0) + 1
    p.setdefault('cmds', []).append({'type': typ, 'amt': int(amt), 'src': 'fr', 'text': text[:120], 'n': p['nn']})


# ---- việc chung hằng tuần ----
CO = None                  # trạng thái tuần, nạp một lần từ data/coop.json rồi giữ trong bộ nhớ (chỉ đụng tới khi đang giữ LOCK):
#   {w: số tuần, sh: số tuần quản trị đã cho qua sớm, k: loại việc, n: số người tính mục tiêu, tot: tổng đã góp,
#    who: {id: {n: đã góp, d: ngày, dn: góp trong ngày d}}, due: {id: [[tuần, số mốc đạt], ...]} quà tuần cũ chưa trao, prev: {k, tot, goal}}
#   Mốc đã nhận nằm trong hồ sơ người chơi, p['co'] = {w: tuần, got: [mốc]}, ghi cùng lúc với lệnh quà nên không bao giờ trao hai lần.


def co_week():
    """Số thứ tự tuần, sang tuần lúc 0 giờ thứ Hai giờ Việt Nam (1/1/1970 là thứ Năm)."""
    return ((now() + FR_TZ) // 86400 + 3) // 7


def co_start(w):
    return (w * 7 - 3) * 86400 - FR_TZ


def co_ok(c):
    nat = lambda v: fr_int(v, -1) >= 0
    return (isinstance(c, dict) and nat(c.get('w')) and nat(c.get('sh')) and isinstance(c.get('k'), str) and c['k'] in CO_KIND and fr_int(c.get('n')) > 0 and nat(c.get('tot'))
            and isinstance(c.get('who'), dict) and all(isinstance(e, dict) and nat(e.get('n')) and nat(e.get('dn')) for e in c['who'].values())
            and isinstance(c.get('due'), dict) and all(isinstance(L, list) and all(isinstance(x, list) and len(x) == 2 and all(map(nat, x)) for x in L) for L in c['due'].values())
            and (c.get('prev') is None or isinstance(c['prev'], dict)))


CO_FROM_BAK = False


def co_save():
    global CO_FROM_BAK
    with open(COF + '.tmp', 'w', encoding='utf-8') as f:
        json.dump(CO, f, ensure_ascii=False)
        f.flush()
        os.fsync(f.fileno())
    if not CO_FROM_BAK and os.path.exists(COF):
        try:
            shutil.copyfile(COF, COF + '.bak')
        except OSError:
            pass
    replace_retry(COF + '.tmp', COF)
    CO_FROM_BAK = False


def co_goal(c):
    return CO_KIND[c['k']][1] * c['n']


def co_hit(c):
    """Số mốc cả nhóm đã đạt."""
    return sum(1 for m in CO_MARK if c['tot'] * 100 >= co_goal(c) * m)


def co_min(k):
    return math.ceil(CO_KIND[k][1] * CO_MIN / 100)


def co_get():
    """Trạng thái tuần này; sang tuần mới thì chốt tuần cũ (ghi quà chưa trao vào due) và mở việc mới."""
    global CO, CO_FROM_BAK
    if CO is None:
        try:
            with open(COF, encoding='utf-8') as f:
                c = json.load(f)
        except FileNotFoundError:
            c = {}
        except OSError as e:
            raise PBusy('coop') from e
        except ValueError:
            c = None
        if c != {} and not co_ok(c):
            bak = None
            try:
                with open(COF + '.bak', encoding='utf-8') as f:
                    bak = json.load(f)
            except (OSError, ValueError):
                bak = None
            if co_ok(bak):
                CO_FROM_BAK = True
                sys.stderr.write('data/coop.json hỏng, dùng bản sao lưu .bak\n')
                c = bak
            else:
                sys.stderr.write('data/coop.json hỏng, bắt đầu lại việc chung của tuần này\n')
                c = {}
        CO = c
    w = co_week() + CO.get('sh', 0)
    if CO.get('w') == w:
        return CO
    old, due = CO, CO.get('due', {})
    if old:
        hit = co_hit(old)
        for pid, e in old['who'].items():
            if hit and e['n'] >= co_min(old['k']):
                due.setdefault(pid, []).append([old['w'], hit])
    since = co_start(co_week()) - 7 * 86400
    n = sum(1 for p in pall() if fr_int((p.get('sum') or {}).get('level')) >= FR_LV and p.get('last', 0) >= since)
    CO = {'w': w, 'sh': old.get('sh', 0), 'k': list(CO_KIND)[w % len(CO_KIND)], 'n': max(1, min(n, CO_PPL)), 'tot': 0, 'who': {}, 'due': due,
          'prev': {'k': old['k'], 'tot': old['tot'], 'goal': co_goal(old)} if old else None}
    co_save()
    return CO


def co_num(sv, k):
    """Một bộ đếm trong S.st: chưa có thì 0, giá trị lạ (chữ, NaN, âm, quá lớn) thì None."""
    st = sv.get('st')
    v = st.get(k, 0) if isinstance(st, dict) else 0 if st is None else None
    return int(v) if isinstance(v, (int, float)) and not isinstance(v, bool) and 0 <= v <= 1e12 else None


def co_put(c, pid, add):
    e = c['who'].setdefault(pid, {'n': 0, 'd': fr_day(), 'dn': 0})
    if e.get('d') != fr_day():
        e['d'], e['dn'] = fr_day(), 0
    e['n'] += add
    e['dn'] += add
    c['tot'] += add


def co_add(p, old, sv):
    """Cộng phần tăng của bộ đếm giữa hai bản lưu hợp lệ liền nhau. Trả True nếu có góp."""
    if not old or fr_int(sv.get('level'), 1) < FR_LV:            # bản lưu đầu tiên chỉ làm mốc
        return False
    c = co_get()
    keys, cap = CO_KIND[c['k']]
    add = 0
    for k in keys:
        a, b = co_num(old, k), co_num(sv, k)
        if a is not None and b is not None:
            add += max(0, b - a)
    e = c['who'].get(p['id'], {})
    add = min(add, cap - (e.get('dn', 0) if e.get('d') == fr_day() else 0))
    if add <= 0:
        return False
    co_put(c, p['id'], add)
    return True


def co_give(p, ms, text):
    lv = fr_int((p.get('sum') or {}).get('level'), 1)
    r = [co_rew(m, lv) for m in ms]
    xu, ve = sum(x[0] for x in r), sum(x[1] for x in r)
    for typ, amt, u in (('coins', xu, 'xu'), ('tickets', ve, 'vé')):
        fr_cmd(p, typ, amt, '%s: +%d %s' % (text, amt, u))
        p['cmds'][-1]['co'] = 1                                  # để máy người chơi hiện đúng tiêu đề "Việc chung"
    log(p, '%s: +%d xu, %d vé' % (text, xu, ve))
    return {'xu': xu, 've': ve}


def co_due(p):
    """Trao quà các mốc tuần cũ mà người chơi quên nhận. Trả True nếu có gì phải lưu (p trước, coop.json sau)."""
    L = co_get()['due'].get(p['id'])
    if not L:
        return False
    for w, hit in L:
        co = p.get('co') or {}
        if w < co.get('w', 0):                                   # đã trao rồi (máy chủ tắt trước khi kịp xóa khỏi due)
            continue
        got = co.get('got', []) if co.get('w') == w else []
        ms = [m for m in range(min(hit, len(CO_MARK))) if m not in got]
        if ms:
            co_give(p, ms, 'Quà việc chung tuần trước')
        p['co'] = {'w': w, 'got': got + ms}
    del CO['due'][p['id']]
    return True


def co_view(p):
    c, lv = co_get(), fr_int((p.get('sum') or {}).get('level'), 1)
    goal, hit, per = co_goal(c), co_hit(c), CO_KIND[c['k']][1]
    e = c['who'].get(p['id'], {'n': 0})
    co = p.get('co') or {}
    got = co.get('got', []) if co.get('w') == c['w'] else []
    marks = []
    for m, pc in enumerate(CO_MARK):
        xu, ve = co_rew(m, lv)
        marks.append({'p': pc, 'at': math.ceil(goal * pc / 100), 'xu': xu, 've': ve,
                      's': 'got' if m in got else 'lock' if m >= hit else 'few' if e['n'] < co_min(c['k']) else 'ready'})
    rows = {r['id']: r for r in fr_rows()}
    top = sorted(((v['n'], i) for i, v in c['who'].items() if v['n'] > 0 and i in rows), key=lambda x: (-x[0], x[1]))
    return {'ok': 1, 'w': c['w'], 'k': c['k'], 'goal': goal, 'tot': c['tot'], 'hit': hit, 'marks': marks, 'now': now(), 'end': co_start(co_week() + 1),
            'me': e['n'], 'today': e.get('dn', 0) if e.get('d') == fr_day() else 0, 'cap': per, 'min': co_min(c['k']), 'ppl': c['n'], 'n': len(top),
            'top': [{'id': i, 'name': rows[i]['name'], 'lv': rows[i]['lv'], 'sp': rows[i]['sp'], 'coat': rows[i]['coat'], 'v': v} for v, i in top[:CO_TOP]],
            'prev': c.get('prev')}


GZ_EXT = ('.js', '.css', '.html', '.json')   # file tĩnh được nén gzip khi trình duyệt nhận
GZ_MIN = 512                                 # file nhỏ hơn thì gửi nguyên
GZ_CACHE = {}                                # đường dẫn -> (mtime_ns, cỡ, bản nén): nén một lần, file đổi thì nén lại
GZ_LOCK = threading.Lock()


def gz_bytes(fp, st):
    with GZ_LOCK:
        c = GZ_CACHE.get(fp)
        if c and c[0] == st.st_mtime_ns and c[1] == st.st_size:
            return c[2]
    with open(fp, 'rb') as f:
        raw = f.read()
    z = gzip.compress(raw, 6, mtime=0)
    with GZ_LOCK:
        GZ_CACHE[fp] = (st.st_mtime_ns, st.st_size, z)
    return z


def accepts_gzip(ae):
    """Accept-Encoding có gzip (hoặc *) với q khác 0."""
    for part in (ae or '').split(','):
        name, _, params = part.strip().partition(';')
        if name.strip().lower() not in ('gzip', '*'):
            continue
        q = 1.0
        for prm in params.split(';'):
            k, _, v = prm.strip().partition('=')
            if k.strip().lower() == 'q':
                try:
                    q = float(v)
                except ValueError:
                    q = 0.0
        if q > 0:
            return True
    return False


def in_root(fp):
    """Đường dẫn thật nằm trong thư mục game (chặn ổ đĩa khác như C:/..., liên kết trỏ ra ngoài)."""
    return os.path.realpath(fp).startswith(os.path.realpath(ROOT) + os.sep)


class H(SimpleHTTPRequestHandler):
    server_version = 'MeoXu'
    sys_version = ''
    protocol_version = 'HTTP/1.1'     # giữ kết nối: nhiều file trên một kết nối. Mọi phản hồi phải có Content-Length (hoặc đóng kết nối)
    timeout = 20                      # kết nối treo quá 20 giây thì đóng (chống giữ kết nối chậm), kể cả kết nối giữ mà rảnh

    def ip(self):
        a = self.client_address[0]
        if a in ('127.0.0.1', '::1'):  # đi qua đường hầm HTTPS (cloudflared...) thì lấy IP thật do đường hầm ghi
            # phần tử CUỐI của mọi tiêu đề X-Forwarded-For do chính proxy nối thêm; CF-Connecting-IP người chơi tự đặt được nên chỉ dùng khi không có X-Forwarded-For
            xff = ','.join(self.headers.get_all('X-Forwarded-For') or ())
            f = xff.split(',')[-1].strip() or (self.headers.get('CF-Connecting-IP') or '').strip()
            if f:
                return f[:64]
        return a

    def __init__(self, *a, **k):
        super().__init__(*a, directory=ROOT, **k)

    def log_message(self, fmt, *args):
        # kết nối bị đóng vì quá 20 giây không gửi gì thì chưa có self.path: trước đây dòng này ném AttributeError và in cả một trang lỗi ra cửa sổ lệnh
        if '/api/' not in (getattr(self, 'path', '') or '') or str(fmt).startswith('Request timed out'):
            return
        sys.stderr.write('%s %s\n' % (time.strftime('%H:%M:%S'), fmt % args))

    # ---- tiện ích ----
    def send_json(self, obj, code=200):
        b = json.dumps(obj, ensure_ascii=False).encode('utf-8')
        self.send_response(code)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(b)))
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(b)

    def body(self):
        try:
            n = int(self.headers.get('Content-Length') or 0)
        except ValueError:
            return None
        if n <= 0 or n > MAX_BODY:
            return None
        try:
            o = json.loads(self.rfile.read(n).decode('utf-8'))
            return o if isinstance(o, dict) else None
        except ValueError:
            return None

    def is_admin(self):
        if not self.server.akey:                          # phòng hờ: mã rỗng thì không ai là quản trị
            return False
        return hmac.compare_digest((self.headers.get('X-Admin-Key') or '').encode(), self.server.akey.encode())

    def admin_gate(self):
        """Kiểm mã quản trị, có giới hạn số lần nhập sai theo IP. Trả None nếu được vào, hoặc (mã lỗi, nội dung)."""
        k = ('afail', self.ip())
        if RATE.over(k, LIM_ADMFAIL):
            return 429, {'err': 'Nhập sai mã quản trị quá nhiều lần, đợi 15 phút rồi thử lại'}
        if self.is_admin():
            return None
        RATE.hit(k, LIM_ADMFAIL)
        return 403, {'err': 'Sai mã quản trị'}

    def end_headers(self):
        if not self.path.startswith('/api/'):
            self.send_header('Cache-Control', 'no-cache')   # file game: luôn hỏi lại máy chủ, khỏi phải Ctrl+F5 sau khi cập nhật
        for k, v in SEC_HEADERS:
            self.send_header(k, v)
        super().end_headers()

    def list_directory(self, path):   # không bao giờ liệt kê thư mục
        self.send_error(404)
        return None

    # ---- file tĩnh: chỉ phục vụ đúng các file của game (danh sách cho phép), không lộ data/, tools/, docs/, .git, mã nguồn máy chủ ----
    def blocked(self):
        rel = unquote(urlparse(self.path).path).lstrip('/')
        if '\\' in rel or '\x00' in rel or ':' in rel or any(x in ('..', '.') or x.startswith('.') for x in rel.split('/')):
            return True
        if rel in STATIC_FILES:
            return False
        fp = os.path.join(ROOT, *rel.split('/'))
        return not (rel.startswith(STATIC_DIRS) and in_root(fp) and os.path.isfile(fp))

    def do_GET(self):
        u = urlparse(self.path)
        if u.path.startswith('/api/'):
            if not RATE.hit(('api', self.ip()), LIM_API):
                return self.send_json({'err': 'Gửi yêu cầu quá nhanh, đợi một chút'}, 429)
            try:
                return self.api_get(u.path[5:], parse_qs(u.query))
            except PBusy:
                return self.send_json({'err': 'busy'}, 503)
        if self.blocked():
            return self.send_error(404)
        self.static(True)

    def do_HEAD(self):
        if self.path.startswith('/api/') or self.blocked():
            return self.send_error(404)
        self.static(False)

    def static(self, body):
        """File tĩnh (đã qua danh sách cho phép): ETag theo mtime + cỡ, 304 khi If-None-Match khớp, gzip cho js/css/html/json."""
        rel = unquote(urlparse(self.path).path).lstrip('/') or 'index.html'
        fp = os.path.join(ROOT, *rel.split('/'))
        if not in_root(fp):
            return self.send_error(404)
        try:
            st = os.stat(fp)
        except OSError:
            return self.send_error(404)
        if not os.path.isfile(fp):
            return self.send_error(404)
        comp = rel.lower().endswith(GZ_EXT) and st.st_size >= GZ_MIN and accepts_gzip(self.headers.get('Accept-Encoding'))
        tag = '"%x-%x%s"' % (st.st_mtime_ns, st.st_size, '-gz' if comp else '')
        vary = rel.lower().endswith(GZ_EXT)
        inm = self.headers.get('If-None-Match')
        if inm and (inm.strip() == '*' or tag in [(t.strip()[2:] if t.strip().startswith('W/') else t.strip()) for t in inm.split(',')]):
            self.send_response(304)
            self.send_header('ETag', tag)
            if vary:
                self.send_header('Vary', 'Accept-Encoding')
            self.end_headers()
            return
        ext = os.path.splitext(fp)[1].lower()
        ctype = AUDIO_MIME.get(ext) or ('font/woff2' if ext == '.woff2' else self.guess_type(fp))   # font nhúng css/fonts/*.woff2
        if ext in AUDIO_MIME and not comp:
            # nhạc: trình duyệt tải từng đoạn (Range) để tua và lặp lại bài; chỉ đọc đúng đoạn cần gửi
            rng = self.headers.get('Range', '')
            m = re.match(r'^bytes=(\d*)-(\d*)$', rng.strip())
            if m and (m.group(1) or m.group(2)):
                n = st.st_size
                if m.group(1):
                    a = int(m.group(1))
                    b = min(int(m.group(2)), n - 1) if m.group(2) else n - 1
                else:
                    a, b = max(0, n - int(m.group(2))), n - 1
                if a >= n or a > b:
                    self.send_response(416)
                    self.send_header('Content-Range', 'bytes */%d' % n)
                    self.send_header('Content-Length', '0')
                    self.end_headers()
                    return
                try:
                    with open(fp, 'rb') as f:
                        f.seek(a)
                        part = f.read(b - a + 1)
                except OSError:
                    return self.send_error(404)
                self.send_response(206)
                self.send_header('Content-Type', ctype)
                self.send_header('Content-Range', 'bytes %d-%d/%d' % (a, b, n))
                self.send_header('Content-Length', str(len(part)))
                self.send_header('Accept-Ranges', 'bytes')
                self.send_header('ETag', tag)
                self.end_headers()
                if body:
                    self.wfile.write(part)
                return
        try:
            if comp:
                data = gz_bytes(fp, st)
            else:
                with open(fp, 'rb') as f:
                    data = f.read()
        except OSError:
            return self.send_error(404)
        self.send_response(200)
        self.send_header('Content-Type', ctype)
        if ext in AUDIO_MIME:
            self.send_header('Accept-Ranges', 'bytes')
        self.send_header('Content-Length', str(len(data)))
        self.send_header('ETag', tag)
        self.send_header('Last-Modified', self.date_time_string(int(st.st_mtime)))
        if comp:
            self.send_header('Content-Encoding', 'gzip')
        if vary:
            self.send_header('Vary', 'Accept-Encoding')
        self.end_headers()
        if body:
            self.wfile.write(data)

    def do_POST(self):
        u = urlparse(self.path)
        if not u.path.startswith('/api/'):
            return self.send_error(404)
        if not RATE.hit(('api', self.ip()), LIM_API):
            self.close_connection = True   # thân yêu cầu chưa đọc: đóng kết nối để phần còn lại không bị hiểu là yêu cầu kế tiếp
            return self.send_json({'err': 'Gửi yêu cầu quá nhanh, đợi một chút'}, 429)
        b = self.body()
        if b is None:
            self.close_connection = True   # có thể còn thân yêu cầu chưa đọc (quá lớn, độ dài sai)
            return self.send_json({'err': 'Dữ liệu gửi lên không hợp lệ'}, 400)
        try:
            self.api_post(u.path[5:], b)
        except PBusy:                      # hồ sơ tạm không đọc được: báo bận (không phải 404), máy người chơi sẽ thử lại
            self.send_json({'err': 'busy'}, 503)

    # ---- API ----
    def api_get(self, ep, q):
        if ep == 'ping':                     # kèm hạt giống thời tiết và giờ máy chủ: mọi người chơi cùng một trời
            return self.send_json({'ok': 1, 'app': 'meoxu', 'wx': {'seed': self.server.wxseed, 't': int(time.time() * 1000)}})
        if ep == 'push/key':                # khóa công khai để trình duyệt đăng ký nhận thông báo đẩy
            return self.send_json({'ok': 1, 'key': self.server.vapid['pub']})
        if not ep.startswith('admin/'):
            return self.send_json({'err': 'Không tìm thấy'}, 404)
        g = self.admin_gate()
        if g:
            return self.send_json(g[1], g[0])
        with LOCK:
            if ep == 'admin/check':
                return self.send_json({'ok': 1})
            if ep == 'admin/players':
                return self.send_json({'ok': 1, 'now': now(), 'players': [public(p) for p in pall()]})
            if ep == 'admin/player':
                p = pload((q.get('id') or [''])[0])
                return self.send_json({'ok': 1, 'now': now(), 'player': public(p, True)} if p else {'err': 'Không tìm thấy người chơi'}, 200 if p else 404)
        self.send_json({'err': 'Không tìm thấy'}, 404)

    def api_post(self, ep, b):
        if ep == 'sync':
            return self.sync(b)
        with LOCK:
            if ep == 'join':
                if not RATE.hit(('join', self.ip()), LIM_JOIN):
                    return self.send_json({'err': 'Đã tạo quá nhiều hồ sơ từ máy này, thử lại sau'}, 429)
                pv = b.get('pv')
                if not isinstance(pv, int) or isinstance(pv, bool) or pv < 1:
                    return self.send_json({'err': 'Cần đồng ý chính sách quyền riêng tư'}, 400)
                p = {'id': secrets.token_hex(6), 'tok': secrets.token_hex(16), 'name': clean_name(b.get('name')), 'created': now(), 'last': now(),
                     'consent': {'v': pv, 't': now()},   # bằng chứng đồng ý (Nghị định 356/2025 Điều 6)
                     'play': 0, 'cn': 0, 'nn': 0, 'cmds': [], 'log': [], 'sum': None, 'save': None}
                psave(p)
                return self.send_json({'ok': 1, 'id': p['id'], 'tok': p['tok'], 'name': p['name']})
            if ep.startswith('xfer/'):
                return self.xfer(ep[5:], b)
            if ep.startswith('push/'):
                return self.push_api(ep[5:], b)
            if ep.startswith('friend/'):
                return self.friend(ep[7:], b)
            if not ep.startswith('admin/'):
                return self.send_json({'err': 'Không tìm thấy'}, 404)
            g = self.admin_gate()
            if g:
                return self.send_json(g[1], g[0])
            if ep == 'admin/cmd':
                return self.admin_cmd(b)
            p = pload(str(b.get('id') or ''))
            if not p:
                return self.send_json({'err': 'Không tìm thấy người chơi'}, 404)
            if ep == 'admin/rename':
                old = p['name']
                p['name'] = clean_name(b.get('name'))
                log(p, 'Quản trị đổi tên: %s → %s' % (old, p['name']))
                psave(p)
                FR_C['t'] = 0
                return self.send_json({'ok': 1})
            if ep == 'admin/uncmd':        # hủy các lệnh còn chờ
                n = len(p.get('cmds', []))
                p['cmds'] = []
                p.pop('gift', None)
                log(p, 'Quản trị hủy %d lệnh đang chờ' % n)
                psave(p)
                return self.send_json({'ok': 1, 'n': n})
            if ep == 'admin/trust':         # tin tưởng người chơi: bỏ kiểm tra chống gian lận (vẫn ghi nhận lượt gacha)
                p['trust'] = bool(b.get('on'))
                log(p, 'Quản trị ' + ('bỏ kiểm tra chống gian lận' if p['trust'] else 'bật lại kiểm tra chống gian lận'))
                psave(p)
                return self.send_json({'ok': 1})
            if ep == 'admin/xfer':          # người chơi mất máy cũ, không có mã khôi phục: quản trị viên cấp mã chuyển máy
                if not p.get('save'):
                    return self.send_json({'err': 'Người chơi này chưa có bản lưu trên máy chủ'}, 400)
                code = xf_code(8)
                p['xf'] = {'h': xf_hash(code), 'e': now() + XF_TTL}
                log(p, 'Quản trị viên tạo mã chuyển máy')
                psave(p)
                return self.send_json({'ok': 1, 'code': code, 'exp': p['xf']['e'], 'now': now()})
            if ep == 'admin/friend':        # thử tính năng thăm nhà: xóa ngày thăm hôm nay, hoặc tặng tem thử
                fr = fr_of(p)
                if b.get('op') == 'reset':
                    fr['vd'] = {}
                    fr['hd'], fr['hn'] = '', 0
                elif b.get('op') == 'stamps':
                    tm = fr.setdefault('tm', {})
                    for i in range(5):
                        k = 'thu%d' % i
                        tm.setdefault(k, {'n': 0, 'nm': 'Nhà thử %d' % (i + 1), 'sp': '', 'coat': ''})['n'] += 1
                elif b.get('op') == 'coop':     # thử việc chung: góp thêm một mức cho người này (không tính trần ngày)
                    c = co_get()
                    co_put(c, p['id'], CO_KIND[c['k']][1])
                    co_save()
                elif b.get('op') == 'coopend':  # thử việc chung: sang việc của tuần kế tiếp ngay
                    co_get()['sh'] += 1
                    co_get()
                else:
                    return self.send_json({'err': 'Lệnh không hợp lệ'}, 400)
                log(p, 'Quản trị ' + {'reset': 'đặt lại ngày thăm nhà bạn', 'stamps': 'tặng 5 tem thử', 'coop': 'góp thử vào việc chung', 'coopend': 'kết thúc sớm tuần việc chung'}[b['op']])
                psave(p)
                return self.send_json({'ok': 1})
            if ep == 'admin/delete':
                for e in p.get('subs', []):
                    EP_OF.pop(e, None)
                PLAN_AT.pop(p['id'], None)
                FROM_BAK.discard(p['id'])
                for f in (ppath(p['id']), ppath(p['id']) + '.bak'):
                    if os.path.exists(f):
                        os.remove(f)
                c = co_get()
                if [k for k in ('who', 'due') if c[k].pop(p['id'], None)]:   # phần đã góp vẫn tính cho cả nhóm
                    co_save()
                FR_C['t'] = 0
                return self.send_json({'ok': 1})
        self.send_json({'err': 'Không tìm thấy'}, 404)

    def sync(self, b):
        pid = str(b.get('id') or '')
        tok = b.get('tok')
        cn = b.get('cn') if isinstance(b.get('cn'), int) and not isinstance(b.get('cn'), bool) else 0
        raw = b.get('save')
        sv = None
        if isinstance(raw, str) and raw:
            try:
                sv = json.loads(raw)
            except ValueError:
                sv = None
        req = None
        snap = None
        with LOCK:
            p = pload(pid)
            if not p:
                return self.send_json({'err': 'gone'}, 404)
            k = tok_check(p, tok)
            if k:
                return self.tok_fail(p, k)
            t = now()
            done = [c for c in p.get('cmds', []) if c['n'] <= cn]
            if isinstance(sv, dict) and JUDGE.on:
                req = self.verdict_req(p, sv, done, t)
                snap = (p.get('jt', 0), p.get('rqack', 0), p.get('save'), [c['n'] for c in p.get('cmds', [])])
            else:
                return self._sync_commit(p, b, sv, raw, done, cn, t, None)
        # chạy trọng tài ngoài LOCK để không chặn các yêu cầu API khác và vòng đẩy thông báo
        r = JUDGE.call(req)
        if r is None or r.get('err'):
            if r:
                sys.stderr.write('%s\n' % r.get('why'))
            v = {'busy': 1}
        else:
            v = r
        with LOCK:
            p = pload(pid)
            if not p:
                return self.send_json({'err': 'gone'}, 404)
            k = tok_check(p, tok)
            if k:
                return self.tok_fail(p, k)
            cur_snap = (p.get('jt', 0), p.get('rqack', 0), p.get('save'), [c['n'] for c in p.get('cmds', [])])
            if cur_snap != snap:
                return self.send_json({'ok': 1, 'busy': 1, 'name': p['name'], 'rc': (p.get('rc') or {}).get('t', 0), 'cmds': p.get('cmds', [])})
            done = [c for c in p.get('cmds', []) if c['n'] <= cn]
            return self._sync_commit(p, b, sv, raw, done, cn, t, v)

    def _sync_commit(self, p, b, sv, raw, done, cn, t, v):
        gap = t - p.get('last', t)
        if 0 < gap <= 120:
            p['play'] = p.get('play', 0) + gap          # thời gian chơi: cộng dồn khoảng giữa các lần đồng bộ liền nhau
        p['last'] = t
        p['ip'] = self.ip()
        p['ua'] = (self.headers.get('User-Agent') or '')[:160]
        # lệnh đã áp dụng ở máy người chơi (số thứ tự <= cn): chỉ bỏ khỏi hàng chờ khi bản lưu mang chúng được chấp nhận,
        # bản lưu bị từ chối hoặc thiếu bản lưu thì không xóa lệnh (tránh né lệnh đặt lại / trừ xu của quản trị viên)
        rest = [c for c in p.get('cmds', []) if c['n'] > cn]
        out = {'ok': 1, 'name': p['name'], 'rc': (p.get('rc') or {}).get('t', 0)}
        dirty = False                             # việc chung có thay đổi cần ghi
        global CO
        co0 = copy.deepcopy(CO)                   # hồ sơ ghi lỗi thì trả việc chung về như cũ, kẻo lần sau góp lại hai lần hoặc mất quà
        if isinstance(sv, dict):
            if v is None:
                v = self.verdict_basic(p, sv)
            if v.get('ok'):
                if 'used' in v:
                    p['rq'] = p.get('rq', [])[v['used']:]
                    p['rqack'] = v['ack']
                    p['gpity'] = v['pity']
                if v.get('budget') is not None:
                    p['bud'] = v['budget']
                p['jt'] = t
                p['cmds'] = rest
                p['gift'] = p.get('gift', 0) + sum(c.get('amt', 0) for c in done if c['type'] == 'coins')   # quà xu không tính là tăng bất thường
                new = summarize(sv)
                diff_log(p, p.get('sum'), new)
                p['sum'] = new
                try:
                    dirty = co_add(p, fr_load(p), sv)
                except (PBusy, OSError) as e:             # việc chung lỗi thì bỏ qua, không được làm hỏng việc lưu tiến độ
                    sys.stderr.write('Việc chung: %r\n' % e)
                p['save'] = raw
            elif v.get('busy'):
                out['busy'] = 1
            elif v.get('ob'):                     # bản gốc máy chủ đang giữ cũng không hợp lệ: trả nó về thì máy người chơi tải lại mãi
                out['why'] = v.get('why', '')
                log(p, 'Từ chối bản lưu (bản gốc trên máy chủ cũng không hợp lệ, không khôi phục): ' + v.get('why', ''), True)
            elif v.get('fresh') or not p.get('save'):
                out['fresh'] = 1
                out['why'] = v.get('why', '')
                log(p, 'Từ chối bản lưu, yêu cầu chơi lại từ đầu: ' + v.get('why', ''), True)
            else:
                out['restore'] = p['save']
                out['why'] = v.get('why', '')
                if not v.get('restore'):          # bản lưu cũ hơn (xóa dữ liệu trình duyệt...) chỉ là khôi phục, không phải gian lận
                    p['rej'] = p.get('rej', 0) + 1
                log(p, ('Khôi phục bản lưu: ' if v.get('restore') else 'Từ chối bản lưu, trả về bản trước: ') + v.get('why', ''), not v.get('restore'))
        if 'plan' in b:
            set_plan(p, b.get('plan'))
        if JUDGE.on:                              # phát thêm lượt gacha cho đủ hàng
            rq = p.setdefault('rq', [])
            while len(rq) < RQ_N:
                p['rqn'] = p.get('rqn', 0) + 1
                rq.append({'q': p['rqn'], 's': secrets.randbits(32)})
            out.update(rq=rq, ack=p.get('rqack', 0), pity=p.get('gpity', 0))
        try:
            dirty = co_due(p) or dirty
        except (PBusy, OSError) as e:
            sys.stderr.write('Việc chung: %r\n' % e)
        out['cmds'] = p['cmds']
        try:
            psave(p)
        except Exception:
            CO = co0
            raise
        if dirty:
            try:
                co_save()
            except OSError as e:                  # còn trong bộ nhớ, lần góp sau ghi lại
                sys.stderr.write('Việc chung: %r\n' % e)
        self.send_json(out)

    def tok_fail(self, p, k):
        if k == 'moved':
            return self.send_json({'err': 'moved', 'name': p['name'], 'at': p.get('mvat', 0)}, 409)
        return self.send_json({'err': 'Không nhận ra hồ sơ của bạn trên máy chủ, hãy tải lại game'}, 403)

    def xfer(self, ep, b):
        """Chuyển tiến độ sang máy khác. Máy mới chỉ nhận bản lưu hợp lệ mà máy chủ đang giữ (đã qua trọng tài), không bao giờ nhận
        file từ người chơi. Nhận xong thì máy chủ cấp khóa mới cho máy mới và hủy khóa của máy cũ: mỗi lúc chỉ một máy chơi được."""
        if ep == 'use':
            ip = self.ip()
            if RATE.over(('xfail', ip), LIM_XFAIL) or RATE.over(('xfail', '*'), LIM_XFAIL_ALL):
                return self.send_json({'err': 'Nhập sai mã quá nhiều lần, đợi 15 phút rồi thử lại'}, 429)
            h, t = xf_hash(b.get('code')), now()
            hit, kind = None, ''
            if h:
                for q in pall():
                    xu = q.get('xfu') or {}           # mã vừa dùng: máy mới mất câu trả lời thì nhập lại được trong 2 phút, nhận lại đúng khóa đã cấp
                    if xu.get('h') and hmac.compare_digest(xu['h'], h) and xu.get('e', 0) > t:
                        hit, kind = q, 'again'
                        break
                    xf = q.get('xf') or {}
                    if xf.get('h') and hmac.compare_digest(xf['h'], h) and xf.get('e', 0) > t:
                        hit, kind = q, 'xf'
                        break
                    rc = q.get('rc') or {}
                    if rc.get('h') and hmac.compare_digest(rc['h'], h):
                        hit, kind = q, 'rc'
                        break
            if not hit or not hit.get('save'):
                RATE.hit(('xfail', ip), LIM_XFAIL)
                RATE.hit(('xfail', '*'), LIM_XFAIL_ALL)
                return self.send_json({'err': 'Mã không đúng hoặc đã hết hạn'}, 400)
            p = hit
            if kind == 'again':
                return self.send_json({'ok': 1, 'id': p['id'], 'tok': p['tok'], 'name': p['name'], 'save': p['save'], 'rc': bool(p['xfu'].get('rc'))})
            p['xfu'] = {'h': h, 'e': t + XF_AGAIN, 'rc': 1 if kind == 'rc' else 0}
            p.pop(kind, None)                      # mã nào cũng chỉ dùng được một lần
            p.pop('xf', None)                      # dùng mã khôi phục cũng hủy luôn mã chuyển máy đang treo của máy cũ
            p['oldtok'] = (p.get('oldtok', []) + [tok_hash(p['tok'])])[-8:]
            p['tok'] = secrets.token_hex(16)
            p['mvat'] = t
            for e in p.get('subs', []):            # thông báo đẩy không còn gửi tới máy cũ
                EP_OF.pop(e, None)
            p['subs'] = []
            log(p, 'Chuyển sang máy khác bằng %s (IP %s)' % ('mã khôi phục' if kind == 'rc' else 'mã chuyển máy', ip))
            psave(p)
            return self.send_json({'ok': 1, 'id': p['id'], 'tok': p['tok'], 'name': p['name'], 'save': p['save'], 'rc': kind == 'rc'})
        p = pload(str(b.get('id') or ''))
        k = tok_check(p, b.get('tok')) if p else 'bad'
        if k:
            return self.tok_fail(p, k)
        if ep in ('new', 'rec') and not RATE.hit(('xnew', p['id']), LIM_XNEW):
            return self.send_json({'err': 'Đã tạo mã quá nhiều lần, thử lại sau một giờ'}, 429)
        if ep == 'new':                            # mã chuyển máy: 8 ký tự, 10 phút, một lần
            if not p.get('save'):
                return self.send_json({'err': 'Máy chủ chưa có tiến độ của bạn, đợi vài giây rồi thử lại'}, 400)
            code = xf_code(8)
            p['xf'] = {'h': xf_hash(code), 'e': now() + XF_TTL}
            log(p, 'Tạo mã chuyển máy')
            psave(p)
            return self.send_json({'ok': 1, 'code': code, 'exp': p['xf']['e'], 'now': now(), 'sum': {x: (p.get('sum') or {}).get(x, 0) for x in ('level', 'coins', 'tickets', 'ncat')}})
        if ep == 'cancel':
            p.pop('xf', None)
            psave(p)
            return self.send_json({'ok': 1})
        if ep == 'rec':                            # mã khôi phục: 12 ký tự, không hết hạn, dùng một lần; tạo mã mới thì mã cũ mất hiệu lực
            code = xf_code(12)
            p['rc'] = {'h': xf_hash(code), 't': now()}
            log(p, 'Tạo mã khôi phục mới')
            psave(p)
            return self.send_json({'ok': 1, 'code': code, 't': p['rc']['t']})
        self.send_json({'err': 'Không tìm thấy'}, 404)

    def verdict_basic(self, p, sv):
        trust = self.is_admin() or bool(p.get('trust'))
        if (sv.get('adm') or {}).get('inf') and not trust:
            old = fr_load(p) or {}
            return {'ok': 0, 'why': 'Đang bật xu vô hạn', 'ob': 1 if isinstance(old.get('adm'), dict) and old['adm'].get('inf') else 0}
        return {'ok': 1}

    def verdict_req(self, p, sv, done, t):
        """Chuẩn bị gói gửi trọng tài (gọi bên trong LOCK)."""
        reset = any(c['type'] == 'reset' for c in done)
        first = reset or not p.get('save')
        trust = self.is_admin() or bool(p.get('trust'))
        try:
            old = None if first else json.loads(p['save'])
        except ValueError:
            old, first = None, True
        if 'gpity' not in p:                      # hồ sơ có từ trước khi có trọng tài: lấy bảo hiểm gacha từ bản lưu cũ
            try:
                p['gpity'] = max(0, min(int((old or {}).get('pity') or 0), 50)) + 100 * max(0, min(int((old or {}).get('pity5') or 0), 40))
            except (TypeError, ValueError):
                p['gpity'] = 0
        gift = {'coins': sum(c.get('amt', 0) for c in done if c['type'] == 'coins'),
                'tickets': sum(c.get('amt', 0) for c in done if c['type'] == 'tickets'),
                'cats': [{'sp': c.get('sp'), 'star': c.get('star') or 0} for c in done if c['type'] == 'cat']}
        return {'old': old, 'neu': sv, 'dt': max(0, t - p.get('jt', t)), 'issued': list(p.get('rq', [])), 'ack': p.get('rqack', 0),
                'pity': p.get('gpity', 0), 'gift': gift, 'first': first, 'trust': trust, 'budget': p.get('bud')}

    def push_api(self, ep, b):
        if ep == 'pull':                    # service worker vừa nhận một thông báo đẩy, hỏi nội dung cần hiện
            p = pload(EP_OF.get(str(b.get('endpoint') or ''), ''))
            m = (p or {}).get('pmsg')
            return self.send_json({'ok': 1, 'title': m['title'], 'body': m['body']} if m else {'ok': 0})
        p = pload(str(b.get('id') or ''))
        k = tok_check(p, b.get('tok')) if p else 'bad'
        if k:
            return self.tok_fail(p, k)
        e = str(b.get('endpoint') or '')
        if ep == 'sub':                     # trình duyệt của người chơi đăng ký nhận đẩy (giữ 3 đăng ký gần nhất)
            if not push_host_ok(e):
                return self.send_json({'err': 'Trình duyệt này không nhận được thông báo'}, 400)
            old_subs = [x for x in p.get('subs', []) if x != e]
            kept = (old_subs + [e])[-3:]
            for dropped in old_subs:
                if dropped not in kept:
                    EP_OF.pop(dropped, None)
            p['subs'] = kept
            EP_OF[e] = p['id']
        elif ep == 'unsub':
            p['subs'] = [x for x in p.get('subs', []) if x != e]
            EP_OF.pop(e, None)
        elif ep == 'plan':                  # gói nhỏ game gửi lúc rời trang
            set_plan(p, b.get('plan'))
        elif ep == 'test':                  # gửi thử sau 15 giây, kể cả khi game đang mở
            if not p.get('subs'):
                return self.send_json({'err': 'Trình duyệt này chưa bật nhận thông báo'}, 400)
            p['plan'] = [x for x in (p.get('plan') or []) if not x.get('force')] + [{'t': now() + 15, 'force': 1, 'body': 'Thông báo đang hoạt động: tắt hẳn game vẫn nhận được.'}]
            PLAN_AT[p['id']] = min(x['t'] for x in p['plan'])
        else:
            return self.send_json({'err': 'Không tìm thấy'}, 404)
        psave(p)
        self.send_json({'ok': 1})

    def friend(self, ep, b):
        """Thăm nhà bạn và bảng xếp hạng. Mọi lệnh cần khóa người chơi và cấp >= FR_LV (theo bản lưu hợp lệ trên máy chủ)."""
        p = pload(str(b.get('id') or ''))
        k = tok_check(p, b.get('tok')) if p else 'bad'
        if k:
            return self.tok_fail(p, k)
        if not RATE.hit(('fr', p['id']), LIM_FR):
            return self.send_json({'err': 'Gửi yêu cầu quá nhanh, đợi một chút'}, 429)
        lv = fr_int((p.get('sum') or {}).get('level'), 1)
        if lv < FR_LV:
            return self.send_json({'err': 'lv', 'lv': lv, 'need': FR_LV}, 403)
        fr, day, t = fr_of(p), fr_day(), now()
        vd = {h: d for h, d in (fr.get('vd') or {}).items() if d == day}     # chỉ giữ ngày thăm của hôm nay
        fr['vd'] = vd
        tm = fr.setdefault('tm', {})
        if ep == 'list':
            rows = [r for r in fr_rows() if r['id'] != p['id']]
            rows.sort(key=lambda r: (-(t - r['last'] < ONLINE), r['id'] in vd, -r['lv'], r['name']))
            out = [{'id': r['id'], 'name': r['name'], 'lv': r['lv'], 'ncat': r['ncat'], 'n5': r['n5'], 'nr': r['nr'], 'sp': r['sp'], 'coat': r['coat'],
                    'online': t - r['last'] < ONLINE, 'last': r['last'], 'vis': r['id'] in vd, 'st': fr_int((tm.get(r['id']) or {}).get('n'))} for r in rows[:200]]
            return self.send_json({'ok': 1, 'now': t, 'day': day, 'players': out, 'stamps': self.fr_stamps(fr), 'guest': fr_guest_xu(lv),
                                   'host': {'n': fr_int(fr.get('vt')), 'today': fr_int(fr.get('hn')) if fr.get('hd') == day else 0, 'max': FR_HOST_MAX,
                                            'who': (fr.get('who') or [])[-12:]}})
        if ep == 'visit':
            hid = str(b.get('host') or '')
            if hid == p['id']:
                return self.send_json({'err': 'Đây là nhà của bạn'}, 400)
            h = pload(hid)
            if not h or not h.get('save'):
                return self.send_json({'err': 'Không tìm thấy nhà này'}, 404)
            home = fr_home(h)
            rew = None
            if fr.get('gd') != day:
                fr['gd'], fr['gn'] = day, 0
            gift = fr_int((h.get('sum') or {}).get('level'), 1) >= FR_LV and fr_int(fr.get('gn')) < FR_GUEST_MAX
            nr = None                             # lý do không có quà, để giao diện báo đúng: 'lv' nhà dưới cấp mở, 'max' hết lượt có quà hôm nay
            if hid not in vd and not gift:        # vẫn xem được nhà, chỉ không có quà
                vd[hid] = day
                nr = 'max' if fr_int(fr.get('gn')) >= FR_GUEST_MAX else 'lv'
            if hid not in vd:                     # lần đầu hôm nay: một tem cho khách, ít xu cho cả hai bên
                vd[hid] = day
                fr['gn'] = fr_int(fr.get('gn')) + 1
                m = fr_mascot(fr_load(h) or {})
                st = tm.setdefault(hid, {'n': 0})
                st.update(n=fr_int(st.get('n')) + 1, nm=h['name'], sp=m['sp'], coat=m['coat'], t=t)
                xu = fr_guest_xu(lv)
                fr_cmd(p, 'coins', xu, 'Ghé thăm nhà %s: +%d xu và 1 tem' % (h['name'], xu))
                fr['nv'] = fr_int(fr.get('nv')) + 1
                hr = fr_of(h)
                if hr.get('hd') != day:
                    hr['hd'], hr['hn'] = day, 0
                hx = 0
                if hr['hn'] < FR_HOST_MAX:
                    hr['hn'] += 1
                    hx = fr_host_xu(fr_int((h.get('sum') or {}).get('level'), 1))
                    fr_cmd(h, 'coins', hx, '%s ghé thăm nhà bạn: +%d xu' % (p['name'], hx))
                hr['vt'] = fr_int(hr.get('vt')) + 1
                hr['who'] = (hr.get('who') or [])[-19:] + [{'nm': p['name'], 't': t}]
                log(h, '%s ghé thăm nhà%s' % (p['name'], ' (+%d xu)' % hx if hx else ''))
                psave(h)
                log(p, 'Ghé thăm nhà %s (+%d xu, 1 tem)' % (h['name'], xu))
                rew = {'xu': xu, 'stamp': st['n']}
            psave(p)
            return self.send_json({'ok': 1, 'home': home, 'rew': rew, 'nr': nr, 'stamps': self.fr_stamps(fr)})
        if ep == 'board':
            rows = fr_rows()
            keys = [('lv', 'xp'), ('seen', 'n5'), ('n5', 'seen'), ('ach', 'lv')]
            if any(r['cup'] is not None for r in rows):
                keys.append(('cup', 'lv'))
            boards = {}
            for a, z in keys:
                src = [r for r in rows if r['cup'] is not None] if a == 'cup' else rows   # bảng cuộc thi: chỉ người đã gửi bài hôm nay
                srt = sorted(src, key=lambda r: (-(r[a] or 0), -(r[z] or 0), r['name']))
                top = [{'id': r['id'], 'name': r['name'], 'v': r[a] or 0, 'lv': r['lv'], 'sp': r['sp'], 'coat': r['coat']} for r in srt[:FR_TOP]]
                me = next((i + 1 for i, r in enumerate(srt) if r['id'] == p['id']), 0)
                boards[a] = {'top': top, 'me': me, 'mv': (srt[me - 1][a] or 0) if me else 0, 'n': len(srt)}
            return self.send_json({'ok': 1, 'boards': boards, 'at': FR_C['t'], 'every': FR_CACHE})
        if ep == 'swap':                          # đổi 5 tem lấy vé và xu
            kind = b.get('kind')
            if kind not in FR_SWAP:
                return self.send_json({'err': 'Kiểu đổi không hợp lệ'}, 400)
            have = sorted(((h, fr_int(s.get('n'))) for h, s in tm.items() if fr_int(s.get('n')) > 0), key=lambda x: -x[1])
            spend = {}
            if kind == 'set':
                if len(have) < FR_SET:
                    return self.send_json({'err': 'Cần tem của %d nhà khác nhau' % FR_SET}, 400)
                for h, n in have[:FR_SET]:
                    spend[h] = 1
            else:
                left = FR_SET
                if sum(n for h, n in have) < FR_SET:
                    return self.send_json({'err': 'Cần ít nhất %d tem' % FR_SET}, 400)
                for h, n in have:                 # dùng tem trùng nhiều nhất trước
                    u = min(n, left)
                    spend[h] = u
                    left -= u
                    if not left:
                        break
            for h, u in spend.items():
                tm[h]['n'] = fr_int(tm[h].get('n')) - u
            r = FR_SWAP[kind]
            fr_cmd(p, 'coins', r['xu'], 'Đổi %s: +%d xu' % (r['n'].lower(), r['xu']))
            fr_cmd(p, 'tickets', r['ve'], 'Đổi %s: +%d vé' % (r['n'].lower(), r['ve']))
            fr['sw'] = fr_int(fr.get('sw')) + 1
            log(p, 'Đổi %s lấy %d xu, %d vé' % (r['n'].lower(), r['xu'], r['ve']))
            psave(p)
            return self.send_json({'ok': 1, 'rew': {'xu': r['xu'], 've': r['ve']}, 'stamps': self.fr_stamps(fr)})
        if ep in ('coop', 'coop-claim'):          # việc chung hằng tuần
            if co_due(p):
                psave(p)
                co_save()
            v, rew = co_view(p), None
            if ep == 'coop-claim':
                m = fr_int(b.get('m'), -1)
                if not 0 <= m < len(CO_MARK):
                    return self.send_json({'err': 'Mốc không hợp lệ'}, 400)
                st = v['marks'][m]['s']
                if st != 'ready':
                    return self.send_json({'err': {'got': 'Bạn đã nhận quà mốc này rồi', 'lock': 'Cả nhóm chưa đạt mốc này',
                                                   'few': 'Bạn cần góp ít nhất %d để nhận' % v['min']}[st]}, 400)
                co = p.get('co') or {}
                p['co'] = {'w': v['w'], 'got': (co.get('got', []) if co.get('w') == v['w'] else []) + [m]}
                rew = co_give(p, [m], 'Việc chung đạt %d%%' % CO_MARK[m])
                psave(p)
                v = co_view(p)
            return self.send_json(dict(v, rew=rew))
        self.send_json({'err': 'Không tìm thấy'}, 404)

    @staticmethod
    def fr_stamps(fr):
        tm = fr.get('tm') or {}
        L = [{'id': h, 'nm': s.get('nm', ''), 'n': fr_int(s.get('n')), 'sp': s.get('sp', ''), 'coat': s.get('coat', '')} for h, s in tm.items()]
        L.sort(key=lambda s: (-s['n'], s['nm']))
        return {'list': L, 'total': sum(s['n'] for s in L), 'kinds': sum(1 for s in L if s['n'] > 0), 'set': FR_SET, 'swaps': fr_int(fr.get('sw')),
                'visits': fr_int(fr.get('nv')), 'rew': FR_SWAP}

    def admin_cmd(self, b):
        cmd = b.get('cmd')
        if not isinstance(cmd, dict) or cmd.get('type') not in CMD_TYPES:
            return self.send_json({'err': 'Lệnh không hợp lệ'}, 400)
        ids = b.get('ids')
        ps = pall() if ids == 'all' else [p for p in (pload(str(i)) for i in (ids or [])) if p]
        c = {'type': cmd['type']}
        if c['type'] in ('coins', 'tickets'):
            try:
                c['n'] = max(-10 ** 9, min(10 ** 9, int(cmd.get('n'))))
            except (TypeError, ValueError):
                return self.send_json({'err': 'Số lượng không hợp lệ'}, 400)
            if not c['n']:
                return self.send_json({'err': 'Số lượng phải khác 0'}, 400)
        elif c['type'] == 'cat':
            c['sp'] = str(cmd.get('sp') or '')[:40]
            c['star'] = cmd.get('star') if cmd.get('star') in (1, 2, 3, 4, 5) else 0
            c['coat'] = str(cmd.get('coat') or '')[:40]
            if not re.match(r'^[A-Za-z0-9_]+$', c['sp']):
                return self.send_json({'err': 'Chưa chọn giống mèo'}, 400)
        elif c['type'] == 'msg':
            c['text'] = re.sub(r'[\x00-\x1f]', ' ', str(cmd.get('text') or '')).strip()[:200]
            if not c['text']:
                return self.send_json({'err': 'Chưa nhập nội dung'}, 400)
        label = {'coins': lambda: 'tặng %+d xu' % c['n'], 'tickets': lambda: 'tặng %+d vé' % c['n'], 'cat': lambda: 'tặng mèo %s' % c['sp'],
                 'msg': lambda: 'gửi thông báo: ' + c['text'], 'reset': lambda: 'đặt lại toàn bộ dữ liệu'}[c['type']]()
        for p in ps:
            p['nn'] = p.get('nn', 0) + 1
            one = {k: v for k, v in c.items() if k != 'n'}
            if 'n' in c:
                one['amt'] = c['n']                      # số lượng xu/vé; trường "n" của hàng chờ là số thứ tự lệnh
            one['n'] = p['nn']
            p.setdefault('cmds', []).append(one)
            log(p, 'Quản trị ' + label)
            psave(p)
        self.send_json({'ok': 1, 'n': len(ps)})


def main():
    for st in (sys.stdout, sys.stderr):                   # cửa sổ lệnh Windows mặc định không in được tiếng Việt
        try:
            st.reconfigure(encoding='utf-8', errors='replace')
        except (AttributeError, ValueError):
            pass
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8765
    host = sys.argv[2] if len(sys.argv) > 2 else '0.0.0.0'
    srv = ThreadingHTTPServer((host, port), H)
    srv.akey = admin_key()
    if not os.path.exists(WXF):
        with open(WXF, 'w', encoding='utf-8') as f:
            f.write(str(secrets.randbits(31)))
    with open(WXF, encoding='utf-8') as f:
        srv.wxseed = int(f.read().strip() or 1)
    srv.vapid = vapid()
    for p in pall():                                      # dựng lại bảng tra thông báo đẩy từ các hồ sơ đã lưu
        for e in p.get('subs', []):
            EP_OF[e] = p['id']
        if p.get('plan'):
            PLAN_AT[p['id']] = min(e['t'] for e in p['plan'])
    threading.Thread(target=push_loop, args=(srv.vapid,), daemon=True).start()
    print('Mèo Xu đang chạy ở cổng %d. Máy này vào: http://localhost:%d' % (port, port))
    print('Máy khác trong mạng vào bằng http://<địa chỉ IP máy này>:%d' % port)
    print('Mã quản trị (nhập khi mở bảng Admin): %s   (lưu ở data/admin_key.txt)' % srv.akey)
    if JUDGE.on:
        try:
            with JUDGE.lk:
                JUDGE._start()
            print('Chống gian lận: đang bật (trọng tài tools/guard.js chạy bằng %s).' % JUDGE.node)
        except Exception as e:
            print('CẢNH BÁO: trọng tài chống gian lận không khởi động được (%s). Bản lưu sẽ được kiểm lại ở lần đồng bộ sau.' % e)
    else:
        print('CẢNH BÁO: không tìm thấy Node.js nên chỉ kiểm tra chống gian lận cơ bản. Cài Node (nodejs.org) để bật đầy đủ.')
    print('Cài ứng dụng và thông báo đẩy chỉ chạy khi mở game bằng localhost hoặc HTTPS (địa chỉ http://<IP> thì trình duyệt không cho).')
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        print('\nĐã dừng.')


if __name__ == '__main__':
    main()
