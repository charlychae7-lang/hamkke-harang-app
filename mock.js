// 체험판: 서버 대신 브라우저 안의 예시 데이터로 /api 요청에 답한다. 저장·전송하지 않으며 새로 고치면 처음으로 돌아간다.
(function () {
  const iso = (daysAgo = 0) => new Date(Date.now() - daysAgo * 864e5).toISOString();
  const today = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
  const USERS = {
    admin: { id: 1, role: 'admin', name: '김관리', nickname: null, username: 'demo-admin' },
    teacher: { id: 2, role: 'teacher', name: '이하늘', nickname: null, username: 'demo-teacher' },
    parent: { id: 3, role: 'parent', name: '박보호', nickname: '해바라기', username: 'demo-parent' }
  };
  let me = null, seq = 100;
  const kids = [['민지', '🐰', '초등 4학년'], ['서준', '🐻', '초등 3학년'], ['하은', '🐱', '초등 5학년'], ['도윤', '🐶', '초등 2학년'],
    ['지우', '🐼', '초등 6학년'], ['예린', '🦊', '중학 1학년'], ['시우', '🐨', '초등 4학년'], ['수아', '🐥', '초등 3학년']]
    .map(([name, avatar, grade], i) => ({ id: i + 1, name, avatar, grade, active: 1, parents: i === 0 ? ['박보호'] : [], invite: i === 2 ? 'DEMO2HAE' : null }));
  const MY = [1];
  const programs = [
    { id: 1, title: '기초 문해 튼튼', description: '낱말 카드와 짧은 글 읽기', audience: '초등 1~4학년', schedule: '월·수 16:00~17:00', capacity: 12, open: 1 },
    { id: 2, title: '마음 표현 미술', description: '그림으로 내 마음 말하기', audience: '초등 1~6학년', schedule: '화 16:00~17:00', capacity: 8, open: 1 },
    { id: 3, title: '토요 생활 경제 교실', description: '돈 계산, 장보기 연습', audience: '초등 3~6학년', schedule: '토 10:00~11:30', capacity: 10, open: 1 }
  ];
  // 체험용 예시 웹자보
  programs.push({ id: 4, title: '부모 마음 쉼 모임', description: '보호자 자조 모임, 차 한 잔과 이야기', audience: '보호자', schedule: '격주 금 10:30', capacity: 12, open: 1 });
  ['literacy', 'art', 'economy', 'parents'].forEach((f, i) => Object.assign(programs[i], { poster: f, posterSrc: `posters/${f}.jpg` }));
  const enr = [];
  [[1, [1, 2, 4, 7, 8]], [2, [1, 3, 5, 6, 7, 8]], [3, [3, 5, 7]]].forEach(([p, ks]) => ks.forEach(k => enr.push({ id: ++seq, program_id: p, child_id: k, status: 'approved' })));
  enr.push({ id: ++seq, program_id: 3, child_id: 2, status: 'pending' });
  const att = {}; // `${date}|${program}|${child}`
  const key = (d, p, c) => `${d}|${p}|${c}`;
  [2, 3, 4, 5].forEach((c, i) => { att[key(today, 0, c)] = { status: i === 3 ? '지각' : '출석', reason: i === 3 ? '병원' : '', time: '15:0' + i, byKid: i !== 3 }; });
  const stickers = { 1: { count: 9, done: {} } };
  const ratings = {};
  let notices = [
    { id: 1, kind: '행사', title: '가족 나들이 참가 조사', body: '참가 여부를 담임 선생님께 알려 주세요.', created_at: iso(1), author: '이하늘' },
    { id: 2, kind: '프로그램', title: '다음 달 수강신청이 열렸어요', body: '수강신청 메뉴에서 신청해 주세요.', created_at: iso(2), author: '이하늘' },
    { id: 3, kind: '중요', title: '센터 휴관 안내', body: '다음 주 금요일은 센터 소독으로 하루 쉬어요.', created_at: iso(3), author: '이하늘' }
  ];
  const posts = [
    { id: 1, topic: '마음 나눔', title: '오늘은 제가 먼저 지쳤어요', body: '같은 걸 열 번 설명하다 목소리가 커졌어요. 다들 이럴 때 어떻게 하세요?', created_at: iso(2), author: '느린걸음', owner: 4, likes: 4, liked: false, hidden: false },
    { id: 2, topic: '학교생활', title: '담임 선생님께 아이 특성을 어떻게 설명하셨나요?', body: '새 학기마다 설명하기가 어려워요. 미리 써 둔 소개서가 있으면 좋겠어요.', created_at: iso(4), author: '해바라기', owner: 3, likes: 2, liked: false, hidden: false }
  ];
  const comments = [{ id: 1, post_id: 2, body: '저는 한 장짜리 소개서를 만들어 드렸어요.', created_at: iso(3), author: '느린걸음', owner: 4, hidden: false }];
  let flags = [];
  const consults = [{ id: 1, user: 3, topic: '검사 결과 상담', message: '검사 결과를 같이 보고 싶어요. 평일 오후가 좋아요.', status: '접수', created_at: iso(1), parent_name: '박보호', child_name: '민지' }];
  const users = [
    { id: 1, role: 'admin', username: 'demo-admin', name: '김관리', active: 1, children: [] },
    { id: 2, role: 'teacher', username: 'demo-teacher', name: '이하늘', active: 1, children: [], perms: ['attendance', 'programs', 'notices', 'children', 'kid', 'seuseuro', 'consults', 'community', 'guide'] },
    { id: 5, role: 'teacher', username: 'demo-art', name: '최미술', active: 1, children: [], perms: ['attendance', 'programs', 'children', 'kid'] },
    { id: 3, role: 'parent', username: 'demo-parent', name: '박보호', nickname: '해바라기', active: 1, children: ['민지'] }
  ];


  // 스스로 한 걸음: 미션, 약속, 날짜별 기록 (`${date}|${child}`)
  const ssMissions = [
    { id: 1, icon: '🎒', title: '가방 정리하기', min: 5 },
    { id: 2, icon: '✏️', title: '숙제 하기', min: 20 },
    { id: 3, icon: '🧹', title: '책상 치우기', min: 5 },
    { id: 4, icon: '🪥', title: '양치하기', min: 3 }
  ];
  const ssPromises = ['정한 순서대로 하기', '시간 안에 끝내기', '힘들면 먼저 말하고 쉬기', '끝까지 스스로 해 보기'];
  const ssDays = {};
  const ymd = (n) => new Date(Date.now() + 9 * 3600e3 - n * 864e5).toISOString().slice(0, 10);
  const ssDay = (d, c) => (ssDays[`${d}|${c}`] ||= { order: [], promise: null, done: {}, stamps: {}, promiseKept: null, sticker: false });
  (function seedSS() {
    let r = 7;
    const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280;
    for (let n = 6; n >= 1; n--) kids.forEach((k, ki) => {
      if (rnd() < 0.18) return;
      const skill = 0.45 + ki % 4 * 0.12 + (6 - n) * 0.03;
      const dd = ssDay(ymd(n), k.id);
      dd.order = ssMissions.map(x => x.id).sort(() => rnd() - 0.5);
      dd.promise = Math.floor(rnd() * ssPromises.length);
      dd.order.forEach(mid => {
        if (rnd() > skill + 0.25) return;
        const lim = ssMissions.find(x => x.id === mid).min * 60, inTime = rnd() < skill;
        dd.done[mid] = { sec: Math.round(inTime ? lim * (0.5 + rnd() * 0.45) : lim * (1.1 + rnd() * 0.6)), inTime };
        if (rnd() < 0.7) dd.stamps[mid] = true;
      });
      if (rnd() < 0.8) dd.promiseKept = rnd() < skill + 0.15;
    });
    const t = ssDay(today, 1); // 민지: 오늘 순서·약속까지 정하고 하나 끝낸 상태
    t.order = [1, 2, 4, 3]; t.promise = 1; t.done[1] = { sec: 240, inTime: true };
  })();
  const ssWeekOf = (c) => Array.from({ length: 7 }, (_, i) => ymd(6 - i)).map(date => {
    const d = ssDays[`${date}|${c}`]; const total = ssMissions.length;
    return { date, total, done: d ? Object.keys(d.done).length : 0, stamps: d ? Object.keys(d.stamps).length : 0, promise: !!d?.promiseKept };
  });
  const pct = (a, b) => b ? Math.round(a / b * 100) : null;
  const kid = (id) => kids.find(k => k.id === id);
  const stick = (id) => (stickers[id] ||= { count: 0, done: {} });
  const give = (id, why) => { const s = stick(id); if (why !== 'teacher' && s.done[why]) return false; s.done[why] = true; s.count++; return true; };
  const countOf = (p, st) => enr.filter(e => e.program_id === p && e.status === st).length;
  const author = () => me.role === 'parent' ? me.nickname : me.name + (me.role === 'admin' ? ' 관리자' : ' 선생님');

  function handle(method, url, b) {
    const u = new URL(url, 'http://demo'); const p = u.pathname.replace('/api', ''); const q = u.searchParams;
    let m;
    if (p === '/state') return { setupNeeded: false, center: '함께하랑', today, user: me && { ...me, perms: users.find(x => x.id === me.id)?.perms }, children: me?.role === 'parent' ? kids.filter(k => MY.includes(k.id)) : [] };
    if (p === '/login') { const un = String(b.username || ''); me = un.includes('parent') ? USERS.parent : un.includes('admin') ? USERS.admin : USERS.teacher; return { ok: true }; }
    if (p === '/signup') { me = USERS.parent; return { ok: true }; }
    if (p === '/logout') { me = null; return { ok: true }; }
    if (p === '/address') return { lan: ['http://192.168.0.10:3000 (예시)'], current: '' };
    if (!me) return { __status: 401, error: '로그인이 필요해요.' };

    if (p === '/children' && method === 'GET') return me.role === 'parent' ? kids.filter(k => MY.includes(k.id)) : kids;
    if (p === '/children') { kids.push({ id: kids.length + 1, name: b.name, avatar: b.avatar, grade: b.grade, active: 1, parents: [], invite: null }); return { ok: true }; }
    if ((m = p.match(/^\/children\/(\d+)\/invite$/))) { const code = Math.random().toString(36).slice(2, 10).toUpperCase(); kid(+m[1]).invite = code; return { code }; }
    if ((m = p.match(/^\/children\/(\d+)\/sticker$/))) { give(+m[1], 'teacher'); return { ok: true }; }
    if ((m = p.match(/^\/children\/(\d+)$/))) { const k = kid(+m[1]); Object.assign(k, b.active !== undefined ? { active: b.active ? 1 : 0 } : { name: b.name, grade: b.grade, avatar: b.avatar || k.avatar }); return { ok: true }; }

    if (p === '/attendance' && method === 'GET') {
      const date = q.get('date') || today, prog = Number(q.get('program') || 0);
      const list = kids.filter(k => k.active && (!prog || enr.some(e => e.program_id === prog && e.child_id === k.id && e.status === 'approved')));
      return { date, programId: prog, children: list.map(k => { const r = att[key(date, prog, k.id)]; return { id: k.id, name: k.name, avatar: k.avatar, status: r?.status || null, reason: r?.reason || '', time: r?.time || null, byKid: !!r?.byKid }; }) };
    }
    if (p === '/attendance') { const k = key(b.date, b.program_id || 0, b.child_id); if (!b.status) delete att[k]; else att[k] = { ...att[k], status: b.status, reason: b.reason || '' }; return { ok: true }; }

    if ((m = p.match(/^\/kid\/(\d+)$/))) { const k = kid(+m[1]), s = stick(k.id), r = att[key(today, 0, k.id)]; return { child: k, stickers: s.count, done: { checkin: !!r && r.status !== '결석', quiz: !!s.done.quiz, play: !!s.done.play, mission: (() => { const d = ssDays[`${today}|${k.id}`]; return !!d && d.order.length > 0 && d.order.every(x => d.done[x]); })() } }; }
    if ((m = p.match(/^\/kid\/(\d+)\/checkin$/))) { att[key(today, 0, +m[1])] = { status: '출석', reason: '', time: new Date().toTimeString().slice(0, 5), byKid: true }; return { ok: true, sticker: give(+m[1], 'checkin') }; }
    if ((m = p.match(/^\/kid\/(\d+)\/sticker$/))) return { ok: true, sticker: give(+m[1], b.reason) };

    if (p === '/programs' && method === 'GET') return programs.map(x => ({ ...x, approved: countOf(x.id, 'approved'), pending: countOf(x.id, 'pending'), waitlist: countOf(x.id, 'waitlist'),
      mine: me.role === 'parent' ? enr.filter(e => e.program_id === x.id && MY.includes(e.child_id) && e.status !== 'cancelled').map(e => ({ ...e, child_name: kid(e.child_id).name })) : [], myRating: ratings[x.id] || 0 }));
    if (p === '/programs') { programs.unshift({ ...b, id: ++seq, open: b.open ? 1 : 0 }); return { ok: true, id: seq }; }
    if ((m = p.match(/^\/programs\/(\d+)\/poster$/))) { Object.assign(programs.find(x => x.id === +m[1]), method === 'DELETE' ? { poster: null, posterSrc: null } : { poster: String(++seq), posterSrc: b.data }); return { ok: true }; }
    if ((m = p.match(/^\/programs\/(\d+)\/enrollments$/))) return enr.filter(e => e.program_id === +m[1] && e.status !== 'cancelled').map(e => ({ id: e.id, status: e.status, created_at: iso(5), child_name: kid(e.child_id).name, avatar: kid(e.child_id).avatar, parent_name: kid(e.child_id).parents[0] || '' }));
    if ((m = p.match(/^\/programs\/(\d+)\/apply$/))) { const pr = programs.find(x => x.id === +m[1]); const st = countOf(pr.id, 'approved') + countOf(pr.id, 'pending') < pr.capacity ? 'pending' : 'waitlist'; let e = enr.find(x => x.program_id === pr.id && x.child_id === b.child_id); if (e) e.status = st; else enr.push({ id: ++seq, program_id: pr.id, child_id: b.child_id, status: st }); return { ok: true, status: st }; }
    if ((m = p.match(/^\/programs\/(\d+)\/rate$/))) { ratings[+m[1]] = b.score; return { ok: true }; }
    if ((m = p.match(/^\/programs\/(\d+)$/))) { Object.assign(programs.find(x => x.id === +m[1]), { title: b.title, description: b.description, audience: b.audience, schedule: b.schedule, capacity: Number(b.capacity), open: b.open ? 1 : 0 }); return { ok: true }; }
    if ((m = p.match(/^\/enrollments\/(\d+)(\/cancel)?$/))) { enr.find(e => e.id === +m[1]).status = m[2] ? 'cancelled' : b.status; return { ok: true }; }

    if (p === '/notices' && method === 'GET') return notices;
    if (p === '/notices') { notices.unshift({ id: ++seq, kind: b.kind, title: b.title, body: b.body, created_at: iso(), author: me.name }); return { ok: true }; }
    if ((m = p.match(/^\/notices\/(\d+)$/))) { notices = notices.filter(n => n.id !== +m[1]); return { ok: true }; }
    if (p === '/news') return { arrivals: MY.map(id => { const r = att[key(today, 0, id)]; return r && { child_id: id, status: r.status, checkin_time: r.time, reason: r.reason }; }).filter(Boolean), notices: notices.slice(0, 4) };

    if (p === '/posts' && method === 'GET') return posts.filter(x => (!x.hidden || me.role !== 'parent') && (!q.get('topic') || x.topic === q.get('topic'))).map(x => ({ ...x, mine: x.owner === me.id, comments: comments.filter(c => c.post_id === x.id && !c.hidden).length }));
    if (p === '/posts') { posts.unshift({ id: ++seq, topic: b.topic, title: b.title, body: b.body, created_at: iso(), author: author(), owner: me.id, likes: 0, liked: false, hidden: false }); return { ok: true }; }
    if ((m = p.match(/^\/posts\/(\d+)\/comments$/))) { if (method === 'GET') return comments.filter(c => c.post_id === +m[1] && (!c.hidden || me.role !== 'parent')).map(c => ({ ...c, mine: c.owner === me.id })); comments.push({ id: ++seq, post_id: +m[1], body: b.body, created_at: iso(), author: author(), owner: me.id, hidden: false }); return { ok: true }; }
    if ((m = p.match(/^\/posts\/(\d+)\/like$/))) { const x = posts.find(y => y.id === +m[1]); x.liked = !x.liked; x.likes += x.liked ? 1 : -1; return { ok: true }; }
    if ((m = p.match(/^\/posts\/(\d+)\/report$/))) { flags.push({ id: ++seq, post_id: +m[1], comment_id: b.comment_id, created_at: iso(), title: posts.find(y => y.id === +m[1]).title, comment_body: comments.find(c => c.id === b.comment_id)?.body || null }); return { ok: true }; }

    if ((m = p.match(/^\/ss\/kid\/(\d+)$/))) {
      const c = +m[1], d = ssDay(today, c);
      if (method === 'POST') {
        if (b.act === 'order') d.order = b.order.filter(x => ssMissions.some(y => y.id === x));
        if (b.act === 'promise') d.promise = b.idx;
        if (b.act === 'done') {
          const ms = ssMissions.find(x => x.id === b.mid), inTime = b.sec <= ms.min * 60;
          d.done[b.mid] = { sec: b.sec, inTime };
          let sticker = false;
          if (d.order.every(x => d.done[x])) { sticker = give(c, 'mission'); d.sticker = d.sticker || sticker; }
          return { ok: true, inTime, sticker };
        }
        return { ok: true };
      }
      return { missions: ssMissions, promises: ssPromises, today: d, week: ssWeekOf(c) };
    }
    if ((m = p.match(/^\/ss\/stamp\/(\d+)$/))) {
      const d = ssDay(today, +m[1]);
      if (b.promiseKept !== undefined) { d.promiseKept = b.promiseKept; return { ok: true }; }
      if (d.stamps[b.mid]) { delete d.stamps[b.mid]; return { ok: true, on: false }; }
      d.stamps[b.mid] = true; return { ok: true, on: true };
    }
    if (p === '/ss/missions') { if (ssMissions.length < 6) ssMissions.push({ id: ++seq, icon: b.icon, title: b.title, min: b.min }); return { ok: true }; }
    if ((m = p.match(/^\/ss\/missions\/(\d+)$/))) { const i = ssMissions.findIndex(x => x.id === +m[1]); if (i >= 0 && ssMissions.length > 1) ssMissions.splice(i, 1); return { ok: true }; }
    if (p === '/ss/summary') {
      const dates = Array.from({ length: 7 }, (_, i) => ymd(6 - i));
      const recs = (filter) => Object.entries(ssDays).map(([k, v]) => { const [d, c] = k.split('|'); return { d, c: +c, v }; }).filter(x => dates.includes(x.d) && x.v.order.length && filter(x));
      const agg = (rs) => {
        let planned = 0, done = 0, inTime = 0, kept = 0, judged = 0, stamps = 0;
        rs.forEach(({ v }) => { planned += v.order.length; const dn = Object.values(v.done); done += dn.length; inTime += dn.filter(x => x.inTime).length; stamps += Object.keys(v.stamps).length; if (v.promiseKept !== null) { judged++; if (v.promiseKept) kept++; } });
        return { doneRate: pct(done, planned), inTimeRate: pct(inTime, done), promiseRate: pct(kept, judged), stamps };
      };
      const all = recs(() => true), active = kids.filter(k => k.active);
      const possible = active.length * dates.length;
      return {
        missions: ssMissions,
        summary: { kids: new Set(all.map(x => x.c)).size, orderRate: pct(all.length, possible), ...agg(all) },
        days: dates.map(date => ({ date, ...agg(recs(x => x.d === date)) })),
        kids: active.map(k => ({ id: k.id, name: k.name, avatar: k.avatar, week: dates.map(date => agg(recs(x => x.d === date && x.c === k.id)).doneRate), ...agg(recs(x => x.c === k.id)) }))
      };
    }
    if ((m = p.match(/^\/posts\/(\d+)$/))) { posts.find(y => y.id === +m[1]).hidden = true; return { ok: true }; }
    if ((m = p.match(/^\/comments\/(\d+)$/))) { comments.find(c => c.id === +m[1]).hidden = true; return { ok: true }; }
    if (p === '/moderation') return flags;
    if ((m = p.match(/^\/moderation\/(\d+)$/))) { const f = flags.find(x => x.id === +m[1]); if (b.action === 'hide') (f.comment_id ? comments.find(c => c.id === f.comment_id) : posts.find(y => y.id === f.post_id)).hidden = true; flags = flags.filter(x => x !== f); return { ok: true }; }

    if (p === '/consults' && method === 'GET') return me.role === 'parent' ? consults.filter(c => c.user === me.id) : consults;
    if (p === '/consults') { consults.unshift({ id: ++seq, user: me.id, topic: b.topic, message: b.message, status: '접수', created_at: iso(), parent_name: me.name, child_name: b.child_id ? kid(b.child_id).name : null }); return { ok: true }; }
    if ((m = p.match(/^\/consults\/(\d+)$/))) { consults.find(c => c.id === +m[1]).status = b.status; return { ok: true }; }

    if (p === '/reports') return { period: q.get('period'), label: '예시 기간', summary: { activeKids: kids.filter(k => k.active).length, newKids: 1, unique: 8, visits: 124, rate: 91, sessions: 22, approvedEnrollments: 14, ratingCount: 6, satisfied: 83 },
      byProgram: [{ program: '센터 이용(일반)', sessions: 12, unique: 8, visits: 84, rate: 90 }, { program: '기초 문해 튼튼', sessions: 6, unique: 5, visits: 28, rate: 93 }, { program: '마음 표현 미술', sessions: 4, unique: 6, visits: 12, rate: 92 }] };
    if (p === '/users' && method === 'GET') return users;
    if (p === '/users') { users.push({ id: ++seq, role: b.role, username: b.username, name: b.name, active: 1, children: [], perms: b.role === 'teacher' ? ['attendance', 'programs', 'notices', 'children', 'kid', 'seuseuro', 'consults', 'community', 'guide'] : undefined }); return { ok: true }; }
    if ((m = p.match(/^\/users\/(\d+)$/))) { const x = users.find(y => y.id === +m[1]); if (me.role !== 'admin') return { __status: 403, error: '관리자만 할 수 있어요.' }; if (Array.isArray(b.perms)) x.perms = b.perms; else x.active = b.active ? 1 : 0; return { ok: true }; }
    if (p === '/me') { me.nickname = b.nickname; return { ok: true }; }
    return { ok: true };
  }

  const realFetch = window.fetch.bind(window);
  window.fetch = async (url, opt = {}) => {
    if (typeof url !== 'string' || !url.startsWith('/api')) return realFetch(url, opt);
    let body = {}; try { body = opt.body ? JSON.parse(opt.body) : {}; } catch { /* 빈 요청 */ }
    const data = handle(opt.method || 'GET', url, body);
    const status = data && data.__status || 200;
    return new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });
  };

  // 위쪽 체험 막대: 비밀번호 없이 역할을 바꿔 본다
  document.addEventListener('click', (e) => {
    const dl = e.target.closest('a[href^="/api"]');
    if (dl) { e.preventDefault(); const t = document.getElementById('toast'); t.textContent = '체험 화면에서는 내려받기를 할 수 없어요'; t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 2500); return; }
    const b = e.target.closest('[data-demo]'); if (!b || !window.__demoGo) return;
    const r = b.dataset.demo;
    me = r === 'admin' ? USERS.admin : r === 'teacher' ? USERS.teacher : r === 'landing' ? null : USERS.parent;
    document.querySelectorAll('[data-demo]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    window.__demoGo(r === 'teacher' || r === 'admin' ? '#/attendance' : r === 'parent' ? '#/home' : r === 'kid' ? '#/kid/1/home' : '#/');
  });
})();
