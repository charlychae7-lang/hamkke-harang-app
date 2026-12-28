// 함께하랑 앱 서버.
// 실행: npm start  → http://localhost:3000 (같은 와이파이의 기기는 화면에 표시되는 주소로 접속)
import express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openDb } from './db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '0.0.0.0';
const TZ_OFFSET_MIN = Number(process.env.TZ_OFFSET_MIN ?? 540); // 한국 시간 (UTC+9)
const SESSION_DAYS = 14;
const COOKIE = 'hh_session';

export const db = await openDb();

/* ---------- helpers ---------- */
const nowIso = () => new Date().toISOString();
const local = () => new Date(Date.now() + TZ_OFFSET_MIN * 60000);
const today = () => local().toISOString().slice(0, 10);
const clock = () => local().toISOString().slice(11, 16);
const PRESENT = ['출석', '지각', '조퇴'];
const STATUSES = ['출석', '지각', '조퇴', '결석'];
const AVATARS = ['🐰', '🐻', '🐱', '🐶', '🐼', '🦊', '🐨', '🐥', '🐯', '🐸', '🐧', '🦁'];

class HttpError extends Error { constructor(status, msg) { super(msg); this.status = status; } }
const bad = (msg) => { throw new HttpError(400, msg); };
const str = (v, max = 200, { required = false, label = '값' } = {}) => {
  const s = typeof v === 'string' ? v.trim() : (v == null ? '' : String(v).trim());
  if (required && !s) bad(`${label}을(를) 입력해 주세요.`);
  if (s.length > max) bad(`${label}은(는) ${max}자 이내로 입력해 주세요.`);
  return s;
};
const int = (v, label = '값') => { const n = Number(v); if (!Number.isInteger(n)) bad(`${label}이(가) 올바르지 않아요.`); return n; };
const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s);
const isUnique = (e) => e?.code === '23505' || /UNIQUE/i.test(e?.message || '');
const a = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

function hashPassword(pw) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(pw, salt, 64).toString('hex');
  return `scrypt$${salt}$${hash}`;
}
function verifyPassword(pw, stored) {
  const [, salt, hash] = String(stored).split('$');
  if (!salt || !hash) return false;
  const test = crypto.scryptSync(pw, salt, 64);
  const ref = Buffer.from(hash, 'hex');
  return ref.length === test.length && crypto.timingSafeEqual(ref, test);
}
function checkPassword(pw) {
  if (typeof pw !== 'string' || pw.length < 8) bad('비밀번호는 8자 이상으로 정해 주세요.');
  if (pw.length > 100) bad('비밀번호가 너무 길어요.');
  return pw;
}
function checkUsername(u) {
  const s = str(u, 30, { required: true, label: '아이디' }).toLowerCase();
  if (!/^[a-z0-9_.-]{3,30}$/.test(s)) bad('아이디는 영문 소문자, 숫자, _ . - 로 3~30자로 정해 주세요.');
  return s;
}
const inviteCode = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from(crypto.randomBytes(8), b => chars[b % chars.length]).join('');
};

async function newSession(res, req, userId) {
  const token = crypto.randomBytes(32).toString('hex');
  const exp = new Date(Date.now() + SESSION_DAYS * 864e5);
  await db.run('INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)', [token, userId, exp.toISOString()]);
  const secure = process.env.COOKIE_SECURE === '1' || req.secure;
  res.cookie(COOKIE, token, { httpOnly: true, sameSite: 'lax', secure, expires: exp, path: '/' });
}
function parseCookies(header = '') {
  const out = {};
  header.split(';').forEach(p => { const i = p.indexOf('='); if (i > 0) out[p.slice(0, i).trim()] = decodeURIComponent(p.slice(i + 1).trim()); });
  return out;
}
const isStaff = (u) => u && (u.role === 'admin' || u.role === 'teacher');
// 선생님별 열린 메뉴(권한). 관리자는 모두, 선생님은 관리자가 정한 것(정하지 않았다면 기본값).
const PERM_KEYS = ['attendance', 'programs', 'progEdit', 'notices', 'children', 'kid', 'seuseuro', 'consults', 'community', 'guide', 'report'];
const PERM_DEFAULT = ['attendance', 'programs', 'notices', 'children', 'kid', 'seuseuro', 'consults', 'community', 'guide'];
function permsOf(u) {
  if (!u) return [];
  if (u.role === 'admin') return PERM_KEYS;
  if (u.role !== 'teacher') return [];
  try { const p = JSON.parse(u.perms); if (Array.isArray(p)) return p.filter(k => PERM_KEYS.includes(k)); } catch { /* 기본값 */ }
  return PERM_DEFAULT;
}
const publicUser = (u) => u && ({ id: u.id, role: u.role, name: u.name, nickname: u.nickname, username: u.username, ...(u.role === 'teacher' ? { perms: permsOf(u) } : {}) });

async function parentChildIds(userId) {
  return (await db.all('SELECT child_id FROM child_parents WHERE user_id = ?', [userId])).map(r => Number(r.child_id));
}
async function assertChildAccess(user, childId) {
  if (isStaff(user)) return;
  if (user?.role === 'parent' && (await parentChildIds(user.id)).includes(childId)) return;
  throw new HttpError(403, '이 아이의 정보에 접근할 수 없어요.');
}

/* ---------- app ---------- */
const app = express();
if (process.env.TRUST_PROXY === '1') app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use((req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'same-origin',
    'X-Frame-Options': 'DENY',
    'Content-Security-Policy': "default-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data:; script-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'"
  });
  next();
});
// 포스터 올리기만 큰 요청을 받고(로그인 확인 뒤에 읽는다), 나머지는 100kb 까지
const POSTER_PATH = /^\/api\/programs\/\d+\/poster\/?$/i;
const smallJson = express.json({ limit: '100kb' });
app.use((req, res, next) => (req.method === 'PUT' && POSTER_PATH.test(req.path)) ? next() : smallJson(req, res, next));

// 로그인 사용자 불러오기
app.use('/api', a(async (req, res, next) => {
  const token = parseCookies(req.headers.cookie)[COOKIE];
  req.user = null;
  if (token) {
    const s = await db.get('SELECT s.user_id, s.expires_at, u.* FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token = ?', [token]);
    if (s && s.expires_at > nowIso() && Number(s.active) === 1) { req.user = { ...s, id: Number(s.user_id) }; req.token = token; }
  }
  // 다른 사이트에서 보내는 요청 막기: 상태를 바꾸는 요청은 JSON만 받는다.
  if (!['GET', 'HEAD'].includes(req.method) && !req.is('application/json')) throw new HttpError(415, 'JSON 요청만 받아요.');
  next();
}));
const need = (...roles) => (req, res, next) => {
  if (!req.user) return next(new HttpError(401, '로그인이 필요해요.'));
  if (roles.length && !roles.includes(req.user.role)) return next(new HttpError(403, '이 기능을 쓸 권한이 없어요.'));
  next();
};
const STAFF = ['admin', 'teacher'];
// 선생님이 그 메뉴 권한을 가졌는지 확인 (관리자는 항상 통과)
const needPerm = (key) => (req, res, next) => {
  if (!req.user) return next(new HttpError(401, '로그인이 필요해요.'));
  if (!STAFF.includes(req.user.role)) return next(new HttpError(403, '이 기능을 쓸 권한이 없어요.'));
  if (!permsOf(req.user).includes(key)) return next(new HttpError(403, '이 메뉴는 관리자가 열어 주어야 쓸 수 있어요.'));
  next();
};

