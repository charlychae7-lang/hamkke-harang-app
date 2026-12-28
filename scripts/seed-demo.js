// 체험용 앱: 실제 데이터와 따로 data/demo.db 에 예시 데이터를 넣고 서버를 켠다.
// 실행: npm run demo   (체험용 계정은 README의 "체험해 보기"에 있어요)
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

process.env.SQLITE_FILE ||= path.resolve('data', 'demo.db');
delete process.env.DATABASE_URL;

const { openDb } = await import('../src/db.js');
const db = await openDb();

const PASSWORD = 'hamkke-demo-1234';
const hash = (pw) => { const salt = crypto.randomBytes(16).toString('hex'); return `scrypt$${salt}$${crypto.scryptSync(pw, salt, 64).toString('hex')}`; };
const iso = (d) => d.toISOString();
const ymd = (d) => new Date(d.getTime() + 9 * 3600e3).toISOString().slice(0, 10);
const daysAgo = (n) => new Date(Date.now() - n * 864e5);

const users = Number((await db.get('SELECT COUNT(*) AS n FROM users'))?.n || 0);
if (users === 0) await db.tx(async (db) => {
  console.log('체험용 예시 데이터를 넣는 중이에요...');
  await db.run("INSERT INTO settings (key, value) VALUES ('center_name', '함께하랑 (체험용)')");
  const admin = (await db.run('INSERT INTO users (role, username, name, pass_hash, created_at) VALUES (?, ?, ?, ?, ?)', ['admin', 'demo-admin', '김센터', hash(PASSWORD), iso(daysAgo(90))])).id;
  const teacher = (await db.run('INSERT INTO users (role, username, name, pass_hash, created_at) VALUES (?, ?, ?, ?, ?)', ['teacher', 'demo-teacher', '이하늘', hash(PASSWORD), iso(daysAgo(90))])).id;
  const parent = (await db.run('INSERT INTO users (role, username, name, nickname, pass_hash, created_at) VALUES (?, ?, ?, ?, ?, ?)', ['parent', 'demo-parent', '박보호', '해바라기', hash(PASSWORD), iso(daysAgo(60))])).id;
  const parent2 = (await db.run('INSERT INTO users (role, username, name, nickname, pass_hash, created_at) VALUES (?, ?, ?, ?, ?, ?)', ['parent', 'demo-parent2', '최보호', '느린걸음', hash(PASSWORD), iso(daysAgo(50))])).id;

  const kids = [['민지', '🐰', '초등 4학년'], ['서준', '🐻', '초등 3학년'], ['하은', '🐱', '초등 5학년'], ['도윤', '🐶', '초등 2학년'],
    ['지우', '🐼', '초등 6학년'], ['예린', '🦊', '중학 1학년'], ['시우', '🐨', '초등 4학년'], ['수아', '🐥', '초등 3학년']];
  const kidIds = [];
  for (const [i, [n, a, g]] of kids.entries()) kidIds.push((await db.run('INSERT INTO children (name, avatar, grade, created_at) VALUES (?, ?, ?, ?)', [n, a, g, iso(daysAgo(80 - i * 6))])).id);
  await db.run('INSERT INTO child_parents (child_id, user_id) VALUES (?, ?)', [kidIds[0], parent]);
  await db.run('INSERT INTO child_parents (child_id, user_id) VALUES (?, ?)', [kidIds[1], parent2]);
  await db.run('INSERT INTO invites (code, child_id, created_by, created_at) VALUES (?, ?, ?, ?)', ['DEMO2HAE', kidIds[2], admin, iso(daysAgo(2))]);

  const progs = [
    ['기초 문해 튼튼', '낱말 카드와 짧은 글 읽기', '초등 1~4학년', '월·수 16:00~17:00', 12],
    ['마음 표현 미술', '그림으로 내 마음 말하기', '초등 1~6학년', '화 16:00~17:00', 8],
    ['토요 생활 경제 교실', '돈 계산, 장보기 연습', '초등 3~6학년', '토 10:00~11:30', 10],
    ['부모 마음 쉼 모임', '보호자 자조 모임, 차 한 잔과 이야기', '보호자', '격주 금 10:30', 12]
  ];
  const progIds = [];
  for (const [t, d, au, sc, cap] of progs) progIds.push((await db.run('INSERT INTO programs (title, description, audience, schedule, capacity, created_at) VALUES (?, ?, ?, ?, ?, ?)', [t, d, au, sc, cap, iso(daysAgo(70))])).id);
  const enroll = { 0: [0, 1, 3, 6, 7], 1: [0, 2, 4, 5, 6, 7], 2: [0, 2, 4, 6] };
  for (const [pi, list] of Object.entries(enroll)) for (const ki of list) {
    await db.run("INSERT INTO enrollments (program_id, child_id, status, created_at) VALUES (?, ?, 'approved', ?)", [progIds[pi], kidIds[ki], iso(daysAgo(60))]);
  }
  await db.run("INSERT INTO enrollments (program_id, child_id, parent_id, status, created_at) VALUES (?, ?, ?, 'pending', ?)", [progIds[2], kidIds[1], parent2, iso(daysAgo(1))]);

  // 지난 45일 출결 (주말 제외, 오늘 제외)
  let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  for (let n = 45; n >= 1; n--) {
    const d = daysAgo(n); const dow = new Date(d.getTime() + 9 * 3600e3).getUTCDay();
    if (dow === 0) continue;
    const date = ymd(d);
    const pick = () => { const r = rnd(); return r < 0.84 ? '출석' : r < 0.9 ? '지각' : r < 0.93 ? '조퇴' : '결석'; };
    if (dow !== 6) for (const k of kidIds) {
      const s = pick();
      await db.run('INSERT INTO attendance (date, child_id, program_id, status, reason, checkin_time, by_kid, updated_by, updated_at) VALUES (?, ?, 0, ?, ?, ?, ?, ?, ?)',
        [date, k, s, s === '결석' ? '감기' : '', s === '결석' ? null : `15:0${Math.floor(rnd() * 9)}`, s === '결석' ? 0 : 1, teacher, iso(d)]);
    }
    const sessions = { 0: [1, 3], 1: [2], 2: [6] };
    for (const [pi, days] of Object.entries(sessions)) if (days.includes(dow)) for (const ki of enroll[pi]) {
      await db.run('INSERT INTO attendance (date, child_id, program_id, status, updated_by, updated_at) VALUES (?, ?, ?, ?, ?, ?)', [date, kidIds[ki], progIds[pi], pick(), teacher, iso(d)]);
    }
  }
  for (let i = 0; i < 9; i++) await db.run('INSERT INTO stickers (child_id, reason, day, created_at) VALUES (?, ?, ?, ?)', [kidIds[0], i % 2 ? 'quiz' : 'checkin', ymd(daysAgo(i + 1)), iso(daysAgo(i + 1))]);
  await db.run('INSERT INTO ratings (program_id, user_id, score, created_at) VALUES (?, ?, 3, ?)', [progIds[0], parent, iso(daysAgo(5))]);
  await db.run('INSERT INTO ratings (program_id, user_id, score, created_at) VALUES (?, ?, 2, ?)', [progIds[0], parent2, iso(daysAgo(4))]);

  await db.run("INSERT INTO notices (kind, title, body, author_id, created_at) VALUES ('중요', '센터 휴관 안내', '다음 주 금요일은 센터 소독으로 하루 쉬어요.', ?, ?)", [teacher, iso(daysAgo(3))]);
  await db.run("INSERT INTO notices (kind, title, body, author_id, created_at) VALUES ('프로그램', '다음 달 수강신청이 열렸어요', '앱의 수강신청 메뉴에서 신청해 주세요.', ?, ?)", [teacher, iso(daysAgo(2))]);
  await db.run("INSERT INTO notices (kind, title, body, author_id, created_at) VALUES ('행사', '가족 나들이 참가 조사', '참가 여부를 담임 선생님께 알려 주세요.', ?, ?)", [admin, iso(daysAgo(1))]);

  const p1 = (await db.run('INSERT INTO posts (topic, title, body, author_id, created_at) VALUES (?, ?, ?, ?, ?)', ['학교생활', '담임 선생님께 아이 특성을 어떻게 설명하셨나요?', '새 학기마다 설명하기가 어려워요. 미리 써 둔 소개서가 있으면 좋겠어요.', parent, iso(daysAgo(4))])).id;
  await db.run('INSERT INTO posts (topic, title, body, author_id, created_at) VALUES (?, ?, ?, ?, ?)', ['마음 나눔', '오늘은 제가 먼저 지쳤어요', '같은 걸 열 번 설명하다 목소리가 커졌어요. 다들 이럴 때 어떻게 하세요?', parent2, iso(daysAgo(2))]);
  await db.run('INSERT INTO comments (post_id, body, author_id, created_at) VALUES (?, ?, ?, ?)', [p1, '저는 한 장짜리 소개서를 만들어 드렸어요. 양육 카드에 예시가 있어요.', parent2, iso(daysAgo(3))]);
  await db.run('INSERT INTO likes (post_id, user_id) VALUES (?, ?)', [p1, parent2]);
  await db.run("INSERT INTO consults (user_id, child_id, topic, message, created_at) VALUES (?, ?, '검사 결과 상담', '지난달 받은 검사 결과를 같이 보고 싶어요. 평일 오후가 좋아요.', ?)", [parent, kidIds[0], iso(daysAgo(1))]);
  console.log('예시 데이터를 넣었어요.');
});

