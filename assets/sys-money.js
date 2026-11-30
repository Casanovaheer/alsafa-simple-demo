/* Finance (invoices, ZATCA QR, cash close), insurance claims and stock */
(function () {
  const { Store, L, t, esc, icon, fmt, num, toast, sheet, doctor, toLatin } = Q;
  const { mods, acts, state, ic, money, pn, tx, dt, dOnly, kpi, kpis, card, chip, seg, head, explain, table, bars, ptBtn, inBranch, H, D } = UI;
  const S = APP.sys;
  const now = () => Date.now();
  const monthStart = () => { const d = BK.today(); d.setDate(1); return d.getTime(); };

  /* ================= finance ================= */
  let fFilter = 'all', fq = '';
  const invChip = i => i.status === 'paid' ? chip(t('pay_' + i.method), 'ok') : chip(t('x_due'), 'bad');
  function invRows() {
    const q = toLatin(fq).trim().toLowerCase();
    return SX.invoices().filter(i => inBranch(i.branch) && (fFilter === 'all' || (fFilter === 'due' ? i.status === 'due' : fFilter === 'ins' ? i.ins : i.status === 'paid')) &&
      (!q || i.no.toLowerCase().includes(q) || pn(i).toLowerCase().includes(q) || i.phone.includes(q))).slice(0, 60).map(i => ({ attrs: '', cells: [
      '<button type="button" class="pt-link mono" data-act="inv" data-arg="' + esc(i.no) + '">' + esc(i.no) + '</button>', esc(dt(i.t)), ptBtn(i.phone, pn(i)), esc(L(doctor(i.doctor).name)), money(i.total), i.ins ? money(i.insShare) + '<small class="sub">' + esc(L(SX.insurer(i.ins).name)) + '</small>' : '—', money(i.patShare), invChip(i)] }));
  }
  const FCOLS = () => [t('x_inv_no'), t('x_date'), t('th_patient'), t('th_doctor'), t('x_total'), t('x_ins_share'), t('x_pt_share'), t('x_status')];
  mods.finance = {
    render() {
      const I = SX.invoices().filter(i => inBranch(i.branch)), t0 = BK.today().getTime(), m0 = monthStart();
      const today = I.filter(i => i.t >= t0), month = I.filter(i => i.t >= m0);
      const insOpen = SX.claims().filter(c => c.status !== 'paid' && c.status !== 'rejected').reduce((s, c) => s + c.amount, 0);
      let h = head(t('m_finance'), t('x_fin_dd'));
      h += kpis([kpi(t('x_k_today_inc'), money(today.reduce((s, i) => s + i.sub, 0)), { ic: 'wallet', sub: esc(tx('x_n_inv', { n: today.length })) }),
        kpi(t('x_k_month_inc'), money(month.reduce((s, i) => s + i.sub, 0)), { ic: 'chart', sub: esc(tx('x_n_inv', { n: month.length })) }),
        kpi(t('x_k_vat'), money(month.reduce((s, i) => s + i.vat, 0)), { ic: 'receipt', sub: esc(t('x_vat_note')) }),
        kpi(t('x_k_due'), money(I.filter(i => i.status === 'due').reduce((s, i) => s + i.patShare, 0)), { ic: 'alert', tone: 'amber', act: 'fFilt', arg: 'due' }),
        kpi(t('x_k_ins_open'), money(insOpen), { ic: 'shield', go: 'insurance' })]);
      // payment methods this month
      const pm = ['mada', 'cash', 'card'].map(m => ({ label: t('pay_' + m), v: month.filter(i => i.method === m).reduce((s, i) => s + i.paid, 0) }));
      pm.push({ label: t('x_ins_cos'), v: month.reduce((s, i) => s + (i.insShare || 0), 0) });
      // cash drawer close per cashier
      const k = BK.dkey(BK.today()), closes = Store.get('x_cash', []);
      const cashiers = S.users.filter(u => u.role === 'recep' && inBranch(u.branch));
      const cash = '<ul class="cashl">' + cashiers.map(u => { const exp = SX.cashExpected(u.id, k), c = closes.find(x => x.date === k && x.user === u.id);
        return '<li><div><b>' + esc(L(u.name)) + '</b><small>' + esc(L(BK.branch(u.branch).name)) + '</small></div><span>' + esc(t('x_expected')) + '<b>' + money(exp) + '</b></span>' +
          (c ? '<span>' + esc(t('x_counted')) + '<b>' + money(c.counted) + '</b></span>' + chip(c.diff === 0 ? t('x_matches') : tx('x_diff', { v: c.diff }), c.diff === 0 ? 'ok' : 'bad')
            : '<form class="cc" data-u="' + u.id + '"><input type="number" step="0.01" min="0" inputmode="decimal" dir="ltr" placeholder="' + esc(t('x_counted')) + '" aria-label="' + esc(t('x_counted')) + '" required><button class="btn primary sm" type="submit">' + esc(t('x_close_cash')) + '</button></form>') + '</li>'; }).join('') + '</ul>' +
        '<p class="fld-l">' + esc(t('x_prev_close')) + '</p><ul class="pf-list">' + closes.filter(c => c.date !== k).slice(0, 4).map(c => '<li><span><b>' + esc(L(SX.user(c.user).name)) + '</b><small>' + esc(dOnly(BK.parseKey(c.date))) + ' · ' + money(c.counted) + '</small></span>' + chip(c.diff === 0 ? t('x_matches') : tx('x_diff', { v: c.diff }), c.diff === 0 ? 'ok' : 'bad') + '</li>').join('') + '</ul>';
      h += '<div class="x-2">' + card(t('x_methods'), bars(pm, { money: true }), { ic: 'wallet', note: esc(t('x_methods_d')) }) + card(t('x_cash_t'), cash, { ic: 'lock', note: esc(t('x_cash_d')) }) + '</div>';
      const tools = seg('fFilter', [['all', t('all')], ['paid', t('x_paid')], ['due', t('x_due')], ['ins', t('x_ins')]], fFilter);
      h += card(t('x_invoices'), tools + '<label class="search inline">' + icon('search') + '<input id="fq" type="search" placeholder="' + esc(t('x_inv_search')) + '" value="' + esc(fq) + '" aria-label="' + esc(t('x_inv_search')) + '"></label><div id="fList">' + table(FCOLS(), invRows()) + '</div>', { ic: 'receipt', note: esc(t('x_zatca_note')) });
      return h;
    },
    after(root) {
      const i = root.querySelector('#fq'); if (i) i.addEventListener('input', () => { fq = i.value; root.querySelector('#fList').innerHTML = table(FCOLS(), invRows()); });
      root.querySelectorAll('form.cc').forEach(f => f.addEventListener('submit', e => { e.preventDefault(); const v = parseFloat(toLatin(f.querySelector('input').value)); if (isNaN(v)) return; const c = SX.closeCash(f.dataset.u, v); toast(c.diff === 0 ? t('x_cash_ok') : tx('x_cash_bad', { v: c.diff }), c.diff === 0 ? '' : 'err'); UI.render(true); }));
    },
    seg(name, v) { if (name === 'fFilter') { fFilter = v; UI.render(true); } }
  };
  acts.fFilt = v => { fFilter = v; UI.render(true); const el = document.getElementById('fList'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  acts.inv = no => {
    const i = SX.invoices().find(x => x.no === no); if (!i) return;
    const d = doctor(i.doctor);
    const h = '<article class="inv" id="invDoc"><header><img src="' + APP.brand.logoIcon + '" alt="" width="46" height="46"><div><h2>' + esc(t('x_tax_inv')) + '</h2><p>' + esc(L(APP.brand.name)) + ' · ' + esc(L(BK.branch(i.branch).name)) + '</p><p class="muted small">' + esc(t('x_vat_no')) + ' <bdi dir="ltr">' + S.vatNo + '</bdi></p></div><div class="qr" id="zqr" aria-label="ZATCA QR"></div></header>' +
      '<dl class="kv"><div><dt>' + esc(t('x_inv_no')) + '</dt><dd dir="ltr">' + esc(i.no) + '</dd></div><div><dt>' + esc(t('x_date')) + '</dt><dd>' + esc(dt(i.t)) + '</dd></div><div><dt>' + esc(t('th_patient')) + '</dt><dd>' + esc(pn(i)) + '</dd></div><div><dt>' + esc(t('th_doctor')) + '</dt><dd>' + esc(L(d.name)) + '</dd></div></dl>' +
      '<div class="tw"><table class="x-tbl"><thead><tr><th>' + esc(t('x_service')) + '</th><th>' + esc(t('x_qty')) + '</th><th>' + esc(t('x_price')) + '</th></tr></thead><tbody>' + i.lines.map(l => '<tr><td>' + esc(L(SX.svc(l.svc).name)) + '</td><td>' + l.qty + '</td><td>' + money(l.price) + '</td></tr>').join('') + '</tbody></table></div>' +
      '<div class="pay-sum"><div><span>' + esc(t('x_subtotal')) + '</span><b>' + money(i.sub) + '</b></div><div><span>' + esc(i.zero ? t('x_vat_zero') : t('x_vat15')) + '</span><b>' + money(i.vat) + '</b></div><div class="big"><span>' + esc(t('x_total')) + '</span><b>' + money(i.total) + '</b></div>' +
      (i.ins ? '<div><span>' + esc(tx('x_ins_part', { i: SX.insurer(i.ins).name })) + '</span><b>' + money(i.insShare) + '</b></div>' : '') + '<div><span>' + esc(t('x_pt_share')) + '</span><b>' + money(i.patShare) + '</b></div></div>' +
      '<p class="muted small">' + esc(i.status === 'paid' ? tx('x_paid_by', { m: t('pay_' + i.method), u: SX.user(i.cashier).name, d: dt(i.paidAt) }) : t('x_not_paid')) + '</p></article>' +
      '<p class="explain">' + ic('zap', 'sm') + '<span>' + esc(t('x_zatca_d')) + '</span></p><div class="sheet-row">' + (i.status === 'due' ? '<button type="button" class="btn primary" data-act="collect" data-arg="' + esc(i.no) + '">' + esc(t('x_collect')) + '</button>' : '') +
      '<button type="button" class="btn ghost" data-act="printInv">' + ic('print', 'sm') + esc(t('x_print')) + '</button>' + (i.status === 'due' ? '<button type="button" class="btn ghost" data-act="payLink" data-arg="' + esc(i.no) + '">' + icon('chat', 'sm') + esc(t('x_pay_link')) + '</button>' : '') + '</div>';
    sheet(h, { cls: 'wide' });
    try { new QRCode(document.getElementById('zqr'), { text: SX.zatcaQR(i), width: 96, height: 96, correctLevel: QRCode.CorrectLevel.M }); } catch (e) {}
  };
  acts.printInv = () => { const box = document.getElementById('printBox'), doc = document.getElementById('invDoc'); box.innerHTML = doc.outerHTML.replace('id="invDoc"', ''); document.body.classList.add('print-rx'); window.print(); setTimeout(() => document.body.classList.remove('print-rx'), 500); };
  acts.payLink = no => { const i = SX.invoices().find(x => x.no === no); SX.log('invoice', 'lg_paylink', { n: i.name, v: i.patShare }); SX.audit('au_paylink', { no }); toast(tx('x_link_sent', { n: pn(i) })); };

  /* ================= insurance ================= */
  let cFilter = 'all';
  const CST = { ready: 'teal', fixed: 'teal', submitted: 'amber', approved: 'violet', paid: 'ok', rejected: 'bad' };
  mods.insurance = {
    render() {
      const C = SX.claims(), m0 = monthStart(), month = C.filter(c => c.t >= m0);
      const sum = arr => arr.reduce((s, c) => s + c.amount, 0);
      const ready = C.filter(c => c.status === 'ready' || c.status === 'fixed');
      let h = head(t('m_insurance'), t('x_ins_dd'), ready.length ? '<button type="button" class="btn primary sm" data-act="sendClaims">' + ic('send', 'sm') + esc(tx('x_send_claims', { n: ready.length })) + '</button>' : '');
      h += kpis([kpi(t('x_k_claim_m'), money(sum(month)), { ic: 'shield', sub: esc(tx('x_n_claims', { n: month.length })) }),
        kpi(t('x_c_ready'), num(ready.length), { ic: 'send', tone: ready.length ? 'teal' : '', sub: money(sum(ready)), act: 'cFilt', arg: 'ready' }),
        kpi(t('x_c_submitted'), num(C.filter(c => c.status === 'submitted').length), { ic: 'clock', sub: money(sum(C.filter(c => c.status === 'submitted'))), act: 'cFilt', arg: 'submitted' }),
        kpi(t('x_c_rejected'), num(C.filter(c => c.status === 'rejected').length), { ic: 'x', tone: 'bad', sub: money(sum(C.filter(c => c.status === 'rejected'))), act: 'cFilt', arg: 'rejected' }),
        kpi(t('x_c_paid'), money(sum(C.filter(c => c.status === 'paid'))), { ic: 'check', act: 'cFilt', arg: 'paid' })]);
      h += explain(t('x_ins_auto'));
      // per insurer
      const perIns = S.insurers.map(i => { const c = C.filter(x => x.insurer === i.id), dec = c.filter(x => ['approved', 'paid', 'rejected'].includes(x.status)), ok = dec.filter(x => x.status !== 'rejected');
        return [esc(L(i.name)), num(c.length), money(sum(c)), dec.length ? Math.round(ok.length / dec.length * 100) + '%' : '—', money(sum(c.filter(x => x.status === 'paid'))), money(sum(c.filter(x => ['ready', 'fixed', 'submitted', 'approved'].includes(x.status))))]; });
      const reasons = S.rejectReasons.map(r => ({ label: t('rj_' + r), v: C.filter(c => c.status === 'rejected' && c.reason === r).length })).filter(r => r.v);
      h += '<div class="x-2 wide-first">' + card(t('x_per_ins'), table([t('x_insurer'), t('x_claims'), t('x_amount'), t('x_approval'), t('x_c_paid'), t('x_waiting_money')], perIns), { ic: 'shield' }) +
        card(t('x_rej_why'), reasons.length ? bars(reasons) : UI.empty(t('ls_empty')), { ic: 'alert', note: esc(t('x_rej_why_d')) }) + '</div>';
      // pre-approvals
      const P = SX.preauth();
      h += card(t('x_pre_t'), table([t('th_patient'), t('x_service'), t('x_insurer'), t('x_date'), t('x_status'), ''], P.map(p => [ptBtn(p.phone, pn(p)), esc(L(SX.svc(p.svc).name)), esc(L(SX.insurer(p.insurer).name)), esc(dOnly(p.t)),
        chip(t('pa_' + p.status), p.status === 'approved' ? 'ok' : p.status === 'rejected' ? 'bad' : 'amber'), p.status === 'pending' ? '<span class="row-btns"><button type="button" class="btn ghost sm" data-act="pre" data-arg="' + p.id + '|approved">' + esc(t('x_mark_ok')) + '</button><button type="button" class="btn ghost sm" data-act="pre" data-arg="' + p.id + '|rejected">' + esc(t('x_mark_no')) + '</button></span>' : ''])), { ic: 'file', count: P.filter(p => p.status === 'pending').length, note: esc(t('x_pre_d')) });
      // claims list
      const list = C.filter(c => cFilter === 'all' || c.status === cFilter || (cFilter === 'ready' && c.status === 'fixed')).slice(0, 60);
      h += card(t('x_claims'), seg('cFilter', [['all', t('all')], ['ready', t('x_c_ready')], ['submitted', t('x_c_submitted')], ['approved', t('x_c_approved')], ['rejected', t('x_c_rejected')], ['paid', t('x_c_paid')]], cFilter) +
        table([t('x_claim_no'), t('x_inv_no'), t('th_patient'), t('x_insurer'), t('x_amount'), t('x_status'), ''], list.map(c => ['<span class="mono">' + esc(c.id) + '</span>', '<button type="button" class="pt-link mono" data-act="inv" data-arg="' + esc(c.inv) + '">' + esc(c.inv) + '</button>', ptBtn(c.phone, pn(c)), esc(L(SX.insurer(c.insurer).name)), money(c.amount),
          chip(t('cs_' + c.status), CST[c.status]) + (c.reason ? '<small class="sub bad-t">' + esc(t('rj_' + c.reason)) + '</small>' : ''),
          c.status === 'rejected' ? '<button type="button" class="btn ghost sm" data-act="claimFix" data-arg="' + c.id + '">' + esc(t('x_fix_resend')) + '</button>' : c.status === 'submitted' ? '<button type="button" class="btn ghost sm" data-act="claimSet" data-arg="' + c.id + '|approved">' + esc(t('x_mark_ok')) + '</button>' : c.status === 'approved' ? '<button type="button" class="btn ghost sm" data-act="claimSet" data-arg="' + c.id + '|paid">' + esc(t('x_mark_paid')) + '</button>' : '']), { empty: t('ls_empty') }), { ic: 'list' });
      return h;
    },
    seg(name, v) { if (name === 'cFilter') { cFilter = v; UI.render(true); } }
  };
  acts.cFilt = v => { cFilter = v; UI.render(true); };
  acts.sendClaims = () => { const n = SX.submitReady(); toast(tx('x_claims_sent', { n })); UI.render(true); };
  acts.claimSet = arg => { const [id, s] = arg.split('|'); SX.setClaim(id, s); UI.render(true); };
  acts.claimFix = id => { SX.setClaim(id, 'fixed', null); toast(t('x_fixed')); UI.render(true); };
  acts.pre = arg => { const [id, s] = arg.split('|'); SX.setPre(id, s); UI.render(true); };

  /* ================= stock ================= */
  mods.stock = {
    render() {
      const list = SX.stockList(), it = SX.item;
      const value = list.reduce((s, x) => s + x.qty * it(x.id).cost, 0);
      const low = list.filter(SX.isLow), exp = list.filter(SX.isExp), P = SX.pos().filter(p => p.status !== 'received');
      let h = head(t('m_stock'), t('x_stock_d'));
      h += kpis([kpi(t('x_items'), num(list.length), { ic: 'box' }), kpi(t('x_stock_val'), money(value), { ic: 'wallet' }),
        kpi(t('x_low'), num(low.length), { ic: 'alert', tone: low.length ? 'bad' : '' }), kpi(t('x_exp'), num(exp.length), { ic: 'clock', tone: exp.length ? 'amber' : '' }), kpi(t('x_open_po'), num(P.length), { ic: 'send' })]);
      h += explain(t('x_stock_auto'));
      const al = low.map(x => '<li class="bad">' + ic('alert', 'sm') + '<span>' + esc(tx('x_low_line', { i: it(x.id).name, q: x.qty, m: it(x.id).min, u: it(x.id).unit })) + '</span></li>').concat(exp.map(x => '<li class="amber">' + ic('clock', 'sm') + '<span>' + esc(tx('x_exp_line', { i: it(x.id).name, d: Math.max(0, Math.round((x.exp - now()) / D)) })) + '</span></li>'));
      h += '<div class="x-2">' + card(t('x_stock_alerts'), al.length ? '<ul class="alerts">' + al.join('') + '</ul>' : UI.empty(t('x_all_good')), { ic: 'bell', count: al.length }) +
        card(t('x_po_t'), P.length ? '<ul class="pf-list">' + P.map(p => '<li><span><b>' + esc(L(it(p.item).name)) + '</b><small>' + esc(tx('x_po_line', { q: p.qty, u: it(p.item).unit, s: S.suppliers[it(p.item).cat] })) + ' · ' + money(p.cost) + '</small></span><span class="pf-end">' + chip(t('po_' + p.status), p.status === 'draft' ? 'amber' : 'teal') +
          (p.status === 'draft' ? '<button type="button" class="btn primary sm" data-act="poSend" data-arg="' + p.id + '">' + esc(t('x_po_send')) + '</button>' : '<button type="button" class="btn ghost sm" data-act="poRecv" data-arg="' + p.item + '|' + p.qty + '">' + esc(t('x_received')) + '</button>') + '</span></li>').join('') + '</ul>' : UI.empty(t('x_no_po')), { ic: 'send', note: esc(t('x_po_d')) }) + '</div>';
      const rows = list.map(x => { const i = it(x.id), pct = Math.min(100, Math.round(x.qty / (i.min * 3) * 100)), days = Math.round((x.exp - now()) / D);
        return [esc(L(i.name)), esc(L(S.stockCats[i.cat])), '<span class="qbar ' + (SX.isLow(x) ? 'low' : '') + '"><i style="width:' + pct + '%"></i></span><b>' + num(x.qty) + '</b> <small class="muted">' + esc(L(i.unit)) + '</small>', num(i.min), chip(tx('x_days_left', { n: days }), days < 60 ? 'amber' : 'mute'), money(x.qty * i.cost), '<button type="button" class="btn ghost sm" data-act="recv" data-arg="' + x.id + '">' + icon('plus', 'sm') + esc(t('x_receive')) + '</button>']; });
      h += card(t('x_stock_list'), table([t('x_item'), t('x_cat'), t('x_qty'), t('x_min'), t('x_expiry'), t('x_value'), ''], rows), { ic: 'box' });
      // which service uses what
      const use = S.services.filter(s => Object.keys(s.stock || {}).length).map(s => [esc(L(s.name)), Object.keys(s.stock).map(k => s.stock[k] + ' × ' + esc(L(it(k).name))).join('<br>')]);
      const mv = Store.get('x_moves', []).slice(0, 25).map(m => { const a = m.ref ? BK.byId(m.ref) : null;
        return [esc(Q.ago(m.t)), esc(L(it(m.item).name)), '<b class="' + (m.qty < 0 ? 'bad-t' : 'ok-t') + '" dir="ltr">' + (m.qty > 0 ? '+' : '') + m.qty + '</b>', m.why === 'visit' ? esc(tx('x_mv_visit', { n: a ? pn(a) : (m.ref || '') })) : esc(t('x_mv_recv'))]; });
      h += '<div class="x-2">' + card(t('x_moves'), table([t('x_when'), t('x_item'), t('x_qty'), t('x_why')], mv), { ic: 'repeat', note: esc(t('x_moves_d')) }) + card(t('x_use_map'), table([t('x_service'), t('x_uses')], use), { ic: 'zap', note: esc(t('x_use_map_d')) }) + '</div>';
      return h;
    }
  };
  acts.poSend = id => { SX.sendPo(id); toast(t('x_po_sent')); UI.render(true); };
  acts.poRecv = arg => { const [id, q] = arg.split('|'); SX.receive(id, +q, SX.item(id).exp + 200); toast(t('x_recv_ok')); UI.render(true); };
  acts.recv = id => {
    const i = SX.item(id);
    const s = sheet('<div class="sh-ic">' + ic('box') + '</div><h2>' + esc(t('x_receive')) + '</h2><p class="muted">' + esc(L(i.name)) + '</p><form id="rf"><label class="fld"><span>' + esc(t('x_qty')) + ' (' + esc(L(i.unit)) + ')</span><input name="q" type="number" min="1" value="' + i.min + '" dir="ltr" inputmode="numeric" required></label>' +
      '<label class="fld"><span>' + esc(t('x_exp_days')) + '</span><input name="d" type="number" min="1" value="365" dir="ltr" inputmode="numeric"></label><button class="btn primary block lg" type="submit">' + esc(t('x_save')) + '</button></form>');
    s.el.querySelector('#rf').addEventListener('submit', e => { e.preventDefault(); const f = e.target; SX.receive(id, +toLatin(f.q.value), +toLatin(f.d.value)); s.close(); toast(t('x_recv_ok')); UI.render(true); });
  };
})();
