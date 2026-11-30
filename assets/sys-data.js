/* Management system data layer (window.SX).
   Builds on BK (appointments, ratings, points) from data.js. Demo only: everything lives in localStorage.
   The point of this layer: one action by a person sets off the rest automatically
   (closing a visit issues the invoice, sends the claim, deducts stock, books the follow-up). */
(function () {
  const { Store, L, t, ref } = Q;
  const S = APP.sys;
  const SEED = 3;
  const H = 3600e3, D = 864e5;
  const now = () => Date.now();

  /* ---------- small helpers ---------- */
  function hash(s) { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { let s = seed | 0; return () => { s = s + 0x6D2B79F5 | 0; let x = Math.imul(s ^ s >>> 15, 1 | s); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; }
  const pickH = (arr, key, salt) => arr[hash(key + (salt || '')) % arr.length];
  const round2 = n => Math.round(n * 100) / 100;
  const svc = id => S.services.find(s => s.id === id);
  const dev = id => S.devices.find(d => d.id === id);
  const item = id => S.stock.find(s => s.id === id);
  const insurer = id => S.insurers.find(i => i.id === id);
  const user = id => S.users.find(u => u.id === id) || S.users[0];
  const svcsFor = docId => { const d = Q.doctor(docId); return S.services.filter(s => d && s.spec === d.spec); };
  const mainSvc = docId => svcsFor(docId)[0];

  /* ---------- who is using the system ---------- */
  const me = () => user(Store.get('x_user', 'owner'));
  const setMe = id => Store.set('x_user', id);
  // until someone picks a doctor, open on the one who has a patient in the room today
  const myDoc = () => Store.get('x_doc', null) || ((BK.appts().find(a => a.stage === 'in' && a.date === BK.dkey(BK.today())) || {}).doctor) || 'fahad';
  const setDoc = id => Store.set('x_doc', id);
  const can = mod => (S.roles[me().role] || []).includes(mod);

  /* ---------- patient medical details (sample, worked out from the mobile number) ---------- */
  const FEM = ['Nouf', 'Haya', 'Rima', 'Munira', 'Lama', 'Jawaher', 'Arwa', 'Shahad'];
  function pinfo(phone, name) {
    const h = hash(phone), r = rng(h), en = name && name.en ? name.en : '';
    const sex = en ? (FEM.includes(en.split(' ')[0]) ? 'f' : 'm') : (h % 2 ? 'f' : 'm');
    const base = {
      sex, age: 4 + Math.floor(r() * 66), blood: ['O+', 'A+', 'B+', 'O-', 'AB+', 'A-'][Math.floor(r() * 6)],
      nat: r() < 0.86 ? 'sa' : 'other',
      allergies: r() < 0.18 ? ['penicillin'] : r() < 0.1 ? ['nsaid'] : [],
      chronic: r() < 0.16 ? ['dm'] : r() < 0.14 ? ['htn'] : [],
      ins: r() < 0.46 ? S.insurers[Math.floor(r() * S.insurers.length)].id : null,
      insNo: String(10000000 + Math.floor(r() * 89999999)),
      insExp: now() + (60 + Math.floor(r() * 300)) * D,
      file: 'F-' + String(10000 + (h % 89999))
    };
    return Object.assign(base, (Store.get('x_pat', {})[phone] || {}));
  }
  function setPinfo(phone, patch) { const all = Store.get('x_pat', {}); all[phone] = Object.assign(all[phone] || {}, patch); Store.set('x_pat', all); }

  /* ---------- log of what the system did, and who did what ---------- */
  function log(rule, key, vars, at) { Store.push('x_log', { id: ref('L'), t: at || now(), rule, key, vars: vars || {} }, 300); }
  function audit(key, vars, at, who) { const u = who || me(); Store.push('x_audit', { id: ref('U'), t: at || now(), user: u.id, key, vars: vars || {} }, 400); }
  const ruleOn = id => Store.get('x_rules', {})[id] !== false;
  function setRule(id, on) { const r = Store.get('x_rules', {}); r[id] = on; Store.set('x_rules', r); audit(on ? 'au_rule_on' : 'au_rule_off', { r: id }); }

  /* ---------- money ---------- */
  function price(lines, phone, name) {
    const p = pinfo(phone, name);
    const sub = lines.reduce((s, l) => s + l.price * (l.qty || 1), 0);
    const zero = S.citizenZero && p.nat === 'sa';
    const vat = zero ? 0 : round2(sub * S.vat);
    const total = round2(sub + vat);
    let insShare = 0, ins = null;
    if (p.ins && p.insExp > now()) { ins = p.ins; insShare = round2(total * insurer(p.ins).share); }
    return { sub, vat, zero, total, ins, insShare, patShare: round2(total - insShare) };
  }

  /* ---------- invoices ---------- */
  const invoices = () => Store.get('x_inv', []);
  let invN = null;
  function nextInvNo() {
    if (invN == null) invN = invoices().reduce((m, i) => Math.max(m, +i.no.split('-').pop() || 0), 1040);
    invN += 1; return S.invPrefix + '-' + String(invN).padStart(5, '0');
  }
  function makeInvoice(a, svcIds, opt) {
    opt = opt || {};
    const lines = svcIds.map(id => { const s = svc(id); return { svc: id, qty: 1, price: s.price, dev: s.dev || null }; });
    const m = price(lines, a.phone, a.name);
    const inv = Object.assign({ no: nextInvNo(), appt: a.id, phone: a.phone, name: a.name, doctor: a.doctor, branch: (Q.doctor(a.doctor) || {}).branch || 1,
      t: opt.t || now(), lines, paid: 0, method: null, cashier: null, status: 'due' }, m);
    if (opt.pay) { inv.method = opt.pay; inv.paid = inv.patShare; inv.status = 'paid'; inv.paidAt = inv.t + 10 * 60e3; inv.cashier = inv.branch === 2 ? 'hind' : 'muna'; }
    if (!opt.silent) { const all = invoices(); all.unshift(inv); Store.set('x_inv', all); }
    return inv;
  }
  function collect(no, method) {
    const all = invoices(), inv = all.find(i => i.no === no);
    if (!inv || inv.status === 'paid') return null;
    const u = me();
    Object.assign(inv, { method, paid: inv.patShare, status: 'paid', paidAt: now(), cashier: u.role === 'recep' ? u.id : (inv.branch === 2 ? 'hind' : 'muna') });
    Store.set('x_inv', all);
    audit('au_collect', { no, n: inv.name, v: inv.patShare, m: method });
    return inv;
  }

  /* ---------- insurance claims ---------- */
  const claims = () => Store.get('x_claims', []);
  function makeClaim(inv, opt) {
    opt = opt || {};
    const c = { id: 'CL-' + inv.no.split('-').pop(), inv: inv.no, phone: inv.phone, name: inv.name, insurer: inv.ins, amount: inv.insShare, t: inv.t, status: opt.status || 'submitted', reason: opt.reason || null, paidAt: opt.paidAt || null };
    if (!opt.silent) { const all = claims(); all.unshift(c); Store.set('x_claims', all); }
    return c;
  }
  function setClaim(id, status, reason) {
    const all = claims(), c = all.find(x => x.id === id); if (!c) return;
    c.status = status; if (reason !== undefined) c.reason = reason; if (status === 'paid') c.paidAt = now();
    Store.set('x_claims', all); audit('au_claim', { id, s: status });
  }
  function submitReady() {
    const all = claims(); let n = 0, v = 0;
    all.forEach(c => { if (c.status === 'ready' || c.status === 'fixed') { c.status = 'submitted'; c.t = now(); n++; v += c.amount; } });
    Store.set('x_claims', all);
    if (n) { audit('au_claims_sent', { n }); log('claim', 'lg_claims_batch', { n, v: round2(v) }); }
    return n;
  }
  const preauth = () => Store.get('x_pre', []);
  function setPre(id, status) { const all = preauth(), p = all.find(x => x.id === id); if (p) { p.status = status; p.at = now(); Store.set('x_pre', all); audit('au_pre', { id, s: status }); } }

  /* ---------- stock ---------- */
  function stockList() {
    const saved = Store.get('x_stock', null);
    if (saved) return saved;
    const list = S.stock.map(s => ({ id: s.id, qty: s.qty, exp: now() + s.exp * D }));
    Store.set('x_stock', list); return list;
  }
  const stockOf = id => stockList().find(s => s.id === id) || { qty: 0, exp: now() };
  const isLow = s => s.qty <= item(s.id).min;
  const isExp = s => s.exp - now() < 60 * D;
  const pos = () => Store.get('x_po', []);
  function poFor(id, at) {
    if (pos().some(p => p.item === id && p.status !== 'received')) return null;
    const it = item(id), qty = Math.max(it.min * 2 - stockOf(id).qty, it.min);
    const p = { id: ref('PO'), item: id, qty, cost: round2(qty * it.cost), t: at || now(), status: 'draft' };
    Store.push('x_po', p);
    log('po', 'lg_po', { i: it.name, q: qty }, at);
    return p;
  }
  /* take what a list of services uses out of stock; returns [{item, qty}] */
  function consume(svcIds, refId) {
    const use = {};
    svcIds.forEach(id => { const s = svc(id); Object.keys(s.stock || {}).forEach(k => { use[k] = (use[k] || 0) + s.stock[k]; }); });
    const list = stockList(), out = [];
    Object.keys(use).forEach(k => {
      const s = list.find(x => x.id === k); if (!s) return;
      s.qty = Math.max(0, s.qty - use[k]); out.push({ item: k, qty: use[k] });
      Store.push('x_moves', { t: now(), item: k, qty: -use[k], why: 'visit', ref: refId }, 300);
    });
    Store.set('x_stock', list);
    out.forEach(o => { const s = list.find(x => x.id === o.item); if (isLow(s)) { log('stock', 'lg_low', { i: item(o.item).name, q: s.qty }); if (ruleOn('po')) poFor(o.item); } });
    return out;
  }
  function receive(id, qty, days) {
    const list = stockList(), s = list.find(x => x.id === id); if (!s || !(qty > 0)) return;
    s.qty += qty; if (days) s.exp = now() + days * D;
    Store.set('x_stock', list);
    Store.push('x_moves', { t: now(), item: id, qty, why: 'receive', ref: null }, 300);
    const all = pos(); all.forEach(p => { if (p.item === id && p.status !== 'received') { p.status = 'received'; p.recAt = now(); } }); Store.set('x_po', all);
    audit('au_receive', { i: item(id).name, q: qty });
  }
  function sendPo(id) { const all = pos(), p = all.find(x => x.id === id); if (p) { p.status = 'sent'; p.sentAt = now(); Store.set('x_po', all); audit('au_po_sent', { i: item(p.item).name, q: p.qty }); } }

  /* ---------- device bookings ---------- */
  const dbook = () => Store.get('x_dbook', []);
  function devSlots(devId, date) {
    const taken = dbook().filter(b => b.dev === devId && b.date === date && b.status !== 'cancelled').map(b => b.time);
    const soon = now() + 30 * 60e3;
    return BK.SLOTS.map(s => ({ time: s, state: BK.when({ date, time: s }) < soon ? 'past' : taken.includes(s) ? 'taken' : 'free' }));
  }
  function bookDevice(o) {
    if (!devSlots(o.dev, o.date).some(s => s.time === o.time && s.state === 'free')) return null;
    const b = { id: ref('DB'), dev: o.dev, svc: o.svc, date: o.date, time: o.time, name: o.name, phone: o.phone, status: 'booked', by: o.by || 'staff', t: now() };
    Store.push('x_dbook', b); audit('au_dev_book', { d: dev(o.dev).name, n: o.name, w: o.date + ' ' + o.time });
    if (svc(o.svc).approval && pinfo(o.phone, o.name).ins) {
      Store.push('x_pre', { id: ref('PA'), phone: o.phone, name: o.name, svc: o.svc, insurer: pinfo(o.phone, o.name).ins, status: 'pending', t: now() });
      log('claim', 'lg_pre', { n: o.name, s: svc(o.svc).name });
    }
    return b;
  }

  /* ---------- visits (the doctor's record) ---------- */
  const visits = () => Store.get('x_visit', {});
  function visitOf(a) {
    const v = visits()[a.id]; if (v) return v;
    if (a.status !== 'done') return null;
    // older visits: a short sample record so the file has a history
    const d = Q.doctor(a.doctor), pool = { general: ['Z00.0', 'J06.9', 'D50.9'], internal: ['E11.9', 'I10', 'K21.9', 'E78.5'], women: ['Z34.9', 'N39.0'], peds: ['J06.9', 'H66.9', 'J45.9'], derm: ['L70.0', 'L20.9'], dental: ['K02.9', 'K05.1'] }[d.spec] || ['Z00.0'];
    return { dx: [pickH(pool, a.id)], rx: [], svcs: [mainSvc(a.doctor).id], vitals: { bp: (110 + hash(a.id) % 30) + '/' + (70 + hash(a.id + 'd') % 15), temp: (36.5 + (hash(a.id) % 8) / 10).toFixed(1), wt: 20 + hash(a.id) % 70 }, sample: true };
  }

  /* ---------- reception: arrival and the doctor's queue ---------- */
  function setStage(id, stage) {
    const all = BK.appts(), a = all.find(x => x.id === id); if (!a) return;
    a.stage = stage; a[stage + 'At'] = now(); Store.set('appts', all);
    audit(stage === 'arrived' ? 'au_arrived' : 'au_called', { n: a.name });
    if (stage === 'arrived') log('confirm', 'lg_arrived', { n: a.name, d: Q.doctor(a.doctor).name });
  }

  /* The doctor closes the visit. One click, and the system does the rest. Returns what it did. */
  function finishVisit(id, rec) {
    const all = BK.appts(), a = all.find(x => x.id === id); if (!a) return null;
    const did = [];
    Object.assign(a, { status: 'done', stage: null, doneAt: now() });
    Store.set('appts', all);
    const v = visits(); v[id] = Object.assign({ t: now(), doctor: a.doctor }, rec); Store.set('x_visit', v);
    audit('au_visit_done', { n: a.name, d: Q.doctor(a.doctor).name });
    const svcIds = rec.svcs && rec.svcs.length ? rec.svcs : [mainSvc(a.doctor).id];
    let inv = null;
    if (ruleOn('invoice')) {
      inv = makeInvoice(a, svcIds);
      log('invoice', 'lg_invoice', { no: inv.no, n: a.name, v: inv.total });
      did.push({ ic: 'receipt', key: 'fx_invoice', vars: { no: inv.no, v: inv.total, p: inv.patShare } });
    }
    if (inv && inv.ins && ruleOn('claim')) {
      const c = makeClaim(inv, { status: 'ready' });
      log('claim', 'lg_claim', { i: insurer(inv.ins).name, v: c.amount, n: a.name });
      did.push({ ic: 'shield', key: 'fx_claim', vars: { i: insurer(inv.ins).name, v: c.amount } });
    }
    if (ruleOn('stock')) {
      const used = consume(svcIds, id);
      if (used.length) did.push({ ic: 'box', key: 'fx_stock', vars: { x: used.map(u => u.qty + ' × ' + L(item(u.item).name)).join('، ') } });
      used.forEach(u => { if (isLow(stockOf(u.item))) did.push({ ic: 'alert', key: 'fx_low', vars: { i: item(u.item).name } }); });
    }
    if (rec.rx && rec.rx.length) { log('rate', 'lg_rx', { n: a.name, c: rec.rx.length }); did.push({ ic: 'pill', key: 'fx_rx', vars: { c: rec.rx.length } }); }
    if (BK.wallets()[a.phone]) { BK.earn(a.phone, a.name, APP.rewards.perVisit, 'visit'); did.push({ ic: 'gift', key: 'fx_points', vars: { n: APP.rewards.perVisit } }); }
    if (ruleOn('rate')) { log('rate', 'lg_rate_req', { n: a.name }); did.push({ ic: 'star', key: 'fx_rate', vars: {} }); }
    if (rec.follow > 0 && ruleOn('follow')) {
      const target = BK.addDays(BK.today(), rec.follow), docDays = BK.days(a.doctor).filter(k => BK.parseKey(k) >= target);
      let fb = null;
      for (const k of docDays) { const s = BK.slots(a.doctor, k).find(x => x.state === 'free' && x.time === a.time) || BK.slots(a.doctor, k).find(x => x.state === 'free'); if (s) { fb = BK.book({ name: a.name, phone: a.phone, doctor: a.doctor, date: k, time: s.time, by: 'system' }); break; } }
      if (fb) { log('follow', 'lg_follow', { n: a.name, w: fb.date + ' ' + fb.time }); did.push({ ic: 'calcheck', key: 'fx_follow', vars: { w: fb.date, tm: fb.time } }); }
      else { log('follow', 'lg_follow_later', { n: a.name, d: rec.follow }); did.push({ ic: 'bell', key: 'fx_follow_later', vars: { d: rec.follow } }); }
    }
    return { appt: a, inv, did };
  }

  /* ---------- AI phone calls (sample log + a live simulated call) ---------- */
  const calls = () => Store.get('x_calls', []);

  /* ---------- cash drawer close ---------- */
  function cashExpected(uid, dayKey) {
    return round2(invoices().filter(i => i.method === 'cash' && i.cashier === uid && i.paidAt && BK.dkey(new Date(i.paidAt)) === dayKey).reduce((s, i) => s + i.paid, 0));
  }
  function closeCash(uid, counted) {
    const k = BK.dkey(BK.today()), exp = cashExpected(uid, k);
    const c = { id: ref('C'), date: k, user: uid, expected: exp, counted: round2(counted), diff: round2(counted - exp), t: now() };
    const all = Store.get('x_cash', []).filter(x => !(x.date === k && x.user === uid)); all.unshift(c); Store.set('x_cash', all);
    audit('au_cash', { u: user(uid).name, v: c.counted, d: c.diff });
    return c;
  }

  /* ---------- ZATCA QR (simplified tax invoice, TLV in base64) ---------- */
  function zatcaQR(inv) {
    const enc = new TextEncoder(), parts = [];
    [[1, L(APP.brand.name)], [2, S.vatNo], [3, new Date(inv.t).toISOString().replace(/\.\d{3}Z$/, 'Z')], [4, inv.total.toFixed(2)], [5, inv.vat.toFixed(2)]].forEach(([tag, val]) => {
      const b = enc.encode(val); parts.push(tag, b.length, ...b);
    });
    let s = ''; parts.forEach(c => { s += String.fromCharCode(c); });
    return btoa(s);
  }

  /* ---------- the first load: build history from the appointments that already exist ---------- */
  function seed(force) {
    if (!force && Store.get('x_seed', 0) === SEED) return ensureToday();
    const r = rng(20261130), A = BK.appts(), t0 = BK.today().getTime();
    ['x_inv', 'x_claims', 'x_stock', 'x_moves', 'x_po', 'x_calls', 'x_log', 'x_audit', 'x_dbook', 'x_cash', 'x_pre', 'x_visit', 'x_qday', 'x_rem'].forEach(k => { try { localStorage.removeItem(Store.PREFIX + k); } catch (e) {} });
    invN = null;

    // booking channels: part of the sample bookings came in by WhatsApp and by the AI phone line
    A.forEach(a => { if (a.seed && (a.by === 'portal' || a.by === 'staff')) { const x = r(); if (x < 0.3) a.by = 'whatsapp'; else if (x < 0.44) a.by = 'call'; } });
    // a few past bookings were no-shows
    A.filter(a => a.status === 'done').forEach(a => { if (r() < 0.06) { a.status = 'noshow'; } });
    Store.set('appts', A);

    // invoices and claims for every finished visit
    const inv = [], cl = [];
    A.filter(a => a.status === 'done').sort((x, y) => BK.when(x) - BK.when(y)).forEach(a => {
      const list = svcsFor(a.doctor); if (!list.length) return;
      const ids = [list[0].id]; if (r() < 0.4 && list.length > 1) ids.push(list[1 + Math.floor(r() * (list.length - 1))].id);
      const x = r(), pay = x < 0.3 ? 'cash' : x < 0.8 ? 'mada' : x < 0.95 ? 'card' : null;
      const i = makeInvoice(a, ids, { t: BK.when(a) + 40 * 60e3, pay, silent: true });
      if (!pay) { i.status = 'due'; }
      inv.push(i);
      if (i.ins) {
        const age = (now() - i.t) / D;
        let st = 'ready', reason = null, paidAt = null;
        if (age > 10) { const y = r(); st = y < 0.68 ? 'paid' : y < 0.8 ? 'rejected' : 'approved'; if (st === 'paid') paidAt = i.t + (8 + r() * 6) * D; }
        else if (age > 3) st = r() < 0.55 ? 'submitted' : r() < 0.85 ? 'approved' : 'rejected';
        if (st === 'rejected') reason = S.rejectReasons[Math.floor(r() * S.rejectReasons.length)];
        cl.push(makeClaim(i, { status: st, reason, paidAt, silent: true }));
      }
    });
    Store.set('x_inv', inv.reverse()); Store.set('x_claims', cl.reverse());
    invN = null;

    // stock movements from the last visits (already counted in today's stock levels)
    stockList();
    const moves = [];
    inv.slice(0, 40).forEach(i => i.lines.forEach(l => { const s = svc(l.svc); Object.keys(s.stock || {}).forEach(k => moves.push({ t: i.t, item: k, qty: -s.stock[k], why: 'visit', ref: i.appt })); }));
    moves.push({ t: now() - 6 * D, item: 'gloves', qty: 1000, why: 'receive', ref: null }, { t: now() - 11 * D, item: 'para', qty: 120, why: 'receive', ref: null });
    Store.set('x_moves', moves.sort((a, b) => b.t - a.t));
    Store.set('x_po', []);
    S.stock.forEach(s => { if (s.qty <= s.min) poFor(s.id, now() - 5 * H); });

    // AI phone line: 14 days of calls
    const pool = A.filter(a => a.phone && a.name), outs = ['book', 'book', 'book', 'book', 'info', 'info', 'info', 'cancel', 'move', 'staff'];
    const cs = [];
    for (let i = 0; i < 52; i++) {
      const p = pool[Math.floor(r() * pool.length)], at = now() - (1 + r() * 13.8) * D, hr = new Date(at).getHours();
      cs.push({ id: 'C-' + (7300 + i), t: at, phone: p.phone, name: p.name, doctor: p.doctor, dur: 38 + Math.floor(r() * 120), outcome: outs[Math.floor(r() * outs.length)], after: hr < 9 || hr >= 21 || new Date(at).getDay() === 5 });
    }
    Store.set('x_calls', cs.sort((a, b) => b.t - a.t));

    // device bookings for the next 7 days
    const db = [], devDoc = { laser: 'sara', us: 'reem', ecg: 'khalid', xray: 'majed', neb: 'fahad' };
    for (let d = 0; d < 7; d++) {
      const day = BK.addDays(BK.today(), d), key = BK.dkey(day);
      S.devices.forEach(dv => {
        const doc = Q.doctor(devDoc[dv.id]); if (!(doc.wd || []).includes(day.getDay())) return;
        BK.SLOTS.forEach(s => { if (r() < 0.22 && BK.when({ date: key, time: s }) > now()) { const p = pool[Math.floor(r() * pool.length)]; db.push({ id: 'DB-' + (400 + db.length), dev: dv.id, svc: S.services.find(x => x.dev === dv.id).id, date: key, time: s, name: p.name, phone: p.phone, status: 'booked', by: ['staff', 'whatsapp', 'call', 'portal'][Math.floor(r() * 4)], t: now() - r() * 5 * D }); } });
      });
    }
    Store.set('x_dbook', db);
    // insurance pre-approvals for laser and fillings
    const pre = [];
    db.filter(b => svc(b.svc).approval).slice(0, 12).forEach((b, i) => { const p = pinfo(b.phone, b.name); if (!p.ins) return; pre.push({ id: 'PA-' + (60 + i), phone: b.phone, name: b.name, svc: b.svc, insurer: p.ins, status: i % 4 === 0 ? 'rejected' : i % 3 === 0 ? 'pending' : 'approved', t: b.t }); });
    Store.set('x_pre', pre);

    // yesterday's cash close
    const yk = BK.dkey(BK.addDays(BK.today(), -1));
    Store.set('x_cash', ['muna', 'hind'].map((u, i) => { const e = cashExpected(u, yk); return { id: 'C-' + i, date: yk, user: u, expected: e, counted: i ? e - 20 : e, diff: i ? -20 : 0, t: t0 - 3 * H }; }));

    // the automation log: what the system did over the last days
    const lg = [];
    const push = (at, rule, key, vars) => lg.push({ id: 'L-' + lg.length, t: at, rule, key, vars });
    A.filter(a => a.seed && BK.isActive(a) && BK.when(a) > now() && BK.when(a) < now() + 1.6 * D).slice(0, 10).forEach(a => push(BK.when(a) - 24 * H, 'remind24', 'lg_remind', { n: a.name, d: Q.doctor(a.doctor).name }));
    A.filter(a => a.status === 'cancelled' && a.refilledBy).forEach(a => push(a.cancelledAt + 2000, 'refill', 'lg_refill', { n: a.name, d: Q.doctor(a.doctor).name }));
    A.filter(a => a.status === 'noshow').slice(-6).forEach(a => push(BK.when(a) + 40 * 60e3, 'noshow', 'lg_noshow', { n: a.name }));
    inv.slice(0, 14).forEach(i => push(i.t, 'invoice', 'lg_invoice', { no: i.no, n: i.name, v: i.total }));
    inv.slice(0, 12).forEach(i => push(i.t + 2 * H, 'rate', 'lg_rate_req', { n: i.name }));
    A.filter(a => a.seed && a.by === 'whatsapp' && a.t > now() - 4 * D).slice(0, 8).forEach(a => push(a.t, 'confirm', 'lg_wa_book', { n: a.name, d: Q.doctor(a.doctor).name }));
    cs.filter(c => c.outcome === 'book').slice(0, 6).forEach(c => push(c.t + c.dur * 1000, 'confirm', 'lg_call_book', { n: c.name }));
    BK.ratings().filter(x => x.stars <= 2).forEach(x => push(x.t + 60e3, 'lowrate', 'lg_lowrate', { n: x.name || { ar: 'مراجع', en: 'A patient' }, s: x.stars }));
    push(t0 - 3 * D + 8 * H, 'weekly', 'lg_weekly', {});
    S.stock.filter(s => s.exp < 60).forEach(s => push(now() - 20 * H, 'expiry', 'lg_expiry', { i: s.name, d: s.exp }));
    Store.set('x_log', lg.concat(Store.get('x_log', [])).sort((a, b) => b.t - a.t).slice(0, 300));

    // who did what
    const au = [];
    const aPush = (at, uid, key, vars) => au.push({ id: 'U-' + au.length, t: at, user: uid, key, vars });
    inv.filter(i => i.status === 'paid').slice(0, 14).forEach(i => aPush(i.paidAt, i.cashier, 'au_collect', { no: i.no, n: i.name, v: i.patShare, m: i.method }));
    A.filter(a => a.status === 'cancelled' && a.cancelledBy === 'staff').forEach(a => aPush(a.cancelledAt, 'muna', 'au_cancel', { n: a.name }));
    A.filter(a => a.seed && a.by === 'staff' && a.t > now() - 3 * D).slice(0, 6).forEach(a => aPush(a.t, Q.doctor(a.doctor).branch === 2 ? 'hind' : 'muna', 'au_book', { n: a.name, d: Q.doctor(a.doctor).name }));
    aPush(t0 - 3 * H, 'muna', 'au_cash', { u: user('muna').name, v: 0, d: 0 });
    aPush(now() - 2 * D, 'store', 'au_receive', { i: item('gloves').name, q: 1000 });
    aPush(now() - 4 * D, 'acc', 'au_claims_sent', { n: 9 });
    Store.set('x_audit', au.sort((a, b) => b.t - a.t));

    Store.set('x_seed', SEED);
    ensureToday();
  }

  /* Once a day: close yesterday's leftovers and put a few patients in the waiting room,
     so the doctor and reception screens always have something live to show. */
  function ensureToday() {
    const k = BK.dkey(BK.today());
    if (Store.get('x_qday', null) === k) return;
    const all = BK.appts(), r = rng(hash(k)), inv = invoices();
    all.forEach(a => {
      if (!BK.isActive(a) || BK.when(a) > now() - 30 * 60e3) return;
      if (r() < 0.07) { a.status = 'noshow'; log('noshow', 'lg_noshow', { n: a.name }, BK.when(a) + 30 * 60e3); return; }
      a.status = 'done';
      const list = svcsFor(a.doctor); if (!list.length) return;
      const i = makeInvoice(a, [list[0].id], { t: BK.when(a) + 40 * 60e3, pay: r() < 0.4 ? 'cash' : 'mada', silent: true });
      inv.unshift(i);
      if (i.ins) Store.push('x_claims', makeClaim(i, { status: 'ready', silent: true }));
    });
    Store.set('x_inv', inv);
    // waiting room right now: one patient with the doctor, three waiting
    const today = BK.dkey(BK.today()), dow = BK.today().getDay();
    let docs = APP.doctors.filter(d => (d.wd || []).includes(dow)).map(d => d.id);
    if (!docs.length) docs = ['fahad', 'majed'];
    const near = BK.SLOTS.slice().sort((x, y) => Math.abs(BK.when({ date: today, time: x }) - now()) - Math.abs(BK.when({ date: today, time: y }) - now()));
    const pool = all.filter(a => a.status === 'done' && a.phone);
    const want = [['in', 0], ['arrived', 0], ['arrived', 1], ['arrived', 2]];
    want.forEach(([stage, di], j) => {
      const docId = docs[di % docs.length];
      let a = all.find(x => x.date === today && x.doctor === docId && BK.isActive(x) && !x.stage && near.slice(0, 4).includes(x.time));
      if (!a) {
        const time = near.find(s => !all.some(x => x.date === today && x.doctor === docId && x.time === s && (BK.isActive(x) || x.status === 'done'))) || near[0];
        const p = pool[(hash(k) + j * 17) % Math.max(1, pool.length)] || { name: APP.patients[j], phone: '0550000' + (100 + j) };
        a = { id: 'A-Q' + j + '-' + k.slice(5), name: p.name, phone: p.phone, doctor: docId, date: today, time, status: 'confirmed', by: ['whatsapp', 'call', 'portal', 'staff'][j], t: now() - (20 + j * 7) * H };
        all.unshift(a);
      }
      a.stage = stage; a.arrivedAt = now() - (25 - j * 6) * 60e3; if (stage === 'in') a.inAt = now() - 6 * 60e3;
    });
    Store.set('appts', all);
    // tomorrow's reminders: most already sent and answered
    const tk = BK.dkey(BK.addDays(BK.today(), 1)), rem = {};
    all.filter(a => a.date === tk && BK.isActive(a)).forEach(a => { const x = r(); rem[a.id] = x < 0.55 ? 'confirmed' : x < 0.85 ? 'sent' : 'noreply'; if (rem[a.id] === 'confirmed') a.status = 'confirmed'; });
    Store.set('appts', all);
    Store.set('x_rem', rem);
    Store.set('x_qday', k);
  }

  // the reception page's reset also rebuilds this layer
  const reset0 = BK.reset;
  BK.reset = function () { reset0(); seed(true); };

  window.SX = { svc, dev, item, insurer, user, svcsFor, mainSvc, me, setMe, myDoc, setDoc, can, pinfo, setPinfo, log, audit, ruleOn, setRule,
    price, invoices, makeInvoice, collect, claims, setClaim, submitReady, preauth, setPre,
    stockList, stockOf, isLow, isExp, pos, poFor, consume, receive, sendPo,
    dbook, devSlots, bookDevice, visits, visitOf, setStage, finishVisit, calls, cashExpected, closeCash, zatcaQR,
    seed, ensureToday, hash, round2, H, D };
  seed();
})();
