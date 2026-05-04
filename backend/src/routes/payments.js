const router = require('express').Router({ mergeParams: true });
const { body, validationResult } = require('express-validator');
const { v4: uuidv4 } = require('uuid');
const pool = require('../config/database');
const { requireAuth } = require('../middleware/auth');
const { sendPaymentConfirmation, sendPaymentReminder } = require('../services/whatsapp');
const { sendPushToUser, sendPushToGroup } = require('../services/push');

// GET /groups/:groupId/payments — historique paiements du groupe
router.get('/', requireAuth, async (req, res, next) => {
  const { groupId } = req.params;
  try {
    // Vérifier membership
    const memberCheck = await pool.query(
      'SELECT id FROM group_members WHERE group_id = $1 AND user_id = $2',
      [groupId, req.user.id]
    );
    if (!memberCheck.rows.length) return res.status(403).json({ error: 'Accès refusé' });

    const { cycle } = req.query;
    let query = `
      SELECT p.*, u.name as payer_name, u.phone as payer_phone, u.avatar_color,
             r.name as recorded_by_name
      FROM payments p
      JOIN users u ON p.payer_id = u.id
      JOIN users r ON p.recorded_by = r.id
      WHERE p.group_id = $1
    `;
    const params = [groupId];
    if (cycle) {
      query += ' AND p.cycle_number = $2';
      params.push(cycle);
    }
    query += ' ORDER BY p.created_at DESC';

    const result = await pool.query(query, params);
    res.json({ payments: result.rows });
  } catch (err) {
    next(err);
  }
});