/* ---------- 상태, 설치, 로그인 ---------- */
app.get('/api/health', (req, res) => res.json({ ok: true, db: db.kind }));

// 설치 안내 화면에 보여 줄 주소 (같은 와이파이에서 접속할 때 쓰는 주소)
app.get('/api/address', (req, res) => {
  const port = server.address()?.port || PORT;
  const lan = Object.values(os.networkInterfaces()).flat()
    .filter(n => n && n.family === 'IPv4' && !n.internal).map(n => `http://${n.address}:${port}`);
  res.json({ lan, current: `${req.protocol}://${req.get('host')}` });
});

// 센터 데이터 백업 (관리자, 센터 PC의 SQLite 방식만)
app.get('/api/backup', need('admin'), a(async (req, res) => {
  if (db.kind !== 'sqlite') bad('클라우드(PostgreSQL)는 Supabase 화면의 백업 기능을 이용해 주세요.');
  const file = path.join(os.tmpdir(), `hamkke-backup-${Date.now()}.db`);
  await db.run('VACUUM INTO ?', [file]);
  res.download(file, `함께하랑_백업_${today()}.db`, () => fs.rm(file, { force: true }, () => {}));
}));

app.get('/api/state', a(async (req, res) => {
  const count = Number((await db.get('SELECT COUNT(*) AS n FROM users'))?.n || 0);
  const center = (await db.get("SELECT value FROM settings WHERE key = 'center_name'"))?.value || '함께하랑';
  let children = [];
  if (req.user?.role === 'parent') {
    children = await db.all('SELECT c.id, c.name, c.avatar, c.grade FROM children c JOIN child_parents p ON p.child_id = c.id WHERE p.user_id = ? AND c.active = 1 ORDER BY c.name', [req.user.id]);
  }
  res.json({ setupNeeded: count === 0, center, today: today(), user: publicUser(req.user), children });
}));

app.post('/api/setup', a(async (req, res) => {
  const b = req.body || {};
  const centerName = str(b.centerName, 40, { required: true, label: '센터 이름' });
  const name = str(b.name, 30, { required: true, label: '이름' });
  const username = checkUsername(b.username);
  const pw = checkPassword(b.password);
  const id = await db.tx(async (t) => {
    const n = Number((await t.get('SELECT COUNT(*) AS n FROM users'))?.n || 0);
    if (n > 0) throw new HttpError(409, '이미 설치가 끝났어요.');
    await t.run('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value', ['center_name', centerName]);
    return (await t.run('INSERT INTO users (role, username, name, pass_hash, created_at) VALUES (?, ?, ?, ?, ?)', ['admin', username, name, hashPassword(pw), nowIso()])).id;
  });
  await newSession(res, req, id);
  res.json({ ok: true });
}));

const attempts = new Map();
app.post('/api/login', a(async (req, res) => {
  const key = req.ip;
  const rec = attempts.get(key) || { n: 0, until: 0 };
  if (rec.until > Date.now()) throw new HttpError(429, '로그인 시도가 많아요. 5분 뒤에 다시 해 주세요.');
  const username = str(req.body?.username, 30).toLowerCase();
  const user = await db.get('SELECT * FROM users WHERE username = ?', [username]);
  if (!user || Number(user.active) !== 1 || !verifyPassword(String(req.body?.password || ''), user.pass_hash)) {
    rec.n += 1; if (rec.n >= 8) { rec.n = 0; rec.until = Date.now() + 5 * 60000; }
    attempts.set(key, rec);
    throw new HttpError(401, '아이디나 비밀번호가 맞지 않아요.');
  }
  attempts.delete(key);
  await newSession(res, req, user.id);
  res.json({ ok: true });
}));

app.post('/api/logout', a(async (req, res) => {
  if (req.token) await db.run('DELETE FROM sessions WHERE token = ?', [req.token]);
  res.clearCookie(COOKIE, { path: '/' });
  res.json({ ok: true });
}));

app.post('/api/signup', a(async (req, res) => {
  const b = req.body || {};
  const code = str(b.code, 20, { required: true, label: '초대 코드' }).toUpperCase().replace(/[^A-Z0-9]/g, '');
  const name = str(b.name, 30, { required: true, label: '이름' });
  const nickname = str(b.nickname, 12, { required: true, label: '이야기방 닉네임' });
  const username = checkUsername(b.username);
  const pw = checkPassword(b.password);
  if (b.agree !== true) bad('개인정보 처리방침과 이용약관에 동의해 주세요.');
  const id = await db.tx(async (t) => {
    const inv = await t.get('SELECT * FROM invites WHERE code = ?', [code]);
    if (!inv || inv.used_by) throw new HttpError(400, '초대 코드가 맞지 않거나 이미 쓰였어요. 센터에 새 코드를 받아 주세요.');
    let uid;
    try { uid = (await t.run('INSERT INTO users (role, username, name, nickname, pass_hash, created_at, consent_at) VALUES (?, ?, ?, ?, ?, ?, ?)', ['parent', username, name, nickname, hashPassword(pw), nowIso(), nowIso()])).id; }
    catch (e) { if (isUnique(e)) throw new HttpError(409, '이미 쓰고 있는 아이디예요.'); throw e; }
    await t.run('INSERT INTO child_parents (child_id, user_id) VALUES (?, ?) ON CONFLICT DO NOTHING', [inv.child_id, uid]);
    await t.run('UPDATE invites SET used_by = ? WHERE code = ?', [uid, code]);
    return uid;
  });
  await newSession(res, req, id);
  res.json({ ok: true });
}));

// 이미 가입한 보호자가 두 번째 아이를 연결할 때
app.post('/api/me/link-child', need('parent'), a(async (req, res) => {
  const code = str(req.body?.code, 20, { required: true, label: '초대 코드' }).toUpperCase().replace(/[^A-Z0-9]/g, '');
  await db.tx(async (t) => {
    const inv = await t.get('SELECT * FROM invites WHERE code = ?', [code]);
    if (!inv || inv.used_by) throw new HttpError(400, '초대 코드가 맞지 않거나 이미 쓰였어요.');
    await t.run('INSERT INTO child_parents (child_id, user_id) VALUES (?, ?) ON CONFLICT DO NOTHING', [inv.child_id, req.user.id]);
    await t.run('UPDATE invites SET used_by = ? WHERE code = ?', [req.user.id, code]);
  });
  res.json({ ok: true });
}));

app.patch('/api/me', need(), a(async (req, res) => {
  const nickname = str(req.body?.nickname, 12, { required: true, label: '닉네임' });
  await db.run('UPDATE users SET nickname = ? WHERE id = ?', [nickname, req.user.id]);
  res.json({ ok: true });
}));

app.post('/api/me/password', need(), a(async (req, res) => {
  if (!verifyPassword(String(req.body?.current || ''), req.user.pass_hash)) bad('지금 비밀번호가 맞지 않아요.');
  const pw = checkPassword(req.body?.next);
  await db.run('UPDATE users SET pass_hash = ? WHERE id = ?', [hashPassword(pw), req.user.id]);
  await db.run('DELETE FROM sessions WHERE user_id = ? AND token <> ?', [req.user.id, req.token]);
  res.json({ ok: true });
}));

