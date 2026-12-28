// 서버 기능 점검: 임시 데이터베이스로 서버를 켜고 주요 흐름을 차례로 확인한 뒤 지운다.
// 실행: npm run check
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hamkke-check-'));
process.env.SQLITE_FILE = path.join(dir, 'check.db');
process.env.PORT = '0';
process.env.HOST = '127.0.0.1';
const { server, db } = await import('../src/server.js');
await new Promise(r => server.listening ? r() : server.once('listening', r));
const base = `http://127.0.0.1:${server.address().port}/api`;

let pass = 0, fail = 0;
const ok = (cond, label) => { if (cond) { pass++; console.log('  통과  ' + label); } else { fail++; console.log('  실패  ' + label); } };
function client() {
  let cookie = '';
  return async (p, { method = 'GET', body } = {}) => {
    const res = await fetch(base + p, { method, headers: { ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}), ...(cookie ? { Cookie: cookie } : {}) }, body: body !== undefined ? JSON.stringify(body) : undefined });
    const set = res.headers.get('set-cookie'); if (set) cookie = set.split(';')[0];
    const text = await res.text(); let data; try { data = JSON.parse(text); } catch { data = text; }
    return { status: res.status, data };
  };
}

try {
  const admin = client(), teacher = client(), parent = client(), stranger = client();
  ok((await admin('/state')).data.setupNeeded === true, '처음에는 설치가 필요하다고 알려 줌');
  ok((await admin('/setup', { method: 'POST', body: { centerName: '점검센터', name: '관리자', username: 'admin1', password: 'short' } })).status === 400, '짧은 비밀번호는 거절');
  ok((await admin('/setup', { method: 'POST', body: { centerName: '점검센터', name: '관리자', username: 'admin1', password: 'admin-pass-1' } })).status === 200, '관리자 계정 설치');
  ok((await stranger('/setup', { method: 'POST', body: { centerName: 'x', name: 'x', username: 'evil1', password: 'evil-pass-1' } })).status === 409, '설치는 한 번만 가능');
  ok((await stranger('/children')).status === 401, '로그인 없이 아이 명단 못 봄');
  ok((await admin('/users', { method: 'POST', body: { role: 'teacher', name: '선생님', username: 'teacher1', password: 'teacher-pass-1' } })).status === 200, '선생님 계정 만들기');
  ok((await teacher('/login', { method: 'POST', body: { username: 'teacher1', password: 'wrong-pass' } })).status === 401, '틀린 비밀번호 거절');
  ok((await teacher('/login', { method: 'POST', body: { username: 'teacher1', password: 'teacher-pass-1' } })).status === 200, '선생님 로그인');
  ok((await teacher('/users')).status === 403, '선생님은 계정 관리 못 함');

  // 선생님 메뉴 권한: 기본값에는 프로그램 만들기·보고서가 없고, 관리자가 열어 주면 쓸 수 있다
  const tid = (await admin('/users')).data.find(u => u.username === 'teacher1').id;
  const tst = (await teacher('/state')).data.user;
  ok(Array.isArray(tst.perms) && tst.perms.includes('attendance') && !tst.perms.includes('progEdit') && !tst.perms.includes('report'), '선생님 기본 권한 (출결·공지 등은 열림, 보고서는 닫힘)');
  ok((await teacher('/programs', { method: 'POST', body: { title: '막힘', capacity: 1 } })).status === 403 && (await teacher('/reports')).status === 403, '열리지 않은 메뉴는 서버도 막음');
  ok((await teacher(`/users/${tid}`, { method: 'PATCH', body: { perms: ['progEdit'] } })).status === 403, '선생님은 권한을 못 바꿈');
  ok((await admin(`/users/${tid}`, { method: 'PATCH', body: { perms: ['attendance', 'programs', 'progEdit', 'notices', 'children', 'kid', 'seuseuro', 'consults', 'community', 'guide', 'report', 'x-wrong'] } })).status === 200, '관리자가 선생님 메뉴 권한 정하기');
  ok((await teacher('/state')).data.user.perms.includes('progEdit') && !(await teacher('/state')).data.user.perms.includes('x-wrong'), '권한 저장 (모르는 값은 버림)');
  ok((await admin('/users')).data.find(u => u.id === tid).perms.includes('report'), '계정 목록에 권한 표시');

  const k1 = (await teacher('/children', { method: 'POST', body: { name: '민지', avatar: '🐰', grade: '초4' } })).data.id;
  const k2 = (await teacher('/children', { method: 'POST', body: { name: '서준', avatar: '🐻' } })).data.id;
  ok(k1 && k2, '아이 두 명 등록');
  const code = (await teacher(`/children/${k1}/invite`, { method: 'POST', body: {} })).data.code;
  ok(/^[A-Z2-9]{8}$/.test(code), '초대 코드 만들기');
  ok((await parent('/signup', { method: 'POST', body: { code: 'WRONG123', name: '보호자', nickname: '해바라기', username: 'parent1', password: 'parent-pass-1' } })).status === 400, '틀린 초대 코드 거절');
  ok((await parent('/signup', { method: 'POST', body: { code, name: '보호자', nickname: '해바라기', username: 'parent1', password: 'parent-pass-1' } })).status === 400, '처리방침에 동의하지 않으면 가입 불가');
  ok((await parent('/signup', { method: 'POST', body: { code, name: '보호자', nickname: '해바라기', username: 'parent1', password: 'parent-pass-1', agree: true } })).status === 200, '초대 코드로 보호자 가입');
  const consent = await db.get('SELECT consent_at FROM users WHERE username = ?', ['parent1']);
  ok(!!consent?.consent_at, '가입 동의 시각 기록');
  ok((await stranger('/signup', { method: 'POST', body: { code, name: 'x', nickname: 'x', username: 'parent2', password: 'parent-pass-2', agree: true } })).status === 400, '쓴 초대 코드는 다시 못 씀');
  const addr = await stranger('/address');
  ok(addr.status === 200 && Array.isArray(addr.data.lan), '설치 안내용 주소 (로그인 없이)');
  ok((await parent('/backup')).status === 403 && (await teacher('/backup')).status === 403, '백업은 관리자만');
  const bk = await fetch(base + '/backup', { headers: { Cookie: (await (async () => { const r = await fetch(base + '/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: 'admin1', password: 'admin-pass-1' }) }); return r.headers.get('set-cookie').split(';')[0]; })()) } });
  const buf = Buffer.from(await bk.arrayBuffer());
  ok(bk.status === 200 && buf.subarray(0, 15).toString() === 'SQLite format 3', '관리자 백업 파일 내려받기 (SQLite 파일)');
  const st = (await parent('/state')).data;
  ok(st.user.role === 'parent' && st.children.length === 1 && st.children[0].name === '민지', '보호자에게 자기 아이만 연결됨');
  ok((await parent(`/kid/${k2}`)).status === 403, '보호자는 다른 아이 화면 못 봄');
  ok((await parent('/attendance')).status === 403, '보호자는 출결 관리 못 함');

  ok((await teacher(`/kid/${k1}/checkin`, { method: 'POST', body: {} })).data.sticker === true, '태블릿 체크인 + 스티커');
  ok((await teacher(`/kid/${k1}/checkin`, { method: 'POST', body: {} })).data.sticker === false, '체크인 스티커는 하루 한 번');
  const today = st.today;
  ok((await teacher('/attendance', { method: 'PUT', body: { date: today, child_id: k2, program_id: 0, status: '결석', reason: '감기' } })).status === 200, '결석과 사유 기록');
  const att = (await teacher(`/attendance?date=${today}`)).data.children;
  ok(att.find(c => c.id === k1)?.status === '출석' && att.find(c => c.id === k1)?.byKid && att.find(c => c.id === k2)?.reason === '감기', '출결 목록에 반영');
  const news = (await parent('/news')).data;
  ok(news.arrivals.length === 1 && news.arrivals[0].status === '출석', '보호자 소식에 도착 표시');
  ok((await parent(`/kid/${k1}/sticker`, { method: 'POST', body: { reason: 'quiz' } })).data.sticker === true, '학습 스티커');
  ok((await parent(`/kid/${k1}`)).data.stickers === 2, '스티커 개수');

  // 스스로 한 걸음: 순서 정하기 → 약속 → 시간 재서 해내기 → 보호자 도장 → 성과 집계
  const ss0 = (await parent(`/ss/kid/${k1}`)).data;
  ok(ss0.missions.length === 4 && ss0.promises.length === 4 && ss0.week.length === 7 && ss0.today.order.length === 0, '스스로 한 걸음: 기본 미션 4개, 7일 도장판');
  ok((await parent(`/ss/kid/${k2}`)).status === 403, '다른 아이의 기록은 못 봄');
  const ids = ss0.missions.map(m => m.id);
  ok((await parent(`/ss/kid/${k1}`, { method: 'POST', body: { act: 'order', order: [ids[1], ids[0], 9999] } })).status === 200 && (await parent(`/ss/kid/${k1}`)).data.today.order.join() === [ids[1], ids[0]].join(), '순서 정하기 (없는 미션은 버림)');
  ok((await parent(`/ss/kid/${k1}`, { method: 'POST', body: { act: 'promise', idx: 9 } })).status === 400, '없는 약속은 거절');
  await parent(`/ss/kid/${k1}`, { method: 'POST', body: { act: 'promise', idx: 1 } });
  const d1 = (await parent(`/ss/kid/${k1}`, { method: 'POST', body: { act: 'done', mid: ids[1], sec: 600 } })).data;   // 숙제 20분 목표, 10분에 끝
  ok(d1.inTime === true && d1.sticker === false, '시간 안에 해냄 (아직 다 끝나지 않아 스티커 없음)');
  const d2 = (await parent(`/ss/kid/${k1}`, { method: 'POST', body: { act: 'done', mid: ids[0], sec: 400 } })).data;   // 가방 5분 목표, 6분 40초
  ok(d2.inTime === false && d2.sticker === true, '조금 늦게 해냄, 정한 일을 모두 끝내면 스티커');
  ok((await parent(`/kid/${k1}`)).data.done.mission === true && (await parent(`/kid/${k1}`)).data.stickers === 3, '아이 화면에 미션 완료 표시, 스티커 +1');
  ok((await parent(`/ss/kid/${k1}`, { method: 'POST', body: { act: 'done', mid: ids[0], sec: 100 } })).data.sticker === false, '미션 스티커는 하루 한 번');
  ok((await parent(`/ss/stamp/${k1}`, { method: 'POST', body: { mid: ids[2] } })).status === 400, '아직 안 한 일에는 도장 못 찍음');
  ok((await parent(`/ss/stamp/${k1}`, { method: 'POST', body: { mid: ids[1] } })).data.on === true && (await parent(`/ss/stamp/${k1}`, { method: 'POST', body: { mid: ids[1] } })).data.on === false, '보호자 도장 찍기·빼기');
  await parent(`/ss/stamp/${k1}`, { method: 'POST', body: { mid: ids[1] } });
  await parent(`/ss/stamp/${k1}`, { method: 'POST', body: { promiseKept: true } });
  const ss1 = (await parent(`/ss/kid/${k1}`)).data;
  ok(ss1.today.promiseKept === true && ss1.today.stamps[ids[1]] === true && ss1.week[6].promise === true && ss1.week[6].done === 2, '약속 지켰어요 표시와 이번 주 도장판');
  ok((await parent('/ss/summary')).status === 403 && (await parent('/ss/missions', { method: 'POST', body: { title: 'x', min: 5 } })).status === 403, '성과 집계·미션 관리는 보호자 불가');
  ok((await teacher('/ss/missions', { method: 'POST', body: { title: 'x', min: 5 } })).status === 403, '미션 추가·빼기는 관리자만');
  const sum = (await teacher('/ss/summary')).data;
  ok(sum.summary.kids === 1 && sum.summary.doneRate === 100 && sum.summary.inTimeRate === 100 && sum.summary.promiseRate === 100 && sum.summary.stamps === 1 && sum.kids.length === 2, '선생님 성과 집계 (완료 100%, 시간 안 100% — 다시 해낸 기록이 덮어씀, 약속 100%)');
  ok((await admin('/ss/missions', { method: 'POST', body: { title: '신발 정리하기', min: 3, icon: '👟' } })).status === 200 && (await admin('/ss/missions', { method: 'POST', body: { title: '다섯째', min: 3 } })).status === 200 && (await admin('/ss/missions', { method: 'POST', body: { title: '여섯째 넘김', min: 3 } })).status === 400, '미션은 최대 6개');
  ok((await admin('/ss/missions', { method: 'POST', body: { title: '시간 없음', min: 0 } })).status === 400, '목표 시간 범위 확인');
  const m5 = (await admin('/ss/summary')).data.missions;
  ok((await admin(`/ss/missions/${m5[5].id}`, { method: 'DELETE', body: {} })).status === 200 && (await admin('/ss/summary')).data.missions.length === 5, '미션 빼기');

  const pid = (await teacher('/programs', { method: 'POST', body: { title: '생활 경제', capacity: 1, schedule: '토 10시' } })).data.id;
  ok(pid, '프로그램 만들기');
  const ap = (await parent(`/programs/${pid}/apply`, { method: 'POST', body: { child_id: k1 } })).data;
  ok(ap.status === 'pending', '수강신청 (확인 중)');
  ok((await parent(`/programs/${pid}/apply`, { method: 'POST', body: { child_id: k2 } })).status === 403, '다른 아이로는 신청 못 함');
  const en = (await teacher(`/programs/${pid}/enrollments`)).data;
  ok((await teacher(`/enrollments/${en[0].id}`, { method: 'PATCH', body: { status: 'approved' } })).status === 200, '신청 승인');
  ok((await parent(`/programs/${pid}/rate`, { method: 'POST', body: { score: 3 } })).status === 200, '만족도 응답');
  const progs = (await parent('/programs')).data;
  ok(progs[0].mine[0].status === 'approved' && progs[0].myRating === 3, '보호자 화면에 승인·만족도 표시');
  await teacher('/attendance', { method: 'PUT', body: { date: today, child_id: k1, program_id: pid, status: '출석' } });

  const jpg = 'data:image/jpeg;base64,' + Buffer.concat([Buffer.from([0xFF, 0xD8, 0xFF, 0xE0]), Buffer.alloc(300 * 1024)]).toString('base64');
  const put = (who, data) => who(`/programs/${pid}/poster`, { method: 'PUT', body: { data } });
  ok((await put(parent, jpg)).status === 403 && (await put(stranger, jpg)).status === 401, '포스터는 선생님만 올림');
  ok((await put(teacher, jpg)).status === 200, '포스터 올리기 (100kb 넘는 그림)');
  ok((await put(teacher, 'data:image/svg+xml;base64,PHN2Zy8+')).status === 400 && (await put(teacher, 'data:image/jpeg;base64,PHN2Zy8+')).status === 400, '그림이 아닌 파일은 거절');
  ok((await put(teacher, 'data:image/jpeg;base64,/9j/' + 'A'.repeat(2900000))).status === 400, '너무 큰 포스터는 거절');
  ok((await parent('/programs')).data[0].poster && (await parent(`/programs/${pid}/poster`)).status === 200, '보호자가 포스터 보기');
  ok((await stranger(`/programs/${pid}/poster`)).status === 401, '로그인 없이 포스터 못 봄');
  ok((await teacher('/programs', { method: 'POST', body: { title: 'x', capacity: 1, description: 'a'.repeat(200 * 1024) } })).status === 413, '다른 요청은 여전히 100kb 제한');
  ok((await teacher(`/programs/${pid}/poster`, { method: 'DELETE', body: {} })).status === 200 && (await parent(`/programs/${pid}/poster`)).status === 404, '포스터 빼기');

  ok((await teacher('/notices', { method: 'POST', body: { kind: '중요', title: '휴관 안내', body: '금요일 휴관' } })).status === 200, '공지 올리기');
  ok((await parent('/notices', { method: 'POST', body: { title: 'x' } })).status === 403, '보호자는 공지 못 올림');
  ok((await parent('/posts', { method: 'POST', body: { topic: '학교생활', title: '질문', body: '<script>alert(1)</script>' } })).status === 200, '이야기방 글쓰기');
  const posts = (await teacher('/posts')).data;
  ok(posts[0].author === '해바라기', '글쓴이는 닉네임으로 보임');
  await teacher(`/posts/${posts[0].id}/comments`, { method: 'POST', body: { body: '좋은 질문이에요' } });
  ok((await parent(`/posts/${posts[0].id}/comments`)).data[0].author === '선생님 선생님', '선생님 댓글 표시');
  await teacher(`/posts/${posts[0].id}/report`, { method: 'POST', body: {} });
  const mod = (await teacher('/moderation')).data;
  ok(mod.length === 1, '신고 접수');
  await teacher(`/moderation/${mod[0].id}`, { method: 'POST', body: { action: 'hide' } });
  ok((await parent('/posts')).data.length === 0, '숨긴 글은 보호자에게 안 보임');

  ok((await parent('/consults', { method: 'POST', body: { child_id: k1, topic: '학습', message: '평일 오후' } })).status === 200, '상담 신청');
  ok((await teacher('/consults')).data.length === 1, '선생님이 상담 신청 확인');

  const rep = (await teacher(`/reports?period=${today.slice(0, 7)}`)).data;
  ok(rep.summary.unique === 1 && rep.summary.visits === 2 && rep.summary.rate === 67 && rep.byProgram.length === 2, '월간 보고서 계산 (실인원 1, 연인원 2, 출석률 67%)');
  ok(rep.summary.satisfied === 100, '만족 응답 비율');
  const csv = await teacher(`/reports.csv?period=${today.slice(0, 4)}`);
  ok(csv.status === 200 && typeof csv.data === 'string' && csv.data.includes('실인원') && csv.data.includes('생활 경제'), '연간 CSV 내려받기 (엑셀용)');
  ok((await parent(`/reports?period=${today.slice(0, 7)}`)).status === 403, '보호자는 보고서 못 봄');

  ok((await stranger('/login', { method: 'POST', headers: {}, body: undefined })).status === 415, 'JSON이 아닌 요청 거절');
  ok((await parent('/logout', { method: 'POST', body: {} })).status === 200 && (await parent('/children')).status === 401, '로그아웃');
} catch (e) {
  fail++; console.error(e);
} finally {
  server.close();
  console.log(`\n점검 결과: 통과 ${pass}개, 실패 ${fail}개`);
  try { fs.rmSync(dir, { recursive: true, force: true }); } catch { /* Windows 파일 잠금 */ }
  process.exit(fail ? 1 : 0);
}
