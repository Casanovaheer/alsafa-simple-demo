/* Automation centre, WhatsApp assistant, AI phone line, team and permissions */
(function () {
  const { Store, L, t, esc, icon, fmt, slot, ago, num, toast, sheet, doctor, toLatin } = Q;
  const { mods, acts, state, ic, money, pn, tx, dayShort, dt, dOnly, kpi, kpis, card, chip, seg, head, explain, table, bars, ptBtn, srcChip, H, D } = UI;
  const S = APP.sys;
  const now = () => Date.now();
  const RIC = { confirm: 'calcheck', remind24: 'bell', remind2: 'clock', refill: 'repeat', noshow: 'calx', invoice: 'receipt', claim: 'shield', stock: 'box', po: 'send', expiry: 'alert', rate: 'star', lowrate: 'phone', follow: 'calendar', weekly: 'chart' };

  /* ================= automation centre ================= */
  let lFilter = 'all';
  mods.auto = {
    render() {
      const LOG = Store.get('x_log', []), wk = now() - 7 * D;
      const count = r => LOG.filter(l => l.rule === r && l.t > wk).length;
      const extra = { remind24: BK.appts().filter(a => BK.when(a) > now() - 6 * D && BK.when(a) < now() + D && a.status !== 'cancelled').length, remind2: BK.appts().filter(a => BK.when(a) > now() - 7 * D && BK.when(a) < now() && a.status === 'done').length };
      let h = head(t('m_auto'), t('x_auto_d'));
      h += explain(t('x_auto_why'), 'zap');
      h += '<div class="rules">' + S.rules.map(r => { const on = SX.ruleOn(r), n = extra[r] != null ? Math.max(extra[r], count(r)) : count(r);
        return '<article class="rule' + (on ? '' : ' off') + '"><span class="r-ic">' + ic(RIC[r]) + '</span><div><h3>' + esc(t('ru_' + r)) + '</h3><p>' + esc(t('ru_' + r + '_d')) + '</p><small>' + esc(tx('x_ran', { n })) + '</small></div>' +
          '<label class="sw"><input type="checkbox" role="switch" data-rule="' + r + '"' + (on ? ' checked' : '') + ' aria-label="' + esc(t('ru_' + r)) + '"><span></span></label></article>'; }).join('') + '</div>';
      // reminders for tomorrow
      const rem = Store.get('x_rem', {}), tk = BK.dkey(BK.addDays(BK.today(), 1));
      const tom = BK.appts().filter(a => a.date === tk && BK.isActive(a) && UI.inBranch(a.doctor)).sort((a, b) => a.time.localeCompare(b.time));
      const RS = { confirmed: ['x_r_conf', 'ok'], sent: ['x_r_sent', 'teal'], noreply: ['x_r_noreply', 'amber'] };
      const unsent = tom.filter(a => !rem[a.id]).length;
      h += card(tx('x_rem_t', { d: dayShort(tk) }), table([t('th_time'), t('th_patient'), t('th_doctor'), t('x_status')], tom.map(a => [esc(slot(a.time)), ptBtn(a.phone, pn(a)), esc(L(doctor(a.doctor).name)), rem[a.id] ? chip(t(RS[rem[a.id]][0]), RS[rem[a.id]][1]) : chip(t('x_r_wait'), 'mute')])),
        { ic: 'bell', count: tom.length, note: esc(t('x_rem_d')), tools: unsent ? '<button type="button" class="btn primary sm" data-act="sendRem">' + ic('send', 'sm') + esc(tx('x_send_rem', { n: unsent })) + '</button>' : '' });
      // low ratings: someone must call back
      const cb = Store.get('x_cb', []);
      const low = BK.ratings().filter(r => r.stars <= 2 && r.t > now() - 14 * D);
      h += card(t('x_cb_t'), low.length ? '<ul class="pf-list">' + low.map(r => '<li><span><b>' + '★'.repeat(r.stars) + ' · ' + esc(pn(r)) + '</b><small>' + esc(L(r.note) || '—') + ' · ' + esc(ago(r.t)) + '</small></span><span class="pf-end">' +
        (cb.includes(r.id) ? chip(t('x_cb_done'), 'ok') : (r.phone ? '<a class="btn ghost sm" href="tel:' + esc(r.phone) + '">' + icon('phone', 'sm') + esc(t('call')) + '</a>' : '') + '<button type="button" class="btn ghost sm" data-act="cbDone" data-arg="' + r.id + '">' + esc(t('x_cb_mark')) + '</button>') + '</span></li>').join('') + '</ul>' : UI.empty(t('x_cb_none')), { ic: 'phone', count: low.filter(r => !cb.includes(r.id)).length, note: esc(t('x_cb_d')) });
      // the log
      const opts = [['all', t('all')]].concat(S.rules.filter(r => LOG.some(l => l.rule === r)).map(r => [r, t('ru_' + r)]));
      const lg = LOG.filter(l => lFilter === 'all' || l.rule === lFilter).slice(0, 40);
      h += card(t('x_log_t'), '<label class="sel"><span class="sr">' + esc(t('x_filter')) + '</span><select id="lf">' + opts.map(o => '<option value="' + o[0] + '"' + (o[0] === lFilter ? ' selected' : '') + '>' + esc(o[1]) + '</option>').join('') + '</select></label>' +
        '<ol class="feed-list xlog">' + lg.map(l => '<li class="fi teal"><span class="fi-ic">' + ic(RIC[l.rule] || 'zap') + '</span><div><p>' + esc(tx(l.key, l.vars)) + '</p><time>' + esc(ago(l.t)) + ' · ' + esc(t('ru_' + l.rule)) + '</time></div></li>').join('') + '</ol>', { ic: 'activity', note: esc(t('x_log_d')) });
      return h;
    },
    after(root) {
      root.querySelectorAll('[data-rule]').forEach(i => i.addEventListener('change', () => { SX.setRule(i.dataset.rule, i.checked); toast(tx(i.checked ? 'x_rule_on' : 'x_rule_off', { r: t('ru_' + i.dataset.rule) })); UI.render(true); }));
      const lf = root.querySelector('#lf'); if (lf) lf.addEventListener('change', () => { lFilter = lf.value; UI.render(true); });
    }
  };
  acts.sendRem = () => {
    const rem = Store.get('x_rem', {}), tk = BK.dkey(BK.addDays(BK.today(), 1)); let n = 0;
    BK.appts().filter(a => a.date === tk && BK.isActive(a) && !rem[a.id]).forEach(a => { rem[a.id] = 'sent'; n++; SX.log('remind24', 'lg_remind', { n: a.name, d: doctor(a.doctor).name }); });
    Store.set('x_rem', rem); toast(tx('x_rem_sent', { n })); UI.render(true);
  };
  acts.cbDone = id => { const cb = Store.get('x_cb', []); cb.push(id); Store.set('x_cb', cb); SX.audit('au_callback', {}); UI.render(true); };

  /* ================= WhatsApp assistant (simulation) ================= */
  let chat = [], who = null, busy = false;
  function samplePeople() {
    const seen = new Set(), out = [];
    BK.appts().forEach(a => { if (a.phone && !seen.has(a.phone) && out.length < 3 && a.seed) { seen.add(a.phone); out.push({ phone: a.phone, name: a.name }); } });
    out.push({ phone: '0551234567', name: { ar: 'رقم جديد', en: 'New number' } });
    return out;
  }
  const B = (l, v) => ({ l, v });
  function say(text, btns) { chat.push({ from: 'bot', text, btns: btns || [], t: now() }); }
  const menuBtns = () => [B(t('wa_b_book'), 'book'), B(t('wa_b_mine'), 'mine'), B(t('wa_b_prices'), 'prices'), B(t('wa_b_hours'), 'hours'), B(t('wa_b_staff'), 'staff')];
  function bot(v) {
    const p = who;
    if (v === 'menu') return say(tx('wa_hi', { b: APP.brand.name }), menuBtns());
    if (v === 'book') return say(t('wa_which'), APP.specialties.map(s => B(L(s.name), 'spec:' + s.id)));
    if (v.startsWith('spec:')) { const docs = APP.doctors.filter(d => d.spec === v.slice(5)); return say(t('wa_which_doc'), docs.map(d => B(L(d.name), 'doc:' + d.id))); }
    if (v.startsWith('doc:')) {
      const id = v.slice(4), out = [];
      for (const k of BK.days(id)) { BK.slots(id, k).filter(s => s.state === 'free').slice(0, 2).forEach(s => { if (out.length < 3) out.push(B(dayShort(k) + ' · ' + slot(s.time), 'slot:' + id + '|' + k + '|' + s.time)); }); if (out.length >= 3) break; }
      if (!out.length) return say(t('wa_full'), [B(t('wa_b_book'), 'book')]);
      return say(tx('wa_slots', { d: doctor(id).name }), out);
    }
    if (v.startsWith('slot:')) {
      const [id, k, tm] = v.slice(5).split('|'), d = doctor(id);
      const a = BK.book({ name: p.name, phone: p.phone, doctor: id, date: k, time: tm, by: 'whatsapp' });
      if (!a) return say(t('e_taken'), [B(t('wa_b_book'), 'doc:' + id)]);
      SX.log('confirm', 'lg_wa_book', { n: p.name, d: d.name });
      const pi = SX.pinfo(p.phone, p.name);
      return say(tx('wa_booked', { d: d.name, w: dayShort(k) + ' · ' + slot(tm), b: BK.branch(d.branch).name }) + (pi.ins ? '\n' + tx('wa_ins', { i: SX.insurer(pi.ins).name }) : '') + '\n' + t('wa_remind'), [B(t('wa_b_mine'), 'mine'), B(t('wa_b_menu'), 'menu')]);
    }
    if (v === 'mine') {
      const up = BK.mine(p.phone).filter(a => BK.isActive(a) && BK.when(a) > now());
      if (!up.length) return say(t('wa_none'), [B(t('wa_b_book'), 'book')]);
      return say(t('wa_yours') + '\n' + up.map(a => '• ' + L(doctor(a.doctor).name) + ' · ' + dayShort(a.date) + ' · ' + slot(a.time)).join('\n'), up.slice(0, 3).map(a => B(tx('wa_b_cx', { w: dayShort(a.date) + ' ' + slot(a.time) }), 'cx:' + a.id)).concat([B(t('wa_b_menu'), 'menu')]));
    }
    if (v.startsWith('cx:')) {
      const r = BK.cancel(v.slice(3), 'patient', 'other');
      if (r) SX.log(r.filled ? 'refill' : 'confirm', r.filled ? 'lg_refill' : 'lg_wa_cx', { n: p.name, d: doctor(r.appt.doctor).name });
      return say(t('wa_cx_done'), [B(t('wa_b_book'), 'book'), B(t('wa_b_menu'), 'menu')]);
    }
    if (v === 'prices') return say(t('wa_prices') + '\n' + APP.specialties.map(s => { const v0 = S.services.find(x => x.spec === s.id); return '• ' + L(v0.name) + ': ' + v0.price + ' ' + t('x_sar'); }).join('\n') + '\n' + t('wa_prices_note'), [B(t('wa_b_book'), 'book'), B(t('wa_b_menu'), 'menu')]);
    if (v === 'hours') return say(t('wa_hours') + '\n' + APP.brand.branches.map(b => '• ' + L(b.name) + ': ' + b.phone).join('\n'), [B(t('wa_b_book'), 'book'), B(t('wa_b_menu'), 'menu')]);
    if (v === 'staff') { SX.log('confirm', 'lg_handoff', { n: p.name }); return say(t('wa_staff'), [B(t('wa_b_menu'), 'menu')]); }
    return say(t('wa_unknown'), menuBtns());
  }
  function understand(txt) {
    const s = toLatin(txt).toLowerCase();
    if (/الغ|إلغ|cancel|مواعيدي|موعدي/.test(s)) return 'mine';
    if (/موعد|احجز|حجز|book|appoint/.test(s)) return 'book';
    if (/سعر|كم|price|cost|بكم/.test(s)) return 'prices';
    if (/دوام|موقع|وين|مكان|hour|open|where|location/.test(s)) return 'hours';
    if (/موظف|انسان|شخص|staff|human/.test(s)) return 'staff';
    if (/سلام|مرحبا|هلا|hi|hello/.test(s)) return 'menu';
    return '?';
  }
  function send(label, v) {
    if (busy) return; chat.push({ from: 'me', text: label, t: now() }); busy = true; paintChat(true);
    setTimeout(() => { bot(v); busy = false; paintChat(); }, 650);
  }
  function paintChat(typing) {
    const box = document.getElementById('waBody'); if (!box) return;
    box.innerHTML = chat.map((m, i) => '<div class="bub ' + (m.from === 'me' ? 'out' : 'in') + '"><p>' + esc(m.text).replace(/\n/g, '<br>') + '</p>' +
      (m.btns && m.btns.length && i === chat.length - 1 ? '<div class="wa-btns">' + m.btns.map(b => '<button type="button" data-wv="' + esc(b.v) + '">' + esc(b.l) + '</button>').join('') + '</div>' : '') + '<time>' + esc(fmt(m.t, { hour: '2-digit', minute: '2-digit' })) + (m.from === 'me' ? ' ✓✓' : '') + '</time></div>').join('') +
      (typing ? '<div class="bub in typing" aria-label="…"><i></i><i></i><i></i></div>' : '');
    box.scrollTop = box.scrollHeight;
  }
  mods.wa = {
    render() {
      const ppl = samplePeople(); if (!who || !ppl.some(p => p.phone === who.phone)) { who = ppl[0]; chat = []; }
      if (!chat.length) bot('menu');
      const wk = now() - 7 * D, A = BK.appts().filter(a => a.by === 'whatsapp');
      const LOG = Store.get('x_log', []);
      let h = head(t('m_wa'), t('x_wa_d'));
      h += kpis([kpi(t('x_wa_k1'), num(A.filter(a => a.t > wk).length), { ic: 'calcheck' }), kpi(t('x_wa_k2'), num(LOG.filter(l => l.key === 'lg_wa_cx' && l.t > wk).length + BK.appts().filter(a => a.status === 'cancelled' && a.cancelledAt > wk && a.cancelledBy === 'patient').length), { ic: 'calx' }),
        kpi(t('x_wa_k3'), num(LOG.filter(l => l.rule === 'remind24' && l.t > wk).length + BK.appts().filter(a => BK.when(a) > now() - 6 * D && BK.when(a) < now() + D).length), { ic: 'bell' }), kpi(t('x_wa_k4'), num(LOG.filter(l => l.key === 'lg_handoff').length + 3), { ic: 'user' })]);
      h += '<div class="wa-grid"><div class="wa-phone"><div class="wa-who"><label><span>' + esc(t('x_wa_as')) + '</span><select id="waWho">' + ppl.map(p => '<option value="' + p.phone + '"' + (p.phone === who.phone ? ' selected' : '') + '>' + esc(pn(p)) + ' · ' + p.phone + '</option>').join('') + '</select></label></div>' +
        '<div class="wa-mock wa-live"><div class="wa-top">' + '<img src="' + APP.brand.logoIcon + '" alt="" width="30" height="30"><div><b>' + esc(L(APP.brand.name)) + '</b><small>' + esc(t('x_wa_bot')) + '</small></div></div><div class="wa-body" id="waBody" aria-live="polite"></div>' +
        '<form class="wa-in" id="waF"><input id="waT" autocomplete="off" placeholder="' + esc(t('x_wa_type')) + '" aria-label="' + esc(t('x_wa_type')) + '"><button type="submit" aria-label="' + esc(t('x_send')) + '">' + ic('send') + '</button></form></div><p class="muted small center">' + esc(t('x_wa_sim')) + '</p></div>';
      h += '<div>' + card(t('x_wa_recent'), table([t('th_patient'), t('th_doctor'), t('x_when'), t('x_booked_at')], A.sort((a, b) => b.t - a.t).slice(0, 12).map(a => [ptBtn(a.phone, pn(a)), esc(L(doctor(a.doctor).name)), esc(dayShort(a.date) + ' · ' + slot(a.time)), esc(ago(a.t))])), { ic: 'chat', note: esc(t('x_wa_recent_d')) }) +
        card(t('x_wa_can'), '<ul class="can">' + ['wa_c1', 'wa_c2', 'wa_c3', 'wa_c4', 'wa_c5', 'wa_c6'].map(k => '<li>' + icon('check', 'sm') + esc(t(k)) + '</li>').join('') + '</ul>', { ic: 'zap' }) + '</div></div>';
      return h;
    },
    after(root) {
      paintChat();
      root.querySelector('#waBody').addEventListener('click', e => { const b = e.target.closest('[data-wv]'); if (b) send(b.textContent, b.dataset.wv); });
      root.querySelector('#waF').addEventListener('submit', e => { e.preventDefault(); const i = root.querySelector('#waT'), v = i.value.trim(); if (!v) return; i.value = ''; send(v, understand(v)); });
      root.querySelector('#waWho').addEventListener('change', e => { who = samplePeople().find(p => p.phone === e.target.value); chat = []; bot('menu'); paintChat(); });
    }
  };

  /* ================= AI phone line ================= */
  function script(c) {
    const d = doctor(c.doctor) || APP.doctors[0], nm = BK.pname({ name: c.name });
    const L1 = k => tx(k, { b: APP.brand.name, d: d.name, n: nm });
    const base = [['ai', L1('cl_hi')]];
    const by = {
      book: [['pt', L1('cl_book_q')], ['ai', L1('cl_book_a')], ['pt', L1('cl_ok')], ['ai', L1('cl_book_done')]],
      info: [['pt', L1('cl_info_q')], ['ai', L1('cl_info_a')], ['pt', L1('cl_thanks')], ['ai', L1('cl_bye')]],
      cancel: [['pt', L1('cl_cx_q')], ['ai', L1('cl_cx_a')], ['pt', L1('cl_ok')], ['ai', L1('cl_cx_done')]],
      move: [['pt', L1('cl_mv_q')], ['ai', L1('cl_mv_a')], ['pt', L1('cl_ok')], ['ai', L1('cl_mv_done')]],
      staff: [['pt', L1('cl_st_q')], ['ai', L1('cl_st_a')]]
    };
    return base.concat(by[c.outcome] || by.info);
  }
  const OUT = { book: 'ok', info: 'teal', cancel: 'bad', move: 'violet', staff: 'amber' };
  mods.calls = {
    render() {
      const C = SX.calls(), wk = now() - 7 * D, W = C.filter(c => c.t > wk);
      const avg = W.length ? Math.round(W.reduce((s, c) => s + c.dur, 0) / W.length) : 0;
      let h = head(t('m_calls'), t('x_calls_d'), '<button type="button" class="btn primary sm" data-act="simCall">' + icon('phone', 'sm') + esc(t('x_sim_call')) + '</button>');
      h += kpis([kpi(t('x_c_k1'), num(W.length), { ic: 'headset', sub: esc(t('x_7d')) }), kpi(t('x_c_k2'), num(W.filter(c => c.outcome === 'book').length), { ic: 'calcheck' }),
        kpi(t('x_c_k3'), num(W.filter(c => c.after).length), { ic: 'clock', sub: esc(t('x_c_k3d')) }), kpi(t('x_c_k4'), Math.floor(avg / 60) + ':' + String(avg % 60).padStart(2, '0'), { ic: 'activity' }),
        kpi(t('x_c_k5'), (W.length ? Math.round(W.filter(c => c.outcome !== 'staff').length / W.length * 100) : 0) + '%', { ic: 'zap' })]);
      h += explain(t('x_calls_how'), 'headset');
      h += card(t('x_calls_log'), table([t('x_when'), t('x_caller'), t('x_dur'), t('x_outcome'), ''], C.slice(0, 40).map(c => [esc(dt(c.t)) + (c.after ? ' ' + chip(t('x_after'), 'violet') : ''), ptBtn(c.phone, pn(c)), '<span dir="ltr">' + Math.floor(c.dur / 60) + ':' + String(c.dur % 60).padStart(2, '0') + '</span>', chip(t('co_' + c.outcome), OUT[c.outcome]), '<button type="button" class="btn ghost sm" data-act="callTx" data-arg="' + c.id + '">' + esc(t('x_transcript')) + '</button>'])), { ic: 'list' });
      return h;
    }
  };
  acts.callTx = id => { const c = SX.calls().find(x => x.id === id); if (!c) return; sheet('<h2>' + esc(t('x_transcript')) + '</h2><p class="muted">' + esc(pn(c)) + ' · ' + esc(dt(c.t)) + '</p><div class="tx">' + script(c).map(l => '<p class="' + l[0] + '"><b>' + esc(l[0] === 'ai' ? t('x_ai') : t('x_caller')) + '</b>' + esc(l[1]) + '</p>').join('') + '</div>', { cls: 'wide' }); };
  acts.simCall = () => {
    // a caller asks for the first free paediatric visit; the assistant books it while they are on the line
    const docId = 'fahad', pool = BK.appts().filter(a => a.seed && a.phone), p = pool[Math.floor(Math.random() * pool.length)];
    let k = null, tm = null; for (const d of BK.days(docId)) { const s = BK.slots(docId, d).find(x => x.state === 'free'); if (s) { k = d; tm = s.time; break; } }
    const c = { id: 'C-' + Math.floor(8000 + Math.random() * 999), t: now(), phone: p.phone, name: p.name, doctor: docId, dur: 0, outcome: 'book', after: new Date().getHours() >= 21 || new Date().getHours() < 9 };
    const lines = [['ai', tx('cl_hi', { b: APP.brand.name })], ['pt', t('cl_sim_q')], ['ai', tx('cl_sim_a', { d: doctor(docId).name, w: k ? dayShort(k) + ' · ' + slot(tm) : '—' })], ['pt', t('cl_ok')], ['ai', tx('cl_sim_done', { n: BK.pname(p) })]];
    const s = sheet('<div class="call-h"><span class="ring-ic">' + icon('phone') + '</span><div><h2>' + esc(t('x_incoming')) + '</h2><p dir="ltr">' + esc(p.phone) + '</p></div><span class="live sm" id="cState"><span class="pulse"></span>' + esc(t('x_ai_answering')) + '</span></div><div class="tx" id="cTx" aria-live="polite"></div><p class="muted small" id="cEnd"></p>', { cls: 'wide' });
    let i = 0;
    const box = s.el.querySelector('#cTx');
    const step = () => {
      if (!document.body.contains(box)) return;
      if (i < lines.length) { const l = lines[i++]; box.insertAdjacentHTML('beforeend', '<p class="' + l[0] + ' in"><b>' + esc(l[0] === 'ai' ? t('x_ai') : t('x_caller')) + '</b>' + esc(l[1]) + '</p>'); setTimeout(step, 1100); return; }
      if (k) { BK.book({ name: p.name, phone: p.phone, doctor: docId, date: k, time: tm, by: 'call' }); SX.log('confirm', 'lg_call_book', { n: p.name }); }
      c.dur = 47 + Math.floor(Math.random() * 30); const all = SX.calls(); all.unshift(c); Store.set('x_calls', all);
      s.el.querySelector('#cState').innerHTML = icon('check', 'sm') + esc(t('x_call_ended'));
      s.el.querySelector('#cEnd').textContent = t('x_call_result');
      UI.render(true);
    };
    setTimeout(step, 500);
  };

  /* ================= team and permissions ================= */
  let aUser = 'all';
  mods.team = {
    render() {
      const AU = Store.get('x_audit', []);
      const roles = Object.keys(S.roles), allMods = ['owner', 'reports', 'board', 'doctor', 'patients', 'finance', 'insurance', 'stock', 'auto', 'wa', 'calls', 'team'];
      let h = head(t('m_team'), t('x_team_d'));
      h += card(t('x_perm_t'), '<div class="tw"><table class="x-tbl perm"><thead><tr><th scope="col">' + esc(t('x_screen')) + '</th>' + roles.map(r => '<th scope="col">' + esc(t('role_' + r)) + '</th>').join('') + '</tr></thead><tbody>' +
        allMods.map(m => '<tr><th scope="row">' + esc(t('m_' + m)) + '</th>' + roles.map(r => '<td>' + (S.roles[r].includes(m) ? '<span class="yes" aria-label="✓">' + icon('check', 'sm') + '</span>' : '<span class="no" aria-label="—">—</span>') + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>', { ic: 'lock', note: esc(t('x_perm_d')) });
      h += card(t('x_users'), table([t('x_name'), t('x_role'), t('x_branch'), t('x_last_act')], S.users.map(u => { const last = AU.find(a => a.user === u.id);
        return [esc(L(u.name)), chip(t('role_' + u.role), 'teal'), esc(u.branch ? L(BK.branch(u.branch).name) : t('x_all_branches')), last ? esc(ago(last.t)) : '—']; })), { ic: 'users' });
      const list = AU.filter(a => aUser === 'all' || a.user === aUser).slice(0, 50);
      h += card(t('x_audit_t'), '<label class="sel"><span class="sr">' + esc(t('x_filter')) + '</span><select id="au"><option value="all">' + esc(t('x_everyone')) + '</option>' + S.users.map(u => '<option value="' + u.id + '"' + (u.id === aUser ? ' selected' : '') + '>' + esc(L(u.name)) + '</option>').join('') + '</select></label>' +
        table([t('x_when'), t('x_who'), t('x_what')], list.map(a => [esc(dt(a.t)), esc(L(SX.user(a.user).name)), esc(tx(a.key, Object.assign({}, a.vars, a.vars.m ? { m: t('pay_' + a.vars.m) } : {}, a.vars.s ? { s: t('cs_' + a.vars.s) === 'cs_' + a.vars.s ? a.vars.s : t('cs_' + a.vars.s) } : {}, a.vars.r && S.rules.includes(a.vars.r) ? { r: t('ru_' + a.vars.r) } : {})))])), { ic: 'file', note: esc(t('x_audit_d')) });
      return h;
    },
    after(root) { const s = root.querySelector('#au'); if (s) s.addEventListener('change', () => { aUser = s.value; UI.render(true); }); }
  };
})();
