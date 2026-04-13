// 개발 환경 확인 스크립트
// node check-env.js 로 실행하세요.

const os = require('os');

console.log('=== 개발 환경 확인 ===\n');
console.log(`Node.js 버전: ${process.version}`);
console.log(`npm 버전: (터미널에서 "npm -v" 로 확인)`);
console.log(`운영체제: ${os.type()} ${os.release()}`);
console.log(`CPU 아키텍처: ${os.arch()}`);
console.log(`홈 디렉토리: ${os.homedir()}`);
console.log(`여유 메모리: ${Math.round(os.freemem() / 1024 / 1024)} MB`);

const nodeVersion = parseInt(process.version.slice(1));
if (nodeVersion >= 20) {
  console.log('\n✅ Node.js 버전이 적합합니다 (v20 LTS 이상)');
} else {
  console.log('\n⚠️  Node.js v20 LTS 이상을 권장합니다. nodejs.org 에서 업데이트해주세요.');
}
