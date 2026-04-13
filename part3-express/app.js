// ✅ 미니 프로젝트: 간단한 할 일(Todo) API
// Express.js 기반 REST API — 메모리 저장 방식

const express = require('express');
const cors = require('cors');

const app = express();

// ──────────────────────────────────────────
// 미들웨어
// ──────────────────────────────────────────
app.use(cors());
app.use(express.json());

// 요청 로깅 미들웨어
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// ──────────────────────────────────────────
// 인메모리 데이터 저장소
// (PART 4에서 DB로 교체 예정)
// ──────────────────────────────────────────
let todos = [];
let nextId = 1;

// ──────────────────────────────────────────
// 라우트
// ──────────────────────────────────────────

// GET /todos — 전체 목록 조회
app.get('/todos', (req, res) => {
  const { completed } = req.query;
  let result = todos;

  // 완료 여부로 필터링
  if (completed !== undefined) {
    result = todos.filter(t => t.completed === (completed === 'true'));
  }

  res.json({ count: result.length, todos: result });
});

// GET /todos/:id — 단일 조회
app.get('/todos/:id', (req, res) => {
  const todo = todos.find(t => t.id === Number(req.params.id));
  if (!todo) return res.status(404).json({ error: '할 일을 찾을 수 없습니다.' });
  res.json(todo);
});

// POST /todos — 새 할 일 추가
app.post('/todos', (req, res) => {
  const { title } = req.body;

  if (!title || title.trim() === '') {
    return res.status(400).json({ error: '제목(title)은 필수입니다.' });
  }

  const todo = {
    id: nextId++,
    title: title.trim(),
    completed: false,
    createdAt: new Date().toISOString(),
  };

  todos.push(todo);
  res.status(201).json(todo);
});

// PUT /todos/:id — 할 일 수정
app.put('/todos/:id', (req, res) => {
  const index = todos.findIndex(t => t.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ error: '할 일을 찾을 수 없습니다.' });

  const { title, completed } = req.body;
  if (title !== undefined) todos[index].title = title.trim();
  if (completed !== undefined) todos[index].completed = Boolean(completed);
  todos[index].updatedAt = new Date().toISOString();

  res.json(todos[index]);
});

// DELETE /todos/:id — 할 일 삭제
app.delete('/todos/:id', (req, res) => {
  const index = todos.findIndex(t => t.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ error: '할 일을 찾을 수 없습니다.' });

  todos.splice(index, 1);
  res.status(204).send();
});

// ──────────────────────────────────────────
// 에러 핸들러
// ──────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: '서버 내부 오류가 발생했습니다.' });
});

// ──────────────────────────────────────────
// 서버 시작
// ──────────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Todo API 서버 실행 중: http://localhost:${PORT}`);
  console.log('\n📋 사용 가능한 엔드포인트:');
  console.log('  GET    /todos');
  console.log('  GET    /todos/:id');
  console.log('  POST   /todos');
  console.log('  PUT    /todos/:id');
  console.log('  DELETE /todos/:id');
});
