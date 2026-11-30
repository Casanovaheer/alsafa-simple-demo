/* Owner dashboard and weekly executive report */
(function () {
  const { Store, L, t, esc, icon, fmt, num, toast, sheet, doctor } = Q;
  const { mods, acts, state, ic, money, pn, tx, kpi, kpis, card, chip, seg, head, explain, table, bars, columns, inBranch, H, D } = UI;
  const S = APP.sys;
  const now = () => Date.now();

  /* numbers for any window of time: used by the dashboard and by the report */
  function stats(from, to) {
    const A = BK.appts().filter(a => inBranch(a.doctor));
    const inR = ts => ts >= from && ts < to;
    const visits = A.filter(a => inR(BK.when(a)));
    const done = visits.filter(a => a.status === 'done').length, noshow = visits.filter(a => a.status === 'noshow').length;
    const cx = A.filter(a => a.status === 'cancelled' && inR(a.cancelledAt || 0));
    const booked = A.filter(a => inR(a.t || 0));
    const auto = booked.filter(a => ['whatsapp', 'call', 'portal', 'waitlist', 'system'].includes(a.by)).length;
    const inv = SX.invoices().filter(i => inR(i.t) && inBranch(i.branch));
    const income = inv.reduce((s, i) => s + i.sub, 0), billed = inv.reduce((s, i) => s + i.total, 0);
    const collected = inv.reduce((s, i) => s + (i.paid || 0), 0) + SX.claims().filter(c => c.status === 'paid' && inR(c.paidAt || 0)).reduce((s, c) => s + c.amount, 0);
    const due = inv.filter(i => i.status === 'due').reduce((s, i) => s + i.patShare, 0);
    const R = BK.ratings().filter(r => inR(r.t) && (!r.doctor || inBranch(r.doctor)));
    const avg = R.length ? R.reduce((s, r) => s + r.stars, 0) / R.length : 0;
    const calls = SX.calls().filter(c => inR(c.t));
    const log = Store.get('x_log', []).filter(l => inR(l.t));
    return { A, visits, done, noshow, cx, booked, auto, inv, income, billed, collected, due, R, avg, calls, log,
      showRate: done + noshow ? noshow / (done + noshow) : 0, autoRate: booked.length ? auto / booked.length : 0 };
  }

  function byDoctor(inv) { return APP.doctors.filter(d => inBranch(d.id)).map(d => ({ label: L(d.name), v: inv.filter(i => i.doctor === d.id).reduce((s, i) => s + i.sub, 0), pre: Q.avatar(d, 'xs') })).sort((a, b) => b.v - a.v); }
  function byDevice(inv) { return S.devices.filter(d => inBranch(d.branch)).map(d => ({ label: L(d.name), v: inv.reduce((s, i) => s + i.lines.filter(l => l.dev === d.id).reduce((q, l) => q + l.price, 0), 0), sub: tx('x_n_times', { n: inv.reduce((s, i) => s + i.lines.filter(l => l.dev === d.id).length, 0) }) })).sort((a, b) => b.v - a.v); }
  function channels(booked) {
    const keys = ['whatsapp', 'call', 'portal', 'waitlist', 'system', 'staff'];
    return keys.map(k => { const n = booked.filter(a => a.by === k).length; return { label: t('src_' + k), v: n, vTxt: num(n) + ' · ' + (booked.length ? Math.round(n / booked.length * 100) : 0) + '%' }; }).filter(r => r.v);
  }
  function utilisation() {
    return APP.doctors.filter(d => inBranch(d.id)).map(d => {
      const days = BK.days(d.id).slice(0, 5); let tot = 0, used = 0;
      days.forEach(k => BK.slots(d.id, k).forEach(s => { if (s.state !== 'past') { tot++; if (s.state === 'taken') used++; } }));
      const p = tot ? Math.round(used / tot * 100) : 0;
      return { label: L(d.name), v: p, vTxt: p + '%', pre: Q.avatar(d, 'xs') };
    }).sort((a, b) => b.v - a.v);
  }

  /* things that need the owner, each one opens the right screen */
  function attention() {
    const wk = now() - 7 * D, out = [];
    const low = BK.ratings().filter(r => r.stars <= 2 && r.t > wk);
    if (low.length) out.push(['star', 'bad', tx('x_att_low', { n: low.length }), 'auto']);
    const st = SX.stockList(), lowS = st.filter(SX.isLow).length, exp = st.filter(SX.isExp).length;
    if (lowS) out.push(['box', 'amber', tx('x_att_stock', { n: lowS }), 'stock']);
    if (exp) out.push(['alert', 'amber', tx('x_att_exp', { n: exp }), 'stock']);
    const rej = SX.claims().filter(c => c.status === 'rejected');
    if (rej.length) out.push(['shield', 'bad', tx('x_att_rej', { n: rej.length, v: Math.round(rej.reduce((s, c) => s + c.amount, 0)) }), 'insurance']);
    const ready = SX.claims().filter(c => c.status === 'ready').length;
    if (ready) out.push(['send', 'teal', tx('x_att_ready', { n: ready }), 'insurance']);
    const due = SX.invoices().filter(i => i.status === 'due');
    if (due.length) out.push(['wallet', 'amber', tx('x_att_due', { n: due.length, v: Math.round(due.reduce((s, i) => s + i.patShare, 0)) }), 'finance']);
    const cash = Store.get('x_cash', []).filter(c => c.diff !== 0)[0];
    if (cash) out.push(['wallet', 'bad', tx('x_att_cash', { u: SX.user(cash.user).name, v: cash.diff }), 'finance']);
    const pre = SX.preauth().filter(p => p.status === 'pending').length;
    if (pre) out.push(['file', 'violet', tx('x_att_pre', { n: pre }), 'insurance']);
    return out;
  }

  /* ---------- owner ---------- */
  mods.owner = {
    render() {
      const P = state.period, to = now(), from = P === 1 ? BK.today().getTime() : to - P * D;
      const s = stats(from, to), prev = stats(from - (to - from), from);
      const delta = (a, b, inv) => { if (!b) return ''; const d = Math.round((a - b) / b * 100); if (!d) return '<span class="dl">=</span>'; const good = inv ? d < 0 : d > 0; return '<span class="dl ' + (good ? 'up' : 'down') + '">' + (d > 0 ? '▲' : '▼') + ' <bdi dir="ltr">' + Math.abs(d) + '%</bdi></span>'; };
      let h = head(t('x_own_t'), t('x_own_d'), seg('period', [[1, t('today')], [7, t('x_7d')], [30, t('x_30d')]], P));
      const att = attention();
      h += card(t('x_att_t'), att.length ? '<div class="att">' + att.map(a => '<button type="button" class="att-i ' + a[1] + '" data-go="' + a[3] + '">' + ic(a[0]) + '<span>' + esc(a[2]) + '</span>' + icon('chevron', 'sm chev') + '</button>').join('') + '</div>' : UI.empty(t('x_att_none')), { ic: 'bell', count: att.length });
      h += kpis([
        kpi(t('x_k_income'), money(s.income), { ic: 'wallet', sub: delta(s.income, prev.income) + ' ' + esc(t('x_vs_prev')), go: 'finance' }),
        kpi(t('x_k_visits'), num(s.done), { ic: 'calcheck', sub: delta(s.done, prev.done) + ' ' + esc(t('x_vs_prev')), go: 'board' }),
        kpi(t('x_k_noshow'), Math.round(s.showRate * 100) + '%', { ic: 'calx', sub: delta(s.showRate, prev.showRate, true) + ' ' + esc(tx('x_n_people', { n: s.noshow })), go: 'auto' }),
        kpi(t('x_k_rating'), s.avg ? s.avg.toFixed(1) + ' ★' : '—', { ic: 'star', sub: esc(tx('x_n_ratings', { n: s.R.length })), go: 'auto' }),
        kpi(t('x_k_auto'), Math.round(s.autoRate * 100) + '%', { ic: 'zap', sub: esc(tx('x_of_bookings', { n: s.booked.length })), go: 'wa' }),
        kpi(t('x_k_collected'), money(s.collected), { ic: 'receipt', sub: esc(t('x_k_due')) + ' ' + money(s.due), go: 'finance' })
      ]);
      // revenue per day, last 14 days
      const pts = []; for (let i = 13; i >= 0; i--) { const d = BK.addDays(BK.today(), -i), a = d.getTime(), b = a + D; const v = SX.invoices().filter(x => x.t >= a && x.t < b && inBranch(x.branch)).reduce((q, x) => q + x.sub, 0); pts.push({ label: fmt(d, { weekday: 'short', day: 'numeric', month: 'short' }), short: d.getDate() + '/' + (d.getMonth() + 1), v, hi: i === 0, tip: fmt(d, { weekday: 'long', day: 'numeric', month: 'short' }) + ': ' + money(v, true) + ' ' + t('x_sar') }); }
      h += card(t('x_chart_income'), columns(pts, { money: true, label: t('x_chart_income') }), { ic: 'chart', note: esc(t('x_chart_income_d')) });
      h += '<div class="x-2">' + card(t('x_by_doc'), bars(byDoctor(s.inv), { money: true }), { ic: 'steth', note: esc(t('x_by_doc_d')) }) +
        card(t('x_by_dev'), bars(byDevice(s.inv), { money: true }), { ic: 'cpu', note: esc(t('x_by_dev_d')) }) + '</div>';
      h += '<div class="x-2">' + card(t('x_channels'), bars(channels(s.booked)), { ic: 'zap', note: esc(t('x_channels_d')) }) +
        card(t('x_util'), bars(utilisation()), { ic: 'calendar', note: esc(t('x_util_d')) }) + '</div>';
      // ratings per doctor
      const rd = APP.doctors.filter(d => inBranch(d.id)).map(d => { const R = BK.ratings().filter(r => r.doctor === d.id); const a = R.length ? R.reduce((q, r) => q + r.stars, 0) / R.length : 0; return { label: L(d.name), v: a, vTxt: R.length ? a.toFixed(1) + ' ★ · ' + R.length : '—', pre: Q.avatar(d, 'xs'), tip: L(d.name) + ': ' + (R.length ? a.toFixed(1) + ' / 5 (' + R.length + ')' : '—') }; }).sort((a, b) => b.v - a.v);
      // what the system did this week without anyone
      const wk = stats(now() - 7 * D, now()), cnt = r => wk.log.filter(l => l.rule === r).length;
      const did = [['remind24', 'bell', BK.appts().filter(a => BK.when(a) > now() - 6 * D && BK.when(a) < now() + D && a.status !== 'cancelled').length],
        ['refill', 'repeat', BK.appts().filter(a => a.status === 'cancelled' && a.refilledBy && a.cancelledAt > now() - 7 * D).length],
        ['invoice', 'receipt', wk.inv.length], ['claim', 'shield', wk.inv.filter(i => i.ins).length],
        ['rate', 'star', wk.done], ['call', 'headset', wk.calls.length], ['wa', 'chat', wk.booked.filter(a => a.by === 'whatsapp').length], ['stock', 'box', Store.get('x_moves', []).filter(m => m.t > now() - 7 * D && m.why === 'visit').length + cnt('stock')]];
      h += '<div class="x-2">' + card(t('x_rate_doc'), bars(rd), { ic: 'star' }) +
        card(t('x_did_t'), '<div class="did">' + did.map(d => '<div><span>' + ic(d[1]) + '</span><b>' + num(d[2]) + '</b><small>' + esc(t('x_did_' + d[0])) + '</small></div>').join('') + '</div>', { ic: 'zap', note: esc(t('x_did_d')), tools: '<button type="button" class="btn ghost sm" data-go="auto">' + esc(t('x_see_rules')) + '</button>' }) + '</div>';
      return h;
    },
    seg(name, v) { if (name === 'period') { state.period = +v; UI.render(true); } }
  };

  /* ---------- weekly executive report ---------- */
  function report() {
    const to = BK.today().getTime(), from = to - 7 * D;
    const s = stats(from, to), p = stats(from - 7 * D, from);
    const pc = (a, b) => b ? Math.round((a - b) / b * 100) : 0;
    const cmp = (a, b, inv) => { const d = pc(a, b); return d ? '<span class="dl ' + ((inv ? d < 0 : d > 0) ? 'up' : 'down') + '">' + (d > 0 ? '▲' : '▼') + '<bdi dir="ltr">' + Math.abs(d) + '%</bdi></span>' : ''; };
    const row = (label, v, c) => '<tr><th scope="row">' + esc(label) + '</th><td>' + v + '</td><td>' + (c || '') + '</td></tr>';
    const methods = ['cash', 'mada', 'card'].map(m => [m, s.inv.filter(i => i.method === m).reduce((q, i) => q + i.paid, 0)]);
    const insPaid = s.inv.reduce((q, i) => q + (i.insShare || 0), 0);
    const svcCount = {}; s.inv.forEach(i => i.lines.forEach(l => { svcCount[l.svc] = (svcCount[l.svc] || 0) + 1; }));
    const topSvc = Object.keys(svcCount).sort((a, b) => svcCount[b] - svcCount[a]).slice(0, 5);
    const period = fmt(from, { day: 'numeric', month: 'long' }) + ' – ' + fmt(to - 1, { day: 'numeric', month: 'long', year: 'numeric' });
    let h = '<article class="rep" id="rep"><header class="rep-h"><img src="' + APP.brand.logoIcon + '" alt="" width="48" height="48"><div><h2>' + esc(t('x_rep_title')) + '</h2><p>' + esc(L(APP.brand.name)) + ' · ' + esc(state.branch === 'all' ? t('x_all_branches') : L(BK.branch(+state.branch).name)) + '</p><p class="muted">' + esc(period) + '</p></div></header>';
    h += '<div class="rep-big"><div><small>' + esc(t('x_k_income')) + '</small><b>' + money(s.income) + '</b>' + cmp(s.income, p.income) + '</div><div><small>' + esc(t('x_k_visits')) + '</small><b>' + num(s.done) + '</b>' + cmp(s.done, p.done) + '</div><div><small>' + esc(t('x_k_rating')) + '</small><b>' + (s.avg ? s.avg.toFixed(1) : '—') + ' ★</b></div><div><small>' + esc(t('x_k_auto')) + '</small><b>' + Math.round(s.autoRate * 100) + '%</b></div></div>';
    h += '<h3>1. ' + esc(t('x_rep_s1')) + '</h3><table class="rep-t"><tbody>' + row(t('x_r_booked'), num(s.booked.length), cmp(s.booked.length, p.booked.length)) + row(t('x_k_visits'), num(s.done), cmp(s.done, p.done)) +
      row(t('x_r_cx'), num(s.cx.length), cmp(s.cx.length, p.cx.length, true)) + row(t('x_k_noshow'), Math.round(s.showRate * 100) + '%', cmp(s.showRate, p.showRate, true)) +
      row(t('x_r_refill'), num(s.cx.filter(a => a.refilledBy).length), '') + '</tbody></table>';
    h += '<h3>2. ' + esc(t('x_rep_s2')) + '</h3><table class="rep-t"><tbody>' + row(t('x_r_billed'), money(s.billed), cmp(s.billed, p.billed)) + row(t('x_r_net'), money(s.income), '') + row(t('x_k_collected'), money(s.collected), '') + row(t('x_k_due'), money(s.due), '') +
      methods.map(m => row(t('pay_' + m[0]), money(m[1]), '')).join('') + row(t('x_r_ins'), money(insPaid), '') + '</tbody></table>';
    h += '<h3>3. ' + esc(t('x_rep_s3')) + '</h3>' + bars(byDoctor(s.inv), { money: true }) + '<p class="rep-sub">' + esc(t('x_by_dev')) + '</p>' + bars(byDevice(s.inv), { money: true }) +
      '<p class="rep-sub">' + esc(t('x_r_top')) + '</p><ol class="rep-ol">' + topSvc.map(id => '<li>' + esc(L(SX.svc(id).name)) + ' <b>' + num(svcCount[id]) + '</b></li>').join('') + '</ol>';
    h += '<h3>4. ' + esc(t('x_rep_s4')) + '</h3><table class="rep-t"><tbody>' + row(t('x_r_wa'), num(s.booked.filter(a => a.by === 'whatsapp').length), '') + row(t('x_r_calls'), num(s.calls.length), '') +
      row(t('x_r_callbook'), num(s.calls.filter(c => c.outcome === 'book').length), '') + row(t('x_r_after'), num(s.calls.filter(c => c.after).length), '') + row(t('x_r_rem'), num(s.visits.length), '') + '</tbody></table>';
    h += '<h3>5. ' + esc(t('x_rep_s5')) + '</h3><table class="rep-t"><tbody>' + row(t('x_n_ratings_t'), num(s.R.length), '') + row(t('x_k_rating'), s.avg ? s.avg.toFixed(1) + ' / 5' : '—', '') + row(t('x_r_low'), num(s.R.filter(r => r.stars <= 2).length), '') + row(t('k_google'), num(s.R.filter(r => r.google).length), '') + '</tbody></table>';
    h += '<footer class="rep-f">' + esc(t('x_rep_foot')) + '</footer></article>';
    return { html: h, s, period };
  }

  mods.reports = {
    render() {
      const r = report();
      return head(t('m_reports'), t('x_rep_d'), '<button type="button" class="btn ghost sm" data-act="repWa">' + icon('chat', 'sm') + esc(t('x_rep_wa')) + '</button><button type="button" class="btn primary sm" data-act="print">' + ic('print', 'sm') + esc(t('x_print')) + '</button>') +
        explain(t('x_rep_auto'), 'zap') + r.html;
    }
  };
  acts.print = () => window.print();
  acts.repWa = () => {
    const r = report(), s = r.s;
    sheet('<h2>' + esc(t('x_rep_wa')) + '</h2><p class="muted">' + esc(t('x_rep_wa_d')) + '</p><div class="wa-mock"><div class="wa-top">' + ic('chat', 'sm') + '<b>' + esc(L(APP.brand.name)) + '</b></div><div class="wa-body"><div class="bub in"><p>' + esc(tx('x_rep_msg', { p: r.period })) + '</p>' +
      '<div class="wa-file">' + ic('file') + '<span>' + esc(t('x_rep_file')) + '<small>PDF</small></span></div>' +
      '<ul><li>' + esc(t('x_k_income')) + ': ' + money(s.income, true) + ' ' + esc(t('x_sar')) + '</li><li>' + esc(t('x_k_visits')) + ': ' + num(s.done) + '</li><li>' + esc(t('x_k_noshow')) + ': ' + Math.round(s.showRate * 100) + '%</li><li>' + esc(t('x_k_rating')) + ': ' + (s.avg ? s.avg.toFixed(1) : '—') + ' ★</li><li>' + esc(t('x_k_auto')) + ': ' + Math.round(s.autoRate * 100) + '%</li></ul><time>08:00</time></div></div></div>' +
      '<div class="sheet-row"><button class="btn primary block lg" type="button" id="waNow">' + ic('send', 'sm') + esc(t('x_send_now')) + '</button></div>', { cls: 'wide' });
    document.getElementById('waNow').addEventListener('click', () => { SX.log('weekly', 'lg_weekly', {}); SX.audit('au_report', {}); document.querySelector('.sheet-wrap').click(); toast(t('x_rep_sent')); });
  };

  UI.stats = stats;
})();