/* ---------- 계정 관리 (관리자) ---------- */
app.get('/api/users', need('admin'), a(async (req, res) => {
  const users = await db.all('SELECT id, role, username, name, nickname, active, created_at, perms FROM users ORDER BY role, name');
  const links = await db.all('SELECT p.user_id, c.name FROM child_parents p JOIN children c ON c.id = p.child_id');
  res.json(users.map(({ perms, ...u }) => ({ ...u, ...(u.role === 'teacher' ? { perms: permsOf({ ...u, perms }) } : {}), children: links.filter(l => Number(l.user_id) === Number(u.id)).map(l => l.name) })));
}));
app.post('/api/users', need('admin'), a(async (req, res) => {
  const b = req.body || {};
  const role = ['admin', 'teacher'].includes(b.role) ? b.role : bad('역할을 골라 주세요.');
  const name = str(b.name, 30, { required: true, label: '이름' });
  const username = checkUsername(b.username);
  const pw = checkPassword(b.password);
  try { await db.run('INSERT INTO users (role, username, name, pass_hash, created_at) VALUES (?, ?, ?, ?, ?)', [role, username, name, hashPassword(pw), nowIso()]); }
  catch (e) { if (isUnique(e)) throw new HttpError(409, '이미 쓰고 있는 아이디예요.'); throw e; }
  res.json({ ok: true });
}));
app.patch('/api/users/:id', need('admin'), a(async (req, res) => {
  const id = int(req.params.id);
  if (Array.isArray(req.body?.perms)) {   // 선생님이 쓸 수 있는 메뉴 정하기
    const t = await db.get('SELECT role FROM users WHERE id = ?', [id]);
    if (t?.role !== 'teacher') bad('선생님 계정에서만 메뉴 권한을 정할 수 있어요.');
    const perms = [...new Set(req.body.perms.filter(k => PERM_KEYS.includes(k)))];
    await db.run('UPDATE users SET perms = ? WHERE id = ?', [JSON.stringify(perms), id]);
    return res.json({ ok: true });
  }
  if (id === req.user.id) bad('내 계정은 여기서 끌 수 없어요.');
  const active = req.body?.active ? 1 : 0;
  await db.run('UPDATE users SET active = ? WHERE id = ?', [active, id]);
  if (!active) await db.run('DELETE FROM sessions WHERE user_id = ?', [id]);
  res.json({ ok: true });
}));
app.post('/api/users/:id/password', need('admin'), a(async (req, res) => {
  const id = int(req.params.id);
  const pw = checkPassword(req.body?.password);
  await db.run('UPDATE users SET pass_hash = ? WHERE id = ?', [hashPassword(pw), id]);
  await db.run('DELETE FROM sessions WHERE user_id = ?', [id]);
  res.json({ ok: true });
}));

/* ---------- 아이 명단 ---------- */
app.get('/api/children', need(), a(async (req, res) => {
  if (req.user.role === 'parent') {
    return res.json(await db.all('SELECT c.id, c.name, c.avatar, c.grade FROM children c JOIN child_parents p ON p.child_id = c.id WHERE p.user_id = ? AND c.active = 1 ORDER BY c.name', [req.user.id]));
  }
  const kids = await db.all('SELECT * FROM children ORDER BY active DESC, name');
  const parents = await db.all('SELECT p.child_id, u.name FROM child_parents p JOIN users u ON u.id = p.user_id');
  const invites = await db.all('SELECT code, child_id FROM invites WHERE used_by IS NULL');
  res.json(kids.map(k => ({
    ...k,
    parents: parents.filter(p => Number(p.child_id) === Number(k.id)).map(p => p.name),
    invite: invites.find(i => Number(i.child_id) === Number(k.id))?.code || null
  })));
}));
app.post('/api/children', needPerm('children'), a(async (req, res) => {
  const b = req.body || {};
  const name = str(b.name, 20, { required: true, label: '이름' });
  const avatar = AVATARS.includes(b.avatar) ? b.avatar : AVATARS[0];
  const grade = str(b.grade, 20);
  const r = await db.run('INSERT INTO children (name, avatar, grade, created_at) VALUES (?, ?, ?, ?)', [name, avatar, grade, nowIso()]);
  res.json({ ok: true, id: r.id });
}));
app.patch('/api/children/:id', needPerm('children'), a(async (req, res) => {
  const id = int(req.params.id);
  const cur = await db.get('SELECT * FROM children WHERE id = ?', [id]);
  if (!cur) throw new HttpError(404, '아이를 찾을 수 없어요.');
  const b = req.body || {};
  const name = b.name !== undefined ? str(b.name, 20, { required: true, label: '이름' }) : cur.name;
  const avatar = AVATARS.includes(b.avatar) ? b.avatar : cur.avatar;
  const grade = b.grade !== undefined ? str(b.grade, 20) : cur.grade;
  const active = b.active !== undefined ? (b.active ? 1 : 0) : cur.active;
  await db.run('UPDATE children SET name = ?, avatar = ?, grade = ?, active = ? WHERE id = ?', [name, avatar, grade, active, id]);
  res.json({ ok: true });
}));
app.post('/api/children/:id/invite', needPerm('children'), a(async (req, res) => {
  const id = int(req.params.id);
  if (!await db.get('SELECT id FROM children WHERE id = ?', [id])) throw new HttpError(404, '아이를 찾을 수 없어요.');
  await db.run('DELETE FROM invites WHERE child_id = ? AND used_by IS NULL', [id]);
  const code = inviteCode();
  await db.run('INSERT INTO invites (code, child_id, created_by, created_at) VALUES (?, ?, ?, ?)', [code, id, req.user.id, nowIso()]);
  res.json({ code });
}));
app.get('/api/avatars', (req, res) => res.json(AVATARS));

/* ---------- 출결 ---------- */
app.get('/api/attendance', needPerm('attendance'), a(async (req, res) => {
  const date = isDate(req.query.date) ? req.query.date : today();
  const programId = Number(req.query.program || 0);
  const kids = programId
    ? await db.all("SELECT c.id, c.name, c.avatar FROM children c JOIN enrollments e ON e.child_id = c.id WHERE e.program_id = ? AND e.status = 'approved' AND c.active = 1 ORDER BY c.name", [programId])
    : await db.all('SELECT id, name, avatar FROM children WHERE active = 1 ORDER BY name');
  const rows = await db.all('SELECT child_id, status, reason, checkin_time, by_kid FROM attendance WHERE date = ? AND program_id = ?', [date, programId]);
  res.json({ date, programId, children: kids.map(k => {
    const r = rows.find(x => Number(x.child_id) === Number(k.id));
    return { ...k, status: r?.status || null, reason: r?.reason || '', time: r?.checkin_time || null, byKid: Number(r?.by_kid || 0) === 1 };
  }) });
}));
app.put('/api/attendance', needPerm('attendance'), a(async (req, res) => {
  const b = req.body || {};
  const date = isDate(b.date) ? b.date : bad('날짜가 올바르지 않아요.');
  const childId = int(b.child_id, '아이');
  const programId = Number(b.program_id || 0);
  if (!b.status) {
    await db.run('DELETE FROM attendance WHERE date = ? AND child_id = ? AND program_id = ?', [date, childId, programId]);
    return res.json({ ok: true });
  }
  const status = STATUSES.includes(b.status) ? b.status : bad('출결 상태가 올바르지 않아요.');
  const reason = str(b.reason, 60);
  await db.run(`INSERT INTO attendance (date, child_id, program_id, status, reason, updated_by, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT (date, child_id, program_id) DO UPDATE SET status = excluded.status, reason = excluded.reason, updated_by = excluded.updated_by, updated_at = excluded.updated_at`,
    [date, childId, programId, status, reason, req.user.id, nowIso()]);
  res.json({ ok: true });
}));

