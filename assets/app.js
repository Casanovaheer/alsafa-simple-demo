/* Patient page: Alsafa Wednesday, articles, what's new, rate → points → Google, save the care number. */
(function () {
  const { Store, L, t, esc, icon, avatar, fmt, slot, num, toast, sheet, doctor, spec, toLatin } = Q;
  const view = document.getElementById('view');
  const RW = APP.rewards;
  let route = 'home';

  /* ---------- small helpers ---------- */
  const first = n => String(n || '').trim().split(/\s+/)[0];
  function head(title, sub, backAttr) {
    return '<div class="page-head"><a class="back" ' + (backAttr || 'href="#home"') + ' aria-label="' + esc(t('back')) + '">' + icon('back') + '</a>' +
      '<div>' + (title ? '<h1>' + esc(title) + '</h1>' : '') + (sub ? '<p>' + esc(sub) + '</p>' : '') + '</div></div>';
  }
  function progress(points) {
    const nx = BK.nextReward(points);
    if (!nx) return '<p class="prog-txt">' + esc(t('pt_all')) + '</p>';
    const pct = Math.min(100, Math.round(points / nx.pts * 100));
    return '<div class="prog" role="progressbar" aria-valuemin="0" aria-valuemax="' + nx.pts + '" aria-valuenow="' + points + '"><span style="width:' + pct + '%"></span></div>' +
      '<p class="prog-txt">' + esc(t('pt_next', { n: num(nx.pts - points), r: L(nx.title) })) + '</p>';
  }

  /* ---------- sign in (mobile + demo code) ---------- */
  function signIn(reason, done) {
    const s = sheet(
      '<div class="sh-ic">' + icon('user') + '</div><h2>' + esc(t('si_t')) + '</h2><p class="muted">' + esc(reason || t('si_d')) + '</p>' +
      '<form id="siF" novalidate>' +
      '<label class="fld"><span>' + esc(t('f_name')) + '</span><input name="name" autocomplete="name" required></label>' +
      '<label class="fld"><span>' + esc(t('f_phone')) + '</span><input name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="05XXXXXXXX" dir="ltr" required></label>' +
      '<div class="otp" hidden><div class="sms">' + icon('chat') + '<span>' + esc(t('sms_demo')) + '</span><b class="code" dir="ltr"></b></div>' +
      '<label class="fld"><span>' + esc(t('f_code')) + '</span><input name="code" inputmode="numeric" maxlength="4" dir="ltr" autocomplete="one-time-code" class="code-in"></label></div>' +
      '<p class="err" role="alert"></p>' +
      '<button class="btn primary block lg" type="submit">' + esc(t('si_send')) + '</button></form>');
    const f = s.el.querySelector('#siF'), err = f.querySelector('.err'), btn = f.querySelector('button[type=submit]');
    let code = null;
    f.addEventListener('submit', e => {
      e.preventDefault(); err.textContent = '';
      const name = f.name.value.trim(), phone = toLatin(f.phone.value).replace(/[\s-]/g, '').replace(/^\+?966/, '0');
      if (name.length < 2) { err.textContent = t('e_name'); f.name.focus(); return; }
      if (!/^05\d{8}$/.test(phone)) { err.textContent = t('e_phone'); f.phone.focus(); return; }
      if (!code) {
        code = String(Math.floor(1000 + Math.random() * 9000));
        f.querySelector('.otp').hidden = false; f.querySelector('.code').textContent = code;
        btn.textContent = t('si_enter'); f.code.focus(); return;
      }
      if (toLatin(f.code.value).trim() !== code) { err.textContent = t('e_code'); f.code.focus(); return; }
      const isNew = !BK.wallets()[phone];
      BK.signIn(name, phone); s.close();
      toast(isNew ? t('si_welcome', { n: RW.welcome }) : t('si_ok'));
      paintUser();
      if (done) done(); else render();
    });
  }
  function account() {
    const m = BK.me();
    if (!m) return signIn();
    const s = sheet('<div class="sh-ic">' + icon('user') + '</div><h2>' + esc(m.name) + '</h2><p class="muted" dir="ltr">' + esc(m.phone) + '</p>' +
      '<div class="sheet-row"><a class="btn ghost block" href="#points" data-close>' + icon('gift') + esc(t('pt_mine')) + '</a>' +
      '<button class="btn ghost block" type="button" id="soBtn">' + icon('logout') + esc(t('sign_out')) + '</button></div>');
    s.el.querySelector('#soBtn').addEventListener('click', () => { BK.signOut(); s.close(); paintUser(); location.hash = '#home'; render(); });
  }
  function paintUser() {
    const b = document.getElementById('userBtn'), m = BK.me();
    b.innerHTML = m ? '<span class="me-av">' + esc(first(m.name).charAt(0)) + '</span>' : icon('user');
    b.setAttribute('aria-label', m ? m.name : t('si_t'));
  }

  /* =========================================================
     HOME
     ========================================================= */
  const dshort = ts => fmt(ts, { day: 'numeric', month: 'short' });
  function home() {
    const m = BK.me(), w = m ? BK.wallet(m.phone) : null;
    const wk = BK.weeks()[0], voted = BK.myVote(wk.id) != null;
    const N = BK.news().slice(0, 4), A = BK.articles().slice(0, 3);
    view.innerHTML =
      '<section class="hero">' +
        '<p class="hello">' + esc(m ? t('hello_name', { n: first(m.name) }) : t('hello')) + '</p>' +
        '<h1>' + esc(t('home_h')) + '</h1>' +
        '<p class="hero-sub">' + esc(t('home_sub')) + '</p>' +
        (m ? '<a class="pts-pill" href="#points">' + icon('sparkle') + '<b>' + num(w.points) + '</b> ' + esc(t('pts_word')) + '</a>' : '') +
      '</section>' +
      '<a class="wed-card" href="#wed"><div class="wed-top"><span class="wed-badge">' + icon('help') + esc(t('wd_name')) + '</span><small>' + esc(fmt(wk.date, { weekday: 'long', day: 'numeric', month: 'long' })) + '</small></div>' +
        '<p class="wed-q">' + esc(L(wk.q)) + '</p><span class="wed-go">' + esc(voted ? t('wd_see') : t('wd_answer_btn')) + icon('chevron', 'chev') + '</span></a>' +
      '<ol class="actions">' +
        '<li><a class="act a2" href="#rate"><span class="act-ic">' + icon('star') + '</span><span class="act-txt"><b>' + esc(t('a2_t')) + '</b><span>' + esc(t('a2_d', { n: RW.perRating })) + '</span></span>' + icon('chevron', 'chev') + '</a></li>' +
        '<li><button class="act a3" type="button" data-care><span class="act-ic">' + icon('contact') + '</span><span class="act-txt"><b>' + esc(t('a3_t')) + '</b><span>' + esc(t('a3_d')) + '</span></span>' + icon('chevron', 'chev') + '</button></li>' +
      '</ol>' +
      (N.length ? secHead(t('nw_t'), '#news') + '<div class="nw-strip">' + N.map(n => '<a class="nw-mini t-' + n.type + '" href="#news"><span class="nw-ic">' + icon(n.icon || 'sparkle') + '</span><small>' + esc(t('nt1_' + n.type)) + '</small><b>' + esc(L(n.title)) + '</b></a>').join('') + '</div>' : '') +
      (A.length ? secHead(t('ar_t'), '#articles') + '<div class="arts">' + A.map(artCard).join('') + '</div>' : '') +
      (m ? '<a class="pts-card" href="#points"><div class="pts-top"><span class="pts-ic">' + icon('gift') + '</span><div><small>' + esc(t('pt_balance')) + '</small><b>' + num(w.points) + ' <span>' + esc(t('pts_word')) + '</span></b></div>' + icon('chevron', 'chev') + '</div>' + progress(w.points) + '</a>'
         : '<div class="pts-card guest"><div class="pts-top"><span class="pts-ic">' + icon('gift') + '</span><div><b class="g">' + esc(t('pt_guest_t')) + '</b><small>' + esc(t('pt_guest_d', { n: RW.welcome })) + '</small></div></div><button class="btn amber block" type="button" data-signin>' + esc(t('si_short')) + '</button></div>');
  }
  const secHead = (title, href) => '<div class="sec-row"><h2 class="sec">' + esc(title) + '</h2><a class="link" href="' + href + '">' + esc(t('h_more')) + '</a></div>';

  /* =========================================================
     ARTICLES
     ========================================================= */
  let AF = 'all', lastRead = null;
  function artCard(a) {
    const sp = spec(a.cat);
    return '<a class="art" href="#a/' + esc(a.id) + '"><span class="art-ic" style="--c:' + sp.color + '">' + icon(a.icon || 'book') + '</span><span class="art-txt">' +
      '<small class="art-cat" style="--c:' + sp.color + '">' + esc(L(sp.name)) + '</small><b>' + esc(L(a.title)) + '</b>' + (a.sum ? '<span>' + esc(L(a.sum)) + '</span>' : '') +
      '<small class="art-meta">' + icon('clock', 'sm') + esc(t('ar_mins', { n: a.mins || 2 })) + ' · ' + esc(dshort(a.t)) + '</small></span></a>';
  }
  function articlesPage() {
    const all = BK.articles();
    const cats = APP.specialties.filter(s => all.some(a => a.cat === s.id));
    if (AF !== 'all' && !cats.some(c => c.id === AF)) AF = 'all';
    const list = all.filter(a => AF === 'all' || a.cat === AF);
    let h = head(t('ar_t'), t('ar_sub'));
    h += '<div class="chips scroll">' + [{ id: 'all' }].concat(cats).map(c => '<button type="button" class="chip-btn" aria-pressed="' + (AF === c.id) + '" data-af="' + c.id + '">' + esc(c.id === 'all' ? t('all') : L(c.name)) + '</button>').join('') + '</div>';
    h += list.length ? '<div class="arts">' + list.map(artCard).join('') + '</div>' : '<div class="card empty">' + icon('book') + '<p>' + esc(t('ar_none')) + '</p></div>';
    h += '<p class="note">' + icon('shield') + esc(t('ar_note')) + '</p>';
    view.innerHTML = h;
  }
  function articleView(id) {
    const a = BK.article(id);
    if (!a || a.hidden) { location.hash = '#articles'; return; }
    if (lastRead !== id) { lastRead = id; BK.readArticle(id); a.views = (a.views || 0) + 1; }
    const sp = spec(a.cat), d = a.doc ? doctor(a.doc) : null;
    const blocks = Array.isArray(a.body) ? a.body : (L(a.body) || []);
    let h = head('', '', 'href="#articles"');
    h += '<article class="read"><small class="art-cat" style="--c:' + sp.color + '">' + esc(L(sp.name)) + '</small><h1>' + esc(L(a.title)) + '</h1>' +
      '<p class="read-meta">' + icon('clock', 'sm') + esc(t('ar_mins', { n: a.mins || 2 })) + ' · ' + esc(fmt(a.t, { day: 'numeric', month: 'long', year: 'numeric' })) + ' · ' + icon('eye', 'sm') + esc(t('ar_views', { n: num(a.views || 0) })) + '</p>' +
      '<div class="author">' + (d ? avatar(d) + '<div><b>' + esc(L(d.name)) + '</b><small>' + esc(L(d.title)) + ' · ' + esc(t('ar_sample_doc')) + '</small></div>'
        : '<span class="avatar" style="--c:#0E7C7B">' + icon('book', 'sm') + '</span><div><b>' + esc(t('ar_by_staff')) + '</b><small>' + esc(L(APP.brand.name)) + '</small></div>') + '</div>' +
      '<div class="read-body">' + blocks.map(b => b[0] === 'h' ? '<h2>' + esc(b[1]) + '</h2>' : b[0] === 'ul' ? '<ul>' + b[1].map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' : '<p>' + esc(b[1]) + '</p>').join('') + '</div>' +
      '<div class="card soft">' + icon('shield') + '<p>' + esc(t('med_note')) + '</p></div>' +
      '<a class="btn ghost block lg" href="https://wa.me/?text=' + encodeURIComponent(L(a.title) + '\n' + location.href.split('#')[0] + '#a/' + a.id) + '" target="_blank" rel="noopener">' + icon('share') + esc(t('ar_share')) + '</a></article>';
    const more = BK.articles().filter(x => x.id !== a.id).slice(0, 2);
    if (more.length) h += '<h2 class="sec">' + esc(t('ar_more')) + '</h2><div class="arts">' + more.map(artCard).join('') + '</div>';
    view.innerHTML = h;
  }

  /* =========================================================
     WHAT'S NEW
     ========================================================= */
  let NF = 'all';
  const NTYPES = ['offer', 'service', 'doctor', 'notice'];
  function newsPage() {
    const all = BK.news(), types = NTYPES.filter(k => all.some(n => n.type === k));
    if (NF !== 'all' && !types.includes(NF)) NF = 'all';
    const list = all.filter(n => NF === 'all' || n.type === NF);
    let h = head(t('nw_t'), t('nw_sub'));
    h += '<div class="chips scroll">' + ['all'].concat(types).map(k => '<button type="button" class="chip-btn" aria-pressed="' + (NF === k) + '" data-nf="' + k + '">' + esc(t('nt_' + k)) + '</button>').join('') + '</div>';
    h += list.length ? '<div class="nws">' + list.map(newsCard).join('') + '</div>' : '<div class="card empty">' + icon('megaphone') + '<p>' + esc(t('nw_none')) + '</p></div>';
    h += '<p class="note">' + icon('shield') + esc(t('nw_note')) + '</p>';
    view.innerHTML = h;
  }
  function newsCard(n) {
    const doc = n.doctor ? doctor(n.doctor) : null;
    const msg = encodeURIComponent(t('nw_wa_msg', { x: L(n.title) }));
    return '<article class="nw t-' + n.type + '"><div class="nw-top"><span class="nw-ic">' + icon(n.icon || 'sparkle') + '</span><span class="nw-type">' + esc(t('nt1_' + n.type)) + '</span><time>' + esc(dshort(n.t)) + '</time></div>' +
      '<h3>' + esc(L(n.title)) + '</h3><p>' + esc(L(n.text)) + '</p>' +
      (doc ? '<div class="author sm">' + avatar(doc) + '<div><b>' + esc(L(doc.name)) + '</b><small>' + esc(L(doc.title)) + '</small></div></div>' : '') +
      (n.until ? '<p class="nw-until">' + icon('clock', 'sm') + esc(t('nw_until', { d: fmt(n.until, { day: 'numeric', month: 'long' }) })) + '</p>' : '') +
      '<a class="btn ghost sm" href="https://wa.me/' + APP.brand.whatsapp + '?text=' + msg + '" target="_blank" rel="noopener" data-seenews="' + esc(n.id) + '">' + icon('chat', 'sm') + esc(t('nw_ask')) + '</a></article>';
  }

  /* =========================================================
     ALSAFA WEDNESDAY
     ========================================================= */
  function wed() {
    const W = BK.weeks(), w = W[0], mine = BK.myVote(w.id), m = BK.me(), voted = mine != null;
    const days = Math.round((BK.nextWed() - BK.today()) / 864e5);
    let h = head(t('wd_name'), t('wd_sub'));
    h += '<section class="wd-hero"><div class="wed-top"><span class="wed-badge">' + icon('help') + esc(t('wd_this')) + '</span><small>' + esc(fmt(w.date, { weekday: 'long', day: 'numeric', month: 'long' })) + '</small></div>' +
      '<h2>' + esc(L(w.q)) + '</h2><p class="wd-from">' + esc(t('wd_from', { n: L(w.from) })) + '</p>';
    if (!voted) {
      h += '<p class="wd-pick">' + esc(t('wd_pick')) + '</p><div class="wd-opts">' + w.opts.map((o, i) => '<button type="button" class="wd-opt" data-vote="' + i + '"><span class="wd-l">' + 'ABCD'[i] + '</span>' + esc(L(o)) + '</button>').join('') + '</div>' +
        '<p class="wd-earn">' + icon('gift', 'sm') + esc(m ? t('wd_earn', { n: RW.perWeekly }) : t('wd_earn_guest', { n: RW.perWeekly })) + '</p>';
    } else h += results(w, mine);
    h += '</section>';
    if (voted) h += docAnswer(w);
    else h += '<div class="card wd-lock">' + icon('play') + '<p>' + esc(t('wd_locked')) + '</p></div>';
    // ask a question for next week
    h += '<form class="card wd-ask" id="askF" novalidate><h3>' + icon('send') + esc(t('wd_ask_t')) + '</h3><p class="muted small">' + esc(t('wd_ask_d', { d: fmt(BK.nextWed(), { weekday: 'long', day: 'numeric', month: 'long' }) })) + '</p>' +
      '<label class="fld"><span class="sr">' + esc(t('wd_ask_t')) + '</span><textarea name="q" rows="3" maxlength="300" placeholder="' + esc(t('wd_ask_ph')) + '"></textarea></label>' +
      '<p class="err" role="alert"></p><p class="note">' + icon('shield') + esc(t('wd_ask_private')) + '</p>' +
      '<button class="btn primary block lg" type="submit">' + icon('send') + esc(t('wd_ask_send')) + '</button>' +
      '<p class="wd-next">' + icon('clock', 'sm') + esc(days <= 1 ? t('wd_next_1') : t('wd_next', { n: days })) + '</p></form>';
    // past weeks
    h += '<h2 class="sec">' + esc(t('wd_past')) + '</h2>' + W.slice(1).map(p => {
      const tot = p.votes.reduce((s, v) => s + v, 0), pct = tot ? Math.round(p.votes[p.correct] / tot * 100) : 0, d = doctor(p.doc);
      return '<details class="past wd-old"><summary><span><small>' + esc(fmt(p.date, { day: 'numeric', month: 'long' })) + '</small><b>' + esc(L(p.q)) + '</b></span></summary>' +
        '<p class="wd-ans"><span class="chip ok">' + esc(t('wd_correct', { x: L(p.opts[p.correct]) })) + '</span><span class="chip mute">' + esc(t('wd_right_pct', { n: pct })) + '</span></p>' +
        '<p class="wd-txt">' + esc(L(p.a)) + '</p><div class="author sm">' + avatar(d) + '<div><b>' + esc(L(d.name)) + '</b><small>' + esc(L(d.title)) + '</small></div></div></details>';
    }).join('');
    view.innerHTML = h;
  }
  function results(w, mine) {
    const tot = w.votes.reduce((s, v) => s + v, 0);
    return '<div class="wd-res">' + w.opts.map((o, i) => {
      const p = tot ? Math.round(w.votes[i] / tot * 100) : 0, ok = i === w.correct;
      return '<div class="wd-bar' + (ok ? ' ok' : '') + (i === mine ? ' mine' : '') + '"><i style="width:' + p + '%"></i><span>' + (ok ? icon('check', 'sm') : '') + esc(L(o)) + (i === mine ? ' <em>· ' + esc(t('wd_yours')) + '</em>' : '') + '</span><b>' + p + '%</b></div>';
    }).join('') + '</div><p class="wd-verdict ' + (mine === w.correct ? 'ok' : 'bad') + '">' + esc(mine === w.correct ? t('wd_right') : t('wd_wrong')) + ' · ' + esc(t('wd_votes', { n: num(tot) })) + '</p>';
  }
  function docAnswer(w) {
    const d = doctor(w.doc);
    return '<section class="card wd-doc"><h3>' + esc(t('wd_doc_says')) + '</h3>' +
      '<button class="wd-video" type="button" data-video><span class="wd-play">' + icon('play') + '</span><span><b>' + esc(t('wd_video')) + '</b><small>' + esc(t('wd_video_d')) + '</small></span></button>' +
      '<p class="wd-txt">' + esc(L(w.a)) + '</p><div class="author sm">' + avatar(d) + '<div><b>' + esc(L(d.name)) + '</b><small>' + esc(L(d.title)) + ' · ' + esc(t('ar_sample_doc')) + '</small></div></div>' +
      '<p class="note">' + icon('shield') + esc(t('med_note')) + '</p></section>';
  }
  function doVote(i) {
    const w = BK.weeks()[0], r = BK.vote(w.id, i);
    if (!r) return;
    render();
    if (r.pts) toast(t('wd_got_pts', { n: r.pts }));
    const res = view.querySelector('.wd-res'); if (res) res.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }
  function sendAsk(f) {
    const q = f.q.value.trim(), err = f.querySelector('.err');
    if (q.length < 8) { err.textContent = t('wd_ask_short'); f.q.focus(); return; }
    BK.ask(q); f.q.value = '';
    sheet('<div class="sh-ic ok">' + icon('check') + '</div><h2>' + esc(t('wd_ask_done')) + '</h2><p class="muted">' + esc(t('wd_ask_done_d')) + '</p><button class="btn primary block lg" type="button" data-close>' + esc(t('ok')) + '</button>');
  }

  /* =========================================================
     2) RATE → POINTS → GOOGLE
     ========================================================= */
  let RT = { stars: 0, tags: [], note: '', done: null };
  const TAGS = ['doctor', 'reception', 'wait', 'clean', 'booking', 'parking'];
  function rate() {
    if (RT.done) return thanks();
    const m = BK.me();
    let h = head(t('rt_t'), t('rt_sub'));
    h += '<ol class="rt-flow"><li class="on"><span>1</span>' + esc(t('rt_f1')) + '</li><li><span>2</span>' + icon('google', 'sm') + esc(t('rt_f2')) + '</li></ol>';
    h += '<div class="card rate-card"><p class="q">' + esc(t('rt_q')) + '</p><div class="stars" role="radiogroup" aria-label="' + esc(t('rt_q')) + '">' +
      [1, 2, 3, 4, 5].map(n => '<button type="button" role="radio" aria-checked="' + (RT.stars === n) + '" aria-label="' + esc(t('rt_l' + n)) + '" class="star' + (n <= RT.stars ? ' on' : '') + '" data-star="' + n + '">' + icon('star') + '</button>').join('') +
      '</div><p class="star-lbl" aria-live="polite">' + esc(RT.stars ? t('rt_l' + RT.stars) : t('rt_tap')) + '</p></div>';
    if (RT.stars) {
      h += '<p class="lbl">' + esc(RT.stars >= 4 ? t('rt_good') : t('rt_bad')) + '</p><div class="chips">' +
        TAGS.map(g => '<button type="button" class="chip-btn" aria-pressed="' + RT.tags.includes(g) + '" data-tag="' + g + '">' + esc(t('tg_' + g)) + '</button>').join('') + '</div>' +
        '<label class="fld"><span>' + esc(t('rt_note')) + '</span><textarea id="rtNote" rows="3" maxlength="500" placeholder="' + esc(t('rt_note_ph')) + '">' + esc(RT.note) + '</textarea></label>';
    }
    h += '<div class="earn-banner">' + icon('gift') + '<span>' + esc(m ? t('rt_earn', { n: RW.perRating }) : t('rt_earn_guest', { n: RW.perRating })) + '</span></div>';
    h += '<div class="cta"><button class="btn primary block lg" type="button" id="rtGo" ' + (RT.stars ? '' : 'disabled') + '>' + esc(t('rt_send')) + icon('chevron', 'chev') + '</button></div>';
    view.innerHTML = h;
  }
  function thanks() {
    const r = RT.done, m = BK.me(), w = m ? BK.wallet(m.phone) : null;
    const stars = '<span class="g-stars" aria-label="' + r.stars + '/5">' + [1, 2, 3, 4, 5].map(n => icon('star', n <= r.stars ? 'on' : '')).join('') + '</span>';
    let h = '<div class="done-view thanks">';
    h += '<p class="g-kicker">' + icon('check', 'sm') + esc(t('th_saved')) + '</p><h1>' + esc(t('th_final')) + '</h1>';
    // the main step: post the same rating on Google Maps (shown for every rating, high or low)
    h += '<div class="g-hero' + (RT.googled ? ' sent' : '') + '"><div class="g-top"><span class="g-ic">' + icon('pin') + '</span><div><b>' + esc(L(APP.brand.name)) + '</b><small>' + esc(t('g_where')) + '</small></div></div>' +
      '<div class="g-preview">' + stars + (r.note ? '<p>“' + esc(r.note) + '”</p>' : '') + '</div>' +
      '<ol class="g-steps"><li>' + esc(t('g_s1')) + '</li><li>' + esc(t('g_s2', { n: r.stars })) + '</li><li>' + esc(r.note ? t('g_s3_note') : t('g_s3')) + '</li></ol>' +
      '<button class="btn gblue block lg" type="button" id="gGo">' + icon('google') + esc(t('g_btn')) + icon('external', 'sm') + '</button>' +
      (RT.googled ? '<p class="g-done">' + icon('check', 'sm') + esc(t('g_opened')) + '</p>' : '') + '</div>';
    if (r.stars <= 3) h += '<div class="card soft">' + icon('shield') + '<p>' + esc(m ? t('th_low_m') : t('th_low')) + '</p></div>';
    // points for rating the visit here (not for the Google review)
    if (r.pts) h += '<div class="card pts-thanks"><div class="pts-top"><span class="pts-ic">' + icon('gift') + '</span><div><small>' + esc(t('th_pts_t', { n: r.pts })) + '</small><b>' + num(w.points) + ' <span>' + esc(t('pts_word')) + '</span></b></div></div>' + progress(w.points) + '</div>';
    else h += '<div class="card claim"><b>' + esc(t('th_claim_t', { n: RW.perRating })) + '</b><p>' + esc(t('th_claim_d')) + '</p><button class="btn amber block lg" type="button" id="thClaim">' + esc(t('si_short')) + '</button></div>';
    h += '<div class="sheet-row"><a class="btn ghost block lg" href="#points">' + icon('gift') + esc(t('th_spend')) + '</a><a class="btn ghost block lg" href="#home">' + esc(t('home')) + '</a></div></div>';
    view.innerHTML = h;
  }
  function sendRating() {
    const note = (document.getElementById('rtNote') || {}).value || '';
    RT.note = note.trim();
    RT.done = BK.rate({ stars: RT.stars, tags: RT.tags, note: RT.note });
    render(); window.scrollTo(0, 0);
  }
  function openGoogle() {
    const r = RT.done;
    if (r && r.note && navigator.clipboard) navigator.clipboard.writeText(r.note).catch(() => {});
    if (r) BK.markGoogle(r.id);
    window.open(APP.brand.googleReviewUrl || APP.brand.mapsUrl, '_blank', 'noopener');
    RT.googled = true; render();
  }

  /* =========================================================
     POINTS AND REWARDS
     ========================================================= */
  function points() {
    const m = BK.me();
    let h = head(t('pt_t'), t('pt_sub'));
    if (!m) {
      h += '<div class="card guest-card"><span class="big-ic amber">' + icon('gift') + '</span><p>' + esc(t('pt_guest_d', { n: RW.welcome })) + '</p><button class="btn amber block lg" type="button" data-signin>' + esc(t('si_short')) + '</button></div>';
      h += catalog(0, false);
      view.innerHTML = h; return;
    }
    const w = BK.wallet(m.phone), vs = BK.myVouchers(m.phone).sort((a, b) => (a.used - b.used) || b.t - a.t);
    h += '<section class="wallet"><small>' + esc(t('pt_balance')) + '</small><b>' + num(w.points) + '<span> ' + esc(t('pts_word')) + '</span></b>' + progress(w.points) + '</section>';
    h += '<div class="earn-ways"><div>' + icon('calcheck') + '<span>' + esc(t('pt_visit')) + '</span><b dir="ltr">+' + RW.perVisit + '</b></div><a href="#rate">' + icon('star') + '<span>' + esc(t('pt_rate')) + '</span><b dir="ltr">+' + RW.perRating + '</b></a>' +
      '<a href="#wed">' + icon('help') + '<span>' + esc(t('pt_weekly')) + '</span><b dir="ltr">+' + RW.perWeekly + '</b></a></div>';
    if (vs.length) h += '<h2 class="sec">' + esc(t('pt_vouchers')) + '</h2><div class="vlist">' + vs.map(v => {
      const rw = BK.reward(v.reward), st = v.used ? 'used' : v.expires < Date.now() ? 'exp' : 'ok';
      return '<button type="button" class="vrow ' + st + '" data-v="' + esc(v.code) + '">' + icon('ticket') + '<span><b>' + esc(L(rw.title)) + '</b><small dir="ltr">' + esc(v.code) + '</small></span><span class="chip ' + (st === 'ok' ? 'ok' : 'mute') + '">' + esc(t('v_' + st)) + '</span></button>';
    }).join('') + '</div>';
    h += catalog(w.points, true);
    if (w.history.length) h += '<details class="past"><summary>' + esc(t('pt_history')) + '</summary>' + w.history.slice(0, 20).map(x =>
      '<div class="past-row"><div><b>' + esc(t('h_' + x.kind, { x: x.reward ? L(BK.reward(x.reward).title) : '' })) + '</b><small>' + esc(fmt(x.t, { day: 'numeric', month: 'short' })) + '</small></div><b class="' + (x.pts > 0 ? 'plus' : 'minus') + '" dir="ltr">' + (x.pts > 0 ? '+' : '') + x.pts + '</b></div>').join('') + '</details>';
    view.innerHTML = h;
  }
  function catalog(pts, can) {
    return '<h2 class="sec">' + esc(t('pt_swap')) + '</h2><div class="rewards">' + APP.rewards.catalog.map(c => {
      const ok = can && pts >= c.pts;
      return '<div class="reward' + (ok ? ' can' : '') + '"><span class="rw-ic">' + icon(c.icon) + '</span><b>' + esc(L(c.title)) + '</b><small>' + esc(L(c.note)) + '</small>' +
        '<div class="rw-foot"><span class="rw-pts">' + num(c.pts) + ' ' + esc(t('pts_word')) + '</span>' +
        (can ? (ok ? '<button class="btn amber sm" type="button" data-redeem="' + c.id + '">' + esc(t('pt_redeem')) + '</button>' : '<span class="need">' + esc(t('pt_need', { n: num(c.pts - pts) })) + '</span>') : '') + '</div></div>';
    }).join('') + '</div><p class="note">' + esc(t('pt_rules')) + '</p>';
  }
  function redeemFlow(id) {
    const m = BK.me(), c = BK.reward(id);
    const s = sheet('<div class="sh-ic amber">' + icon(c.icon) + '</div><h2>' + esc(t('rd_t', { n: num(c.pts) })) + '</h2><p class="muted">' + esc(L(c.title)) + ' · ' + esc(t('rd_d', { d: RW.voucherDays })) + '</p>' +
      '<div class="sheet-row"><button class="btn amber block lg" type="button" id="rdYes">' + esc(t('rd_yes')) + '</button><button class="btn ghost block lg" type="button" data-close>' + esc(t('cancel')) + '</button></div>');
    s.el.querySelector('#rdYes').addEventListener('click', () => {
      const v = BK.redeem(m.phone, id); s.close();
      if (!v) return toast(t('e_gen'), 'err');
      render(); setTimeout(() => voucher(v.code), 240);
    });
  }
  function voucher(code) {
    const m = BK.me(), v = BK.myVouchers(m.phone).find(x => x.code === code); if (!v) return;
    const rw = BK.reward(v.reward);
    const s = sheet('<div class="voucher"><small>' + esc(t('v_title')) + '</small><h2>' + esc(L(rw.title)) + '</h2><div class="qr" id="vQr"></div><b class="vcode" dir="ltr">' + esc(v.code) + '</b>' +
      '<p class="muted">' + esc(v.used ? t('v_used_on', { d: fmt(v.usedAt, { day: 'numeric', month: 'long' }) }) : t('v_show', { d: fmt(v.expires, { day: 'numeric', month: 'long', year: 'numeric' }) })) + '</p></div>' +
      '<button class="btn primary block lg" type="button" data-close>' + esc(t('ok')) + '</button>', { cls: 'v-sheet' });
    try { new QRCode(s.el.querySelector('#vQr'), { text: v.code, width: 150, height: 150, colorDark: '#073F40', colorLight: '#ffffff', correctLevel: QRCode.CorrectLevel.M }); } catch (e) {}
  }

  /* =========================================================
     3) SAVE THE CARE NUMBER
     ========================================================= */
  function care() {
    const B = APP.brand;
    const s = sheet('<div class="vc-prev"><img src="' + B.logoIcon + '" alt="" width="64" height="64"><b>' + esc(L(B.name)) + '</b><small>' + esc(t('care_label')) + '</small></div>' +
      '<div class="vc-rows">' + B.branches.map(b => '<a class="vc-row" href="tel:' + b.phone + '">' + icon('phone') + '<span><small>' + esc(L(b.name)) + '</small><b dir="ltr">' + esc(b.phone) + '</b></span><span class="vc-go">' + esc(t('call')) + '</span></a>').join('') +
      '<a class="vc-row wa" href="https://wa.me/' + B.whatsapp + '" target="_blank" rel="noopener">' + icon('chat') + '<span><small>' + esc(t('care_wa')) + '</small><b dir="ltr">+' + esc(B.whatsapp) + '</b></span><span class="vc-go">' + esc(t('open')) + '</span></a></div>' +
      '<button class="btn primary block lg" type="button" id="vcfGo">' + icon('download') + esc(t('care_save')) + '</button><p class="small muted center">' + esc(t('care_how')) + '</p>', { cls: 'care-sheet' });
    s.el.querySelector('#vcfGo').addEventListener('click', () => {
      BK.download(BK.vcard(), 'alsafa-care.vcf', 'text/vcard'); BK.contactSaved();
      toast(t('care_done'));
    });
  }

  /* ---------- router and events ---------- */
  let param = null;
  const ROUTES = { home, articles: articlesPage, a: () => articleView(param), news: newsPage, wed, rate, points };
  const NAV_OF = { a: 'articles' };
  function render() {
    (ROUTES[route] || home)();
    const nav = NAV_OF[route] || route;
    document.querySelectorAll('[data-nav]').forEach(a => a.setAttribute('aria-current', String(a.dataset.nav === nav)));
  }
  function go() {
    const parts = (location.hash || '#home').slice(1).split('/');
    const prev = route;
    route = ROUTES[parts[0]] ? parts[0] : 'home';
    param = parts[1] ? decodeURIComponent(parts[1]) : null;
    if (route !== 'a') lastRead = null;
    if (route === 'rate' && prev !== 'rate') RT = { stars: 0, tags: [], note: '', done: null };
    render(); window.scrollTo(0, 0);
  }

  view.addEventListener('click', e => {
    const el = e.target.closest('button, a'); if (!el) return;
    const d = el.dataset;
    if (d.signin !== undefined) return signIn();
    if (d.care !== undefined) return care();
    if (d.af) { AF = d.af; return render(); }
    if (d.nf) { NF = d.nf; return render(); }
    if (d.seenews) { BK.seeNews(d.seenews); return; }
    if (d.vote) return doVote(+d.vote);
    if (d.video !== undefined) return toast(t('wd_video_toast'));
    if (d.star) { const n = +d.star; const v = document.getElementById('rtNote'); if (v) RT.note = v.value; RT.stars = n; render(); const s = view.querySelector('[data-star="' + n + '"]'); if (s) s.focus({ preventScroll: true }); return; }
    if (d.tag) { const v = document.getElementById('rtNote'); if (v) RT.note = v.value; RT.tags = RT.tags.includes(d.tag) ? RT.tags.filter(x => x !== d.tag) : RT.tags.concat(d.tag); el.setAttribute('aria-pressed', String(RT.tags.includes(d.tag))); return; }
    if (el.id === 'rtGo') return sendRating();
    if (el.id === 'thClaim') return signIn(t('si_points'), () => { BK.claim(RT.done.id); RT.done = BK.ratings().find(r => r.id === RT.done.id); render(); });
    if (el.id === 'gGo') return openGoogle();
    if (d.redeem) return redeemFlow(d.redeem);
    if (d.v) return voucher(d.v);
  });
  view.addEventListener('input', e => { if (e.target.id === 'rtNote') RT.note = e.target.value; });
  view.addEventListener('submit', e => { if (e.target.id === 'askF') { e.preventDefault(); sendAsk(e.target); } });

  // keep the page fresh when the staff page changes something in another tab or frame
  window.addEventListener('storage', e => {
    if (!e.key || !e.key.startsWith(Store.PREFIX) || document.querySelector('.sheet-wrap')) return;
    const a = document.activeElement;
    if (a && /INPUT|TEXTAREA/.test(a.tagName) && a.value) return; // don't wipe what the patient is typing
    if (route !== 'rate') render();
  });

  window.addEventListener('hashchange', go);
  document.addEventListener('langchange', () => { paintUser(); render(); });
  document.getElementById('logo').innerHTML = '<img src="' + APP.brand.logoIcon + '" alt="" width="40" height="40">';
  document.getElementById('userBtn').addEventListener('click', account);
  document.getElementById('careBtn').addEventListener('click', care);
  Q.langButton(document.getElementById('langBtn'));
  Q.applyLang();
  go();
})();
