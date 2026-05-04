import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, ArrowDownLeft, Bell, Eye, EyeOff, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { groupsAPI, paymentsAPI } from '../../services/api';
import type { Group, Payment } from '../../types';

const fmt = (n: number) => new Intl.NumberFormat('fr-FR').format(n);
const fmtDate = (d: string) =>
  new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });

export default function DashboardScreen() {
  const { user } = useAuth();
  const nav = useNavigate();
  const [groups, setGroups] = useState<Group[]>([]);
  const [txs, setTxs] = useState<(Payment & { group_name: string })[]>([]);
  const [total, setTotal] = useState(0);
  const [showBalance, setShowBalance] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    groupsAPI.list().then(async ({ groups: g }) => {
      setGroups(g);
      const all: (Payment & { group_name: string })[] = [];
      let sum = 0;
      for (const grp of g) {
        try {
          const { payments } = await paymentsAPI.list(grp.id);
          for (const p of payments) {
            all.push({ ...p, group_name: grp.name });
            if (p.payer_id === user.id) sum += p.amount;
          }
        } catch {}
      }
      all.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      setTxs(all.slice(0, 20));
      setTotal(sum);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [user]);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Bonjour' : hour < 18 ? 'Bon après-midi' : 'Bonsoir';
  const initials = user?.name
    ? user.name.split(' ').map((w: string) => w[0]).slice(0, 2).join('').toUpperCase()
    : '?';

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', paddingBottom: 90 }}>

      {/* Header vert */}
      <div style={{ background: 'var(--green)', padding: '52px 24px 80px', borderBottomLeftRadius: 32, borderBottomRightRadius: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32 }}>
          <div>
            <p style={{ color: 'rgba(255,255,255,0.70)', fontSize: 14 }}>{greeting} 👋</p>
            <h1 style={{ color: '#fff', fontSize: 20, fontWeight: 700, lineHeight: 1.2 }}>
              {user?.name || 'Utilisateur'}
            </h1>
          </div>
          <div onClick={() => nav('/profile')} style={{
            width: 40, height: 40, borderRadius: '50%', background: 'rgba(255,255,255,0.20)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0,
          }}>
            <span style={{ color: '#fff', fontWeight: 700, fontSize: 13 }}>{initials}</span>
          </div>
        </div>

        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} style={{ textAlign: 'center' }}>
          <p style={{ color: 'rgba(255,255,255,0.60)', fontSize: 13, marginBottom: 6 }}>Épargne totale</p>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
            <h2 style={{ color: '#fff', fontSize: 36, fontWeight: 800, letterSpacing: -1, lineHeight: 1 }}>
              {showBalance ? <>{fmt(total)} <span style={{ fontSize: 18, fontWeight: 500 }}>FCFA</span></> : '••••••'}
            </h2>
            <button onClick={() => setShowBalance(v => !v)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4, display: 'flex' }}>
              {showBalance ? <Eye size={20} color="rgba(255,255,255,0.60)" /> : <EyeOff size={20} color="rgba(255,255,255,0.60)" />}
            </button>
          </div>
        </motion.div>
      </div>

      {/* Quick Actions */}
      <div style={{ padding: '0 24px', marginTop: -48, position: 'relative', zIndex: 10 }}>
        <div style={{ background: 'var(--card)', borderRadius: 20, boxShadow: '0 4px 20px rgba(0,0,0,0.10)', padding: 16, display: 'flex', gap: 12 }}>
          <button onClick={() => nav('/groups')} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, padding: '12px 0', borderRadius: 14, background: 'var(--bg)', border: 'none', cursor: 'pointer' }}>
            <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'rgba(34,163,90,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Users size={20} color="var(--green)" />
            </div>
            <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--black)' }}>Groupes</span>
          </button>
          <button onClick={() => nav('/notifications')} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, padding: '12px 0', borderRadius: 14, background: 'var(--bg)', border: 'none', cursor: 'pointer' }}>
            <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'rgba(244,162,97,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Bell size={20} color="var(--orange)" />
            </div>
            <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--black)' }}>Alertes</span>
          </button>
        </div>
      </div>

      {/* Transactions */}
      <div style={{ padding: '24px 24px 0' }}>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '32px 0' }}>
            <div style={{ width: 32, height: 32, borderRadius: '50%', border: '3px solid var(--green-lighter)', borderTopColor: 'var(--green)', animation: 'spin 0.7s linear infinite' }} />
          </div>
        ) : txs.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px 0' }}>
            <p style={{ fontSize: 44, marginBottom: 12 }}>🐿️</p>
            <p style={{ fontWeight: 600, color: 'var(--gray2)', marginBottom: 6 }}>Aucune transaction</p>
            <p style={{ fontSize: 13, color: 'var(--gray3)' }}>Créez ou rejoignez un groupe</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {txs.map((tx, i) => {
              const isSent = tx.payer_id === user?.id;
              return (
                <motion.div key={tx.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                  style={{ background: 'var(--card)', borderRadius: 14, padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12, boxShadow: '0 1px 6px rgba(0,0,0,0.05)' }}
                >
                  <div style={{ width: 40, height: 40, borderRadius: '50%', flexShrink: 0, background: isSent ? 'rgba(34,163,90,0.10)' : 'rgba(244,162,97,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {isSent ? <ArrowUpRight size={20} color="var(--green)" /> : <ArrowDownLeft size={20} color="var(--orange)" />}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontWeight: 500, fontSize: 14, color: 'var(--black)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{tx.group_name}</p>
                    <p style={{ fontSize: 12, color: 'var(--gray3)', marginTop: 2 }}>{fmtDate(tx.payment_date || tx.created_at)}</p>
                  </div>
                  <p style={{ fontWeight: 700, fontSize: 14, flexShrink: 0, color: isSent ? 'var(--black)' : 'var(--green)' }}>
                    {isSent ? '-' : '+'}{fmt(tx.amount)} F
                  </p>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
