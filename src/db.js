// 데이터베이스 연결.
// DATABASE_URL이 있으면 PostgreSQL(Supabase 등 클라우드), 없으면 SQLite 파일(센터 PC)을 쓴다.
// 쿼리는 모두 `?` 자리표시자로 쓰고, PostgreSQL일 때 $1, $2 …로 바꾼다.
import fs from 'node:fs';
import path from 'node:path';

const SCHEMA = `
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS users (
  id ID_PK,
  role TEXT NOT NULL,              -- admin | teacher | parent
  username TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  nickname TEXT,
  pass_hash TEXT NOT NULL,
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  consent_at TEXT                  -- 개인정보 처리방침·이용약관 동의 시각 (보호자 가입)
);
CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL,
  expires_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS children (
  id ID_PK,
  name TEXT NOT NULL,
  avatar TEXT NOT NULL,
  grade TEXT,
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS child_parents (
  child_id INTEGER NOT NULL,
  user_id INTEGER NOT NULL,
  PRIMARY KEY (child_id, user_id)
);
CREATE TABLE IF NOT EXISTS invites (
  code TEXT PRIMARY KEY,
  child_id INTEGER NOT NULL,
  created_by INTEGER NOT NULL,
  used_by INTEGER,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS programs (
  id ID_PK,
  title TEXT NOT NULL,
  description TEXT,
  audience TEXT,
  schedule TEXT,
  capacity INTEGER NOT NULL,
  open INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS program_posters (
  program_id INTEGER PRIMARY KEY,
  mime TEXT NOT NULL,
  data TEXT NOT NULL,              -- base64
  updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS enrollments (
  id ID_PK,
  program_id INTEGER NOT NULL,
  child_id INTEGER NOT NULL,
  parent_id INTEGER,
  status TEXT NOT NULL,            -- pending | approved | waitlist | cancelled
  created_at TEXT NOT NULL,
  UNIQUE (program_id, child_id)
);
CREATE TABLE IF NOT EXISTS attendance (
  id ID_PK,
  date TEXT NOT NULL,              -- YYYY-MM-DD
  child_id INTEGER NOT NULL,
  program_id INTEGER NOT NULL DEFAULT 0,  -- 0 = 센터 이용(일반)
  status TEXT NOT NULL,            -- 출석 | 지각 | 조퇴 | 결석
  reason TEXT,
  checkin_time TEXT,
  by_kid INTEGER NOT NULL DEFAULT 0,
  updated_by INTEGER,
  updated_at TEXT NOT NULL,
  UNIQUE (date, child_id, program_id)
);
CREATE TABLE IF NOT EXISTS ratings (
  program_id INTEGER NOT NULL,
  user_id INTEGER NOT NULL,
  score INTEGER NOT NULL,          -- 1 아쉬워요 | 2 보통이에요 | 3 좋았어요
  created_at TEXT NOT NULL,
  PRIMARY KEY (program_id, user_id)
);
CREATE TABLE IF NOT EXISTS notices (
  id ID_PK,
  kind TEXT NOT NULL,              -- 중요 | 프로그램 | 행사 | 일반
  title TEXT NOT NULL,
  body TEXT,
  author_id INTEGER NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS posts (
  id ID_PK,
  topic TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  author_id INTEGER NOT NULL,
  hidden INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS comments (
  id ID_PK,
  post_id INTEGER NOT NULL,
  body TEXT NOT NULL,
  author_id INTEGER NOT NULL,
  hidden INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS likes (
  post_id INTEGER NOT NULL,
  user_id INTEGER NOT NULL,
  PRIMARY KEY (post_id, user_id)
);
CREATE TABLE IF NOT EXISTS reports (
  id ID_PK,
  post_id INTEGER NOT NULL,
  comment_id INTEGER,
  user_id INTEGER NOT NULL,
  resolved INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS stickers (
  id ID_PK,
  child_id INTEGER NOT NULL,
  reason TEXT NOT NULL,
  day TEXT NOT NULL,
  given_by INTEGER,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS consults (
  id ID_PK,
  user_id INTEGER NOT NULL,
  child_id INTEGER,
  topic TEXT NOT NULL,
  message TEXT,
  status TEXT NOT NULL DEFAULT '접수',  -- 접수 | 연락함 | 완료
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS ss_missions (   -- 스스로 한 걸음: 오늘의 미션 목록
  id ID_PK,
  icon TEXT NOT NULL,
  title TEXT NOT NULL,
  minutes INTEGER NOT NULL,        -- 목표 시간(분)
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS ss_days (       -- 아이별 하루 기록: 순서, 약속
  day TEXT NOT NULL,
  child_id INTEGER NOT NULL,
  order_json TEXT NOT NULL DEFAULT '[]',
  promise INTEGER,                 -- 고른 약속 번호
  promise_kept INTEGER,            -- 1 지켰어요 | 0 다음에 다시 | NULL 아직
  sticker INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, child_id)
);
CREATE TABLE IF NOT EXISTS ss_done (       -- 미션별 해낸 기록과 보호자 도장
  day TEXT NOT NULL,
  child_id INTEGER NOT NULL,
  mission_id INTEGER NOT NULL,
  sec INTEGER,                     -- NULL이면 아직 안 함(도장만 있는 경우는 없다)
  in_time INTEGER NOT NULL DEFAULT 0,
  stamp INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, child_id, mission_id)
);
CREATE INDEX IF NOT EXISTS idx_att_date ON attendance (date);
CREATE INDEX IF NOT EXISTS idx_st_child ON stickers (child_id);
CREATE INDEX IF NOT EXISTS idx_posts_created ON posts (created_at);
`;

