const router = require('express').Router();
const { v4: uuidv4 } = require('uuid');
const pool = require('../config/database');
const { requireAuth } = require('../middleware/auth');

// POST /notifications/subscribe — enregistrer une subscription push
router.post('/subscribe', requireAuth, async (req, res, next) => {
  const { subscription } = req.body;
  if (!subscription || !subscription.endpoint) {
    return res.status(400).json({ error: 'Subscription invalide' });
  }
  try {
    const sub = JSON.stringify(subscription);
    await pool.query('DELETE FROM push_subscriptions WHERE user_id = $1', [req.user.id]);
    await pool.query(
      'INSERT INTO push_subscriptions (id, user_id, subscription) VALUES ($1, $2, $3)',
      [uuidv4(), req.user.id, sub]
    );
    res.json({ message: 'Subscription enregistrée' });
  } catch (err) {
    next(err);
  }
});

// DELETE /notifications/subscribe — supprimer la subscription
router.delete('/subscribe', requireAuth, async (req, res, next) => {
  try {
    await pool.query('DELETE FROM push_subscriptions WHERE user_id = $1', [req.user.id]);
    res.json({ message: 'Subscription supprimée' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
