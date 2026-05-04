require('dotenv').config();
const express = require('express');
const cors = require('cors');
const errorHandler = require('./middleware/errorHandler');

const app = express();

const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(',').map(s => s.trim())
  : ['http://localhost:5173', 'http://localhost:4173'];

app.use(cors({
  origin: (origin, cb) => {
    if (!origin || allowedOrigins.includes(origin)) cb(null, true);
    else cb(new Error('CORS non autorisé'));
  },
}));
app.use(express.json());

app.get('/health', (req, res) => res.json({ status: 'ok', app: 'Djako API', version: '1.0.0' }));

app.use('/auth', require('./routes/auth'));
app.use('/groups', require('./routes/groups'));
app.use('/groups/:groupId/payments', require('./routes/payments'));
app.use('/notifications', require('./routes/notifications'));

app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Djako API démarrée sur le port ${PORT}`);
});

module.exports = app;
