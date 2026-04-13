/**
 * @swagger
 * tags:
 *   name: Comments
 *   description: 댓글 CRUD
 */
const router = require('express').Router();
const { db } = require('../db');
const { authenticate } = require('../middleware/auth');

/**
 * @swagger
 * /posts/{postId}/comments:
 *   post:
 *     summary: 댓글 작성 (인증 필요)
 *     tags: [Comments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: postId
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [content]
 *             properties:
 *               content: { type: string }
 *     responses:
 *       201: { description: 댓글 작성 성공 }
 *       404: { description: 게시글 없음 }
 */
router.post('/:postId/comments', authenticate, (req, res) => {
  const post = db.prepare('SELECT id FROM posts WHERE id = ?').get(req.params.postId);
  if (!post) return res.status(404).json({ error: '게시글을 찾을 수 없습니다.' });

  const { content } = req.body;
  if (!content?.trim()) return res.status(400).json({ error: '댓글 내용은 필수입니다.' });

  const result = db.prepare(
    'INSERT INTO comments (content, post_id, author_id) VALUES (?, ?, ?)'
  ).run(content.trim(), req.params.postId, req.userId);

  const comment = db.prepare(`
    SELECT c.id, c.content, c.created_at, u.name as author_name
    FROM comments c JOIN users u ON c.author_id = u.id
    WHERE c.id = ?
  `).get(result.lastInsertRowid);

  res.status(201).json(comment);
});

/**
 * @swagger
 * /posts/{postId}/comments/{commentId}:
 *   delete:
 *     summary: 댓글 삭제 (작성자 본인만)
 *     tags: [Comments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: postId
 *         required: true
 *         schema: { type: integer }
 *       - in: path
 *         name: commentId
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       204: { description: 삭제 성공 }
 *       403: { description: 권한 없음 }
 */
router.delete('/:postId/comments/:commentId', authenticate, (req, res) => {
  const comment = db.prepare('SELECT * FROM comments WHERE id = ?').get(req.params.commentId);
  if (!comment) return res.status(404).json({ error: '댓글을 찾을 수 없습니다.' });
  if (comment.author_id !== req.userId) return res.status(403).json({ error: '삭제 권한이 없습니다.' });

  db.prepare('DELETE FROM comments WHERE id = ?').run(req.params.commentId);
  res.status(204).send();
});

module.exports = router;
