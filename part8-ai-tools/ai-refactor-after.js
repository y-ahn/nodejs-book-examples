// AI 리팩토링 후 — 개선된 코드
// (위 before.js 를 AI에게 리팩토링 요청한 결과)

require('dotenv').config();
const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const fs = require('fs/promises');

const app = express();
app.use(express.json());

const USERS_FILE = './users.json';
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';

// ✅ 헬퍼: 유저 목록 불러오기
async function loadUsers() {
  try {
    const data = await fs.readFile(USERS_FILE, 'utf8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

// ✅ 헬퍼: 유저 목록 저장
async function saveUsers(users) {
  await fs.writeFile(USERS_FILE, JSON.stringify(users, null, 2), 'utf8');
}

// ✅ GET /users/:id — async/await, 적절한 상태코드
app.get('/users/:id', async (req, res) => {
  try {
    const users = await loadUsers();
    const user = users.find(u => u.id === Number(req.params.id));

    if (!user) return res.status(404).json({ error: '사용자를 찾을 수 없습니다.' });

    // 비밀번호 필드 제외 후 반환
    const { password, ...safeUser } = user;
    res.json(safeUser);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '서버 오류' });
  }
});

// ✅ POST /login — 입력 검증, bcrypt, JWT
app.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'email과 password는 필수입니다.' });
    }

    const users = await loadUsers();
    const user = users.find(u => u.email === email);
    if (!user) return res.status(401).json({ error: '이메일 또는 비밀번호가 틀렸습니다.' });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ error: '이메일 또는 비밀번호가 틀렸습니다.' });

    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ message: '로그인 성공', token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '서버 오류' });
  }
});

// ✅ DELETE /users/:id — 비동기, 명확한 응답
app.delete('/users/:id', async (req, res) => {
  try {
    const users = await loadUsers();
    const targetId = Number(req.params.id);
    const index = users.findIndex(u => u.id === targetId);

    if (index === -1) return res.status(404).json({ error: '사용자를 찾을 수 없습니다.' });

    users.splice(index, 1);
    await saveUsers(users);
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '서버 오류' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`✅ 서버 실행: http://localhost:${PORT}`));
