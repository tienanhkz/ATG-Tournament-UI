/*
 * live.js: dữ liệu trận dùng chung giữa trang điều khiển (control.html) và các overlay.
 * Không cần máy chủ: lưu ở localStorage, báo thay đổi qua BroadcastChannel + sự kiện storage.
 * Chạy được khi control.html và overlay mở trong cùng một trình duyệt, kể cả OBS
 * (control.html làm Custom Browser Dock, overlay làm Browser Source).
 */
(function () {
  const KEY = 'atg-live-v1';
  const base = document.currentScript.src.replace(/live\.js[^/]*$/, '');
  const ch = 'BroadcastChannel' in window ? new BroadcastChannel(KEY) : null;
  const subs = new Set();
  let state = null;

  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } };
  const loadDefault = () => fetch(base + 'data/default.json', { cache: 'no-store' }).then(r => r.json());
  const emit = () => subs.forEach(f => f(state));

  const ready = Promise.resolve(read() || loadDefault()).then(s => { state = s; return s; });

  if (ch) ch.onmessage = e => { state = e.data; emit(); };
  window.addEventListener('storage', e => {
    if (e.key === KEY && e.newValue) { state = JSON.parse(e.newValue); emit(); }
  });

  window.ATGLive = {
    KEY, ready,
    get: () => state,
    set(next) {
      state = next;
      localStorage.setItem(KEY, JSON.stringify(next));
      if (ch) ch.postMessage(next);
      emit();
    },
    subscribe(f) { subs.add(f); return () => subs.delete(f); },
    reset() { localStorage.removeItem(KEY); return loadDefault().then(s => this.set(s)); },
    // Số liệu tính sẵn cho overlay
    calc(s) {
      const res = String(s.match.results || '').toUpperCase().replace(/[^AB]/g, '');
      const need = Math.ceil((s.match.bo || 7) / 2);
      const wins = { A: (res.match(/A/g) || []).length, B: (res.match(/B/g) || []).length };
      const dots = (n) => Array.from({ length: need }, (_, i) => i < n);
      const sum = (side, f) => s.teams[side].players.reduce((t, p) => t + (Number(p[f]) || 0), 0);
      const kda = (side) => sum(side, 'k') + '/' + sum(side, 'd') + '/' + sum(side, 'a');
      return { res, need, wins, dotsA: dots(wins.A), dotsB: dots(wins.B), kdaA: kda('A'), kdaB: kda('B'), gameNo: Math.min(res.length + 1, s.match.bo || 7) };
    },
    short: (hero) => String(hero || '?').slice(0, 2)
  };
  // support.js chờ dữ liệu xong mới vẽ trang
  window.DC_BEFORE_BOOT = ready;
})();