/* ---------- 아이 화면 ---------- */
async function giveSticker(childId, reason, by, oncePerDay) {
  const day = today();
  if (oncePerDay && await db.get('SELECT id FROM stickers WHERE child_id = ? AND reason = ? AND day = ?', [childId, reason, day])) return false;
  await db.run('INSERT INTO stickers (child_id, reason, day, given_by, created_at) VALUES (?, ?, ?, ?, ?)', [childId, reason, day, by, nowIso()]);
  return true;
}
app.get('/api/kid/:id', need(), a(async (req, res) => {
  const id = int(req.params.id);
  await assertChildAccess(req.user, id);
  const child = await db.get('SELECT id, name, avatar FROM children WHERE id = ? AND active = 1', [id]);
  if (!child) throw new HttpError(404, '아이를 찾을 수 없어요.');
  const count = Number((await db.get('SELECT COUNT(*) AS n FROM stickers WHERE child_id = ?', [id]))?.n || 0);
  const todays = (await db.all('SELECT reason FROM stickers WHERE child_id = ? AND day = ?', [id, today()])).map(r => r.reason);
  const att = await db.get('SELECT status, checkin_time FROM attendance WHERE date = ? AND child_id = ? AND program_id = 0', [today(), id]);
  res.json({ child, stickers: count, done: { checkin: !!att && PRESENT.includes(att.status), quiz: todays.includes('quiz'), play: todays.includes('play'), mission: await ssAllDone(id, today()) } });
}));
app.post('/api/kid/:id/checkin', needPerm('kid'), a(async (req, res) => {
  const id = int(req.params.id);
  const child = await db.get('SELECT id FROM children WHERE id = ? AND active = 1', [id]);
  if (!child) throw new HttpError(404, '아이를 찾을 수 없어요.');
  const d = today();
  const cur = await db.get('SELECT status FROM attendance WHERE date = ? AND child_id = ? AND program_id = 0', [d, id]);
  if (!cur || cur.status === '결석') {
    await db.run(`INSERT INTO attendance (date, child_id, program_id, status, checkin_time, by_kid, updated_by, updated_at) VALUES (?, ?, 0, '출석', ?, 1, ?, ?)
      ON CONFLICT (date, child_id, program_id) DO UPDATE SET status = '출석', checkin_time = excluded.checkin_time, by_kid = 1, updated_by = excluded.updated_by, updated_at = excluded.updated_at`,
      [d, id, clock(), req.user.id, nowIso()]);
  }
  const got = await giveSticker(id, 'checkin', req.user.id, true);
  res.json({ ok: true, sticker: got });
}));
app.post('/api/kid/:id/sticker', need(), a(async (req, res) => {
  const id = int(req.params.id);
  await assertChildAccess(req.user, id);
  const reason = ['quiz', 'play'].includes(req.body?.reason) ? req.body.reason : bad('스티커 이유가 올바르지 않아요.');
  res.json({ ok: true, sticker: await giveSticker(id, reason, req.user.id, true) });
}));
app.post('/api/children/:id/sticker', needPerm('children'), a(async (req, res) => {
  const id = int(req.params.id);
  await giveSticker(id, 'teacher', req.user.id, false);
  res.json({ ok: true });
}));

