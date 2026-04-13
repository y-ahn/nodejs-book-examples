// ✅ 미니 실습: Hello World 서버
// Node.js 내장 http 모듈만으로 서버를 만들어봅니다.

const http = require('http');

const server = http.createServer((req, res) => {
  // 요청 URL에 따라 다른 응답 보내기
  if (req.url === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end('<h1>안녕하세요! Node.js 서버입니다 🎉</h1><p><a href="/about">소개 페이지</a></p>');
  } else if (req.url === '/about') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end('<h1>초보 개발자를 위한 Node.js 한 권으로 끝내기</h1><p><a href="/">홈으로</a></p>');
  } else {
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end('<h1>404 - 페이지를 찾을 수 없습니다</h1>');
  }
});

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
  console.log(`✅ 서버 실행 중: http://localhost:${PORT}`);
  console.log('종료하려면 Ctrl+C 를 누르세요.');
});
