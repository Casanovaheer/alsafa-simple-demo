/* Management system: page frame, menu, role switch and shared pieces. Modules register in UI.mods. */
(function () {
  const { Store, L, t, esc, icon, fmt, slot, ago, num, toast, sheet, doctor } = Q;
  const S = APP.sys;
  const root = document.getElementById('root');
  const nav = document.getElementById('side');

  // extra line icons used only here
  const EXTRA = {
    receipt: '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M8 7h8M8 11h8M8 15h5"/>',
    box: '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5M12 22V12"/>',
    alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4M12 17h.01"/>',
    chart: '<path d="M3 3v18h18"/><path d="M7 16v-4M12 16V8M17 16v-7"/>',
    crown: '<path d="m2 4 3 12h14l3-12-6 7-4-7-4 7-6-7zM5 20h14"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>',
    cpu: '<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/>',
    headset: '<path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/>',
    lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    print: '<path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
    send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
    zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>',
    wallet: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
    door: '<path d="M13 4h3a2 2 0 0 1 2 2v14M2 20h3M13 20h9M10 12v.01"/><path d="M13 4.56v16.88a.5.5 0 0 1-.68.47l-6-2.25A2 2 0 0 1 5 17.78V6.22a2 2 0 0 1 1.32-1.88l6-2.25a.5.5 0 0 1 .68.47Z"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>'
  };
  const ic = (name, cls) => EXTRA[name] ? '<svg class="i ' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + EXTRA[name] + '</svg>' : icon(name, cls);

  /* ---------- formatting ---------- */
  const money = (n, plain) => { const s = Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 2, minimumFractionDigits: 0 }); return plain ? s : '<bdi dir="ltr">' + s + '</bdi> <small class="cur">' + esc(t('x_sar')) + '</small>'; };
  const pn = x => BK.pname(x) || t('s_guest');
  const H = 3600e3, D = 864e5;
  function dayShort(key) {
    const d = BK.parseKey(key), diff = Math.round((d - BK.today()) / D);
    return (diff === 0 ? t('today') : diff === 1 ? t('tomorrow') : diff === -1 ? t('x_yesterday') : fmt(d, { weekday: 'short' })) + ' ' + fmt(d, { day: 'numeric', month: 'short' });
  }
  const dt = ts => fmt(ts, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const dOnly = ts => fmt(ts, { day: 'numeric', month: 'short' });
  const tv = vars => { const o = {}; Object.keys(vars || {}).forEach(k => { const v = vars[k]; o[k] = v && typeof v === 'object' ? L(v) : (typeof v === 'number' ? num(Math.round(v * 100) / 100) : v); }); return o; };
  const tx = (key, vars) => t(key, tv(vars));

  /* ---------- filters shared by modules ---------- */
  const state = { mod: Store.get('x_mod', 'owner'), branch: Store.get('x_branch', 'all'), period: 7 };
  const inBranch = docOrBranch => { if (state.branch === 'all') return true; const b = typeof docOrBranch === 'number' ? docOrBranch : (doctor(docOrBranch) || {}).branch; return String(b) === String(state.branch); };

  /* ---------- building blocks ---------- */
  const kpi = (label, value, o) => { o = o || {}; const tag = o.go || o.act ? 'button type="button"' : 'div'; const end = o.go || o.act ? 'button' : 'div';
    return '<' + tag + ' class="kpi x-kpi ' + (o.tone || '') + '"' + (o.go ? ' data-go="' + o.go + '"' : '') + (o.act ? ' data-act="' + o.act + '"' + (o.arg != null ? ' data-arg="' + esc(o.arg) + '"' : '') : '') + '><span class="kpi-ic">' + ic(o.ic || 'activity') + '</span><b>' + value + '</b><small>' + esc(label) + '</small>' + (o.sub ? '<span class="x-sub">' + o.sub + '</span>' : '') + '</' + end + '>'; };
  const kpis = list => '<div class="kpis x-kpis">' + list.join('') + '</div>';
  const card = (title, body, o) => { o = o || {}; return '<section class="card x-card ' + (o.cls || '') + '">' + (title ? '<div class="x-card-h"><h3>' + (o.ic ? ic(o.ic) : '') + esc(title) + (o.count != null ? ' <span class="cnt">' + o.count + '</span>' : '') + '</h3>' + (o.tools || '') + '</div>' : '') + (o.note ? '<p class="muted small x-note">' + o.note + '</p>' : '') + body + '</section>'; };
  const chip = (txt, tone) => '<span class="chip ' + (tone || 'mute') + '">' + esc(txt) + '</span>';
  const seg = (name, opts, cur) => '<div class="seg x-seg" role="tablist">' + opts.map(o => '<button type="button" role="tab" aria-selected="' + (String(o[0]) === String(cur)) + '" data-seg="' + name + '" data-v="' + esc(o[0]) + '">' + esc(o[1]) + '</button>').join('') + '</div>';
  const head = (title, sub, tools) => '<div class="x-head"><div><h1>' + esc(title) + '</h1>' + (sub ? '<p>' + esc(sub) + '</p>' : '') + '</div>' + (tools ? '<div class="x-tools">' + tools + '</div>' : '') + '</div>';
  const explain = (txt, icn) => '<p class="explain x-explain">' + ic(icn || 'zap', 'sm') + '<span>' + esc(txt) + '</span></p>';
  const empty = txt => '<p class="n-empty">' + icon('check') + esc(txt) + '</p>';
  /* table: cols = [label, ...], rows = [[cell html,...]], o.cls / o.click(rowIndex) via data-row attrs given in rows as {attrs, cells} */
  function table(cols, rows, o) {
    o = o || {};
    if (!rows.length) return empty(o.empty || t('ls_empty'));
    return '<div class="tw"><table class="x-tbl ' + (o.cls || '') + '"><thead><tr>' + cols.map(c => '<th scope="col">' + esc(c) + '</th>').join('') + '</tr></thead><tbody>' +
      rows.map(r => { const cells = Array.isArray(r) ? r : r.cells; return '<tr' + (r.attrs ? ' ' + r.attrs : '') + '>' + cells.map((c, i) => '<td data-l="' + esc(cols[i]) + '">' + c + '</td>').join('') + '</tr>'; }).join('') + '</tbody></table></div>';
  }

  /* Horizontal bars, one hue: a ranked list with the value written at the end. */
  function bars(rows, o) {
    o = o || {};
    const max = Math.max(1, ...rows.map(r => r.v));
    return '<ul class="hbars">' + rows.map(r => '<li data-tip="' + esc(r.tip || (r.label + ': ' + (o.money ? money(r.v, true) + ' ' + t('x_sar') : num(r.v)))) + '"><span class="hb-l">' + (r.pre || '') + '<span>' + esc(r.label) + '</span></span><span class="hb-t"><i style="width:' + Math.max(2, Math.round(r.v / max * 100)) + '%"></i></span><b>' + (o.money ? money(r.v, true) : r.vTxt || num(r.v)) + '</b>' + (r.sub ? '<small>' + esc(r.sub) + '</small>' : '') + '</li>').join('') + '</ul>';
  }
  /* Columns over days, one hue, rounded tops, light grid, hover value. */
  function columns(points, o) {
    o = o || {};
    const W = 640, Hh = 190, padL = 44, padB = 26, padT = 10, n = points.length;
    const max = Math.max(1, ...points.map(p => p.v));
    const step = Math.pow(10, Math.floor(Math.log10(max))), top = Math.ceil(max / step) * step;
    const bw = (W - padL - 8) / n, inner = Math.min(26, bw * 0.62);
    const y = v => padT + (Hh - padT - padB) * (1 - v / top);
    let g = '';
    [0, .5, 1].forEach(f => { const v = top * f, yy = y(v); g += '<line x1="' + padL + '" x2="' + W + '" y1="' + yy + '" y2="' + yy + '" class="gl"/><text x="' + (padL - 6) + '" y="' + (yy + 4) + '" class="ax" text-anchor="end">' + (v >= 1000 ? Math.round(v / 100) / 10 + 'k' : Math.round(v)) + '</text>'; });
    points.forEach((p, i) => {
      const x = padL + i * bw + (bw - inner) / 2, h = Math.max(0, Hh - padB - y(p.v));
      const r = Math.min(4, h);
      const path = h ? 'M' + x + ',' + (Hh - padB) + 'V' + (Hh - padB - h + r) + 'q0,-' + r + ' ' + r + ',-' + r + 'H' + (x + inner - r) + 'q' + r + ',0 ' + r + ',' + r + 'V' + (Hh - padB) + 'Z' : '';
      g += '<g class="col' + (p.hi ? ' hi' : '') + '" data-tip="' + esc(p.tip || (p.label + ': ' + num(p.v))) + '"><rect x="' + (padL + i * bw) + '" y="' + padT + '" width="' + bw + '" height="' + (Hh - padT) + '" class="hit"/>' + (path ? '<path d="' + path + '"/>' : '') + '</g>';
      if (i % Math.ceil(n / 7) === 0 || i === n - 1) g += '<text x="' + (padL + i * bw + bw / 2) + '" y="' + (Hh - 8) + '" class="ax" text-anchor="middle">' + esc(p.short || p.label) + '</text>';
    });
    const tableRows = points.map(p => '<tr><td>' + esc(p.label) + '</td><td>' + (o.money ? money(p.v, true) : num(p.v)) + '</td></tr>').join('');
    return '<figure class="cols"><svg viewBox="0 0 ' + W + ' ' + Hh + '" role="img" aria-label="' + esc(o.label || '') + '" preserveAspectRatio="none" direction="ltr">' + g + '</svg>' +
      '<details class="as-table"><summary>' + esc(t('x_as_table')) + '</summary><div class="tw"><table class="x-tbl"><tbody>' + tableRows + '</tbody></table></div></details></figure>';
  }
  // one tooltip for every chart
  const tip = document.createElement('div'); tip.className = 'x-tip'; tip.setAttribute('role', 'tooltip'); document.body.appendChild(tip);
  document.addEventListener('mousemove', e => {
    const el = e.target.closest && e.target.closest('[data-tip]');
    if (!el || !el.closest('.cols, .hbars')) { tip.classList.remove('on'); return; }
    tip.textContent = el.dataset.tip; tip.classList.add('on');
    const x = Math.min(window.innerWidth - tip.offsetWidth - 8, Math.max(8, e.clientX - tip.offsetWidth / 2));
    tip.style.transform = 'translate(' + x + 'px,' + (e.clientY - tip.offsetHeight - 12) + 'px)';
  });

  /* status chips used across modules */
  const stageChip = a => a.status === 'done' ? chip(t('x_st_done'), 'mute') : a.status === 'noshow' ? chip(t('st_noshow'), 'bad') : a.status === 'cancelled' ? chip(t('st_cancelled'), 'bad') :
    a.stage === 'in' ? chip(t('x_st_in'), 'violet') : a.stage === 'arrived' ? chip(t('x_st_arrived'), 'amber') : a.status === 'confirmed' ? chip(t('st_confirmed'), 'ok') : chip(t('st_booked'), 'teal');
  const srcIc = { whatsapp: 'chat', call: 'headset', portal: 'phoneSmall', staff: 'user', waitlist: 'repeat', system: 'zap' };
  const srcChip = by => '<span class="chip src ' + esc(by) + '">' + ic(srcIc[by] || 'user', 'sm') + esc(t('src_' + by)) + '</span>';
  const ptBtn = (phone, name) => phone ? '<button type="button" class="pt-link" data-act="file" data-arg="' + esc(phone) + '">' + esc(name) + '</button>' : '<b>' + esc(name) + '</b>';

  /* ---------- menu ---------- */
  const MENU = [
    ['g_manage', [['owner', 'crown'], ['reports', 'chart']]],
    ['g_ops', [['board', 'calendar'], ['doctor', 'steth'], ['patients', 'users']]],
    ['g_money', [['finance', 'receipt'], ['insurance', 'shield']]],
    ['g_stock', [['stock', 'box']]],
    ['g_auto', [['auto', 'zap'], ['wa', 'chat'], ['calls', 'headset']]],
    ['g_team', [['team', 'lock']]]
  ];
  const badge = { // small counts on the menu: things that need someone
    board: () => BK.appts().filter(a => a.date === BK.dkey(BK.today()) && a.stage === 'arrived').length,
    finance: () => SX.invoices().filter(i => i.status === 'due').length,
    insurance: () => SX.claims().filter(c => c.status === 'ready' || c.status === 'rejected').length,
    stock: () => SX.stockList().filter(s => SX.isLow(s) || SX.isExp(s)).length
  };
  function paintNav() {
    nav.innerHTML = MENU.map(([g, items]) => {
      const vis = items.filter(([m]) => SX.can(m)); if (!vis.length) return '';
      return '<p class="nv-g">' + esc(t(g)) + '</p>' + vis.map(([m, i]) => { const n = badge[m] ? badge[m]() : 0;
        return '<button type="button" class="nv' + (state.mod === m ? ' on' : '') + '" data-go="' + m + '"' + (state.mod === m ? ' aria-current="page"' : '') + '>' + ic(i) + '<span>' + esc(t('m_' + m)) + '</span>' + (n ? '<em>' + n + '</em>' : '') + '</button>'; }).join('');
    }).join('') + '<div class="nv-foot">' + ic('lock', 'sm') + '<span>' + esc(tx('x_you_see', { n: (S.roles[SX.me().role] || []).length, r: t('role_' + SX.me().role) })) + '</span></div>';
  }

  /* ---------- top bar: role and branch ---------- */
  function paintTop() {
    const u = SX.me();
    document.getElementById('roleSel').innerHTML = S.users.map(x => '<option value="' + x.id + '"' + (x.id === u.id ? ' selected' : '') + '>' + esc(L(x.name)) + '</option>').join('');
    document.getElementById('branchSel').innerHTML = '<option value="all">' + esc(t('x_all_branches')) + '</option>' + APP.brand.branches.map(b => '<option value="' + b.id + '"' + (String(b.id) === String(state.branch) ? ' selected' : '') + '>' + esc(L(b.name)) + '</option>').join('');
    document.getElementById('branchSel').value = state.branch;
  }
  document.getElementById('roleSel').addEventListener('change', e => {
    SX.setMe(e.target.value); SX.audit('au_login', { r: t('role_' + SX.me().role) });
    if (!SX.can(state.mod)) state.mod = (S.roles[SX.me().role] || ['owner'])[0];
    toast(tx('x_now_as', { n: L(SX.me().name) }));
    render();
  });
  document.getElementById('branchSel').addEventListener('change', e => { state.branch = e.target.value; Store.set('x_branch', state.branch); render(); });

  /* ---------- render ---------- */
  const mods = {};
  const acts = {};
  function render(keepScroll) {
    if (!SX.can(state.mod)) state.mod = (S.roles[SX.me().role] || ['owner'])[0];
    Store.set('x_mod', state.mod);
    paintTop(); paintNav();
    const m = mods[state.mod];
    const y = window.scrollY;
    root.innerHTML = m ? m.render() : '';
    root.setAttribute('aria-labelledby', 'xh');
    const h1 = root.querySelector('.x-head h1'); if (h1) h1.id = 'xh';
    if (m && m.after) m.after(root);
    document.title = t('m_' + state.mod) + ' · ' + t('x_title') + ' · ' + L(APP.brand.name);
    document.body.classList.remove('nav-open');
    if (keepScroll) window.scrollTo(0, y);
  }
  function go(mod) { if (!SX.can(mod)) return toast(t('x_no_access'), 'err'); state.mod = mod; render(); window.scrollTo(0, 0); root.focus({ preventScroll: true }); }

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-go],[data-act],[data-seg]'); if (!b) return;
    if (b.closest('.sheet') && !b.dataset.act && !b.dataset.go) return;
    if (b.dataset.go) { const s = document.querySelector('.sheet-wrap'); if (s) s.click(); return go(b.dataset.go); }
    if (b.dataset.seg) { const m = mods[state.mod]; if (m && m.seg) { m.seg(b.dataset.seg, b.dataset.v, b); } return; }
    if (b.dataset.act && acts[b.dataset.act]) { e.preventDefault(); acts[b.dataset.act](b.dataset.arg, b, e); }
  });
  document.getElementById('menuBtn').addEventListener('click', () => document.body.classList.toggle('nav-open'));

  /* live: the patient page or the reception page changed something */
  let lastAlert = (Store.get('alerts', [])[0] || {}).id;
  window.addEventListener('storage', e => {
    if (!e.key || !e.key.startsWith(Store.PREFIX) || /lang|x_mod|x_branch|s_tab|n_read/.test(e.key)) return;
    const al = Store.get('alerts', [])[0];
    if (al && al.id !== lastAlert) {
      lastAlert = al.id;
      const msg = { cancel: 'n_cancel', book: 'n_book', rating: 'n_rating', redeem: 'n_redeem', wait: 'n_wait', new_user: 'n_new_user' }[al.type];
      if (msg) toast(t(msg), 'bell');
    }
    clearTimeout(window.__xr); window.__xr = setTimeout(() => {
      const a = document.activeElement;
      if (!document.querySelector('.sheet-wrap') && !(a && /INPUT|SELECT|TEXTAREA/.test(a.tagName))) render(true); else paintNav();
    }, 250);
  });

  document.getElementById('resetBtn').addEventListener('click', () => {
    const s = sheet('<div class="sh-ic">' + icon('reset') + '</div><h2>' + esc(t('rs_t')) + '</h2><p class="muted">' + esc(t('x_rs_d')) + '</p><div class="sheet-row"><button class="btn primary block lg" type="button" id="rsYes">' + esc(t('rs_yes')) + '</button><button class="btn ghost block lg" type="button" data-close>' + esc(t('cancel')) + '</button></div>');
    s.el.querySelector('#rsYes').addEventListener('click', () => { BK.reset(); s.close(); state.mod = 'owner'; render(); toast(t('rs_done')); });
  });

  window.UI = { mods, acts, state, render, go, ic, money, pn, dayShort, dt, dOnly, tx, tv, kpi, kpis, card, chip, seg, head, explain, empty, table, bars, columns, stageChip, srcChip, ptBtn, inBranch, H, D };

  document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('logo').innerHTML = '<img src="' + APP.brand.logoIcon + '" alt="" width="40" height="40">';
    Q.langButton(document.getElementById('langBtn'));
    document.addEventListener('langchange', () => render(true));
    Q.applyLang();
    render();
  });
})();
