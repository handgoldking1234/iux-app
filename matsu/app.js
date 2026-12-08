/* 맞수 — 로그인 없이 둘러보는 1:1 스포츠 상대 찾기
   데이터: Supabase iux-cloud (public.ms_players / ms_requests / ms_messages)
   공개 키(publishable)만 넣는다. 비밀 키는 절대 넣지 않는다. */
(function () {
  'use strict';

  var SB_URL = 'https://flrdiplgoeyuvffwxvhq.supabase.co';
  var SB_KEY = 'sb_publishable_2ksFf_0qhrfq513RhbyEdA_dmGoJNb5';

  var SPORTS = [
    { id: 'tennis', t: '테니스', e: '🎾', unit: 'NTRP' },
    { id: 'badminton', t: '배드민턴', e: '🏸', unit: '급수' },
    { id: 'tabletennis', t: '탁구', e: '🏓', unit: '부수' },
    { id: 'squash', t: '스쿼시', e: '🟢', unit: '급' }
  ];
  var GRADES = ['입문', '초급', '중급', '상급'];
  var COLORS = ['#f97316', '#3b82f6', '#ec4899', '#10b981', '#8b5cf6', '#ef4444', '#14b8a6', '#f59e0b', '#6366f1'];
  var STATUS = { waiting: ['대기 중', 'g'], accepted: ['매칭 확정', 'ok'], declined: ['거절됨', 'no'], cancelled: ['취소됨', 'no'] };

  var sb = null;
  try {
    sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { flowType: 'pkce', persistSession: true, detectSessionInUrl: true } });
  } catch (e) { console.warn('[matsu] supabase 준비 실패', e); }

  var S = { session: null, me: null, meLoaded: false, players: null, timer: null };
  var $app = document.getElementById('app');
  var $sheet = document.getElementById('sheet');
  var $toast = document.getElementById('toast');

  /* ---------- 도우미 ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ic(n) { return '<i data-lucide="' + n + '"></i>'; }
  function icons() { try { window.lucide && window.lucide.createIcons(); } catch (e) {} }
  function sport(id) { for (var i = 0; i < SPORTS.length; i++) if (SPORTS[i].id === id) return SPORTS[i]; return SPORTS[0]; }
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  function favs() { return store('matsu_favs') || []; }
  function isFav(id) { return favs().indexOf(id) >= 0; }
  function toggleFav(id) {
    var f = favs(), i = f.indexOf(id);
    if (i >= 0) f.splice(i, 1); else f.unshift(id);
    store('matsu_favs', f);
    toast(i >= 0 ? '즐겨찾기에서 뺐어요' : '즐겨찾기에 담았어요');
    return i < 0;
  }
  var tt;
  function toast(m) { $toast.textContent = m; $toast.classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { $toast.classList.remove('on'); }, 2200); }
  function av(p, cls) { return '<span class="av ' + (cls || '') + '" style="background:' + esc(p.color || '#f97316') + '">' + esc((p.nickname || '?').slice(0, 1)) + '</span>'; }
  function ago(t) {
    var d = (Date.now() - new Date(t).getTime()) / 1000;
    if (d < 60) return '방금'; if (d < 3600) return Math.floor(d / 60) + '분 전';
    if (d < 86400) return Math.floor(d / 3600) + '시간 전'; return Math.floor(d / 86400) + '일 전';
  }
  function go(h) { location.hash = h; }
  function q(name) { var m = location.hash.match(new RegExp('[?&]' + name + '=([^&]*)')); return m ? decodeURIComponent(m[1]) : ''; }

  /* ---------- 데이터 ---------- */
  function loadPlayers(force) {
    if (S.players && !force) return Promise.resolve(S.players);
    if (!sb) return Promise.reject(new Error('연결 안 됨'));
    return sb.from('ms_players').select('*').order('is_sample', { ascending: true }).order('manner', { ascending: false }).then(function (r) {
      if (r.error) throw r.error;
      S.players = r.data || []; return S.players;
    });
  }
  function loadMe() {
    if (!S.session) { S.me = null; S.meLoaded = true; return Promise.resolve(null); }
    return sb.from('ms_players').select('*').eq('user_id', S.session.user.id).maybeSingle().then(function (r) {
      S.me = r.data || null; S.meLoaded = true; return S.me;
    });
  }

  /* ---------- 로그인 (필요할 때만) ---------- */
  function back() { return location.origin + location.pathname; }
  function needLogin(why, next) {
    store('matsu_next', next || location.hash || '#/browse');
    sheet(
      '<h3>잠깐, 로그인이 필요해요</h3>' +
      '<p>' + esc(why) + '<br>둘러보기·프로필·즐겨찾기는 로그인 없이 계속 쓸 수 있어요.</p>' +
      '<div class="stack">' +
      '<button class="sns k" data-oauth="kakao">' + ic('message-circle') + '카카오로 계속하기</button>' +
      '<button class="sns gg" data-oauth="google">' + ic('globe') + 'Google로 계속하기</button>' +
      '<div class="or">또는 이메일로 로그인 링크 받기</div>' +
      '<form class="mailrow" id="mailf"><input type="email" required placeholder="you@example.com" autocomplete="email" aria-label="이메일"><button class="btn o" style="height:52px;border-radius:14px">받기</button></form>' +
      '<button class="btn gray block" data-close>나중에 할게요</button></div>'
    );
    $sheet.querySelectorAll('[data-oauth]').forEach(function (b) {
      b.onclick = function () {
        if (!sb) return toast('지금은 연결할 수 없어요');
        sb.auth.signInWithOAuth({ provider: b.getAttribute('data-oauth'), options: { redirectTo: back() } }).then(function (r) { if (r.error) toast('로그인을 시작하지 못했어요'); });
      };
    });
    var f = document.getElementById('mailf');
    f.onsubmit = function (e) {
      e.preventDefault();
      var em = f.querySelector('input').value.trim();
      if (!sb || !em) return;
      f.querySelector('button').disabled = true;
      sb.auth.signInWithOtp({ email: em, options: { emailRedirectTo: back() } }).then(function (r) {
        if (r.error) { f.querySelector('button').disabled = false; return toast('메일을 보내지 못했어요. 잠시 뒤 다시 해 주세요'); }
        closeSheet(); toast('메일함의 로그인 링크를 눌러 주세요');
      });
    };
  }
  function sheet(html) {
    $sheet.innerHTML = '<div class="pane" role="dialog" aria-modal="true">' + html + '</div>';
    $sheet.hidden = false; icons();
    $sheet.onclick = function (e) { if (e.target === $sheet || e.target.closest('[data-close]')) closeSheet(); };
  }
  function closeSheet() { $sheet.hidden = true; $sheet.innerHTML = ''; }

  /* ---------- 공통 틀 ---------- */
  function top(inApp) {
    var right = S.session
      ? '<a class="btn sm line" href="#/me">' + ic('user-round') + '내 정보</a>'
      : (inApp ? '<button class="btn sm line" id="loginBtn">로그인</button>' : '<a class="btn sm dark" href="#/browse">시작하기</a>');
    return '<header class="top' + (inApp ? ' line' : '') + '"><div class="in"><a class="logo" href="#/">맞수<i></i></a>' + right + '</div></header>';
  }
  function nav(cur) {
    var it = [['browse', 'search', '둘러보기'], ['favorites', 'heart', '즐겨찾기'], ['matches', 'swords', '내 매칭'], ['me', 'user-round', '내 정보']];
    return '<nav class="nav" aria-label="아래 메뉴"><div class="in">' + it.map(function (x) {
      return '<a href="#/' + x[0] + '" class="' + (cur === x[0] ? 'on' : '') + '"' + (cur === x[0] ? ' aria-current="page"' : '') + '>' + ic(x[1]) + x[2] + '</a>';
    }).join('') + '</div></nav>';
  }
  function shell(cur, body, extra) {
    $app.innerHTML = top(true) + '<main class="page">' + body + '</main>' + (extra || '') + nav(cur);
    var lb = document.getElementById('loginBtn');
    if (lb) lb.onclick = function () { needLogin('매칭 신청과 채팅은 로그인한 뒤에 할 수 있어요.'); };
    icons(); window.scrollTo(0, 0);
  }
  function playerCard(p) {
    var sp = sport(p.sport), on = isFav(p.id);
    return '<a class="card" href="#/player/' + esc(p.id) + '">' + av(p) +
      '<div class="mid"><div class="nm">' + esc(p.nickname) + ' <span class="tag">' + sp.e + ' ' + esc(p.grade) + '</span>' + (p.is_sample ? '<span class="tag g">예시</span>' : '') + '</div>' +
      '<div class="meta">' + esc(p.region || '지역 미정') + ' · ' + esc(p.level || sp.t) + ' · ' + esc(p.intro) + '</div>' +
      '<div class="manner">매너온도 ' + esc(p.manner) + '°</div></div>' +
      '<button class="heart' + (on ? ' on' : '') + '" data-fav="' + esc(p.id) + '" aria-label="즐겨찾기" aria-pressed="' + on + '">' + ic('heart') + '</button></a>';
  }
  function bindFav(root) {
    (root || $app).querySelectorAll('[data-fav]').forEach(function (b) {
      b.onclick = function (e) {
        e.preventDefault(); e.stopPropagation();
        var on = toggleFav(b.getAttribute('data-fav'));
        b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
        if (location.hash.indexOf('#/favorites') === 0) route();
      };
    });
  }
  function errBox(msg) { return '<div class="empty">' + ic('wifi-off') + '<br>' + esc(msg || '불러오지 못했어요.') + '<br><button class="btn sm line" onclick="location.reload()" style="margin-top:12px">다시 시도</button></div>'; }

  /* ---------- 화면: 첫 화면 ---------- */
  function vLanding() {
    $app.innerHTML = top(false) +
      '<section class="hero"><div>' +
      '<span class="pill">' + ic('map-pin') + '내 동네 1:1 스포츠 매칭</span>' +
      '<h1>맞수에서<br><em>1:1 경쟁자</em><br>찾고 계신가요?</h1>' +
      '<p class="lead">동호회는 부담스럽고, 실력 차 나면 재미없죠.<br>맞수가 딱 맞는 상대를 찾아 드려요.</p>' +
      '<form class="search" id="hs"><select aria-label="종목">' + SPORTS.map(function (s) { return '<option value="' + s.id + '">' + s.e + ' ' + s.t + '</option>'; }).join('') + '</select>' +
      '<input placeholder="동네 이름으로 상대 찾기 (예: 과천)" aria-label="지역"><button class="go" aria-label="찾기">' + ic('arrow-right') + '</button></form>' +
      '<div class="chips"><span class="chip">' + ic('sun') + '로그인 없이 둘러보기</span><span class="chip">' + ic('calendar') + '주말 매칭</span><span class="chip">' + ic('sprout') + '초급 환영</span><span class="chip">' + ic('map-pin') + '내 코트 근처</span></div>' +
      '<div class="guest"><a class="btn o" href="#/browse">' + ic('search') + '바로 둘러보기</a><small>가입 없이 선수 목록과 프로필을 볼 수 있어요</small></div>' +
      '</div><div class="phone-wrap"><div class="court"></div>' +
      '<div class="phone"><div class="notch"></div><h4>내 매칭 <span>전체보기</span></h4><span class="ok-tag">● 매칭 성공</span>' +
      '<div class="vs"><div><span class="av" style="background:#f97316">민</span><b>민준</b><small>중급 · NTRP 3.5</small></div><span class="x">VS</span><div><span class="av" style="background:#3b82f6">지</span><b>지우</b><small>중급 · NTRP 3.5</small></div></div>' +
      '<div class="info"><div>' + ic('map-pin') + '양재 시민의 숲 테니스장</div><div>' + ic('clock') + '오늘 저녁 7:00</div></div>' +
      '<div class="cta">약속이 확정됐어요</div></div>' +
      '<div class="float a"><span class="av" style="width:30px;height:30px;font-size:12px;background:#3b82f6">지</span><div><b>지우님과 매칭됐어요</b><br><span style="color:#6b6b73">실력이 딱 맞아요</span></div></div>' +
      '<div class="float b"><b>매너온도 38.5°</b><div class="bar"><i style="width:72%"></i></div></div>' +
      '</div></section>' +
      '<section class="sec"><h2>이렇게 써요</h2><p>둘러보는 데는 가입이 필요 없어요. 신청할 때만 로그인해요.</p><div class="steps">' +
      '<div class="step"><span class="n">1</span><b>종목·동네 고르기</b><p>테니스, 배드민턴, 탁구, 스쿼시 중에서 내 실력과 동네에 맞는 상대를 찾아요.</p></div>' +
      '<div class="step"><span class="n">2</span><b>프로필 보고 담기</b><p>실력, 매너온도, 전적을 보고 마음에 드는 상대는 즐겨찾기에 담아 둬요.</p></div>' +
      '<div class="step"><span class="n">3</span><b>1:1 신청하고 약속</b><p>장소와 시간을 적어 신청하면, 상대가 수락한 뒤 채팅으로 약속을 정해요.</p></div>' +
      '</div></section>' +
      '<footer class="foot">맞수 · <a href="https://app.iux.kr" target="_blank" rel="noopener">IUX Work</a>에서 만든 서비스예요</footer>';
    var f = document.getElementById('hs');
    f.onsubmit = function (e) { e.preventDefault(); go('#/browse?sport=' + f.querySelector('select').value + '&area=' + encodeURIComponent(f.querySelector('input').value.trim())); };
    icons(); window.scrollTo(0, 0);
  }

  /* ---------- 화면: 둘러보기 ---------- */
  function vBrowse() {
    var sp = q('sport') || store('matsu_sport') || 'tennis', area = q('area'), grade = q('grade');
    store('matsu_sport', sp);
    shell('browse',
      '<h1 class="ptitle">상대 둘러보기</h1>' +
      '<div class="tabs" role="tablist">' + SPORTS.map(function (s) { return '<button class="tab' + (s.id === sp ? ' on' : '') + '" role="tab" aria-selected="' + (s.id === sp) + '" data-sp="' + s.id + '">' + s.e + ' ' + s.t + '</button>'; }).join('') + '</div>' +
      '<div class="filters"><select id="fg" aria-label="실력"><option value="">실력 전체</option>' + GRADES.map(function (g) { return '<option' + (g === grade ? ' selected' : '') + '>' + g + '</option>'; }).join('') + '</select>' +
      '<input id="fa" placeholder="동네 검색 (예: 과천)" value="' + esc(area) + '" aria-label="동네 검색"></div>' +
      '<div class="list" id="ls"><div class="skel"></div><div class="skel"></div><div class="skel"></div></div>');
    function upd() { go('#/browse?sport=' + sp + '&grade=' + encodeURIComponent(document.getElementById('fg').value) + '&area=' + encodeURIComponent(document.getElementById('fa').value.trim())); }
    $app.querySelectorAll('[data-sp]').forEach(function (b) { b.onclick = function () { sp = b.getAttribute('data-sp'); upd(); }; });
    document.getElementById('fg').onchange = upd;
    var fa = document.getElementById('fa'), dt;
    fa.oninput = function () { clearTimeout(dt); dt = setTimeout(function () { paint(); }, 200); };
    fa.onchange = upd;
    function paint() {
      var a = fa.value.trim(), g = document.getElementById('fg').value;
      var list = (S.players || []).filter(function (p) {
        return p.sport === sp && (!g || p.grade === g) && (!a || (p.region || '').indexOf(a) >= 0) && (!S.me || p.id !== S.me.id);
      });
      var ls = document.getElementById('ls');
      ls.innerHTML = list.length ? list.map(playerCard).join('') :
        '<div class="empty">' + ic('search-x') + '<br>조건에 맞는 상대가 아직 없어요.<br>동네나 실력 조건을 넓혀 보세요.</div>';
      bindFav(ls); icons();
    }
    loadPlayers().then(paint).catch(function () { document.getElementById('ls').innerHTML = errBox('선수 목록을 불러오지 못했어요.'); icons(); });
  }

  /* ---------- 화면: 선수 프로필 ---------- */
  function vPlayer(id) {
    shell('browse', '<a class="back" href="javascript:history.back()">' + ic('chevron-left') + '뒤로</a><div id="pv"><div class="skel" style="height:220px;margin-top:10px"></div></div>');
    loadPlayers().then(function (all) {
      var p = all.filter(function (x) { return x.id === id; })[0];
      var pv = document.getElementById('pv');
      if (!p) { pv.innerHTML = '<div class="empty">' + ic('user-x') + '<br>선수를 찾을 수 없어요.</div>'; return icons(); }
      var sp = sport(p.sport), total = p.wins + p.losses, rate = total ? Math.round(p.wins / total * 100) : 0, mine = S.me && S.me.id === p.id;
      pv.innerHTML =
        '<div class="prof">' + av(p, 'lg') + '<h2>' + esc(p.nickname) + '</h2><div class="meta">' + sp.e + ' ' + sp.t + ' · ' + esc(p.grade) + (p.level ? ' · ' + esc(p.level) : '') + '</div>' +
        (p.is_sample ? '<div style="margin-top:8px"><span class="tag g">예시 선수</span></div>' : '') + '</div>' +
        '<div class="stats"><div class="stat"><b style="color:var(--o)">' + esc(p.manner) + '°</b><small>매너온도</small></div><div class="stat"><b>' + p.wins + '승 ' + p.losses + '패</b><small>전적</small></div><div class="stat"><b>' + rate + '%</b><small>승률</small></div></div>' +
        '<div class="box"><h3>한마디</h3><div style="font-size:15px;line-height:1.6">' + esc(p.intro || '아직 소개가 없어요') + '</div></div>' +
        '<div class="box"><h3>활동 정보</h3><div class="row">' + ic('map-pin') + esc(p.region || '지역 미정') + '</div><div class="row">' + ic('clock') + esc(p.avail || '시간 협의') + '</div></div>' +
        (p.is_sample ? '<div class="note">' + ic('info') + '<span>둘러보기용 예시 선수예요. 신청은 보내지지만 실제로 답장이 오지는 않아요.</span></div>' : '');
      var act = document.createElement('div'); act.className = 'actions';
      act.innerHTML = '<div class="in">' + (mine ? '<a class="btn o block" href="#/me">내 프로필 고치기</a>' :
        '<button class="btn line" style="height:54px;width:60px;border-radius:16px" data-fav="' + esc(p.id) + '" aria-label="즐겨찾기" aria-pressed="' + isFav(p.id) + '">' + ic('heart') + '</button>' +
        '<a class="btn o block" style="flex:1" href="#/request/' + esc(p.id) + '">' + ic('swords') + '1:1 매칭 신청</a>') + '</div>';
      $app.appendChild(act);
      var hb = act.querySelector('[data-fav]');
      if (hb) { hb.style.color = isFav(p.id) ? 'var(--o)' : ''; hb.onclick = function () { var on = toggleFav(p.id); hb.style.color = on ? 'var(--o)' : ''; hb.setAttribute('aria-pressed', on); }; }
      icons();
    }).catch(function () { document.getElementById('pv').innerHTML = errBox(); icons(); });
  }

  /* ---------- 화면: 즐겨찾기 (로그인 없이 이 기기에 저장) ---------- */
  function vFavs() {
    shell('favorites', '<h1 class="ptitle">즐겨찾기</h1><div class="note">' + ic('smartphone') + '<span>로그인 없이 이 기기에 저장돼요.</span></div><div class="list" id="ls"><div class="skel"></div></div>');
    loadPlayers().then(function (all) {
      var f = favs(), list = f.map(function (id) { return all.filter(function (p) { return p.id === id; })[0]; }).filter(Boolean);
      var ls = document.getElementById('ls');
      ls.innerHTML = list.length ? list.map(playerCard).join('') : '<div class="empty">' + ic('heart') + '<br>아직 담은 상대가 없어요.<br><a class="btn sm o" href="#/browse" style="margin-top:12px">상대 둘러보기</a></div>';
      bindFav(ls); icons();
    }).catch(function () { document.getElementById('ls').innerHTML = errBox(); icons(); });
  }

  /* ---------- 화면: 매칭 신청 (여기부터 로그인) ---------- */
  function vRequest(id) {
    if (!S.session) {
      vPlayer(id);
      return needLogin('매칭 신청은 상대에게 내 프로필이 보내져서 로그인이 필요해요.', '#/request/' + id);
    }
    if (!S.me) { store('matsu_next', '#/request/' + id); toast('먼저 내 선수 프로필을 만들어 주세요'); return go('#/me'); }
    loadPlayers().then(function (all) {
      var p = all.filter(function (x) { return x.id === id; })[0];
      if (!p) return go('#/browse');
      shell('browse', '<a class="back" href="#/player/' + esc(p.id) + '">' + ic('chevron-left') + '프로필로</a>' +
        '<h1 class="ptitle">' + esc(p.nickname) + '님께 1:1 신청</h1>' +
        '<form class="form" id="rf">' +
        '<div class="field"><label for="rp">어디서 할까요?</label><input id="rp" maxlength="60" required placeholder="예: 과천 관문체육공원 테니스장"></div>' +
        '<div class="field"><label for="rw">언제가 좋아요?</label><input id="rw" maxlength="40" required placeholder="예: 이번 주 토요일 오전 9시"></div>' +
        '<div class="field"><label for="rm">한마디</label><textarea id="rm" maxlength="200" placeholder="예: 랠리 위주로 가볍게 쳐요! 공은 제가 챙길게요"></textarea></div>' +
        '<button class="btn o block">' + ic('send') + '신청 보내기</button></form>');
      document.getElementById('rf').onsubmit = function (e) {
        e.preventDefault();
        var b = this.querySelector('button'); b.disabled = true;
        sb.from('ms_requests').insert({ from_player: S.me.id, to_player: p.id, place: document.getElementById('rp').value.trim(), when_text: document.getElementById('rw').value.trim(), message: document.getElementById('rm').value.trim() })
          .select('id').single().then(function (r) {
            if (r.error) { b.disabled = false; return toast('신청을 보내지 못했어요'); }
            toast(p.is_sample ? '신청했어요 (예시 선수라 답장은 오지 않아요)' : '신청을 보냈어요');
            go('#/chat/' + r.data.id);
          });
      };
    });
  }

  /* ---------- 화면: 내 매칭 ---------- */
  function vMatches() {
    if (!S.session) {
      shell('matches', '<h1 class="ptitle">내 매칭</h1><div class="empty">' + ic('swords') + '<br>신청하고 받은 매칭은 로그인하면 여기서 볼 수 있어요.<br><button class="btn sm o" id="lg" style="margin-top:12px">로그인하기</button><br><a class="btn sm line" href="#/browse" style="margin-top:8px">로그인 없이 계속 둘러보기</a></div>');
      document.getElementById('lg').onclick = function () { needLogin('내 매칭을 보려면 로그인이 필요해요.', '#/matches'); };
      return;
    }
    shell('matches', '<h1 class="ptitle">내 매칭</h1><div class="list" id="ls"><div class="skel"></div><div class="skel"></div></div>');
    Promise.all([loadPlayers(), sb.from('ms_requests').select('*').order('created_at', { ascending: false })]).then(function (r) {
      var all = r[0], reqs = (r[1].data || []);
      var byId = {}; all.forEach(function (p) { byId[p.id] = p; });
      var ls = document.getElementById('ls');
      if (!reqs.length) { ls.innerHTML = '<div class="empty">' + ic('swords') + '<br>아직 매칭이 없어요.<br><a class="btn sm o" href="#/browse" style="margin-top:12px">상대 찾으러 가기</a></div>'; return icons(); }
      ls.innerHTML = reqs.map(function (m) {
        var sent = m.from_user === S.session.user.id, other = byId[sent ? m.to_player : m.from_player] || { nickname: '알 수 없음' }, st = STATUS[m.status] || STATUS.waiting;
        return '<a class="mcard" href="#/chat/' + esc(m.id) + '"><div class="h"><span class="who">' + av(other) + esc(other.nickname) + '</span><span class="tag ' + st[1] + '">' + st[0] + '</span></div>' +
          '<p>' + (sent ? '보낸 신청' : '받은 신청') + ' · ' + esc(m.place) + ' · ' + esc(m.when_text) + ' · ' + ago(m.created_at) + '</p></a>';
      }).join('');
      icons();
    }).catch(function () { document.getElementById('ls').innerHTML = errBox(); icons(); });
  }

  /* ---------- 화면: 매칭 채팅 ---------- */
  function vChat(rid) {
    if (!S.session) return needLogin('채팅은 로그인한 뒤에 할 수 있어요.', '#/chat/' + rid), vMatches();
    shell('matches', '<a class="back" href="#/matches">' + ic('chevron-left') + '내 매칭</a><div id="ch"><div class="skel" style="margin-top:10px"></div></div>',
      '<form class="composer" id="cf"><div class="in"><input maxlength="500" placeholder="메시지 보내기" aria-label="메시지"><button class="btn o" style="height:46px;border-radius:14px" aria-label="보내기">' + ic('send') + '</button></div></form>');
    var req = null, byId = {};
    function draw(msgs) {
      var me = S.session.user.id, sent = req.from_user === me, other = byId[sent ? req.to_player : req.from_player] || { nickname: '상대' }, st = STATUS[req.status] || STATUS.waiting;
      var head = '<div class="mcard" style="margin:8px 0 6px"><div class="h"><span class="who">' + av(other) + esc(other.nickname) + '</span><span class="tag ' + st[1] + '">' + st[0] + '</span></div>' +
        '<p>' + ic('map-pin') + ' ' + esc(req.place) + ' · ' + esc(req.when_text) + '</p>' + (req.message ? '<p>“' + esc(req.message) + '”</p>' : '') +
        (!sent && req.status === 'waiting' ? '<div style="display:flex;gap:8px;margin-top:12px"><button class="btn o" style="flex:1" data-st="accepted">수락</button><button class="btn line" style="flex:1" data-st="declined">거절</button></div>' : '') +
        (sent && req.status === 'waiting' ? '<div style="margin-top:10px"><button class="btn sm line" data-st="cancelled">신청 취소</button></div>' : '') + '</div>' +
        (other.is_sample ? '<div class="note">' + ic('info') + '<span>예시 선수라 답장이 오지 않아요. 실제 선수가 가입하면 여기서 대화해요.</span></div>' : '');
      var body = msgs.length ? msgs.map(function (m) { return '<div class="msg' + (m.sender === me ? ' me' : '') + '">' + esc(m.body) + '<time>' + ago(m.created_at) + '</time></div>'; }).join('')
        : '<div class="empty" style="padding:30px 0">첫 메시지로 인사해 보세요 👋</div>';
      document.getElementById('ch').innerHTML = head + '<div class="chat">' + body + '</div>';
      document.querySelectorAll('[data-st]').forEach(function (b) {
        b.onclick = function () {
          var to = b.getAttribute('data-st');
          sb.from('ms_requests').update({ status: to }).eq('id', rid).then(function (r) { if (r.error) return toast('바꾸지 못했어요'); req.status = to; toast(STATUS[to][0]); refresh(); });
        };
      });
      icons();
    }
    function refresh() {
      return sb.from('ms_messages').select('*').eq('request_id', rid).order('created_at').then(function (r) {
        if (location.hash !== '#/chat/' + rid) return;
        var atBottom = window.innerHeight + window.scrollY >= document.body.scrollHeight - 80;
        draw(r.data || []);
        if (atBottom) window.scrollTo(0, document.body.scrollHeight);
      });
    }
    Promise.all([loadPlayers(), sb.from('ms_requests').select('*').eq('id', rid).maybeSingle()]).then(function (r) {
      r[0].forEach(function (p) { byId[p.id] = p; });
      req = r[1].data;
      if (!req) { document.getElementById('ch').innerHTML = '<div class="empty">' + ic('lock') + '<br>볼 수 없는 매칭이에요.</div>'; document.getElementById('cf').remove(); return icons(); }
      refresh().then(function () { window.scrollTo(0, document.body.scrollHeight); });
      S.timer = setInterval(refresh, 5000);
    });
    var cf = document.getElementById('cf');
    cf.onsubmit = function (e) {
      e.preventDefault();
      var inp = cf.querySelector('input'), t = inp.value.trim(); if (!t || !req) return;
      inp.value = '';
      sb.from('ms_messages').insert({ request_id: rid, body: t }).then(function (r) {
        if (r.error) { inp.value = t; return toast('보내지 못했어요'); }
        refresh().then(function () { window.scrollTo(0, document.body.scrollHeight); });
      });
    };
  }

  /* ---------- 화면: 내 정보 ---------- */
  function vMe() {
    if (!S.session) {
      shell('me', '<h1 class="ptitle">내 정보</h1>' +
        '<div class="box"><b style="font-size:17px">지금은 둘러보기 모드예요</b><p style="color:var(--sub);margin-top:6px;line-height:1.6;font-size:14px">로그인하지 않아도 선수 목록·프로필·즐겨찾기를 쓸 수 있어요. 1:1 신청과 채팅을 하려면 로그인해 주세요.</p>' +
        '<button class="btn o block" id="lg" style="margin-top:14px">로그인하고 내 프로필 만들기</button></div>' +
        '<div class="box"><h3>이 기기에 저장된 것</h3><div class="row">' + ic('heart') + '즐겨찾기 ' + favs().length + '명</div></div>');
      document.getElementById('lg').onclick = function () { needLogin('내 선수 프로필을 만들려면 로그인이 필요해요.', '#/me'); };
      return;
    }
    var p = S.me || { nickname: '', sport: store('matsu_sport') || 'tennis', grade: '초급', level: '', region: '', intro: '', avail: '', color: COLORS[Math.floor(Math.random() * COLORS.length)] };
    shell('me', '<h1 class="ptitle">' + (S.me ? '내 선수 프로필' : '선수 프로필 만들기') + '</h1>' +
      (S.me ? '' : '<div class="note">' + ic('sparkles') + '<span>프로필을 만들면 다른 사람 목록에도 보이고, 1:1 신청을 주고받을 수 있어요.</span></div>') +
      '<form class="form" id="mf">' +
      '<div class="field"><label for="mn">닉네임</label><input id="mn" maxlength="20" required value="' + esc(p.nickname) + '" placeholder="예: 주말테린이"></div>' +
      '<div class="field"><label>종목</label><div class="seg" id="msp">' + SPORTS.map(function (s) { return '<button type="button" data-v="' + s.id + '" class="' + (s.id === p.sport ? 'on' : '') + '">' + s.e + ' ' + s.t + '</button>'; }).join('') + '</div></div>' +
      '<div class="field"><label>실력</label><div class="seg" id="mgr">' + GRADES.map(function (g) { return '<button type="button" data-v="' + g + '" class="' + (g === p.grade ? 'on' : '') + '">' + g + '</button>'; }).join('') + '</div></div>' +
      '<div class="field"><label for="ml">세부 실력 <small>(선택)</small></label><input id="ml" maxlength="20" value="' + esc(p.level || '') + '" placeholder="예: NTRP 3.0, D조, 7부"></div>' +
      '<div class="field"><label for="mr">주로 치는 동네</label><input id="mr" maxlength="30" required value="' + esc(p.region) + '" placeholder="예: 경기 과천"></div>' +
      '<div class="field"><label for="ma">되는 시간</label><input id="ma" maxlength="30" value="' + esc(p.avail) + '" placeholder="예: 평일 저녁, 주말 오전"></div>' +
      '<div class="field"><label for="mi">한마디</label><input id="mi" maxlength="80" value="' + esc(p.intro) + '" placeholder="예: 랠리 좋아해요. 매너 게임!"></div>' +
      '<button class="btn o block">' + (S.me ? '저장하기' : '프로필 만들기') + '</button></form>' +
      '<div style="text-align:center;margin-top:18px"><button class="btn sm gray" id="lo">' + ic('log-out') + '로그아웃</button></div>');
    var sel = { sport: p.sport, grade: p.grade };
    [['msp', 'sport'], ['mgr', 'grade']].forEach(function (x) {
      var g = document.getElementById(x[0]);
      g.querySelectorAll('button').forEach(function (b) { b.onclick = function () { g.querySelectorAll('button').forEach(function (o) { o.classList.remove('on'); }); b.classList.add('on'); sel[x[1]] = b.getAttribute('data-v'); }; });
    });
    document.getElementById('mf').onsubmit = function (e) {
      e.preventDefault();
      var b = this.querySelector('.btn.o'); b.disabled = true;
      var row = { nickname: document.getElementById('mn').value.trim(), sport: sel.sport, grade: sel.grade, level: document.getElementById('ml').value.trim(), region: document.getElementById('mr').value.trim(), avail: document.getElementById('ma').value.trim(), intro: document.getElementById('mi').value.trim() };
      var op = S.me ? sb.from('ms_players').update(row).eq('id', S.me.id) : sb.from('ms_players').insert(Object.assign(row, { user_id: S.session.user.id, color: p.color }));
      op.select('*').single().then(function (r) {
        b.disabled = false;
        if (r.error) return toast('저장하지 못했어요');
        S.me = r.data; S.players = null; toast('저장했어요');
        var nx = store('matsu_next'); store('matsu_next', null);
        if (nx && nx.indexOf('#/request/') === 0) go(nx); else vMe();
      });
    };
    document.getElementById('lo').onclick = function () { sb.auth.signOut().then(function () { S.session = null; S.me = null; toast('로그아웃했어요'); go('#/browse'); }); };
  }

  /* ---------- 길 찾기 ---------- */
  function route() {
    clearInterval(S.timer); closeSheet();
    var h = location.hash.replace(/\?.*$/, '');
    var m;
    if (!h || h === '#' || h === '#/') return vLanding();
    if (h === '#/browse') return vBrowse();
    if (h === '#/favorites') return vFavs();
    if (h === '#/matches') return vMatches();
    if (h === '#/me') return vMe();
    if ((m = h.match(/^#\/player\/([\w-]+)$/))) return vPlayer(m[1]);
    if ((m = h.match(/^#\/request\/([\w-]+)$/))) return vRequest(m[1]);
    if ((m = h.match(/^#\/chat\/([\w-]+)$/))) return vChat(m[1]);
    vLanding();
  }

  function start() {
    window.addEventListener('hashchange', route);
    if (!sb) return route();
    sb.auth.getSession().then(function (r) {
      S.session = (r.data && r.data.session) || null;
      if (/[?&]code=/.test(location.search)) history.replaceState(null, '', location.pathname + location.hash);
      return loadMe();
    }).then(function () {
      var nx = store('matsu_next');
      if (S.session && nx) { store('matsu_next', S.me || nx === '#/me' ? null : nx); if (!S.me) return go('#/me'); if (location.hash !== nx) return go(nx); }
      route();
    }).catch(function () { route(); });
    sb.auth.onAuthStateChange(function (ev, session) {
      var was = !!S.session; S.session = session || null;
      if (ev === 'SIGNED_IN' && !was) loadMe().then(function () { closeSheet(); toast('로그인했어요'); var nx = store('matsu_next'); if (!S.me) go('#/me'); else if (nx) { store('matsu_next', null); go(nx); } else route(); });
    });
  }
  start();
})();
