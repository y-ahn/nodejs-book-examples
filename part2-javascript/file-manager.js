// ✅ 미니 실습: 파일 읽고 쓰는 프로그램
// 간단한 메모 파일 관리자

const fs = require('fs');
const path = require('path');

const MEMO_FILE = path.join(__dirname, 'memos.json');

// 메모 불러오기
async function loadMemos() {
  try {
    const data = await fs.promises.readFile(MEMO_FILE, 'utf8');
    return JSON.parse(data);
  } catch {
    return []; // 파일 없으면 빈 배열 반환
  }
}

// 메모 저장하기
async function saveMemos(memos) {
  await fs.promises.writeFile(MEMO_FILE, JSON.stringify(memos, null, 2), 'utf8');
}

// 메모 추가
async function addMemo(content) {
  const memos = await loadMemos();
  const newMemo = {
    id: Date.now(),
    content,
    createdAt: new Date().toISOString(),
  };
  memos.push(newMemo);
  await saveMemos(memos);
  console.log(`✅ 메모 추가됨: "${content}"`);
  return newMemo;
}

// 메모 목록 출력
async function listMemos() {
  const memos = await loadMemos();
  if (memos.length === 0) {
    console.log('📭 메모가 없습니다.');
    return;
  }
  console.log(`\n📝 메모 목록 (총 ${memos.length}개)`);
  console.log('─'.repeat(40));
  memos.forEach((m, i) => {
    console.log(`${i + 1}. [${m.id}] ${m.content}`);
    console.log(`   작성일: ${new Date(m.createdAt).toLocaleString('ko-KR')}`);
  });
}

// 메모 삭제
async function deleteMemo(id) {
  const memos = await loadMemos();
  const filtered = memos.filter(m => m.id !== Number(id));
  if (filtered.length === memos.length) {
    console.log(`❌ ID ${id}에 해당하는 메모가 없습니다.`);
    return;
  }
  await saveMemos(filtered);
  console.log(`🗑️  메모 삭제됨 (ID: ${id})`);
}

// ──────────────────────────────────────────
// 실행 예제
// ──────────────────────────────────────────
async function main() {
  console.log('=== 파일 기반 메모 관리자 ===\n');

  await addMemo('Node.js 공부하기');
  await addMemo('Express 서버 만들기');
  await addMemo('MongoDB 연동 실습');

  await listMemos();

  const memos = await loadMemos();
  if (memos.length > 0) {
    await deleteMemo(memos[0].id);
    console.log('\n삭제 후:');
    await listMemos();
  }
}

main().catch(console.error);
