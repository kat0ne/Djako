const router = require('express').Router();
const { body, validationResult } = require('express-validator');
const { v4: uuidv4 } = require('uuid');
const pool = require('../config/database');
const { requireAuth } = require('../middleware/auth');
const { sendGroupInvite, sendBeneficiaryNotification } = require('../services/whatsapp');

function generateInviteCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

// GET /groups — mes groupes
router.get('/', requireAuth, async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT g.*, u.name as admin_name,
        (SELECT COUNT(*) FROM group_members gm WHERE gm.group_id = g.id) as member_count,
        (SELECT COUNT(*) FROM payments p WHERE p.group_id = g.id AND p.cycle_number = g.current_cycle) as payments_this_cycle,
        gm2.order_position as my_position
       FROM groups g
       JOIN users u ON g.admin_id = u.id
       JOIN group_members gm2 ON gm2.group_id = g.id AND gm2.user_id = $1
       ORDER BY g.created_at DESC`,
      [req.user.id]
    );
    res.json({ groups: result.rows });
  } catch (err) {
    next(err);
  }
});

// POST /groups — créer un groupe
router.post(
  '/',
  requireAuth,
  [
    body('name').trim().notEmpty().withMessage('Nom du groupe requis'),
    body('contribution_amount').isInt({ min: 1000 }).withMessage('Montant minimum 1 000 FCFA'),
    body('max_members').isInt({ min: 2, max: 50 }).withMessage('Entre 2 et 50 membres'),
    body('cycle_day').isInt({ min: 1, max: 28 }).withMessage('Jour du cycle entre 1 et 28'),
    body('description').optional().trim(),
  ],
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { name, contribution_amount, max_members, cycle_day, description } = req.body;

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      let inviteCode;
      let attempts = 0;
      do {
        inviteCode = generateInviteCode();
        const existing = await client.query('SELECT id FROM groups WHERE invite_code = $1', [inviteCode]);
        if (!existing.rows.length) break;
        attempts++;
      } while (attempts < 10);

      const groupId = uuidv4();
      await client.query(
        `INSERT INTO groups (id, name, description, admin_id, contribution_amount, max_members, cycle_day, invite_code)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [groupId, name, description || null, req.user.id, contribution_amount, max_members, cycle_day, inviteCode]
      );
      const groupResult = await client.query('SELECT * FROM groups WHERE id = $1', [groupId]);
      const group = groupResult.rows[0];

      // L'admin rejoint en position 1
      await client.query(
        'INSERT INTO group_members (id, group_id, user_id, order_position) VALUES ($1, $2, $3, 1)',
        [uuidv4(), group.id, req.user.id]
      );

      await client.query('COMMIT');
      res.status(201).json({ group: { ...group, member_count: 1 } });
    } catch (err) {
      await client.query('ROLLBACK');
      next(err);
    } finally {
      client.release();
    }
  }
);

