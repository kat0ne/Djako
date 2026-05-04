import { useState } from 'react';
import { ArrowLeft, Search, Users, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import type { Group } from '../../types';
import { groupsAPI } from '../../services/api';

const fmt = (n: number) => new Intl.NumberFormat('fr-FR').format(n);

export default function JoinGroupScreen() {
  const nav = useNavigate();
  const [code, setCode] = useState('');
  const [preview, setPreview] = useState<Group | null>(null);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [loadingJoin, setLoadingJoin] = useState(false);
  const [error, setError] = useState('');

  async function handleSearch() {
    if (!code.trim()) return;
    setError('');
    setLoadingPreview(true);
    try {
      const { group } = await groupsAPI.getByInviteCode(code.trim().toUpperCase());
      setPreview(group);
    } catch (e: unknown) {
      setError((e as Error).message || 'Code introuvable');
      setPreview(null);
    } finally {
      setLoadingPreview(false);
    }
  }

  async function handleJoin() {
    setLoadingJoin(true);
    try {
      const { group_id } = await groupsAPI.join(code.trim().toUpperCase());
      nav(`/groups/${group_id}`);
    } catch (e: unknown) {
      alert((e as Error).message || 'Erreur lors de l\'adhésion');
    } finally {
      setLoadingJoin(false);
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', padding: '56px 24px 90px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 32 }}>
        <button onClick={() => nav(-1)} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex' }}>
          <ArrowLeft size={24} color="var(--black)" />
        </button>
        <h1 style={{ fontSize: 24, fontWeight: 800, color: 'var(--black)' }}>Rejoindre un groupe</h1>
      </div>

      {/* Champ code */}
      <div style={{ marginBottom: 16 }}>
        <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--gray2)', marginBottom: 8, display: 'block' }}>
          Code d'invitation
        </label>
        <div style={{ display: 'flex', gap: 10 }}>
          <input
            value={code}
            onChange={e => { setCode(e.target.value.toUpperCase()); setPreview(null); setError(''); }}
            onKeyDown={e => e.key === 'Enter' && handleSearch()}
            placeholder="Ex: AB3XYZ"
            style={{
              flex: 1, height: 52, borderRadius: 14, border: `1.5px solid ${error ? 'var(--red)' : 'var(--border)'}`,
              padding: '0 16px', fontSize: 16, fontWeight: 600, letterSpacing: 2,
              background: 'var(--card)', color: 'var(--black)', fontFamily: 'inherit',
              outline: 'none',
            }}
          />
          <button onClick={handleSearch} disabled={!code.trim() || loadingPreview} style={{
            width: 52, height: 52, borderRadius: 14, background: 'var(--green)',
            border: 'none', cursor: !code.trim() || loadingPreview ? 'not-allowed' : 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            opacity: !code.trim() || loadingPreview ? 0.6 : 1,
          }}>
            {loadingPreview ? <Loader2 size={20} color="#fff" /> : <Search size={20} color="#fff" />}
          </button>
        </div>
        {error && <p style={{ fontSize: 12, color: 'var(--red)', marginTop: 6 }}>{error}</p>}
      </div>

      {/* Preview groupe */}
      <AnimatePresence>
        {preview && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}
            style={{ background: 'var(--card)', borderRadius: 20, boxShadow: '0 2px 12px rgba(0,0,0,0.08)', padding: 20 }}
          >
            <h2 style={{ fontSize: 20, fontWeight: 800, color: 'var(--black)', marginBottom: 4 }}>{preview.name}</h2>
            {preview.admin_name && (
              <p style={{ fontSize: 13, color: 'var(--gray3)', marginBottom: 16 }}>Créé par {preview.admin_name}</p>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 20 }}>
              {[
                { label: 'Cotisation', value: `${fmt(preview.contribution_amount)} FCFA` },
                { label: 'Membres', value: `${preview.member_count ?? 0}/${preview.max_members}` },
              ].map(({ label, value }) => (
                <div key={label} style={{ background: 'var(--bg)', borderRadius: 12, padding: '12px 14px' }}>
                  <p style={{ fontSize: 12, color: 'var(--gray3)', marginBottom: 4 }}>{label}</p>
                  <p style={{ fontSize: 16, fontWeight: 700, color: 'var(--black)' }}>{value}</p>
                </div>
              ))}
            </div>

            <button onClick={handleJoin} disabled={loadingJoin} style={{
              width: '100%', height: 52, borderRadius: 14, background: 'var(--green)',
              color: '#fff', border: 'none', fontWeight: 600, fontSize: 16,
              cursor: loadingJoin ? 'not-allowed' : 'pointer', fontFamily: 'inherit',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              opacity: loadingJoin ? 0.7 : 1,
            }}>
              {loadingJoin ? <Loader2 size={18} /> : <Users size={18} />}
              {loadingJoin ? 'Adhésion…' : 'Rejoindre ce groupe'}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