// POST /groups/:groupId/payments — enregistrer un paiement (admin ou membre pour soi-même)
router.post(
  '/',
  requireAuth,
  [
    body('payer_id').notEmpty().withMessage('Payeur requis'),
    body('amount').isInt({ min: 1 }).withMessage('Montant invalide'),
    body('cycle_number').isInt({ min: 1 }).withMessage('Numéro de cycle invalide'),
    body('notes').optional().trim(),
    body('payment_date').optional().isISO8601(),
  ],
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { groupId } = req.params;
    const { payer_id, amount, cycle_number, notes, payment_date } = req.body;

    try {
      // Vérifier que l'enregistreur est admin ou enregistre pour lui-même
      const groupResult = await pool.query('SELECT * FROM groups WHERE id = $1', [groupId]);
      if (!groupResult.rows.length) return res.status(404).json({ error: 'Groupe introuvable' });
      const group = groupResult.rows[0];

      const isAdmin = group.admin_id === req.user.id;
      const isSelf = payer_id === req.user.id;

      if (!isAdmin && !isSelf) {
        return res.status(403).json({ error: 'Seul l\'admin peut enregistrer un paiement pour un autre membre' });
      }

      // Vérifier que le payeur est bien membre
      const payerMember = await pool.query(
        'SELECT gm.id, u.name, u.phone FROM group_members gm JOIN users u ON gm.user_id = u.id WHERE gm.group_id = $1 AND gm.user_id = $2',
        [groupId, payer_id]
      );
      if (!payerMember.rows.length) return res.status(400).json({ error: 'Ce membre n\'appartient pas au groupe' });

      // Vérifier paiement en double
      const duplicate = await pool.query(
        'SELECT id FROM payments WHERE group_id = $1 AND payer_id = $2 AND cycle_number = $3',
        [groupId, payer_id, cycle_number]
      );
      if (duplicate.rows.length) {
        return res.status(409).json({ error: 'Ce membre a déjà payé pour ce cycle' });
      }

      const paymentId = uuidv4();
      await pool.query(
        `INSERT INTO payments (id, group_id, payer_id, recorded_by, amount, cycle_number, notes, payment_date)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [paymentId, groupId, payer_id, req.user.id, amount, cycle_number, notes || null, payment_date || new Date().toISOString().split('T')[0]]
      );
      const payResult = await pool.query('SELECT * FROM payments WHERE id = $1', [paymentId]);
      const payment = payResult.rows[0];
      const payer = payerMember.rows[0];

      await sendPaymentConfirmation(payer.phone, payer.name || 'Membre', group.name, amount, cycle_number, payer_id);
      await sendPushToUser(payer_id, {
        title: 'Paiement confirmé ✅',
        body: `Votre cotisation de ${amount.toLocaleString('fr-CI')} FCFA pour ${group.name} est enregistrée.`,
        url: `/groups/${groupId}`,
      });

      res.status(201).json({ payment });
    } catch (err) {
      next(err);
    }
  }
);

// GET /groups/:groupId/payments/summary — résumé du cycle courant
router.get('/summary', requireAuth, async (req, res, next) => {
  const { groupId } = req.params;
  try {
    const memberCheck = await pool.query(
      'SELECT id FROM group_members WHERE group_id = $1 AND user_id = $2',
      [groupId, req.user.id]
    );
    if (!memberCheck.rows.length) return res.status(403).json({ error: 'Accès refusé' });

    const groupResult = await pool.query('SELECT * FROM groups WHERE id = $1', [groupId]);
    const group = groupResult.rows[0];
    const cycle = parseInt(req.query.cycle) || group.current_cycle;

    const membersResult = await pool.query(
      `SELECT u.id, u.name, u.phone, u.avatar_color, gm.order_position,
        CASE WHEN p.id IS NOT NULL THEN TRUE ELSE FALSE END as paid_this_cycle,
        p.amount as paid_amount, p.payment_date, p.created_at as paid_at
       FROM group_members gm
       JOIN users u ON gm.user_id = u.id
       LEFT JOIN payments p ON p.group_id = $1 AND p.payer_id = u.id AND p.cycle_number = $2
       WHERE gm.group_id = $1
       ORDER BY gm.order_position`,
      [groupId, cycle]
    );

    const members = membersResult.rows;
    const paid = members.filter(m => m.paid);
    const totalCollected = paid.reduce((sum, m) => sum + parseInt(m.paid_amount || 0), 0);
    const memberCount = members.length;
    const beneficiaryPosition = ((cycle - 1) % memberCount) + 1;
    const beneficiary = members.find(m => m.order_position === beneficiaryPosition);

    res.json({
      cycle,
      total_members: memberCount,
      paid_count: paid.length,
      unpaid_count: memberCount - paid.length,
      total_collected: totalCollected,
      expected_total: group.contribution_amount * memberCount,
      beneficiary,
      members,
    });
  } catch (err) {
    next(err);
  }
});

// POST /groups/:groupId/payments/remind — envoyer rappels aux non-payeurs
router.post('/remind', requireAuth, async (req, res, next) => {
  const { groupId } = req.params;
  try {
    const groupResult = await pool.query(
      'SELECT * FROM groups WHERE id = $1 AND admin_id = $2',
      [groupId, req.user.id]
    );
    if (!groupResult.rows.length) return res.status(403).json({ error: 'Seul l\'admin peut envoyer des rappels' });
    const group = groupResult.rows[0];

    const unpaidResult = await pool.query(
      `SELECT u.id, u.name, u.phone FROM group_members gm
       JOIN users u ON gm.user_id = u.id
       WHERE gm.group_id = $1
       AND NOT EXISTS (
         SELECT 1 FROM payments p
         WHERE p.group_id = $1 AND p.payer_id = u.id AND p.cycle_number = $2
       )`,
      [groupId, group.current_cycle]
    );

    for (const member of unpaidResult.rows) {
      await sendPaymentReminder(member.phone, member.name || 'Membre', group.name, group.contribution_amount, member.id);
      await sendPushToUser(member.id, {
        title: `Rappel — ${group.name} 🔔`,
        body: `Ta cotisation de ${group.contribution_amount.toLocaleString('fr-CI')} FCFA est en attente.`,
        url: `/groups/${groupId}`,
      });
    }

    res.json({ message: `${unpaidResult.rows.length} rappel(s) envoyé(s)` });
  } catch (err) {
    next(err);
  }
});

// PATCH /groups/:groupId/cycle/next — passer au cycle suivant (admin)
router.patch('/cycle/next', requireAuth, async (req, res, next) => {
  const { groupId } = req.params;
  try {
    const groupResult = await pool.query(
      'SELECT * FROM groups WHERE id = $1 AND admin_id = $2',
      [groupId, req.user.id]
    );
    if (!groupResult.rows.length) return res.status(403).json({ error: 'Seul l\'admin peut changer le cycle' });
    const group = groupResult.rows[0];

    const newCycle = group.current_cycle + 1;
    await pool.query(
      'UPDATE groups SET current_cycle = $1, updated_at = NOW() WHERE id = $2',
      [newCycle, groupId]
    );

    // Notifier le nouveau bénéficiaire
    const memberCount = await pool.query('SELECT COUNT(*) FROM group_members WHERE group_id = $1', [groupId]);
    const count = parseInt(memberCount.rows[0].count);
    const beneficiaryPosition = ((newCycle - 1) % count) + 1;

    const beneficiaryResult = await pool.query(
      `SELECT u.id, u.name, u.phone FROM group_members gm
       JOIN users u ON gm.user_id = u.id
       WHERE gm.group_id = $1 AND gm.order_position = $2`,
      [groupId, beneficiaryPosition]
    );

    if (beneficiaryResult.rows.length) {
      const b = beneficiaryResult.rows[0];
      const { sendBeneficiaryNotification } = require('../services/whatsapp');
      const totalAmount = group.contribution_amount * count;
      await sendBeneficiaryNotification(b.phone, b.name || 'Membre', group.name, totalAmount, b.id);
      await sendPushToUser(b.id, {
        title: `🎉 C'est votre tour !`,
        body: `Vous recevez ${totalAmount.toLocaleString('fr-CI')} FCFA de la tontine ${group.name}.`,
        url: `/groups/${groupId}`,
      });
    }

    await sendPushToGroup(groupId, {
      title: `Nouveau cycle — ${group.name}`,
      body: `Le cycle ${newCycle} a commencé. Les cotisations sont ouvertes.`,
      url: `/groups/${groupId}`,
    }, beneficiaryResult.rows[0]?.id);

    res.json({ message: 'Cycle avancé', new_cycle: newCycle });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
