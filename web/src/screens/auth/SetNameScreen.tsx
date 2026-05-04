import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function SetNameScreen() {
  const { updateUser } = useAuth();
  const nav = useNavigate();
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSave() {
    if (!name.trim()) { setError('Votre nom est requis'); return; }
    setLoading(true);
    try {
      const data = await authAPI.updateProfile(name.trim());
      updateUser(data.user);
      nav('/');
    } catch (e: unknown) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '0 24px' }}>

      <span style={{ fontSize: 64, marginBottom: 24 }}>👋</span>

      <h2 style={{ fontSize: 26, fontWeight: 800, color: 'var(--black)', marginBottom: 8, textAlign: 'center' }}>
        Comment vous appelez-vous ?
      </h2>
      <p style={{ fontSize: 14, color: 'var(--gray3)', marginBottom: 36, textAlign: 'center', lineHeight: 1.6 }}>
        Ce nom sera visible par les membres de vos groupes.
      </p>

      <div style={{ width: '100%' }}>
        <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--gray2)', marginBottom: 6, display: 'block' }}>
          Votre nom complet
        </label>
        <input
          value={name}
          onChange={e => { setName(e.target.value); setError(''); }}
          onKeyDown={e => e.key === 'Enter' && handleSave()}
          placeholder="Ex: Aminata Diallo"
          autoFocus
          style={{
            width: '100%', height: 52, borderRadius: 14, padding: '0 16px',
            border: `1.5px solid ${error ? 'var(--red)' : 'var(--border)'}`,
            background: 'var(--card)', fontSize: 16, color: 'var(--black)',
            fontFamily: 'inherit', boxSizing: 'border-box', marginBottom: 6,
          }}
        />
        {error && <p style={{ fontSize: 12, color: 'var(--red)', marginBottom: 10 }}>{error}</p>}

        <div style={{ height: error ? 0 : 18 }} />

        <button onClick={handleSave} disabled={!name.trim() || loading} style={{
          width: '100%', height: 56, borderRadius: 16, background: 'var(--green)',
          color: '#fff', border: 'none', fontWeight: 700, fontSize: 16,
          cursor: !name.trim() || loading ? 'not-allowed' : 'pointer', fontFamily: 'inherit',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
          opacity: !name.trim() || loading ? 0.6 : 1, transition: 'opacity 0.2s',
        }}>
          {loading ? <Loader2 size={20} /> : 'Commencer 🐿️'}
        </button>
      </div>
    </div>
  );
}
