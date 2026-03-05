const express = require('express');
const cors = require('cors');
const { initDB } = require('./db');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: 'http://localhost:3000', credentials: true }));
app.use(express.json());

// Initialize DB first, then start server
initDB().then(() => {
  app.use('/api/auth', require('./routes/authRoutes'));
  app.use('/api/posts', require('./routes/posts'));
  app.use('/api/users', require('./routes/users'));

  app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

  app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong' });
  });

  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
}).catch(err => {
  console.error('Failed to initialize database:', err);
  process.exit(1);
});
