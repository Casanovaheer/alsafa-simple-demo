/* Reception board, doctor screen and patient files */
(function () {
  const { Store, L, t, esc, icon, fmt, slot, ago, num, toast, sheet, doctor, toLatin } = Q;
  const { mods, acts, state, ic, money, pn, tx, dayShort, dt, dOnly, kpi, kpis, card, chip, seg, head, explain, table, stageChip, srcChip, ptBtn, inBranch, H, D } = UI;
  const S = APP.sys;
  const now = () => Date.now();
  const todayK = () => BK.dkey(BK.today());

  /* ================= reception board ================= */
  let bDay = null, bView = 'docs';
  function waitMin(a) { return Math.max(1, Math.round((now() - (a.arrivedAt || now())) / 60e3)); }
  mods.board = {
    render() {
      if (!bDay) bDay = todayK();
      const A = BK.appts(), T = A.filter(a => a.date === todayK() && inBranch(a.doctor));
      const waiting = T.filter(a => a.stage === 'arrived'), inside = T.filter(a => a.stage === 'in');
      const dueToday = SX.invoices().filter(i => i.status === 'due' && i.t > BK.today().getTime() && inBranch(i.branch));
      const days = []; for (let i = 0; i < 7; i++) days.push(BK.dkey(BK.addDays(BK.today(), i)));
      let h = head(t('m_board'), t('x_board_d'), '<a class="btn ghost sm" href="staff.html" target="_blank" rel="noopener">' + icon('external', 'sm') + esc(t('x_open_recep')) + '</a>');
      h += kpis([
        kpi(t('k_today'), num(T.filter(a => BK.isActive(a) || a.status === 'done').length), { ic: 'calendar' }),
        kpi(t('x_k_waiting'), num(waiting.length), { ic: 'door', tone: waiting.length ? 'amber' : '' }),
        kpi(t('x_k_inside'), num(inside.length), { ic: 'steth' }),
        kpi(t('x_k_topay'), num(dueToday.length), { ic: 'wallet', tone: dueToday.length ? 'amber' : '' }),
        kpi(t('st_noshow'), num(T.filter(a => a.status === 'noshow').length), { ic: 'calx' })
      ]);
      // waiting room
      const q = inside.concat(waiting.sort((a, b) => (a.arrivedAt || 0) - (b.arrivedAt || 0)));
      h += '<div class="x-2">' + card(t('x_queue'), q.length ? '<ul class="queue">' + q.map((a, i) => { const d = doctor(a.doctor);
        return '<li class="' + (a.stage === 'in' ? 'in' : '') + '"><span class="q-n">' + (a.stage === 'in' ? ic('steth', 'sm') : i + 1 - inside.length) + '</span><div>' + ptBtn(a.phone, pn(a)) + '<small>' + esc(L(d.name)) + ' · ' + esc(t('x_room')) + ' ' + esc(S.rooms[d.id] || '') + '</small></div>' +
          (a.stage === 'in' ? chip(t('x_st_in'), 'violet') : '<span class="q-w">' + esc(tx('x_wait_min', { n: waitMin(a) })) + '</span><button type="button" class="btn ghost sm" data-act="callIn" data-arg="' + a.id + '">' + esc(t('x_call_in')) + '</button>') + '</li>'; }).join('') + '</ul>' : UI.empty(t('x_queue_empty')), { ic: 'door', count: q.length, note: esc(t('x_queue_d')) }) +
        card(t('x_topay'), dueToday.length ? '<ul class="queue">' + dueToday.map(i => '<li><span class="q-n">' + ic('receipt', 'sm') + '</span><div>' + ptBtn(i.phone, pn(i)) + '<small><bdi dir="ltr">' + esc(i.no) + '</bdi> · ' + (i.ins ? esc(tx('x_ins_covers', { i: SX.insurer(i.ins).name })) : esc(t('x_cash_pt'))) + '</small></div><b class="q-amt">' + money(i.patShare) + '</b><button type="button" class="btn primary sm" data-act="collect" data-arg="' + esc(i.no) + '">' + esc(t('x_collect')) + '</button></li>').join('') + '</ul>' : UI.empty(t('x_topay_none')), { ic: 'wallet', count: dueToday.length, note: esc(t('x_topay_d')) }) + '</div>';
      // schedule grid
      const docs = APP.doctors.filter(d => inBranch(d.id) && (d.wd || []).includes(BK.parseKey(bDay).getDay()));
      const devs = S.devices.filter(d => inBranch(d.branch));
      const cols = bView === 'docs' ? docs : devs;
      let grid = '<div class="tbl-tools">' + seg('bday', days.map(k => [k, dayShort(k)]), bDay) + seg('bview', [['docs', t('x_by_doctor')], ['devs', t('x_by_device')]], bView) + '</div>';
      grid += '<div class="legend">' + [['teal', t('st_booked')], ['ok', t('st_confirmed')], ['amber', t('x_st_arrived')], ['violet', t('x_st_in')], ['mute', t('x_st_done')]].map(x => '<span><i class="lg ' + x[0] + '"></i>' + esc(x[1]) + '</span>').join('') + '</div>';
      if (!cols.length) grid += UI.empty(t('x_no_work'));
      else {
        grid += '<div class="tw grid-w"><table class="sched"><thead><tr><th scope="col">' + esc(t('th_time')) + '</th>' + cols.map(c => '<th scope="col">' + (bView === 'docs' ? Q.avatar(c, 'xs') : ic('cpu', 'sm')) + '<span>' + esc(L(c.name)) + '</span></th>').join('') + '</tr></thead><tbody>';
        BK.SLOTS.forEach(s => {
          grid += '<tr><th scope="row">' + esc(slot(s)) + '</th>';
          cols.forEach(c => {
            if (bView === 'docs') {
              const a = A.find(x => x.doctor === c.id && x.date === bDay && x.time === s && (BK.isActive(x) || x.status === 'done' || x.status === 'noshow'));
              const st = BK.slots(c.id, bDay).find(x => x.time === s);
              if (a) { const tone = a.status === 'done' ? 'mute' : a.status === 'noshow' ? 'bad' : a.stage === 'in' ? 'violet' : a.stage === 'arrived' ? 'amber' : a.status === 'confirmed' ? 'ok' : 'teal';
                grid += '<td><button type="button" class="cell ' + tone + '" data-act="appt" data-arg="' + a.id + '"><b>' + esc(pn(a)) + '</b><small>' + ic(({ whatsapp: 'chat', call: 'headset', portal: 'phoneSmall', staff: 'user', waitlist: 'repeat', system: 'zap' })[a.by] || 'user', 'sm') + esc(t('src_' + a.by)) + '</small></button></td>'; }
              else if (st && st.state === 'free') grid += '<td><button type="button" class="cell free" data-act="newAppt" data-arg="' + c.id + '|' + s + '" aria-label="' + esc(t('x_book_here')) + '">' + icon('plus', 'sm') + '</button></td>';
              else grid += '<td><span class="cell past"></span></td>';
            } else {
              const b = SX.dbook().find(x => x.dev === c.id && x.date === bDay && x.time === s && x.status !== 'cancelled');
              const st = SX.devSlots(c.id, bDay).find(x => x.time === s);
              if (b) grid += '<td><button type="button" class="cell teal" data-act="file" data-arg="' + esc(b.phone) + '"><b>' + esc(pn(b)) + '</b><small>' + esc(L(SX.svc(b.svc).name)) + '</small></button></td>';
              else if (st && st.state === 'free') grid += '<td><button type="button" class="cell free" data-act="newDev" data-arg="' + c.id + '|' + s + '" aria-label="' + esc(t('x_book_here')) + '">' + icon('plus', 'sm') + '</button></td>';
              else grid += '<td><span class="cell past"></span></td>';
            }
          });
          grid += '</tr>';
        });
        grid += '</tbody></table></div>';
      }
      h += card(t('x_sched'), grid, { ic: 'calendar', note: esc(t('x_sched_d')) });
      return h;
    },
    seg(name, v) { if (name === 'bday') bDay = v; if (name === 'bview') bView = v; UI.render(true); }
  };

  acts.callIn = id => { SX.setStage(id, 'in'); const a = BK.byId(id); toast(tx('x_called', { n: pn(a), r: S.rooms[a.doctor] || '' })); UI.render(true); };
  acts.collect = no => {
    const inv = SX.invoices().find(i => i.no === no); if (!inv) return;
    const s = sheet('<div class="sh-ic">' + ic('wallet') + '</div><h2>' + esc(tx('x_collect_t', { n: pn(inv) })) + '</h2><p class="muted">' + esc(inv.no) + '</p>' +
      '<div class="pay-sum"><div><span>' + esc(t('x_total')) + '</span><b>' + money(inv.total) + '</b></div>' + (inv.ins ? '<div><span>' + esc(tx('x_ins_part', { i: SX.insurer(inv.ins).name })) + '</span><b>− ' + money(inv.insShare) + '</b></div>' : '') + '<div class="big"><span>' + esc(t('x_pt_pays')) + '</span><b>' + money(inv.patShare) + '</b></div></div>' +
      '<p class="fld-l">' + esc(t('x_pay_how')) + '</p><div class="pay-m">' + ['mada', 'cash', 'card'].map(m => '<button type="button" class="btn ghost lg" data-m="' + m + '">' + esc(t('pay_' + m)) + '</button>').join('') + '</div>');
    s.el.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; SX.collect(no, b.dataset.m); s.close(); toast(tx('x_paid_ok', { v: inv.patShare })); UI.render(true); });
  };
  acts.appt = id => {
    const a = BK.byId(id); if (!a) return; const d = doctor(a.doctor), p = SX.pinfo(a.phone, a.name);
    const lines = [[t('th_doctor'), esc(L(d.name)) + ' · ' + esc(t('x_room')) + ' ' + esc(S.rooms[d.id] || '')], [t('x_when'), esc(dayShort(a.date)) + ' · ' + esc(slot(a.time))], [t('x_status'), stageChip(a)],
      [t('x_channel'), srcChip(a.by)], [t('x_created'), esc(dt(a.t || now()))], [t('x_ins'), p.ins ? esc(L(SX.insurer(p.ins).name)) + ' · <bdi dir="ltr">' + esc(p.insNo) + '</bdi>' : esc(t('x_no_ins'))]];
    if (a.stage) lines.push([t('x_st_arrived'), esc(dt(a.arrivedAt))]);
    const can = BK.isActive(a);
    const s = sheet('<div class="pf-head"><span class="pf-av">' + esc(pn(a).charAt(0)) + '</span><div><h2>' + esc(pn(a)) + '</h2><p dir="ltr">' + esc(a.phone) + '</p><small>' + esc(p.file) + '</small></div></div>' +
      '<dl class="kv">' + lines.map(l => '<div><dt>' + esc(l[0]) + '</dt><dd>' + l[1] + '</dd></div>').join('') + '</dl>' +
      '<div class="sheet-row wrap">' + (can && !a.stage && a.date === todayK() ? '<button type="button" class="btn primary" data-x="arrive">' + icon('check', 'sm') + esc(t('x_arrived_btn')) + '</button>' : '') +
      (can && a.status === 'booked' ? '<button type="button" class="btn ghost" data-x="confirm">' + esc(t('x_confirm_btn')) + '</button>' : '') +
      '<button type="button" class="btn ghost" data-x="file">' + ic('file', 'sm') + esc(t('x_open_file')) + '</button>' +
      (can && !a.stage ? '<button type="button" class="btn danger-soft" data-x="cancel">' + icon('calx', 'sm') + esc(t('s_cancel')) + '</button>' : '') + '</div>', { cls: 'wide' });
    s.el.addEventListener('click', e => {
      const b = e.target.closest('[data-x]'); if (!b) return; const x = b.dataset.x;
      if (x === 'arrive') { SX.setStage(a.id, 'arrived'); s.close(); toast(tx('x_arrived_ok', { n: pn(a) })); UI.render(true); }
      if (x === 'confirm') { const all = BK.appts(), y = all.find(z => z.id === a.id); y.status = 'confirmed'; Store.set('appts', all); SX.audit('au_confirm', { n: a.name }); s.close(); UI.render(true); }
      if (x === 'file') { s.close(); setTimeout(() => acts.file(a.phone), 230); }
      if (x === 'cancel') { const r = BK.cancel(a.id, 'staff', 'other'); SX.audit('au_cancel', { n: a.name }); if (r && r.filled) SX.log('refill', 'lg_refill', { n: a.name, d: d.name }); s.close(); toast(r && r.filled ? t('scx_done_fill').replace('{n}', pn(r.filled)) : t('scx_done')); UI.render(true); }
    });
  };
  /* quick booking from an empty cell */
  function bookSheet(title, svcs, onBook) {
    const s = sheet('<div class="sh-ic">' + icon('calcheck') + '</div><h2>' + esc(t('x_new_appt')) + '</h2><p class="muted">' + esc(title) + '</p><form id="nb" novalidate>' +
      '<label class="fld"><span>' + esc(t('f_phone')) + '</span><input name="phone" type="tel" inputmode="tel" dir="ltr" placeholder="05XXXXXXXX" autocomplete="off" required></label>' +
      '<label class="fld"><span>' + esc(t('f_name')) + '</span><input name="name" autocomplete="off" required></label><p class="hint" id="nbHint"></p>' +
      '<label class="fld"><span>' + esc(t('x_service')) + '</span><select name="svc">' + svcs.map(v => '<option value="' + v.id + '">' + esc(L(v.name)) + ' · ' + v.price + ' ' + esc(t('x_sar')) + '</option>').join('') + '</select></label>' +
      '<p class="err" role="alert"></p><button class="btn primary block lg" type="submit">' + esc(t('x_book_btn')) + '</button></form>');
    const f = s.el.querySelector('#nb'), hint = s.el.querySelector('#nbHint');
    f.phone.addEventListener('input', () => {
      const ph = toLatin(f.phone.value).replace(/\D/g, ''); const a = BK.appts().find(x => x.phone === ph);
      if (a) { f.name.value = pn(a); const p = SX.pinfo(ph, a.name); hint.innerHTML = icon('check', 'sm') + esc(tx('x_known', { f: p.file })) + (p.ins ? ' · ' + esc(L(SX.insurer(p.ins).name)) : ''); } else hint.textContent = '';
    });
    f.addEventListener('submit', e => {
      e.preventDefault(); const ph = toLatin(f.phone.value).replace(/\D/g, ''), nm = f.name.value.trim();
      if (!/^05\d{8}$/.test(ph)) { f.querySelector('.err').textContent = t('e_phone'); return; }
      if (nm.length < 2) { f.querySelector('.err').textContent = t('e_name'); return; }
      const known = BK.appts().find(x => x.phone === ph), name = known && pn(known) === nm ? known.name : nm;
      const r = onBook({ phone: ph, name, svc: f.svc.value });
      if (!r) { f.querySelector('.err').textContent = t('e_taken'); return; }
      s.close(); toast(tx('x_booked_ok', { n: nm })); UI.render(true);
    });
  }
  acts.newAppt = arg => {
    const [docId, time] = arg.split('|'), d = doctor(docId);
    bookSheet(L(d.name) + ' · ' + dayShort(bDay) + ' · ' + slot(time), SX.svcsFor(docId).filter(v => !v.dev), o => {
      const a = BK.book({ name: o.name, phone: o.phone, doctor: docId, date: bDay, time, by: 'staff' });
      if (a) { SX.audit('au_book', { n: o.name, d: d.name }); SX.log('confirm', 'lg_confirm', { n: o.name, d: d.name }); }
      return a;
    });
  };
  acts.newDev = arg => {
    const [devId, time] = arg.split('|'), dv = SX.dev(devId);
    bookSheet(L(dv.name) + ' · ' + dayShort(bDay) + ' · ' + slot(time), S.services.filter(v => v.dev === devId), o => SX.bookDevice({ dev: devId, svc: o.svc, date: bDay, time, name: o.name, phone: o.phone, by: 'staff' }));
  };

  /* ================= doctor screen ================= */
  let draft = null; // the open visit form
  function newDraft(a) { return { id: a.id, dx: [], rx: [], svcs: [SX.mainSvc(a.doctor).id], vitals: { bp: '', temp: '', wt: '' }, note: '', follow: 0 }; }
  mods.doctor = {
    render() {
      const docId = SX.myDoc(), d = doctor(docId);
      const T = BK.appts().filter(a => a.doctor === docId && a.date === todayK() && a.status !== 'cancelled').sort((a, b) => a.time.localeCompare(b.time));
      const cur = T.find(a => a.stage === 'in');
      if (!cur) draft = null; else if (!draft || draft.id !== cur.id) draft = newDraft(cur);
      const R = BK.ratings().filter(r => r.doctor === docId), avg = R.length ? (R.reduce((s, r) => s + r.stars, 0) / R.length).toFixed(1) : '—';
      const pick = '<label class="sel"><span class="sr">' + esc(t('th_doctor')) + '</span><select id="docPick">' + APP.doctors.map(x => '<option value="' + x.id + '"' + (x.id === docId ? ' selected' : '') + '>' + esc(L(x.name)) + '</option>').join('') + '</select></label>';
      let h = head(t('m_doctor'), L(d.title) + ' · ' + t('x_room') + ' ' + (S.rooms[docId] || ''), pick);
      h += kpis([kpi(t('x_k_today_pts'), num(T.length), { ic: 'users' }), kpi(t('x_st_done'), num(T.filter(a => a.status === 'done').length), { ic: 'check' }),
        kpi(t('x_k_waiting'), num(T.filter(a => a.stage === 'arrived').length), { ic: 'door', tone: T.some(a => a.stage === 'arrived') ? 'amber' : '' }), kpi(t('k_avg'), avg + ' ★', { ic: 'star', sub: esc(tx('x_n_ratings', { n: R.length })) })]);
      h += '<div class="doc-grid"><div>' + card(t('x_my_list'), T.length ? '<ul class="dlist">' + T.map(a => '<li class="' + (a.stage === 'in' ? 'on' : '') + '"><span class="dl-t">' + esc(slot(a.time)) + '</span><div>' + ptBtn(a.phone, pn(a)) + '<small>' + esc(SX.pinfo(a.phone, a.name).file) + '</small></div>' + stageChip(a) +
        (a.stage === 'arrived' && !cur ? '<button type="button" class="btn primary sm" data-act="callIn" data-arg="' + a.id + '">' + esc(t('x_call_in')) + '</button>' : '') + '</li>').join('') + '</ul>' : UI.empty(t('x_no_list')), { ic: 'list', count: T.length }) + '</div><div>';
      h += cur ? visitForm(cur) : card(t('x_visit'), '<div class="n-empty">' + ic('door') + '<p>' + esc(T.some(a => a.stage === 'arrived') ? t('x_call_next') : t('x_none_waiting')) + '</p></div>', { ic: 'steth' });
      return h + '</div></div>';
    },
    after(root) {
      const sel = root.querySelector('#docPick'); if (sel) sel.addEventListener('change', () => { SX.setDoc(sel.value); draft = null; UI.render(); });
      const f = root.querySelector('#vf'); if (!f) return;
      f.addEventListener('input', e => { const n = e.target.name; if (!n) return; if (['bp', 'temp', 'wt'].includes(n)) draft.vitals[n] = e.target.value; if (n === 'note') draft.note = e.target.value; });
      f.addEventListener('change', e => {
        const n = e.target.name;
        if (n === 'svc') { draft.svcs = [...f.querySelectorAll('[name=svc]:checked')].map(x => x.value); }
        if (n === 'follow') draft.follow = +e.target.value;
        if (n === 'dxAdd' && e.target.value) { if (!draft.dx.includes(e.target.value)) draft.dx.push(e.target.value); UI.render(true); }
      });
    }
  };
  function visitForm(a) {
    const p = SX.pinfo(a.phone, a.name), past = BK.appts().filter(x => x.phone === a.phone && x.status === 'done' && x.id !== a.id).sort((x, y) => BK.when(y) - BK.when(x)).slice(0, 3);
    const al = p.allergies.length ? '<span class="chip bad">' + ic('alert', 'sm') + esc(t('x_allergy')) + ': ' + esc(p.allergies.map(x => t('alg_' + x)).join('، ')) + '</span>' : chip(t('x_no_allergy'), 'ok');
    let h = '<section class="card x-card visit"><div class="v-head"><span class="pf-av">' + esc(pn(a).charAt(0)) + '</span><div><h2>' + esc(pn(a)) + '</h2><p>' + esc(t('sex_' + p.sex)) + ' · ' + esc(tx('x_age', { n: p.age })) + ' · ' + esc(p.blood) + ' · ' + esc(p.file) + '</p><div class="v-tags">' + al +
      p.chronic.map(c => chip(t('chr_' + c), 'amber')).join('') + (p.ins ? chip(L(SX.insurer(p.ins).name), 'teal') : chip(t('x_no_ins'), 'mute')) + '</div></div></div>';
    if (past.length) h += '<div class="v-hist"><p class="fld-l">' + esc(t('x_prev')) + '</p>' + past.map(x => { const v = SX.visitOf(x); return '<div><b>' + esc(dOnly(BK.when(x))) + '</b><span>' + esc((v.dx || []).map(c => c + ' ' + L((S.dx.find(z => z.code === c) || {}).name)).join('، ')) + '</span></div>'; }).join('') + '</div>';
    h += '<form id="vf" novalidate onsubmit="return false">';
    h += '<p class="fld-l">' + esc(t('x_vitals')) + '</p><div class="vit"><label><span>' + esc(t('x_bp')) + '</span><input name="bp" dir="ltr" placeholder="120/80" value="' + esc(draft.vitals.bp) + '" inputmode="numeric"></label><label><span>' + esc(t('x_temp')) + '</span><input name="temp" dir="ltr" placeholder="37.0" value="' + esc(draft.vitals.temp) + '" inputmode="decimal"></label><label><span>' + esc(t('x_wt')) + '</span><input name="wt" dir="ltr" placeholder="70" value="' + esc(draft.vitals.wt) + '" inputmode="decimal"></label></div>';
    h += '<p class="fld-l">' + esc(t('x_dx')) + ' <small>ICD-10</small></p><div class="dx-row">' + draft.dx.map(c => '<span class="chip violet">' + esc(c + ' · ' + L(S.dx.find(z => z.code === c).name)) + ' <button type="button" class="x-rm" data-act="dxRm" data-arg="' + c + '" aria-label="' + esc(t('x_remove')) + '">×</button></span>').join('') +
      '<select name="dxAdd" aria-label="' + esc(t('x_dx_add')) + '"><option value="">+ ' + esc(t('x_dx_add')) + '</option>' + S.dx.map(z => '<option value="' + z.code + '">' + esc(z.code + ' · ' + L(z.name)) + '</option>').join('') + '</select></div>';
    h += '<p class="fld-l">' + esc(t('x_done_svcs')) + '</p><div class="svc-row">' + SX.svcsFor(a.doctor).map(v => '<label class="svc"><input type="checkbox" name="svc" value="' + v.id + '"' + (draft.svcs.includes(v.id) ? ' checked' : '') + '><span>' + esc(L(v.name)) + '<small>' + v.price + ' ' + esc(t('x_sar')) + (v.dev ? ' · ' + esc(L(SX.dev(v.dev).name)) : '') + '</small></span></label>').join('') + '</div>';
    h += '<p class="fld-l">' + esc(t('x_rx')) + '</p>' + (draft.rx.length ? '<ul class="rx">' + draft.rx.map((r, i) => '<li>' + icon('pill', 'sm') + '<span><b>' + esc(L(S.drugs.find(d => d.id === r.drug).name)) + '</b><small>' + esc(t('fq_' + r.freq)) + ' · ' + esc(tx('x_days', { n: r.days })) + '</small></span><button type="button" class="x-rm" data-act="rxRm" data-arg="' + i + '" aria-label="' + esc(t('x_remove')) + '">×</button></li>').join('') + '</ul>' : '') +
      '<div class="rx-add"><select id="rxD" aria-label="' + esc(t('x_rx')) + '">' + S.drugs.map(d => '<option value="' + d.id + '">' + esc(L(d.name)) + '</option>').join('') + '</select><select id="rxF" aria-label="' + esc(t('x_freq')) + '">' + ['od', 'bid', 'tid', 'prn'].map(f => '<option value="' + f + '">' + esc(t('fq_' + f)) + '</option>').join('') + '</select><input id="rxN" type="number" min="1" max="90" value="5" aria-label="' + esc(t('x_days_l')) + '" dir="ltr"><button type="button" class="btn ghost sm" data-act="rxAdd">' + icon('plus', 'sm') + esc(t('x_add')) + '</button></div><p class="err" id="rxErr" role="alert"></p>';
    h += '<label class="fld"><span>' + esc(t('x_note')) + '</span><textarea name="note" rows="2">' + esc(draft.note) + '</textarea></label>';
    h += '<p class="fld-l">' + esc(t('x_follow')) + '</p><div class="fol">' + [0, 7, 14, 30].map(n => '<label><input type="radio" name="follow" value="' + n + '"' + (draft.follow === n ? ' checked' : '') + '><span>' + esc(n ? tx('x_after_days', { n }) : t('x_no_follow')) + '</span></label>').join('') + '</div>';
    h += '<div class="v-end"><button type="button" class="btn ghost" data-act="printRx">' + ic('print', 'sm') + esc(t('x_print_rx')) + '</button><button type="button" class="btn primary lg" data-act="finish" data-arg="' + a.id + '">' + icon('check', 'sm') + esc(t('x_finish')) + '</button></div>';
    h += '<p class="muted small v-auto">' + ic('zap', 'sm') + esc(t('x_finish_d')) + '</p></form></section>';
    return h;
  }
  // when a drug list changes, keep the open form as typed
  acts.dxRm = c => { draft.dx = draft.dx.filter(x => x !== c); UI.render(true); };
  acts.rxRm = i => { draft.rx.splice(+i, 1); UI.render(true); };
  acts.rxAdd = (x, b) => {
    const drug = document.getElementById('rxD').value, freq = document.getElementById('rxF').value, days = Math.max(1, Math.min(90, +document.getElementById('rxN').value || 1));
    const a = BK.byId(draft.id), p = SX.pinfo(a.phone, a.name);
    // safety check: penicillin allergy against amoxicillin, NSAID allergy against ibuprofen
    if ((drug === 'amox' && p.allergies.includes('penicillin')) || (drug === 'ibu' && p.allergies.includes('nsaid'))) {
      document.getElementById('rxErr').innerHTML = ic('alert', 'sm') + esc(tx('x_allergy_block', { a: t('alg_' + p.allergies[0]) })); return;
    }
    draft.rx.push({ drug, freq, days }); UI.render(true);
  };
  acts.finish = id => {
    const a = BK.byId(id);
    if (!draft.dx.length) { toast(t('x_need_dx'), 'err'); const s = document.querySelector('[name=dxAdd]'); if (s) s.focus(); return; }
    if (!draft.svcs.length) draft.svcs = [SX.mainSvc(a.doctor).id];
    const res = SX.finishVisit(id, { dx: draft.dx, rx: draft.rx, svcs: draft.svcs, vitals: draft.vitals, note: draft.note, follow: draft.follow });
    draft = null;
    sheet('<div class="sh-ic ok">' + icon('check') + '</div><h2>' + esc(t('x_fin_t')) + '</h2><p class="muted">' + esc(tx('x_fin_d', { n: pn(a) })) + '</p><ul class="auto-did">' + res.did.map(x => '<li>' + ic(x.ic) + '<span>' + esc(tx(x.key, x.key === 'fx_follow' ? { w: dayShort(x.vars.w), tm: slot(x.vars.tm) } : x.vars)) + '</span></li>').join('') + '</ul>' +
      '<div class="sheet-row"><button class="btn primary block lg" type="button" data-close>' + esc(t('x_next_pt')) + '</button></div>', { cls: 'wide' });
    UI.render(true);
  };
  acts.printRx = () => {
    const a = BK.byId(draft.id), d = doctor(a.doctor), p = SX.pinfo(a.phone, a.name);
    if (!draft.rx.length) return toast(t('x_rx_empty'), 'err');
    const box = document.getElementById('printBox');
    box.innerHTML = '<article class="rxp"><header><img src="' + APP.brand.logoIcon + '" alt="" width="54" height="54"><div><h2>' + esc(L(APP.brand.name)) + '</h2><p>' + esc(L(BK.branch(d.branch).name)) + '</p></div></header><h3>' + esc(t('x_rx_title')) + '</h3>' +
      '<dl class="kv"><div><dt>' + esc(t('th_patient')) + '</dt><dd>' + esc(pn(a)) + '</dd></div><div><dt>' + esc(t('x_file')) + '</dt><dd>' + esc(p.file) + '</dd></div><div><dt>' + esc(t('th_doctor')) + '</dt><dd>' + esc(L(d.name)) + '</dd></div><div><dt>' + esc(t('x_date')) + '</dt><dd>' + esc(fmt(now(), { day: 'numeric', month: 'long', year: 'numeric' })) + '</dd></div></dl>' +
      '<ol>' + draft.rx.map(r => '<li><b>' + esc(L(S.drugs.find(x => x.id === r.drug).name)) + '</b><span>' + esc(t('fq_' + r.freq)) + ' · ' + esc(tx('x_days', { n: r.days })) + '</span></li>').join('') + '</ol><footer>' + esc(t('x_rx_foot')) + '</footer></article>';
    document.body.classList.add('print-rx'); window.print(); setTimeout(() => document.body.classList.remove('print-rx'), 500);
  };

  /* ================= patient files ================= */
  let pq = '';
  function people() {
    const map = new Map();
    BK.appts().forEach(a => { if (!a.phone) return; const p = map.get(a.phone) || { phone: a.phone, name: a.name, last: 0, visits: 0 }; if (a.status === 'done') { p.visits++; p.last = Math.max(p.last, BK.when(a)); } map.set(a.phone, p); });
    const due = {}; SX.invoices().forEach(i => { if (i.status === 'due') due[i.phone] = (due[i.phone] || 0) + i.patShare; });
    return [...map.values()].map(p => Object.assign(p, { label: pn(p), due: due[p.phone] || 0, info: SX.pinfo(p.phone, p.name) })).sort((a, b) => b.last - a.last);
  }
  function rows(list) {
    const q = toLatin(pq).trim().toLowerCase();
    return list.filter(p => !q || p.label.toLowerCase().includes(q) || p.phone.includes(q) || p.info.file.toLowerCase().includes(q)).slice(0, 80).map(p => ({ attrs: '', cells: [
      ptBtn(p.phone, p.label) + '<small class="sub" dir="ltr">' + esc(p.phone) + '</small>', esc(p.info.file), p.info.ins ? esc(L(SX.insurer(p.info.ins).name)) : '<span class="muted">' + esc(t('x_no_ins')) + '</span>',
      num(p.visits), p.due ? '<b class="bad-t">' + money(p.due) + '</b>' : '—', p.last ? esc(dOnly(p.last)) : '—'] }));
  }
  const PCOLS = () => [t('th_patient'), t('x_file'), t('x_ins'), t('pf_visits'), t('x_k_due'), t('th_last')];
  mods.patients = {
    render() {
      const all = people();
      let h = head(t('m_patients'), t('x_pat_d'));
      h += kpis([kpi(t('k_patients'), num(all.length), { ic: 'users' }), kpi(t('x_insured'), num(all.filter(p => p.info.ins).length), { ic: 'shield' }),
        kpi(t('x_with_allergy'), num(all.filter(p => p.info.allergies.length).length), { ic: 'alert' }), kpi(t('x_owing'), num(all.filter(p => p.due).length), { ic: 'wallet', go: 'finance' })]);
      h += '<label class="search card">' + icon('search') + '<input id="pq" type="search" autocomplete="off" placeholder="' + esc(t('x_pat_search')) + '" value="' + esc(pq) + '" aria-label="' + esc(t('x_pat_search')) + '"></label>';
      h += '<div id="pList">' + table(PCOLS(), rows(all)) + '</div>';
      return h;
    },
    after(root) { const i = root.querySelector('#pq'); i.addEventListener('input', () => { pq = i.value; root.querySelector('#pList').innerHTML = table(PCOLS(), rows(people())); }); }
  };
  acts.file = phone => {
    const A = BK.appts().filter(a => a.phone === phone).sort((a, b) => BK.when(b) - BK.when(a)); if (!A.length && !SX.dbook().some(b => b.phone === phone)) return;
    const nm = A[0] ? A[0].name : SX.dbook().find(b => b.phone === phone).name, p = SX.pinfo(phone, nm);
    const inv = SX.invoices().filter(i => i.phone === phone), w = BK.wallets()[phone];
    const due = inv.filter(i => i.status === 'due').reduce((s, i) => s + i.patShare, 0);
    const stat = (n, l, c) => '<div class="pf-stat ' + (c || '') + '"><b>' + n + '</b><small>' + esc(l) + '</small></div>';
    const sec = (title, n, body) => '<section class="pf-sec"><h3>' + esc(title) + ' <span class="cnt">' + n + '</span></h3>' + body + '</section>';
    let h = '<div class="pf-head"><span class="pf-av">' + esc(BK.pname({ name: nm }).charAt(0)) + '</span><div><h2>' + esc(BK.pname({ name: nm })) + '</h2><p dir="ltr">' + esc(phone) + '</p><small>' + esc(p.file) + ' · ' + esc(t('sex_' + p.sex)) + ' · ' + esc(tx('x_age', { n: p.age })) + ' · ' + esc(p.blood) + ' · ' + esc(t('nat_' + p.nat)) + '</small></div></div>';
    h += '<div class="v-tags">' + (p.allergies.length ? '<span class="chip bad">' + ic('alert', 'sm') + esc(t('x_allergy')) + ': ' + esc(p.allergies.map(x => t('alg_' + x)).join('، ')) + '</span>' : chip(t('x_no_allergy'), 'ok')) + p.chronic.map(c => chip(t('chr_' + c), 'amber')).join('') +
      (p.ins ? chip(L(SX.insurer(p.ins).name) + ' · ' + p.insNo, 'teal') : chip(t('x_no_ins'), 'mute')) + '</div>';
    h += '<div class="pf-stats">' + stat(A.filter(a => a.status === 'done').length, t('pf_visits')) + stat(A.filter(a => BK.isActive(a) && BK.when(a) > now()).length, t('pf_upcoming')) + stat(A.filter(a => a.status === 'noshow').length, t('st_noshow'), 'bad') + stat(money(due, true), t('x_k_due'), due ? 'bad' : '') + stat(num(w ? w.points : 0), t('pf_points'), 'amber') + '</div>';
    h += sec(t('x_med_hist'), A.filter(a => a.status === 'done').length, '<ul class="pf-list">' + A.filter(a => a.status === 'done').slice(0, 10).map(a => { const v = SX.visitOf(a);
      return '<li><span><b>' + esc(dOnly(BK.when(a))) + ' · ' + esc(L(doctor(a.doctor).name)) + '</b><small>' + esc((v.dx || []).map(c => c + ' ' + L((S.dx.find(z => z.code === c) || {}).name)).join('، ')) + (v.rx && v.rx.length ? ' · ' + esc(tx('x_n_rx', { n: v.rx.length })) : '') + (v.vitals && v.vitals.bp ? ' · ' + esc(t('x_bp')) + ' ' + esc(v.vitals.bp) : '') + '</small></span></li>'; }).join('') + '</ul>');
    h += sec(t('pf_appts'), A.length, '<ul class="pf-list">' + A.slice(0, 8).map(a => '<li><span><b>' + esc(dayShort(a.date)) + ' · ' + esc(slot(a.time)) + '</b><small>' + esc(L(doctor(a.doctor).name)) + '</small></span><span class="pf-end">' + srcChip(a.by) + stageChip(a) + '</span></li>').join('') + '</ul>');
    h += sec(t('x_invoices'), inv.length, inv.length ? '<ul class="pf-list">' + inv.slice(0, 8).map(i => '<li><span><b dir="ltr">' + esc(i.no) + '</b><small>' + esc(dOnly(i.t)) + ' · ' + money(i.total) + '</small></span><span class="pf-end">' + (i.status === 'paid' ? chip(t('pay_' + i.method), 'ok') : chip(t('x_due'), 'bad')) + '<button type="button" class="btn ghost sm" data-act="inv" data-arg="' + esc(i.no) + '">' + esc(t('open')) + '</button></span></li>').join('') + '</ul>' : '<p class="muted small">—</p>');
    sheet(h, { cls: 'wide pf' });
  };

  UI.people = people;
})();