class SqliteDb {
  constructor(file) {
    this.kind = 'sqlite';
    this.file = file;
  }
  async init() {
    const { DatabaseSync } = await import('node:sqlite');
    fs.mkdirSync(path.dirname(this.file), { recursive: true });
    this.db = new DatabaseSync(this.file);
    this.db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
    this.db.exec(SCHEMA.replaceAll('ID_PK', 'INTEGER PRIMARY KEY AUTOINCREMENT'));
    // 예전에 만든 데이터베이스에는 새 열을 더한다 (이미 있으면 그냥 넘어간다)
    try { this.db.exec('ALTER TABLE users ADD COLUMN consent_at TEXT'); } catch { /* 이미 있음 */ }
    try { this.db.exec('ALTER TABLE users ADD COLUMN perms TEXT'); } catch { /* 이미 있음 */ }
  }
  async all(sql, params = []) { return this.db.prepare(sql).all(...params); }
  async get(sql, params = []) { return this.db.prepare(sql).get(...params) ?? null; }
  async run(sql, params = []) {
    const r = this.db.prepare(sql).run(...params);
    return { id: Number(r.lastInsertRowid), changes: Number(r.changes) };
  }
  async tx(fn) {
    this.db.exec('BEGIN');
    try { const out = await fn(this); this.db.exec('COMMIT'); return out; }
    catch (e) { this.db.exec('ROLLBACK'); throw e; }
  }
}

class PgDb {
  constructor(url) {
    this.kind = 'postgres';
    this.url = url;
  }
  async init() {
    let pg;
    try { pg = (await import('pg')).default; }
    catch { throw new Error('PostgreSQL을 쓰려면 "npm install pg"가 필요합니다.'); }
    const ssl = /localhost|127\.0\.0\.1/.test(this.url) ? false : { rejectUnauthorized: false };
    this.pool = new pg.Pool({ connectionString: this.url, ssl, max: 5 });
    const sql = SCHEMA.replaceAll('ID_PK', 'SERIAL PRIMARY KEY');
    for (const stmt of sql.split(';').map(s => s.trim()).filter(Boolean)) {
      await this.pool.query(stmt.replace(/--[^\n]*/g, ''));
    }
    await this.pool.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS consent_at TEXT');
    await this.pool.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS perms TEXT');
  }
  convert(sql) { let i = 0; return sql.replace(/\?/g, () => '$' + (++i)); }
  async all(sql, params = [], client = this.pool) { return (await client.query(this.convert(sql), params)).rows; }
  async get(sql, params = [], client = this.pool) { return (await this.all(sql, params, client))[0] ?? null; }
  async run(sql, params = [], client = this.pool) {
    let q = this.convert(sql);
    const insertWithId = /^\s*insert/i.test(q) && !/returning/i.test(q) && /\b(users|children|programs|enrollments|attendance|notices|posts|comments|reports|stickers|consults|ss_missions)\b/i.test(q.split('(')[0]);
    if (insertWithId) q += ' RETURNING id';
    const r = await client.query(q, params);
    return { id: insertWithId ? r.rows[0]?.id : undefined, changes: r.rowCount };
  }
  async tx(fn) {
    const client = await this.pool.connect();
    const scoped = {
      kind: this.kind,
      all: (s, p) => this.all(s, p, client),
      get: (s, p) => this.get(s, p, client),
      run: (s, p) => this.run(s, p, client)
    };
    try { await client.query('BEGIN'); const out = await fn(scoped); await client.query('COMMIT'); return out; }
    catch (e) { await client.query('ROLLBACK'); throw e; }
    finally { client.release(); }
  }
}

export async function openDb() {
  const url = process.env.DATABASE_URL;
  const db = url ? new PgDb(url) : new SqliteDb(process.env.SQLITE_FILE || path.resolve('data', 'hamkke.db'));
  await db.init();
  return db;
}
