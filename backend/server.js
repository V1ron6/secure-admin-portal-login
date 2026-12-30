require('dotenv').config();
const express = require('express');
const cors = require('cors');
const adminGate = require('./middleware/adminGate');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Public API is live' });
});

app.get('/api/admin/stats', adminGate, (req, res) => {
  res.json({
    usersCount: 1420,
    serverStatus: 'Healthy',
    secretNote: 'Only visible from allowed IPs or Cloudflare Access'
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
