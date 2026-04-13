// PART 6. 완성 프로젝트: 미니 블로그 API
// MVC 패턴 | JWT 인증 | SQLite | 이미지 업로드 | Swagger

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');

const { initDB } = require('./db');
const authRouter = require('./routes/auth');
const postsRouter = require('./routes/posts');
const commentsRouter = require('./routes/comments');

const app = express();

// ──────────────────────────────────────────
// 미들웨어
// ──────────────────────────────────────────
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use(rateLimit({ windowMs: 60 * 1000, max: 100 }));

// 요청 로거
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// ──────────────────────────────────────────
// Swagger 문서
// ──────────────────────────────────────────
const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: '3.0.0',
    info: {
      title: '미니 블로그 API',
      version: '1.0.0',
      description: '초보 개발자를 위한 Node.js 한 권으로 끝내기 — PART 6 프로젝트',
    },
    components: {
      securitySchemes: {
        bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      },
    },
  },
  apis: ['./routes/*.js'],
});
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// ──────────────────────────────────────────
// 라우터
// ──────────────────────────────────────────
app.use('/auth', authRouter);
app.use('/posts', postsRouter);
app.use('/posts', commentsRouter);

// 헬스 체크
app.get('/health', (req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

// ──────────────────────────────────────────
// 에러 핸들러
// ──────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ error: '파일 크기가 너무 큽니다. (최대 5MB)' });
  }
  res.status(500).json({ error: '서버 내부 오류' });
});

// ──────────────────────────────────────────
// 서버 시작
// ──────────────────────────────────────────
const PORT = process.env.PORT || 3002;

initDB();

app.listen(PORT, () => {
  console.log(`✅ 미니 블로그 API 실행 중: http://localhost:${PORT}`);
  console.log(`📄 Swagger 문서: http://localhost:${PORT}/api-docs`);
});
