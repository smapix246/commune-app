const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const { getDB } = require('../db');
const { authMiddleware } = require('../middleware/authMiddleware');

router.get('/', authMiddleware, (req, res) => {
  const db = getDB();
  const posts = db.prepare(`
    SELECT p.id, p.user_id, p.content, p.image_url, p.created_at,
      u.username, u.avatar,
      (SELECT COUNT(*) FROM likes WHERE post_id = p.id) as likes_count,
      (SELECT COUNT(*) FROM comments WHERE post_id = p.id) as comments_count,
      (SELECT COUNT(*) FROM likes WHERE post_id = p.id AND user_id = ?) as liked_by_me
    FROM posts p JOIN users u ON p.user_id = u.id
    ORDER BY p.created_at DESC LIMIT 50
  `).all(req.user.id);
  res.json(posts);
});

router.post('/', authMiddleware, (req, res) => {
  const { content, image_url } = req.body;
  if (!content || content.trim() === '') return res.status(400).json({ error: 'Content is required' });
  const db = getDB();
  const id = uuidv4();
  db.prepare('INSERT INTO posts (id, user_id, content, image_url) VALUES (?, ?, ?, ?)').run(id, req.user.id, content.trim(), image_url || '');
  const post = db.prepare(`
    SELECT p.*, u.username, u.avatar, 0 as likes_count, 0 as comments_count, 0 as liked_by_me
    FROM posts p JOIN users u ON p.user_id = u.id WHERE p.id = ?
  `).get(id);
  res.status(201).json(post);
});

router.delete('/:id', authMiddleware, (req, res) => {
  const db = getDB();
  const post = db.prepare('SELECT * FROM posts WHERE id = ?').get(req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found' });
  if (post.user_id !== req.user.id) return res.status(403).json({ error: 'Not authorized' });
  db.prepare('DELETE FROM posts WHERE id = ?').run(req.params.id);
  res.json({ message: 'Post deleted' });
});

router.post('/:id/like', authMiddleware, (req, res) => {
  const db = getDB();
  const post = db.prepare('SELECT id FROM posts WHERE id = ?').get(req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found' });
  const existing = db.prepare('SELECT id FROM likes WHERE user_id = ? AND post_id = ?').get(req.user.id, req.params.id);
  if (existing) {
    db.prepare('DELETE FROM likes WHERE user_id = ? AND post_id = ?').run(req.user.id, req.params.id);
  } else {
    db.prepare('INSERT INTO likes (id, user_id, post_id) VALUES (?, ?, ?)').run(uuidv4(), req.user.id, req.params.id);
  }
  const count = db.prepare('SELECT COUNT(*) as c FROM likes WHERE post_id = ?').get(req.params.id).c;
  res.json({ liked: !existing, likes_count: count });
});

router.get('/:id/comments', authMiddleware, (req, res) => {
  const db = getDB();
  const comments = db.prepare(`
    SELECT c.*, u.username, u.avatar FROM comments c
    JOIN users u ON c.user_id = u.id WHERE c.post_id = ? ORDER BY c.created_at ASC
  `).all(req.params.id);
  res.json(comments);
});

router.post('/:id/comments', authMiddleware, (req, res) => {
  const { content } = req.body;
  if (!content || content.trim() === '') return res.status(400).json({ error: 'Comment cannot be empty' });
  const db = getDB();
  const post = db.prepare('SELECT id FROM posts WHERE id = ?').get(req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found' });
  const id = uuidv4();
  db.prepare('INSERT INTO comments (id, user_id, post_id, content) VALUES (?, ?, ?, ?)').run(id, req.user.id, req.params.id, content.trim());
  const comment = db.prepare(`
    SELECT c.*, u.username, u.avatar FROM comments c
    JOIN users u ON c.user_id = u.id WHERE c.id = ?
  `).get(id);
  res.status(201).json(comment);
});

module.exports = router;
