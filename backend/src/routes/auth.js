const router = require('express').Router();
const { body, validationResult } = require('express-validator');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const pool = require('../config/database');
const { sendOTP } = require('../services/whatsapp');
const { requireAuth } = require('../middleware/auth');

function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function generateToken(userId) {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '30d',
  });
}

// POST /auth/request-otp
router.post(
  '/request-otp',
  [body('phone').trim().notEmpty().withMessage('Numéro de téléphone requis')],
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { phone } = req.body;
    const code = generateOTP();
    const expiresAt = new Date(Date.now() + (parseInt(process.env.OTP_EXPIRY_MINUTES) || 10) * 60000);

    try {
      // Invalider les anciens OTP pour ce numéro
      await pool.query('UPDATE otp_codes SET used = TRUE WHERE phone = $1 AND used = FALSE', [phone]);

      await pool.query(
        'INSERT INTO otp_codes (id, phone, code, expires_at) VALUES ($1, $2, $3, $4)',
        [uuidv4(), phone, code, expiresAt.toISOString()]
      );

      await sendOTP(phone, code);

      // En dev : renvoyer le code dans la réponse pour faciliter les tests
      const isDev = process.env.NODE_ENV !== 'production';
      res.json({
        message: 'Code OTP envoyé',
        ...(isDev && { debug_code: code }),
      });
    } catch (err) {
      next(err);
    }
  }
);

// POST /auth/verify-otp
router.post(
  '/verify-otp',
  [
    body('phone').trim().notEmpty(),
    body('code').trim().isLength({ min: 6, max: 6 }).withMessage('Code OTP invalide'),
    body('name').optional().trim(),
  ],
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { phone, code, name } = req.body;

    try {
      const otpResult = await pool.query(
        `SELECT * FROM otp_codes
         WHERE phone = $1 AND code = $2 AND used = FALSE AND expires_at > NOW()
         ORDER BY created_at DESC LIMIT 1`,
        [phone, code]
      );

      if (!otpResult.rows.length) {
        return res.status(400).json({ error: 'Code OTP invalide ou expiré' });
      }

      await pool.query('UPDATE otp_codes SET used = TRUE WHERE id = $1', [otpResult.rows[0].id]);

      // Créer ou récupérer l'utilisateur
      let userResult = await pool.query('SELECT * FROM users WHERE phone = $1', [phone]);
      let user = userResult.rows[0];
      const isNewUser = !user;

      if (!user) {
        const avatarColors = ['#2D6A4F', '#40916C', '#1B4332', '#457B9D', '#F4A261', '#2A9D8F'];
        const color = avatarColors[Math.floor(Math.random() * avatarColors.length)];
        const newId = uuidv4();
        await pool.query(
          'INSERT INTO users (id, phone, name, avatar_color) VALUES ($1, $2, $3, $4)',
          [newId, phone, name || null, color]
        );
        const r = await pool.query('SELECT * FROM users WHERE id = $1', [newId]);
        user = r.rows[0];
      } else if (name && !user.name) {
        await pool.query(
          "UPDATE users SET name = $1, updated_at = NOW() WHERE id = $2",
          [name, user.id]
        );
        const r = await pool.query('SELECT * FROM users WHERE id = $1', [user.id]);
        user = r.rows[0];
      }

      const token = generateToken(user.id);
      res.json({
        token,
        user: { id: user.id, phone: user.phone, name: user.name, avatar_color: user.avatar_color },
        is_new_user: isNewUser,
      });
    } catch (err) {
      next(err);
    }
  }
);

// PUT /auth/profile
router.put(
  '/profile',
  requireAuth,
  [body('name').trim().notEmpty().withMessage('Nom requis')],
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { name } = req.body;
    try {
      await pool.query(
        "UPDATE users SET name = $1, updated_at = NOW() WHERE id = $2",
        [name, req.user.id]
      );
      const result = await pool.query('SELECT id, phone, name, avatar_color FROM users WHERE id = $1', [req.user.id]);
      res.json({ user: result.rows[0] });
    } catch (err) {
      next(err);
    }
  }
);

// GET /auth/me
router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const result = await pool.query(
      'SELECT id, phone, name, avatar_color, created_at FROM users WHERE id = $1',
      [req.user.id]
    );
    res.json({ user: result.rows[0] });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
