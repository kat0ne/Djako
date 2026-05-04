const webpush = require('web-push');
const pool = require('../config/database');

webpush.setVapidDetails(
  process.env.VAPID_EMAIL,
  process.env.VAPID_PUBLIC_KEY,
  process.env.VAPID_PRIVATE_KEY
);

async function sendPushToUser(userId, payload) {
  try {
    const result = await pool.query(
      'SELECT subscription FROM push_subscriptions WHERE user_id = $1',
      [userId]
    );
    if (!result.rows.length) return;

    const subscription = result.rows[0].subscription;
    await webpush.sendNotification(subscription, JSON.stringify(payload));
  } catch (err) {
    if (err.statusCode === 410 || err.statusCode === 404) {
      // Subscription expirée — on la supprime
      await pool.query('DELETE FROM push_subscriptions WHERE user_id = $1', [userId]).catch(() => {});
    }
  }
}

async function sendPushToGroup(groupId, payload, excludeUserId = null) {
  try {
    const result = await pool.query(
      `SELECT ps.user_id, ps.subscription
       FROM push_subscriptions ps
       JOIN group_members gm ON gm.user_id = ps.user_id
       WHERE gm.group_id = $1 ${excludeUserId ? 'AND ps.user_id != $2' : ''}`,
      excludeUserId ? [groupId, excludeUserId] : [groupId]
    );
    await Promise.allSettled(
      result.rows.map(row =>
        webpush.sendNotification(row.subscription, JSON.stringify(payload))
      )
    );
  } catch {}
}

module.exports = { sendPushToUser, sendPushToGroup };