// GET /groups/invite/:code — infos groupe par code d'invitation
router.get('/invite/:code', requireAuth, async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT g.id, g.name, g.description, g.contribution_amount, g.max_members, g.cycle_day, g.invite_code,
        u.name as admin_name,
        (SELECT COUNT(*) FROM group_members gm WHERE gm.group_id = g.id) as member_count
       FROM groups g JOIN users u ON g.admin_id = u.id
       WHERE g.invite_code = $1`,
      [req.params.code.toUpperCase()]
    );
    if (!result.rows.length) return res.status(404).json({ error: 'Code d\'invitation invalide' });
    res.json({ group: result.rows[0] });
  } catch (err) {
    next(err);
  }
});

// POST /groups/join — rejoindre via code
router.post(
  '/join',
  requireAuth,
  [body('invite_code').trim().notEmpty()],
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { invite_code } = req.body;
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const groupResult = await client.query(
        'SELECT * FROM groups WHERE invite_code = $1 AND status = $2',
        [invite_code.toUpperCase(), 'active']
      );
      if (!groupResult.rows.length) {
        await client.query('ROLLBACK');
        return res.status(404).json({ error: 'Groupe introuvable ou inactif' });
      }
      const group = groupResult.rows[0];

      const memberCount = await client.query(
        'SELECT COUNT(*) as count FROM group_members WHERE group_id = $1',
        [group.id]
      );
      if (parseInt(memberCount.rows[0].count) >= group.max_members) {
        await client.query('ROLLBACK');
        return res.status(400).json({ error: 'Ce groupe est complet' });
      }

      const alreadyMember = await client.query(
        'SELECT id FROM group_members WHERE group_id = $1 AND user_id = $2',
        [group.id, req.user.id]
      );
      if (alreadyMember.rows.length) {
        await client.query('ROLLBACK');
        return res.status(400).json({ error: 'Vous êtes déjà membre de ce groupe' });
      }

      const nextPosition = parseInt(memberCount.rows[0].count) + 1;
      await client.query(
        'INSERT INTO group_members (id, group_id, user_id, order_position) VALUES ($1, $2, $3, $4)',
        [uuidv4(), group.id, req.user.id, nextPosition]
      );

      await client.query('COMMIT');
      res.json({ message: 'Vous avez rejoint le groupe', group_id: group.id });
    } catch (err) {
      await client.query('ROLLBACK');
      next(err);
    } finally {
      client.release();
    }
  }
);

// GET /groups/:id — détail d'un groupe
router.get('/:id', requireAuth, async (req, res, next) => {
  try {
    const groupResult = await pool.query(
      `SELECT g.*, u.name as admin_name
       FROM groups g JOIN users u ON g.admin_id = u.id
       WHERE g.id = $1`,
      [req.params.id]
    );
    if (!groupResult.rows.length) return res.status(404).json({ error: 'Groupe introuvable' });

    const group = groupResult.rows[0];

    // Vérifier que l'utilisateur est membre
    const memberCheck = await pool.query(
      'SELECT order_position FROM group_members WHERE group_id = $1 AND user_id = $2',
      [req.params.id, req.user.id]
    );
    if (!memberCheck.rows.length) return res.status(403).json({ error: 'Accès refusé' });

    // Membres avec leur statut de paiement pour le cycle courant
    const membersResult = await pool.query(
      `SELECT u.id, u.name, u.phone, u.avatar_color, gm.order_position, gm.joined_at,
        CASE WHEN p.id IS NOT NULL THEN TRUE ELSE FALSE END as paid_this_cycle,
        p.amount as paid_amount, p.payment_date
       FROM group_members gm
       JOIN users u ON gm.user_id = u.id
       LEFT JOIN payments p ON p.group_id = $1 AND p.payer_id = u.id AND p.cycle_number = $2
       WHERE gm.group_id = $1
       ORDER BY gm.order_position`,
      [req.params.id, group.current_cycle]
    );

    // Bénéficiaire du cycle courant (position = current_cycle modulo nombre de membres)
    const memberCount = membersResult.rows.length;
    const beneficiaryPosition = ((group.current_cycle - 1) % memberCount) + 1;
    const beneficiary = membersResult.rows.find(m => m.order_position === beneficiaryPosition);

    res.json({
      group: {
        ...group,
        member_count: memberCount,
        my_position: memberCheck.rows[0].order_position,
        is_admin: group.admin_id === req.user.id,
        beneficiary_this_cycle: beneficiary || null,
      },
      members: membersResult.rows,
    });
  } catch (err) {
    next(err);
  }
});

// DELETE /groups/:id — supprimer un groupe (admin seulement)
router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    const result = await pool.query(
      'SELECT id FROM groups WHERE id = $1 AND admin_id = $2',
      [req.params.id, req.user.id]
    );
    if (!result.rows.length) return res.status(403).json({ error: 'Seul l\'admin peut supprimer ce groupe' });

    await pool.query('DELETE FROM groups WHERE id = $1', [req.params.id]);
    res.json({ message: 'Groupe supprimé' });
  } catch (err) {
    next(err);
  }
});

// DELETE /groups/:id/members/me — quitter un groupe
router.delete('/:id/members/me', requireAuth, async (req, res, next) => {
  try {
    const group = await pool.query('SELECT admin_id FROM groups WHERE id = $1', [req.params.id]);
    if (!group.rows.length) return res.status(404).json({ error: 'Groupe introuvable' });

    if (group.rows[0].admin_id === req.user.id) {
      return res.status(400).json({ error: 'L\'admin ne peut pas quitter son groupe. Supprimez-le à la place.' });
    }

    const del = await pool.query(
      'DELETE FROM group_members WHERE group_id = $1 AND user_id = $2',
      [req.params.id, req.user.id]
    );
    if (del.rowCount === 0) return res.status(400).json({ error: 'Vous n\'êtes pas membre de ce groupe' });

    res.json({ message: 'Vous avez quitté le groupe' });
  } catch (err) {
    next(err);
  }
});

// POST /groups/:id/invite — envoyer invitation WhatsApp
router.post('/:id/invite', requireAuth, async (req, res, next) => {
  const { phone } = req.body;
  if (!phone) return res.status(400).json({ error: 'Numéro de téléphone requis' });

  try {
    const groupResult = await pool.query(
      'SELECT * FROM groups WHERE id = $1 AND admin_id = $2',
      [req.params.id, req.user.id]
    );
    if (!groupResult.rows.length) return res.status(403).json({ error: 'Seul l\'admin peut inviter' });

    const group = groupResult.rows[0];
    await sendGroupInvite(phone, req.user.name || 'Un ami', group.name, group.invite_code, null);

    res.json({ message: 'Invitation envoyée' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
