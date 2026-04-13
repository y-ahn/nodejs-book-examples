// PART 2. 비동기 프로그래밍 완전 정복
// 콜백 → Promise → async/await 비교 예제

const fs = require('fs');
const path = require('path');

// ──────────────────────────────────────────
// 1단계: 콜백 방식
// ──────────────────────────────────────────
function readWithCallback(filePath, callback) {
  fs.readFile(filePath, 'utf8', (err, data) => {
    if (err) return callback(err, null);
    callback(null, data);
  });
}

// ──────────────────────────────────────────
// 2단계: Promise 방식
// ──────────────────────────────────────────
function readWithPromise(filePath) {
  return new Promise((resolve, reject) => {
    fs.readFile(filePath, 'utf8', (err, data) => {
      if (err) reject(err);
      else resolve(data);
    });
  });
}

// ──────────────────────────────────────────
// 3단계: async/await 방식 (권장)
// ──────────────────────────────────────────
async function readWithAsync(filePath) {
  const data = await fs.promises.readFile(filePath, 'utf8');
  return data;
}

// ──────────────────────────────────────────
// 실행 예제
// ──────────────────────────────────────────
async function main() {
  const sampleFile = path.join(__dirname, 'sample.txt');

  // 샘플 파일 생성
  await fs.promises.writeFile(sampleFile, '안녕하세요! Node.js 파일 입출력 예제입니다.\n두 번째 줄입니다.');

  console.log('=== 1. 콜백 방식 ===');
  readWithCallback(sampleFile, (err, data) => {
    if (err) return console.error(err);
    console.log(data);
  });

  console.log('\n=== 2. Promise 방식 ===');
  readWithPromise(sampleFile)
    .then(data => console.log(data))
    .catch(err => console.error(err));

  console.log('\n=== 3. async/await 방식 ===');
  try {
    const data = await readWithAsync(sampleFile);
    console.log(data);
  } catch (err) {
    console.error(err);
  }

  // 샘플 파일 삭제
  await fs.promises.unlink(sampleFile);
}

main();
