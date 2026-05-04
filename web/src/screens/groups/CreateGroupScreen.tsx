import { useState } from 'react';
import { ArrowLeft, Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { groupsAPI } from '../../services/api';

const inputStyle: React.CSSProperties = {
  width: '100%', height: 56, padding: '0 18px',
  borderRadius: 14, background: '#fff',
  boxShadow: '0 1px 8px rgba(0,0,0,0.06)',
  border: 'none', outline: 'none',
  fontSize: 15, color: 'var(--black)', fontFamily: 'inherit',
  boxSizing: 'border-box',
};

const labelStyle: React.CSSProperties = {
  display: 'block', fontSize: 13, fontWeight: 500,
  color: 'var(--gray2)', marginBottom: 8,
};

export default function CreateGroupScreen() {
  const nav = useNavigate();
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [frequency, setFrequency] = useState<'weekly' | 'monthly'>('monthly');
  const [members, setMembers] = useState('4');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleCreate() {
    const amt = Number(amount);
    const nb = parseInt(members);
    if (!name.trim()) { setError('Le nom du groupe est requis'); return; }
    if (!amt || amt < 1000) { setError('Minimum 1 000 FCFA'); return; }
    if (!nb || nb < 2 || nb > 50) { setError('Entre 2 et 50 membres'); return; }
    setLoading(true); setError('');
    try {
      const { group } = await groupsAPI.create({
        name: name.trim(), contribution_amount: amt,
        max_members: nb, cycle_day: 1,
      });
      nav(`/groups/${group.id}`, { state: { isNew: true } });
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', padding: '56px 24px 40px' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 36 }}>
        <button onClick={() => nav(-1)} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex' }}>
          <ArrowLeft size={24} color="var(--black)" />
        </button>
        <h1 style={{ fontSize: 24, fontWeight: 800, color: 'var(--black)' }}>Nouvelle Tontine</h1>
      </div>

      {error && (
        <div style={{ background: '#fee2e2', color: 'var(--red)', fontSize: 13, padding: '10px 14px', borderRadius: 12, marginBottom: 20 }}>
          {error}
        </div>
      )}

      {/* Nom */}
      <div style={{ marginBottom: 20 }}>
        <label style={labelStyle}>Nom du groupe</label>
        <input style={inputStyle} value={name} onChange={e => setName(e.target.value)}
          placeholder="Ex: Épargne Famille" maxLength={80} />
      </div>

      {/* Montant */}
      <div style={{ marginBottom: 20 }}>
        <label style={labelStyle}>Montant cotisation (FCFA)</label>
        <input style={inputStyle} type="number" value={amount} onChange={e => setAmount(e.target.value)}
          placeholder="25 000" />
      </div>

      {/* Fréquence */}
      <div style={{ marginBottom: 20 }}>
        <label style={labelStyle}>Fréquence</label>
        <div style={{ display: 'flex', gap: 10, background: '#fff', borderRadius: 14, padding: 5, boxShadow: '0 1px 8px rgba(0,0,0,0.06)' }}>
          {(['weekly', 'monthly'] as const).map(f => (
            <button key={f} onClick={() => setFrequency(f)} style={{
              flex: 1, height: 44, borderRadius: 10, border: 'none',
              cursor: 'pointer', fontWeight: 600, fontSize: 14, fontFamily: 'inherit',
              transition: 'all 0.2s',
              background: frequency === f ? 'var(--green)' : 'transparent',
              color: frequency === f ? '#fff' : 'var(--gray2)',
            }}>
              {f === 'weekly' ? 'Hebdomadaire' : 'Mensuel'}
            </button>
          ))}
        </div>
      </div>

      {/* Nombre de membres */}
      <div style={{ marginBottom: 36 }}>
        <label style={labelStyle}>Nombre de membres</label>
        <input style={inputStyle} type="number" value={members} onChange={e => setMembers(e.target.value)}
          placeholder="4" min={2} max={50} />
      </div>

      {/* Bouton */}
      <button onClick={handleCreate} disabled={loading} style={{
        width: '100%', height: 56, borderRadius: 999,
        background: 'var(--green)', color: '#fff',
        border: 'none', cursor: loading ? 'not-allowed' : 'pointer',
        fontWeight: 700, fontSize: 16, fontFamily: 'inherit',
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
        opacity: loading ? 0.7 : 1,
        boxShadow: '0 4px 16px rgba(22,128,61,0.35)',
      }}>
        <Check size={18} strokeWidth={2.5} />
        {loading ? 'Création…' : 'Créer la tontine'}
      </button>

    </div>
  );
}
