/**
 * @swagger
 * tags:
 *   name: Posts
 *   description: 게시글 CRUD
 */
const router = require('express').Router();
const path = require('path');
const multer = require('multer');
const { db } = require('../db');
const { authenticate } = require('../middleware/auth');

// ──────────────────────────────────────────
// multer 설정 (이미지 업로드)
// ──────────────────────────────────────────
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '../uploads')),
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, unique + path.extname(file.originalname));
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('이미지 파일만 업로드 가능합니다.'));
  },
});

// ──────────────────────────────────────────
// 라우트
// ──────────────────────────────────────────

/**
 * @swagger
 * /posts:
 *   get:
 *     summary: 게시글 목록 조회
 *     tags: [Posts]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10 }
 *     responses:
 *       200: { description: 게시글 목록 }
 */
router.get('/', (req, res) => {
  const page  = Math.max(1, parseInt(req.query.page)  || 1);
  const limit = Math.min(50, parseInt(req.query.limit) || 10);
  const offset = (page - 1) * limit;

  const total = db.prepare('SELECT COUNT(*) as cnt FROM posts').get().cnt;
  const posts = db.prepare(`
    SELECT p.id, p.title, p.content, p.image_url, p.created_at,
           u.name as author_name, u.id as author_id
    FROM posts p
    JOIN users u ON p.author_id = u.id
    ORDER BY p.created_at DESC
    LIMIT ? OFFSET ?
  `).all(limit, offset);

  res.json({
    total,
    page,
    totalPages: Math.ceil(total / limit),
    posts,
  });
});

/**
 * @swagger
 * /posts/{id}:
 *   get:
 *     summary: 게시글 단일 조회 (댓글 포함)
 *     tags: [Posts]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: 게시글 + 댓글 목록 }
 *       404: { description: 없는 게시글 }
 */
router.get('/:id', (req, res) => {
  const post = db.prepare(`
    SELECT p.id, p.title, p.content, p.image_url, p.created_at, p.updated_at,
           u.name as author_name, u.id as author_id
    FROM posts p
    JOIN users u ON p.author_id = u.id
    WHERE p.id = ?
  `).get(req.params.id);

  if (!post) return res.status(404).json({ error: '게시글을 찾을 수 없습니다.' });

  const comments = db.prepare(`
    SELECT c.id, c.content, c.created_at, u.name as author_name, u.id as author_id
    FROM comments c
    JOIN users u ON c.author_id = u.id
    WHERE c.post_id = ?
    ORDER BY c.created_at ASC
  `).all(post.id);

  res.json({ ...post, comments });
});

/**
 * @swagger
 * /posts:
 *   post:
 *     summary: 게시글 작성 (인증 필요)
 *     tags: [Posts]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, content]
 *             properties:
 *               title:   { type: string }
 *               content: { type: string }
 *     responses:
 *       201: { description: 게시글 생성 성공 }
 *       401: { description: 인증 필요 }
 */
router.post('/', authenticate, (req, res) => {
  const { title, content } = req.body;
  if (!title?.trim() || !content?.trim()) {
    return res.status(400).json({ error: 'title과 content는 필수입니다.' });
  }

  const result = db.prepare(
    'INSERT INTO posts (title, content, author_id) VALUES (?, ?, ?)'
  ).run(title.trim(), content.trim(), req.userId);

  const post = db.prepare('SELECT * FROM posts WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(post);
});

/**
 * @swagger
 * /posts/{id}:
 *   put:
 *     summary: 게시글 수정 (작성자 본인만)
 *     tags: [Posts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: 수정 성공 }
 *       403: { description: 권한 없음 }
 */
router.put('/:id', authenticate, (req, res) => {
  const post = db.prepare('SELECT * FROM posts WHERE id = ?').get(req.params.id);
  if (!post) return res.status(404).json({ error: '게시글을 찾을 수 없습니다.' });
  if (post.author_id !== req.userId) return res.status(403).json({ error: '수정 권한이 없습니다.' });

  const { title, content } = req.body;
  db.prepare(`
    UPDATE posts SET
      title      = COALESCE(?, title),
      content    = COALESCE(?, content),
      updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).run(title?.trim() ?? null, content?.trim() ?? null, req.params.id);

  res.json(db.prepare('SELECT * FROM posts WHERE id = ?').get(req.params.id));
});

/**
 * @swagger
 * /posts/{id}:
 *   delete:
 *     summary: 게시글 삭제 (작성자 본인만)
 *     tags: [Posts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       204: { description: 삭제 성공 }
 *       403: { description: 권한 없음 }
 */
router.delete('/:id', authenticate, (req, res) => {
  const post = db.prepare('SELECT * FROM posts WHERE id = ?').get(req.params.id);
  if (!post) return res.status(404).json({ error: '게시글을 찾을 수 없습니다.' });
  if (post.author_id !== req.userId) return res.status(403).json({ error: '삭제 권한이 없습니다.' });

  db.prepare('DELETE FROM posts WHERE id = ?').run(req.params.id);
  res.status(204).send();
});

/**
 * @swagger
 * /posts/{id}/image:
 *   post:
 *     summary: 게시글 이미지 업로드 (작성자 본인만)
 *     tags: [Posts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               image: { type: string, format: binary }
 *     responses:
 *       200: { description: 업로드 성공, imageUrl 반환 }
 */
router.post('/:id/image', authenticate, upload.single('image'), (req, res) => {
  const post = db.prepare('SELECT * FROM posts WHERE id = ?').get(req.params.id);
  if (!post) return res.status(404).json({ error: '게시글을 찾을 수 없습니다.' });
  if (post.author_id !== req.userId) return res.status(403).json({ error: '권한이 없습니다.' });
  if (!req.file) return res.status(400).json({ error: '이미지 파일을 첨부해주세요.' });

  const imageUrl = `/uploads/${req.file.filename}`;
  db.prepare('UPDATE posts SET image_url = ? WHERE id = ?').run(imageUrl, req.params.id);
  res.json({ imageUrl });
});

module.exports = router;
