import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { groupsAPI } from '../../services/api';
import type { Group } from '../../types';
import StatusBadge from '../../components/StatusBadge';

const fmt = (n: number) => new Intl.NumberFormat('fr-FR').format(n);

export default function GroupsScreen() {
  const nav = useNavigate();
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    groupsAPI.list()
      .then(({ groups: g }) => setGroups(g))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', padding: '56px 24px 90px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
        <button onClick={() => nav(-1)} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex' }}>
          <ArrowLeft size={24} color="var(--black)" />
        </button>
        <h1 style={{ fontSize: 24, fontWeight: 800, color: 'var(--black)' }}>Mes Tontines</h1>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '48px 0' }}>
          <div style={{ width: 32, height: 32, borderRadius: '50%', border: '3px solid var(--green-lighter)', borderTopColor: 'var(--green)', animation: 'spin 0.7s linear infinite' }} />
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {groups.map((group, i) => (
            <GroupCard key={group.id} group={group} index={i} onClick={() => nav(`/groups/${group.id}`)} />
          ))}
          {groups.length === 0 && (
            <div style={{ textAlign: 'center', padding: '48px 0' }}>
              <p style={{ fontSize: 44, marginBottom: 12 }}>🐿️</p>
              <p style={{ fontWeight: 600, color: 'var(--gray2)', marginBottom: 6 }}>Aucune tontine</p>
              <p style={{ fontSize: 13, color: 'var(--gray3)' }}>Créez ou rejoignez un groupe</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function GroupCard({ group, index, onClick }: { group: Group; index: number; onClick: () => void }) {
  const total = group.member_count ?? 0;
  const paid = group.payments_this_cycle ?? 0;
  const pct = total > 0 ? (paid / total) * 100 : 0;
  const status: 'paid' | 'pending' | 'late' = paid === total && total > 0 ? 'paid' : 'pending';

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08 }}
      onClick={onClick}
      style={{ background: 'var(--card)', borderRadius: 20, boxShadow: '0 2px 12px rgba(0,0,0,0.07)', padding: 16, cursor: 'pointer' }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 }}>
        <div>
          <h4 style={{ fontWeight: 600, fontSize: 17, color: 'var(--black)', marginBottom: 2 }}>{group.name}</h4>
          <p style={{ fontSize: 13, color: 'var(--gray3)' }}>
            {total} membres · Cycle {group.current_cycle}
          </p>
        </div>
        <StatusBadge status={status} />
      </div>
      <div style={{ height: 8, background: 'var(--bg)', borderRadius: 999, overflow: 'hidden', marginBottom: 8 }}>
        <div style={{ height: '100%', width: `${pct}%`, background: 'var(--green)', borderRadius: 999, transition: 'width 0.4s' }} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <span style={{ fontSize: 12, color: 'var(--gray3)' }}>{paid}/{total} cotisations</span>
        <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--green)' }}>{fmt(group.contribution_amount)} FCFA/cycle</span>
      </div>
    </motion.div>
  );
}