// 예시 프로그램의 웹자보: 체험용 데이터에 포스터가 하나도 없을 때만 넣는다
const center = (await db.get("SELECT value FROM settings WHERE key = 'center_name'"))?.value || '';
if (center.includes('체험용') && !Number((await db.get('SELECT COUNT(*) AS n FROM program_posters')).n)) {
  for (const [title, file] of [['기초 문해 튼튼', 'literacy'], ['마음 표현 미술', 'art'], ['토요 생활 경제 교실', 'economy'], ['부모 마음 쉼 모임', 'parents']]) {
    const p = await db.get('SELECT id FROM programs WHERE title = ?', [title]);
    if (!p) continue;
    const data = fs.readFileSync(new URL(`./posters/${file}.jpg`, import.meta.url)).toString('base64');
    await db.run('INSERT INTO program_posters (program_id, mime, data, updated_at) VALUES (?, ?, ?, ?)', [p.id, 'image/jpeg', data, iso(new Date())]);
  }
}

// 스스로 한 걸음 예시 기록(지난 6일)과, 메뉴를 일부만 연 선생님 계정 (체험용 데이터에만)
if (center.includes('체험용') && !Number((await db.get('SELECT COUNT(*) AS n FROM ss_days')).n)) {
  const missions = [['🎒', '가방 정리하기', 5], ['✏️', '숙제 하기', 20], ['🧹', '책상 치우기', 5], ['🪥', '양치하기', 3]];
  if (!Number((await db.get('SELECT COUNT(*) AS n FROM ss_missions')).n)) for (const [i, t, m] of missions) await db.run('INSERT INTO ss_missions (icon, title, minutes, created_at) VALUES (?, ?, ?, ?)', [i, t, m, iso(new Date())]);
  const ms = await db.all('SELECT id, minutes FROM ss_missions ORDER BY id');
  const kids = await db.all('SELECT id FROM children WHERE active = 1 ORDER BY id');
  let r = 7; const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280;
  for (let n = 6; n >= 1; n--) for (const [ki, k] of kids.entries()) {
    if (rnd() < 0.18) continue;
    const day = ymd(daysAgo(n)), skill = 0.45 + (ki % 4) * 0.12 + (6 - n) * 0.03;
    const order = ms.map(m => Number(m.id)).sort(() => rnd() - 0.5);
    await db.run('INSERT INTO ss_days (day, child_id, order_json, promise, promise_kept) VALUES (?, ?, ?, ?, ?)',
      [day, k.id, JSON.stringify(order), Math.floor(rnd() * 4), rnd() < 0.8 ? (rnd() < skill + 0.15 ? 1 : 0) : null]);
    for (const mid of order) {
      if (rnd() > skill + 0.25) continue;
      const lim = Number(ms.find(m => Number(m.id) === mid).minutes) * 60, inTime = rnd() < skill;
      await db.run('INSERT INTO ss_done (day, child_id, mission_id, sec, in_time, stamp) VALUES (?, ?, ?, ?, ?, ?)',
        [day, k.id, mid, Math.round(inTime ? lim * (0.5 + rnd() * 0.45) : lim * (1.1 + rnd() * 0.6)), inTime ? 1 : 0, rnd() < 0.7 ? 1 : 0]);
    }
  }
  if (!await db.get("SELECT id FROM users WHERE username = 'demo-art'")) {
    await db.run('INSERT INTO users (role, username, name, pass_hash, created_at, perms) VALUES (?, ?, ?, ?, ?, ?)',
      ['teacher', 'demo-art', '최미술', hash(PASSWORD), iso(daysAgo(60)), JSON.stringify(['attendance', 'programs', 'children', 'kid'])]);
  }
}
await import('../src/server.js');
console.log('체험용 앱이에요. 실제 센터 데이터는 "npm start"로 켠 앱에 따로 저장돼요.');
