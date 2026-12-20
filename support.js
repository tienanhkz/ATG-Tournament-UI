/*
 * support.js: bộ chạy nhỏ để các trang thiết kế (định dạng .dc.html) chạy độc lập,
 * không cần canvas. Hỗ trợ: {{hole}}, <sc-for>, <sc-if>, onClick="{{fn}}",
 * <helmet>, class Component extends DCLogic với state / setState.
 */
(function () {
  const hide = document.createElement('style');
  hide.textContent = 'x-dc{display:none}';
  document.head.appendChild(hide);

  class DCLogic {
    constructor(props) { this.props = props || {}; this.state = {}; }
    setState(patch) {
      const p = typeof patch === 'function' ? patch(this.state, this.props) : patch;
      this.state = Object.assign({}, this.state, p);
      this.__schedule && this.__schedule();
    }
    forceUpdate() { this.__schedule && this.__schedule(); }
  }
  window.DCLogic = DCLogic;

  const WHOLE = /^\{\{\s*([^}]+?)\s*\}\}$/;
  const ANY = /\{\{\s*([^}]+?)\s*\}\}/g;

  function lookup(path, scope) {
    if (path === 'true') return true;
    if (path === 'false') return false;
    if (path === 'null') return null;
    if (/^-?\d+(\.\d+)?$/.test(path)) return Number(path);
    if (/^(['"]).*\1$/.test(path)) return path.slice(1, -1);
    let v = scope;
    for (const k of path.split('.')) { if (v == null) return undefined; v = v[k]; }
    return v;
  }
  function interp(str, scope) {
    const m = str.match(WHOLE);
    if (m) return lookup(m[1], scope);
    return str.replace(ANY, (_, p) => { const v = lookup(p, scope); return v == null ? '' : String(v); });
  }

  function render(node, scope, parent) {
    if (node.nodeType === 3) { parent.appendChild(document.createTextNode(interp(node.nodeValue, scope))); return; }
    if (node.nodeType !== 1) return;
    const tag = node.localName;
    if (tag === 'helmet') return;
    if (tag === 'sc-for') {
      const list = interp(node.getAttribute('list') || '', scope) || [];
      const as = node.getAttribute('as') || 'item';
      Array.from(list).forEach((item, i) => {
        const s = Object.assign(Object.create(scope), { [as]: item, $index: i });
        node.childNodes.forEach(c => render(c, s, parent));
      });
      return;
    }
    if (tag === 'sc-if') {
      if (interp(node.getAttribute('value') || '', scope)) node.childNodes.forEach(c => render(c, scope, parent));
      return;
    }
    const el = document.createElementNS(node.namespaceURI, node.localName);
    for (const a of Array.from(node.attributes)) {
      const name = a.name;
      if (name.startsWith('hint-')) continue;
      if (/^on[a-z]+$/.test(name) && WHOLE.test(a.value)) {
        const fn = interp(a.value, scope);
        if (typeof fn === 'function') el.addEventListener(name.slice(2), fn);
        continue;
      }
      const v = interp(a.value, scope);
      if (v === false || v == null) continue;
      el.setAttribute(name, String(v));
    }
    node.childNodes.forEach(c => render(c, scope, el));
    if (tag === 'input' && el.hasAttribute('value')) el.value = el.getAttribute('value');
    parent.appendChild(el);
  }

  function boot() {
    const tpl = document.querySelector('x-dc');
    const script = document.querySelector('script[data-dc-script]');
    if (!tpl || !script) return;
    const helmet = tpl.querySelector('helmet');
    if (helmet) Array.from(helmet.children).forEach(c => document.head.appendChild(c.cloneNode(true)));

    const props = {};
    try {
      const decl = JSON.parse(script.getAttribute('data-props') || '{}');
      for (const k in decl) if (k[0] !== '$' && decl[k] && 'default' in decl[k]) props[k] = decl[k].default;
    } catch (e) { console.warn('data-props không đọc được', e); }
    // Ghi đè từ đường link, ví dụ overlay/series.html?results=BBAAA&countdown=300
    new URLSearchParams(location.search).forEach((v, k) => {
      props[k] = v === 'true' ? true : v === 'false' ? false : (v !== '' && !isNaN(v) ? Number(v) : v);
    });

    const Component = new Function('DCLogic', script.textContent + '\nreturn Component;')(DCLogic);
    const comp = new Component(props);
    comp.props = props;

    const mount = document.createElement('div');
    mount.id = 'dc-root';
    tpl.after(mount);

    let queued = false;
    const draw = () => {
      queued = false;
      const vals = comp.renderVals ? comp.renderVals() : {};
      const frag = document.createDocumentFragment();
      tpl.childNodes.forEach(c => render(c, vals, frag));
      const y = window.scrollY;
      const typed = Array.from(mount.querySelectorAll('input,textarea'), i => i.value);
      mount.replaceChildren(frag);
      const fresh = mount.querySelectorAll('input,textarea');
      if (typed.length === fresh.length) fresh.forEach((i, k) => { i.value = typed[k]; });
      window.scrollTo(0, y);
    };
    comp.__schedule = () => { if (!queued) { queued = true; setTimeout(draw, 0); } };
    draw();
    comp.componentDidMount && comp.componentDidMount();
  }

  const start = () => Promise.resolve(window.DC_BEFORE_BOOT).then(boot, boot);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
