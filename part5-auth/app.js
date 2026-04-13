// ✅ 미니 프로젝트: 회원가입/로그인 API (JWT)

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Database = require('better-sqlite3');
const path = require('path');

const app = express();

// ──────────────────────────────────────────
// 보안 미들웨어
// ──────────────────────────────────────────
app.use(helmet());
app.use(cors());
app.use(express.json());

// Rate Limiting — 1분에 20회 제한
const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  message: { error: '요청이 너무 많습니다. 잠시 후 다시 시도해주세요.' },
});
app.use('/auth', limiter);

// ──────────────────────────────────────────
// DB 초기화
// ──────────────────────────────────────────
const db = new Database(path.join(__dirname, 'users.db'));
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    email      TEXT    UNIQUE NOT NULL,
    password   TEXT    NOT NULL,
    name       TEXT    NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

const stmts = {
  findByEmail: db.prepare('SELECT * FROM users WHERE email = ?'),
  findById:    db.prepare('SELECT id, email, name, created_at FROM users WHERE id = ?'),
  insert:      db.prepare('INSERT INTO users (email, password, name) VALUES (?, ?, ?)'),
};

// ──────────────────────────────────────────
// JWT 헬퍼
// ──────────────────────────────────────────
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-in-production';

function signToken(userId) {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: '7d' });
}

// ──────────────────────────────────────────
// 인증 미들웨어
// ──────────────────────────────────────────
function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: '인증 토큰이 없습니다.' });
  }

  try {
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch {
    res.status(401).json({ error: '유효하지 않은 토큰입니다.' });
  }
}

// ──────────────────────────────────────────
// 라우트
// ──────────────────────────────────────────

// POST /auth/signup — 회원가입
app.post('/auth/signup', async (req, res) => {
  try {
    const { email, password, name } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({ error: 'email, password, name은 필수입니다.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: '비밀번호는 6자 이상이어야 합니다.' });
    }

    // 이메일 중복 확인
    const existing = stmts.findByEmail.get(email);
    if (existing) return res.status(409).json({ error: '이미 사용 중인 이메일입니다.' });

    // 비밀번호 해싱
    const hashed = await bcrypt.hash(password, 10);
    const result = stmts.insert.run(email, hashed, name);

    const token = signToken(result.lastInsertRowid);
    res.status(201).json({ message: '회원가입 완료', token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '서버 오류' });
  }
});

// POST /auth/login — 로그인
app.post('/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'email과 password는 필수입니다.' });
    }

    const user = stmts.findByEmail.get(email);
    if (!user) return res.status(401).json({ error: '이메일 또는 비밀번호가 틀렸습니다.' });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ error: '이메일 또는 비밀번호가 틀렸습니다.' });

    const token = signToken(user.id);
    res.json({ message: '로그인 성공', token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '서버 오류' });
  }
});

// GET /profile — 내 정보 조회 (인증 필요)
app.get('/profile', authenticate, (req, res) => {
  const user = stmts.findById.get(req.userId);
  if (!user) return res.status(404).json({ error: '사용자를 찾을 수 없습니다.' });
  res.json(user);
});

// ──────────────────────────────────────────
// 에러 핸들러
// ──────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: '서버 내부 오류' });
});

// ──────────────────────────────────────────
// 서버 시작
// ──────────────────────────────────────────
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`✅ Auth API 서버 실행 중: http://localhost:${PORT}`);
  console.log('\n📋 엔드포인트:');
  console.log('  POST /auth/signup  — 회원가입');
  console.log('  POST /auth/login   — 로그인');
  console.log('  GET  /profile      — 내 정보 (Bearer 토큰 필요)');
});

process.on('exit', () => db.close());
process.on('SIGINT', () => { db.close(); process.exit(); });