/* ---------- 스스로 한 걸음: 순서를 정하고, 시간 안에 해내고, 약속을 지키는 연습 ---------- */
const SS_PROMISES = ['정한 순서대로 하기', '시간 안에 끝내기', '힘들면 먼저 말하고 쉬기', '끝까지 스스로 해 보기'];
const SS_DEFAULT_MISSIONS = [['🎒', '가방 정리하기', 5], ['✏️', '숙제 하기', 20], ['🧹', '책상 치우기', 5], ['🪥', '양치하기', 3]];
const pct = (x, y) => y ? Math.round(x / y * 100) : null;
const shiftDay = (ymd, n) => new Date(Date.parse(ymd + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
async function ssMissions() {
  let rows = await db.all('SELECT id, icon, title, minutes FROM ss_missions ORDER BY id');
  if (!rows.length) {
    for (const [icon, title, minutes] of SS_DEFAULT_MISSIONS) await db.run('INSERT INTO ss_missions (icon, title, minutes, created_at) VALUES (?, ?, ?, ?)', [icon, title, minutes, nowIso()]);
    rows = await db.all('SELECT id, icon, title, minutes FROM ss_missions ORDER BY id');
  }
  return rows.map(m => ({ id: Number(m.id), icon: m.icon, title: m.title, min: Number(m.minutes) }));
}
const parseOrder = (s) => { try { const o = JSON.parse(s); return Array.isArray(o) ? o.map(Number) : []; } catch { return []; } };
async function ssDay(childId, day) {
  const row = await db.get('SELECT order_json, promise, promise_kept, sticker FROM ss_days WHERE day = ? AND child_id = ?', [day, childId]);
  const rows = await db.all('SELECT mission_id, sec, in_time, stamp FROM ss_done WHERE day = ? AND child_id = ?', [day, childId]);
  const done = {}, stamps = {};
  for (const r of rows) {
    if (r.sec != null) done[r.mission_id] = { sec: Number(r.sec), inTime: Number(r.in_time) === 1 };
    if (Number(r.stamp) === 1) stamps[r.mission_id] = true;
  }
  return { order: row ? parseOrder(row.order_json) : [], promise: row?.promise == null ? null : Number(row.promise),
    done, stamps, promiseKept: row?.promise_kept == null ? null : Number(row.promise_kept) === 1, sticker: Number(row?.sticker || 0) === 1 };
}
async function ssAllDone(childId, day) {
  const d = await ssDay(childId, day);
  return d.order.length > 0 && d.order.every(id => d.done[id]);
}
async function ssEnsureDay(childId, day) {
  await db.run('INSERT INTO ss_days (day, child_id) VALUES (?, ?) ON CONFLICT (day, child_id) DO NOTHING', [day, childId]);
}
app.get('/api/ss/kid/:id', need(), a(async (req, res) => {
  const id = int(req.params.id);
  await assertChildAccess(req.user, id);
  const missions = await ssMissions();
  const t = today();
  const days = Array.from({ length: 7 }, (_, i) => shiftDay(t, i - 6));
  const wk = await db.all('SELECT day, promise_kept FROM ss_days WHERE child_id = ? AND day >= ? AND day <= ?', [id, days[0], t]);
  const dn = await db.all('SELECT day, sec, stamp FROM ss_done WHERE child_id = ? AND day >= ? AND day <= ?', [id, days[0], t]);
  res.json({
    missions, promises: SS_PROMISES, today: await ssDay(id, t),
    week: days.map(date => ({ date, total: missions.length,
      done: dn.filter(r => r.day === date && r.sec != null).length,
      stamps: dn.filter(r => r.day === date && Number(r.stamp) === 1).length,
      promise: wk.some(r => r.day === date && Number(r.promise_kept) === 1) }))
  });
}));
app.post('/api/ss/kid/:id', need(), a(async (req, res) => {
  const id = int(req.params.id);
  await assertChildAccess(req.user, id);
  if (!await db.get('SELECT id FROM children WHERE id = ? AND active = 1', [id])) throw new HttpError(404, '아이를 찾을 수 없어요.');
  const b = req.body || {}, t = today();
  const missions = await ssMissions();
  await ssEnsureDay(id, t);
  if (b.act === 'order') {
    const order = [...new Set((Array.isArray(b.order) ? b.order : []).map(Number))].filter(x => missions.some(m => m.id === x));
    await db.run('UPDATE ss_days SET order_json = ? WHERE day = ? AND child_id = ?', [JSON.stringify(order), t, id]);
    return res.json({ ok: true });
  }
  if (b.act === 'promise') {
    const idx = int(b.idx, '약속');
    if (idx < 0 || idx >= SS_PROMISES.length) bad('약속이 올바르지 않아요.');
    await db.run('UPDATE ss_days SET promise = ? WHERE day = ? AND child_id = ?', [idx, t, id]);
    return res.json({ ok: true });
  }
  if (b.act === 'done') {
    const m = missions.find(x => x.id === Number(b.mid)) || bad('미션을 찾을 수 없어요.');
    const sec = Math.min(86400, Math.max(1, Math.round(Number(b.sec) || 1)));
    const inTime = sec <= m.min * 60;
    await db.run(`INSERT INTO ss_done (day, child_id, mission_id, sec, in_time) VALUES (?, ?, ?, ?, ?)
      ON CONFLICT (day, child_id, mission_id) DO UPDATE SET sec = excluded.sec, in_time = excluded.in_time`, [t, id, m.id, sec, inTime ? 1 : 0]);
    let sticker = false;
    if (await ssAllDone(id, t)) {
      sticker = await giveSticker(id, 'mission', req.user.id, true);
      if (sticker) await db.run('UPDATE ss_days SET sticker = 1 WHERE day = ? AND child_id = ?', [t, id]);
    }
    return res.json({ ok: true, inTime, sticker });
  }
  bad('요청이 올바르지 않아요.');
}));
// 보호자(또는 선생님)가 도장을 찍거나, 약속을 지켰는지 표시한다
app.post('/api/ss/stamp/:id', need(), a(async (req, res) => {
  const id = int(req.params.id);
  await assertChildAccess(req.user, id);
  const t = today(), b = req.body || {};
  if (b.promiseKept !== undefined) {
    await ssEnsureDay(id, t);
    await db.run('UPDATE ss_days SET promise_kept = ? WHERE day = ? AND child_id = ?', [b.promiseKept ? 1 : 0, t, id]);
    return res.json({ ok: true });
  }
  const mid = int(b.mid, '미션');
  const cur = await db.get('SELECT sec, stamp FROM ss_done WHERE day = ? AND child_id = ? AND mission_id = ?', [t, id, mid]);
  if (!cur || cur.sec == null) bad('아이가 해낸 일에만 도장을 찍을 수 있어요.');
  const on = Number(cur.stamp) !== 1;
  await db.run('UPDATE ss_done SET stamp = ? WHERE day = ? AND child_id = ? AND mission_id = ?', [on ? 1 : 0, t, id, mid]);
  res.json({ ok: true, on });
}));
app.post('/api/ss/missions', need('admin'), a(async (req, res) => {
  const b = req.body || {};
  if ((await ssMissions()).length >= 6) bad('미션은 최대 6개까지 만들 수 있어요.');
  const title = str(b.title, 20, { required: true, label: '할 일' });
  const min = int(b.min, '목표 시간');
  if (min < 1 || min > 120) bad('목표 시간은 1~120분으로 적어 주세요.');
  await db.run('INSERT INTO ss_missions (icon, title, minutes, created_at) VALUES (?, ?, ?, ?)', [str(b.icon, 8) || '🌱', title, min, nowIso()]);
  res.json({ ok: true });
}));
app.delete('/api/ss/missions/:id', need('admin'), a(async (req, res) => {
  const list = await ssMissions();
  if (list.length <= 1) bad('미션은 하나 이상 있어야 해요.');
  await db.run('DELETE FROM ss_missions WHERE id = ?', [int(req.params.id)]);
  res.json({ ok: true });
}));
app.get('/api/ss/summary', needPerm('seuseuro'), a(async (req, res) => {
  const t = today();
  const dates = Array.from({ length: 7 }, (_, i) => shiftDay(t, i - 6));
  const days = (await db.all('SELECT day, child_id, order_json, promise_kept FROM ss_days WHERE day >= ? AND day <= ?', [dates[0], t]))
    .map(r => ({ d: r.day, c: Number(r.child_id), order: parseOrder(r.order_json), kept: r.promise_kept == null ? null : Number(r.promise_kept) === 1 }))
    .filter(r => r.order.length);
  const dn = await db.all('SELECT day, child_id, sec, in_time, stamp FROM ss_done WHERE day >= ? AND day <= ?', [dates[0], t]);
  const agg = (rs) => {
    let planned = 0, done = 0, inTime = 0, kept = 0, judged = 0, stamps = 0;
    for (const r of rs) {
      planned += r.order.length;
      for (const x of dn.filter(y => y.day === r.d && Number(y.child_id) === r.c)) {
        if (x.sec != null) { done++; if (Number(x.in_time) === 1) inTime++; }
        if (Number(x.stamp) === 1) stamps++;
      }
      if (r.kept !== null) { judged++; if (r.kept) kept++; }
    }
    return { doneRate: pct(done, planned), inTimeRate: pct(inTime, done), promiseRate: pct(kept, judged), stamps };
  };
  const active = await db.all('SELECT id, name, avatar FROM children WHERE active = 1 ORDER BY name');
  res.json({
    missions: await ssMissions(),
    summary: { kids: new Set(days.map(x => x.c)).size, orderRate: pct(days.length, active.length * dates.length), ...agg(days) },
    days: dates.map(date => ({ date, ...agg(days.filter(x => x.d === date)) })),
    kids: active.map(k => ({ id: Number(k.id), name: k.name, avatar: k.avatar,
      week: dates.map(date => agg(days.filter(x => x.d === date && x.c === Number(k.id))).doneRate),
      ...agg(days.filter(x => x.c === Number(k.id))) }))
  });
}));

/* ---------- 프로그램 · 수강신청 ---------- */
app.get('/api/programs', need(), a(async (req, res) => {
  const programs = req.query.all && isStaff(req.user)
    ? await db.all('SELECT * FROM programs ORDER BY open DESC, created_at DESC')
    : await db.all('SELECT * FROM programs WHERE open = 1 OR ? = 1 ORDER BY open DESC, created_at DESC', [isStaff(req.user) ? 1 : 0]);
  const counts = await db.all("SELECT program_id, status, COUNT(*) AS n FROM enrollments WHERE status <> 'cancelled' GROUP BY program_id, status");
  let mine = [], ratings = [];
  if (req.user.role === 'parent') {
    const ids = await parentChildIds(req.user.id);
    if (ids.length) mine = await db.all(`SELECT e.id, e.program_id, e.child_id, e.status, c.name AS child_name FROM enrollments e JOIN children c ON c.id = e.child_id WHERE e.child_id IN (${ids.map(() => '?').join(',')}) AND e.status <> 'cancelled'`, ids);
    ratings = await db.all('SELECT program_id, score FROM ratings WHERE user_id = ?', [req.user.id]);
  }
  const posters = await db.all('SELECT program_id, updated_at FROM program_posters');
  res.json(programs.map(p => {
    const c = s => Number(counts.find(x => Number(x.program_id) === Number(p.id) && x.status === s)?.n || 0);
    return { ...p, approved: c('approved'), pending: c('pending'), waitlist: c('waitlist'),
      poster: posters.find(x => Number(x.program_id) === Number(p.id))?.updated_at || null,
      mine: mine.filter(m => Number(m.program_id) === Number(p.id)),
      myRating: Number(ratings.find(r => Number(r.program_id) === Number(p.id))?.score || 0) };
  }));
}));
function programBody(b) {
  const capacity = int(b.capacity, '정원');
  if (capacity < 1 || capacity > 500) bad('정원은 1~500명으로 정해 주세요.');
  return [str(b.title, 60, { required: true, label: '프로그램 이름' }), str(b.description, 300), str(b.audience, 60), str(b.schedule, 60), capacity, b.open === false ? 0 : 1];
}
app.post('/api/programs', needPerm('progEdit'), a(async (req, res) => {
  const r = await db.run('INSERT INTO programs (title, description, audience, schedule, capacity, open, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)', [...programBody(req.body || {}), nowIso()]);
  res.json({ ok: true, id: r.id });
}));
app.patch('/api/programs/:id', needPerm('progEdit'), a(async (req, res) => {
  const id = int(req.params.id);
  await db.run('UPDATE programs SET title = ?, description = ?, audience = ?, schedule = ?, capacity = ?, open = ? WHERE id = ?', [...programBody(req.body || {}), id]);
  res.json({ ok: true });
}));
// 프로그램 포스터(웹 자보): JPG·PNG 한 장. 화면에서 줄여서 보낸다.
const POSTER_MAX = 2 * 1024 * 1024;
app.put('/api/programs/:id/poster', needPerm('progEdit'), express.json({ limit: '3mb' }), a(async (req, res) => {
  const id = int(req.params.id);
  if (!await db.get('SELECT id FROM programs WHERE id = ?', [id])) throw new HttpError(404, '프로그램을 찾을 수 없어요.');
  const m = /^data:(image\/(?:jpeg|png));base64,([A-Za-z0-9+/]+={0,2})$/.exec(String(req.body?.data || ''));
  if (!m) bad('JPG 또는 PNG 그림만 올릴 수 있어요.');
  const buf = Buffer.from(m[2], 'base64');
  const magic = m[1] === 'image/png' ? [0x89, 0x50, 0x4E, 0x47] : [0xFF, 0xD8, 0xFF];
  if (!magic.every((v, i) => buf[i] === v)) bad('그림 파일이 올바르지 않아요.');
  if (buf.length > POSTER_MAX) bad('그림이 너무 커요. 더 작은 그림을 골라 주세요.');
  await db.run('INSERT INTO program_posters (program_id, mime, data, updated_at) VALUES (?, ?, ?, ?) ON CONFLICT (program_id) DO UPDATE SET mime = excluded.mime, data = excluded.data, updated_at = excluded.updated_at', [id, m[1], m[2], nowIso()]);
  res.json({ ok: true });
}));
app.get('/api/programs/:id/poster', need(), a(async (req, res) => {
  const row = await db.get('SELECT t.mime, t.data, p.open FROM program_posters t JOIN programs p ON p.id = t.program_id WHERE t.program_id = ?', [int(req.params.id)]);
  if (!row || (!isStaff(req.user) && !Number(row.open))) throw new HttpError(404, '포스터가 없어요.');
  res.set({ 'Content-Type': row.mime, 'Cache-Control': 'private, no-cache' });
  res.send(Buffer.from(row.data, 'base64'));
}));
app.delete('/api/programs/:id/poster', needPerm('progEdit'), a(async (req, res) => {
  await db.run('DELETE FROM program_posters WHERE program_id = ?', [int(req.params.id)]);
  res.json({ ok: true });
}));
app.get('/api/programs/:id/enrollments', needPerm('programs'), a(async (req, res) => {
  const id = int(req.params.id);
  res.json(await db.all(`SELECT e.id, e.status, e.created_at, c.name AS child_name, c.avatar, u.name AS parent_name
    FROM enrollments e JOIN children c ON c.id = e.child_id LEFT JOIN users u ON u.id = e.parent_id
    WHERE e.program_id = ? AND e.status <> 'cancelled' ORDER BY e.created_at`, [id]));
}));
app.post('/api/programs/:id/apply', need('parent'), a(async (req, res) => {
  const id = int(req.params.id);
  const childId = int(req.body?.child_id, '아이');
  await assertChildAccess(req.user, childId);
  const status = await db.tx(async (t) => {
    const p = await t.get('SELECT * FROM programs WHERE id = ? AND open = 1', [id]);
    if (!p) throw new HttpError(404, '신청할 수 없는 프로그램이에요.');
    const taken = Number((await t.get("SELECT COUNT(*) AS n FROM enrollments WHERE program_id = ? AND status IN ('approved','pending')", [id]))?.n || 0);
    const st = taken < Number(p.capacity) ? 'pending' : 'waitlist';
    await t.run(`INSERT INTO enrollments (program_id, child_id, parent_id, status, created_at) VALUES (?, ?, ?, ?, ?)
      ON CONFLICT (program_id, child_id) DO UPDATE SET status = excluded.status, parent_id = excluded.parent_id, created_at = excluded.created_at`,
      [id, childId, req.user.id, st, nowIso()]);
    return st;
  });
  res.json({ ok: true, status });
}));
app.post('/api/enrollments/:id/cancel', need(), a(async (req, res) => {
  const id = int(req.params.id);
  const e = await db.get('SELECT * FROM enrollments WHERE id = ?', [id]);
  if (!e) throw new HttpError(404, '신청을 찾을 수 없어요.');
  await assertChildAccess(req.user, Number(e.child_id));
  await db.run("UPDATE enrollments SET status = 'cancelled' WHERE id = ?", [id]);
  res.json({ ok: true });
}));
app.patch('/api/enrollments/:id', needPerm('programs'), a(async (req, res) => {
  const id = int(req.params.id);
  const status = ['approved', 'waitlist', 'pending', 'cancelled'].includes(req.body?.status) ? req.body.status : bad('상태가 올바르지 않아요.');
  await db.run('UPDATE enrollments SET status = ? WHERE id = ?', [status, id]);
  res.json({ ok: true });
}));
app.post('/api/programs/:id/rate', need('parent'), a(async (req, res) => {
  const id = int(req.params.id);
  const score = int(req.body?.score, '만족도');
  if (score < 1 || score > 3) bad('만족도를 골라 주세요.');
  const ids = await parentChildIds(req.user.id);
  const ok = ids.length && await db.get(`SELECT id FROM enrollments WHERE program_id = ? AND status = 'approved' AND child_id IN (${ids.map(() => '?').join(',')})`, [id, ...ids]);
  if (!ok) throw new HttpError(403, '참여한 프로그램만 평가할 수 있어요.');
  await db.run('INSERT INTO ratings (program_id, user_id, score, created_at) VALUES (?, ?, ?, ?) ON CONFLICT (program_id, user_id) DO UPDATE SET score = excluded.score, created_at = excluded.created_at', [id, req.user.id, score, nowIso()]);
  res.json({ ok: true });
}));

/* ---------- 공지 ---------- */
app.get('/api/notices', need(), a(async (req, res) => {
  res.json(await db.all('SELECT n.id, n.kind, n.title, n.body, n.created_at, u.name AS author FROM notices n LEFT JOIN users u ON u.id = n.author_id ORDER BY n.created_at DESC LIMIT 50'));
}));
app.post('/api/notices', needPerm('notices'), a(async (req, res) => {
  const b = req.body || {};
  const kind = ['중요', '프로그램', '행사', '일반'].includes(b.kind) ? b.kind : '일반';
  await db.run('INSERT INTO notices (kind, title, body, author_id, created_at) VALUES (?, ?, ?, ?, ?)', [kind, str(b.title, 80, { required: true, label: '제목' }), str(b.body, 2000), req.user.id, nowIso()]);
  res.json({ ok: true });
}));
app.delete('/api/notices/:id', needPerm('notices'), a(async (req, res) => {
  await db.run('DELETE FROM notices WHERE id = ?', [int(req.params.id)]);
  res.json({ ok: true });
}));

/* ---------- 보호자 소식 ---------- */
app.get('/api/news', need('parent'), a(async (req, res) => {
  const ids = await parentChildIds(req.user.id);
  const ph = ids.map(() => '?').join(',');
  const arrivals = ids.length ? await db.all(`SELECT a.child_id, a.status, a.checkin_time, a.reason, c.name, c.avatar FROM attendance a JOIN children c ON c.id = a.child_id WHERE a.date = ? AND a.program_id = 0 AND a.child_id IN (${ph})`, [today(), ...ids]) : [];
  const notices = await db.all('SELECT id, kind, title, created_at FROM notices ORDER BY created_at DESC LIMIT 4');
  res.json({ arrivals, notices });
}));

/* ---------- 이야기방 ---------- */
const TOPICS = ['학교생활', '친구관계', '진로', '마음 나눔', '정보 나눔'];
const authorName = (r) => r.author_role === 'parent' ? (r.author_nick || '보호자') : `${r.author_name} 선생님`;
app.get('/api/posts', need(), a(async (req, res) => {
  const staff = isStaff(req.user);
  const topic = TOPICS.includes(req.query.topic) ? req.query.topic : null;
  const rows = await db.all(`SELECT p.*, u.role AS author_role, u.nickname AS author_nick, u.name AS author_name,
      (SELECT COUNT(*) FROM likes l WHERE l.post_id = p.id) AS likes,
      (SELECT COUNT(*) FROM likes l WHERE l.post_id = p.id AND l.user_id = ?) AS liked,
      (SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id AND c.hidden = 0) AS comments
    FROM posts p JOIN users u ON u.id = p.author_id
    WHERE (p.hidden = 0 OR ? = 1) ${topic ? 'AND p.topic = ?' : ''}
    ORDER BY p.created_at DESC LIMIT 100`, [req.user.id, staff ? 1 : 0, ...(topic ? [topic] : [])]);
  res.json(rows.map(r => ({ id: r.id, topic: r.topic, title: r.title, body: r.body, created_at: r.created_at, hidden: Number(r.hidden) === 1,
    author: authorName(r), mine: Number(r.author_id) === req.user.id, likes: Number(r.likes), liked: Number(r.liked) > 0, comments: Number(r.comments) })));
}));
app.post('/api/posts', need(), a(async (req, res) => {
  const b = req.body || {};
  const topic = TOPICS.includes(b.topic) ? b.topic : bad('주제를 골라 주세요.');
  await db.run('INSERT INTO posts (topic, title, body, author_id, created_at) VALUES (?, ?, ?, ?, ?)', [topic, str(b.title, 60, { required: true, label: '제목' }), str(b.body, 2000, { required: true, label: '내용' }), req.user.id, nowIso()]);
  res.json({ ok: true });
}));
app.get('/api/posts/:id/comments', need(), a(async (req, res) => {
  const id = int(req.params.id);
  const rows = await db.all(`SELECT c.*, u.role AS author_role, u.nickname AS author_nick, u.name AS author_name FROM comments c JOIN users u ON u.id = c.author_id
    WHERE c.post_id = ? AND (c.hidden = 0 OR ? = 1) ORDER BY c.created_at`, [id, isStaff(req.user) ? 1 : 0]);
  res.json(rows.map(r => ({ id: r.id, body: r.body, created_at: r.created_at, author: authorName(r), mine: Number(r.author_id) === req.user.id, hidden: Number(r.hidden) === 1 })));
}));
app.post('/api/posts/:id/comments', need(), a(async (req, res) => {
  const id = int(req.params.id);
  if (!await db.get('SELECT id FROM posts WHERE id = ? AND hidden = 0', [id])) throw new HttpError(404, '글을 찾을 수 없어요.');
  await db.run('INSERT INTO comments (post_id, body, author_id, created_at) VALUES (?, ?, ?, ?)', [id, str(req.body?.body, 1000, { required: true, label: '댓글' }), req.user.id, nowIso()]);
  res.json({ ok: true });
}));
app.post('/api/posts/:id/like', need(), a(async (req, res) => {
  const id = int(req.params.id);
  const had = await db.get('SELECT post_id FROM likes WHERE post_id = ? AND user_id = ?', [id, req.user.id]);
  if (had) await db.run('DELETE FROM likes WHERE post_id = ? AND user_id = ?', [id, req.user.id]);
  else await db.run('INSERT INTO likes (post_id, user_id) VALUES (?, ?) ON CONFLICT DO NOTHING', [id, req.user.id]);
  res.json({ ok: true, liked: !had });
}));
app.post('/api/posts/:id/report', need(), a(async (req, res) => {
  const id = int(req.params.id);
  const commentId = req.body?.comment_id ? int(req.body.comment_id) : null;
  await db.run('INSERT INTO reports (post_id, comment_id, user_id, created_at) VALUES (?, ?, ?, ?)', [id, commentId, req.user.id, nowIso()]);
  res.json({ ok: true });
}));
app.delete('/api/posts/:id', need(), a(async (req, res) => {
  const id = int(req.params.id);
  const p = await db.get('SELECT author_id FROM posts WHERE id = ?', [id]);
  if (!p) throw new HttpError(404, '글을 찾을 수 없어요.');
  if (!isStaff(req.user) && Number(p.author_id) !== req.user.id) throw new HttpError(403, '내가 쓴 글만 지울 수 있어요.');
  await db.run('UPDATE posts SET hidden = 1 WHERE id = ?', [id]);
  res.json({ ok: true });
}));
app.delete('/api/comments/:id', need(), a(async (req, res) => {
  const id = int(req.params.id);
  const c = await db.get('SELECT author_id FROM comments WHERE id = ?', [id]);
  if (!c) throw new HttpError(404, '댓글을 찾을 수 없어요.');
  if (!isStaff(req.user) && Number(c.author_id) !== req.user.id) throw new HttpError(403, '내가 쓴 댓글만 지울 수 있어요.');
  await db.run('UPDATE comments SET hidden = 1 WHERE id = ?', [id]);
  res.json({ ok: true });
}));
app.get('/api/moderation', needPerm('community'), a(async (req, res) => {
  res.json(await db.all(`SELECT r.id, r.post_id, r.comment_id, r.created_at, p.title, p.hidden AS post_hidden, c.body AS comment_body
    FROM reports r JOIN posts p ON p.id = r.post_id LEFT JOIN comments c ON c.id = r.comment_id
    WHERE r.resolved = 0 ORDER BY r.created_at DESC`));
}));
app.post('/api/moderation/:id', needPerm('community'), a(async (req, res) => {
  const id = int(req.params.id);
  const r = await db.get('SELECT * FROM reports WHERE id = ?', [id]);
  if (!r) throw new HttpError(404, '신고를 찾을 수 없어요.');
  if (req.body?.action === 'hide') {
    if (r.comment_id) await db.run('UPDATE comments SET hidden = 1 WHERE id = ?', [r.comment_id]);
    else await db.run('UPDATE posts SET hidden = 1 WHERE id = ?', [r.post_id]);
  }
  await db.run('UPDATE reports SET resolved = 1 WHERE id = ?', [id]);
  res.json({ ok: true });
}));

/* ---------- 상담 신청 ---------- */
app.post('/api/consults', need('parent'), a(async (req, res) => {
  const b = req.body || {};
  const childId = b.child_id ? int(b.child_id) : null;
  if (childId) await assertChildAccess(req.user, childId);
  await db.run('INSERT INTO consults (user_id, child_id, topic, message, created_at) VALUES (?, ?, ?, ?, ?)', [req.user.id, childId, str(b.topic, 40, { required: true, label: '상담 주제' }), str(b.message, 1000), nowIso()]);
  res.json({ ok: true });
}));
app.get('/api/consults', need(), a(async (req, res) => {
  if (isStaff(req.user) && !permsOf(req.user).includes('consults')) return res.json([]);   // 메뉴가 닫힌 선생님에게는 빈 목록
  const base = `SELECT k.*, u.name AS parent_name, c.name AS child_name FROM consults k JOIN users u ON u.id = k.user_id LEFT JOIN children c ON c.id = k.child_id`;
  res.json(isStaff(req.user)
    ? await db.all(`${base} ORDER BY k.status = '완료', k.created_at DESC LIMIT 100`)
    : await db.all(`${base} WHERE k.user_id = ? ORDER BY k.created_at DESC`, [req.user.id]));
}));
app.patch('/api/consults/:id', needPerm('consults'), a(async (req, res) => {
  const status = ['접수', '연락함', '완료'].includes(req.body?.status) ? req.body.status : bad('상태가 올바르지 않아요.');
  await db.run('UPDATE consults SET status = ? WHERE id = ?', [status, int(req.params.id)]);
  res.json({ ok: true });
}));

/* ---------- 보고서 ---------- */
function periodRange(p) {
  if (/^\d{4}-\d{2}$/.test(p)) {
    const [y, m] = p.split('-').map(Number);
    const next = m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, '0')}`;
    return { start: `${p}-01`, end: `${next}-01`, label: `${y}년 ${m}월` };
  }
  if (/^\d{4}$/.test(p)) return { start: `${p}-01-01`, end: `${Number(p) + 1}-01-01`, label: `${p}년` };
  if (/^\d{4}-Q[1-4]$/.test(p)) {
    const y = Number(p.slice(0, 4)), q = Number(p.slice(-1));
    const sm = (q - 1) * 3 + 1, em = sm + 3;
    return { start: `${y}-${String(sm).padStart(2, '0')}-01`, end: em > 12 ? `${y + 1}-01-01` : `${y}-${String(em).padStart(2, '0')}-01`, label: `${y}년 ${q}분기` };
  }
  bad('기간이 올바르지 않아요.');
}
async function buildReport(period) {
  const { start, end, label } = periodRange(period);
  const rows = await db.all('SELECT date, child_id, program_id, status FROM attendance WHERE date >= ? AND date < ?', [start, end]);
  const programs = await db.all('SELECT id, title FROM programs');
  const name = id => Number(id) === 0 ? '센터 이용(일반)' : (programs.find(p => Number(p.id) === Number(id))?.title || '삭제된 프로그램');
  const summarize = list => {
    const present = list.filter(r => PRESENT.includes(r.status));
    return {
      sessions: new Set(list.map(r => r.date)).size,
      unique: new Set(present.map(r => Number(r.child_id))).size,
      visits: present.length,
      rate: list.length ? Math.round(present.length / list.length * 100) : null
    };
  };
  const byProgram = [...new Set(rows.map(r => Number(r.program_id)))].sort((x, y) => x - y)
    .map(id => ({ program: name(id), ...summarize(rows.filter(r => Number(r.program_id) === id)) }));
  const all = summarize(rows);
  const ratings = await db.all('SELECT score FROM ratings WHERE created_at >= ? AND created_at < ?', [start, end]);
  const newKids = Number((await db.get('SELECT COUNT(*) AS n FROM children WHERE created_at >= ? AND created_at < ?', [start, end]))?.n || 0);
  const activeKids = Number((await db.get('SELECT COUNT(*) AS n FROM children WHERE active = 1'))?.n || 0);
  const enroll = Number((await db.get("SELECT COUNT(*) AS n FROM enrollments WHERE status = 'approved' AND created_at >= ? AND created_at < ?", [start, end]))?.n || 0);
  return {
    period, label, start, end,
    summary: {
      activeKids, newKids, unique: all.unique, visits: all.visits, rate: all.rate,
      sessions: byProgram.reduce((s, p) => s + p.sessions, 0),
      approvedEnrollments: enroll,
      ratingCount: ratings.length,
      satisfied: ratings.length ? Math.round(ratings.filter(r => Number(r.score) === 3).length / ratings.length * 100) : null
    },
    byProgram
  };
}
app.get('/api/reports', needPerm('report'), a(async (req, res) => res.json(await buildReport(String(req.query.period || today().slice(0, 7))))));
app.get('/api/reports.csv', needPerm('report'), a(async (req, res) => {
  const r = await buildReport(String(req.query.period || today().slice(0, 7)));
  const s = r.summary;
  const q = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = [
    [`${r.label} 운영 실적`], [],
    ['항목', '값'],
    ['등록 아동(현재)', s.activeKids], ['신규 등록', s.newKids], ['실인원', s.unique], ['연인원', s.visits],
    ['출석률(%)', s.rate ?? '-'], ['운영 횟수', s.sessions], ['수강 승인', s.approvedEnrollments],
    ['만족도 응답 수', s.ratingCount], ['만족 응답(%)', s.satisfied ?? '-'], [],
    ['프로그램', '운영 횟수', '실인원', '연인원', '출석률(%)'],
    ...r.byProgram.map(p => [p.program, p.sessions, p.unique, p.visits, p.rate ?? '-'])
  ];
  const csv = '﻿' + lines.map(l => l.map(q).join(',')).join('\r\n');
  res.set({ 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(`함께하랑_운영실적_${r.period}.csv`)}` });
  res.send(csv);
}));

