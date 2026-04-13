// PART 4. SQLite + Express Todo API
// better-sqlite3를 사용한 동기식 DB 연동

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const Database = require('better-sqlite3');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

// ──────────────────────────────────────────
// DB 초기화
// ──────────────────────────────────────────
const db = new Database(path.join(__dirname, 'todos.db'));

// 테이블 생성 (없으면 만들기)
db.exec(`
  CREATE TABLE IF NOT EXISTS todos (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    title     TEXT    NOT NULL,
    completed INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

console.log('✅ SQLite DB 연결 완료 (todos.db)');

// ──────────────────────────────────────────
// Prepared Statements
// ──────────────────────────────────────────
const stmts = {
  findAll:    db.prepare('SELECT * FROM todos ORDER BY created_at DESC'),
  findById:   db.prepare('SELECT * FROM todos WHERE id = ?'),
  insert:     db.prepare('INSERT INTO todos (title) VALUES (?)'),
  update:     db.prepare('UPDATE todos SET title = COALESCE(?, title), completed = COALESCE(?, completed), updated_at = CURRENT_TIMESTAMP WHERE id = ?'),
  deleteById: db.prepare('DELETE FROM todos WHERE id = ?'),
};

// ──────────────────────────────────────────
// 라우트
// ──────────────────────────────────────────
app.get('/todos', (req, res) => {
  const todos = stmts.findAll.all();
  res.json({ count: todos.length, todos });
});

app.get('/todos/:id', (req, res) => {
  const todo = stmts.findById.get(req.params.id);
  if (!todo) return res.status(404).json({ error: '할 일을 찾을 수 없습니다.' });
  res.json(todo);
});

app.post('/todos', (req, res) => {
  const { title } = req.body;
  if (!title?.trim()) return res.status(400).json({ error: 'title은 필수입니다.' });

  const result = stmts.insert.run(title.trim());
  const todo = stmts.findById.get(result.lastInsertRowid);
  res.status(201).json(todo);
});

app.put('/todos/:id', (req, res) => {
  const todo = stmts.findById.get(req.params.id);
  if (!todo) return res.status(404).json({ error: '할 일을 찾을 수 없습니다.' });

  const { title, completed } = req.body;
  stmts.update.run(
    title?.trim() ?? null,
    completed !== undefined ? (completed ? 1 : 0) : null,
    req.params.id
  );

  res.json(stmts.findById.get(req.params.id));
});

app.delete('/todos/:id', (req, res) => {
  const result = stmts.deleteById.run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: '할 일을 찾을 수 없습니다.' });
  res.status(204).send();
});

// ──────────────────────────────────────────
// 서버 시작
// ──────────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Todo API (SQLite) 실행 중: http://localhost:${PORT}`);
});

// 프로세스 종료 시 DB 닫기
process.on('exit', () => db.close());
process.on('SIGINT', () => { db.close(); process.exit(); });
