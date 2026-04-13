// AI 리팩토링 전 — 개선이 필요한 코드 예시
// 이 코드를 AI에게 주고 리팩토링을 요청해보세요.

const express = require('express');
const app = express();
app.use(express.json());

const fs = require('fs');

// ❌ 문제점 1: 콜백 중첩 (콜백 지옥)
app.get('/users/:id', function(req, res) {
  fs.readFile('./users.json', 'utf8', function(err, data) {
    if (err) {
      console.log(err);
      res.send('error');
      return;
    }
    var users = JSON.parse(data);
    var user = null;
    for (var i = 0; i < users.length; i++) {
      if (users[i].id == req.params.id) {
        user = users[i];
      }
    }
    if (user == null) {
      res.send('not found');
    } else {
      res.send(user);
    }
  });
});

// ❌ 문제점 2: 입력값 검증 없음, SQL 인젝션 위험
app.post('/login', function(req, res) {
  var email = req.body.email;
  var password = req.body.password;
  // 비밀번호를 평문으로 비교 (절대 하면 안 됨)
  if (email == 'admin@test.com' && password == '1234') {
    res.send({ token: 'hardcoded-token-123' }); // ❌ 하드코딩된 토큰
  } else {
    res.send({ error: 'fail' }); // ❌ 상태코드 누락
  }
});

// ❌ 문제점 3: 에러 처리 없음, var 사용, 중복 코드
app.delete('/users/:id', function(req, res) {
  var data = fs.readFileSync('./users.json', 'utf8'); // ❌ 동기 파일 읽기
  var users = JSON.parse(data);
  var newUsers = [];
  for (var i = 0; i < users.length; i++) {
    if (users[i].id != req.params.id) {
      newUsers.push(users[i]);
    }
  }
  fs.writeFileSync('./users.json', JSON.stringify(newUsers)); // ❌ 동기 파일 쓰기
  res.send('ok'); // ❌ 응답 형식 비일관
});

app.listen(3000);