/* ---------- 화면 파일 ---------- */
app.use(express.static(path.join(__dirname, '..', 'public'), {
  setHeaders: (res, file) => { if (/sw\.js$|index\.html$/.test(file)) res.set('Cache-Control', 'no-cache'); }
}));
app.get(/^\/(?!api\/).*/, (req, res) => res.sendFile(path.join(__dirname, '..', 'public', 'index.html')));
app.use('/api', (req, res) => res.status(404).json({ error: '없는 주소예요.' }));

app.use((err, req, res, next) => {
  if (err?.type === 'entity.too.large') return res.status(413).json({ error: '보내는 내용이 너무 커요.' });
  if (err?.type === 'entity.parse.failed') return res.status(400).json({ error: '요청 형식이 올바르지 않아요.' });
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ error: status >= 500 ? '서버에 문제가 생겼어요. 잠시 뒤 다시 해 주세요.' : err.message });
});

// 오래된 세션 정리
setInterval(() => db.run('DELETE FROM sessions WHERE expires_at < ?', [nowIso()]).catch(() => {}), 6 * 3600e3).unref();

export const server = app.listen(PORT, HOST, () => {
  const port = server.address().port;
  const lan = Object.values(os.networkInterfaces()).flat().filter(n => n && n.family === 'IPv4' && !n.internal).map(n => `http://${n.address}:${port}`);
  console.log(`\n함께하랑 앱이 켜졌어요 (${db.kind === 'postgres' ? 'PostgreSQL' : 'SQLite'}).`);
  console.log(`  이 PC에서:        http://localhost:${port}`);
  lan.forEach(u => console.log(`  같은 와이파이에서: ${u}`));
  console.log('  끄려면 이 창에서 Ctrl + C\n');
});

// 이미 다른 앱이 같은 포트를 쓰고 있을 때 알아보기 쉬운 안내를 보여 준다
server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`\n${PORT}번 포트를 이미 다른 프로그램이 쓰고 있어요.`);
    console.error('함께하랑 앱이 이미 켜져 있을 수 있어요. 다른 검은 창이 열려 있는지 확인해서 닫은 뒤 다시 켜 주세요.');
    console.error('(체험용 앱이나 예전에 켠 앱이 남아 있는 경우가 많아요.)\n');
    process.exit(1);
  }
  throw err;
});
