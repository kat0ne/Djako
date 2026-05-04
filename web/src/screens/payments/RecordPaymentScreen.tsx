import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import type { Member } from '../../types';
import { paymentsAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/Button';
import Input from '../../components/Input';
import Avatar from '../../components/Avatar';

function fmt(n: number) { return new Intl.NumberFormat('fr-FR').format(n); }

export default function RecordPaymentScreen() {
  const { state } = useLocation() as { state: { groupId: string; member?: Member; members?: Member[]; cycleNumber: number; amount: number } };
  const { groupId, member, members, cycleNumber, amount } = state || {};
  const { user } = useAuth();
  const nav = useNavigate();

  const [selected, setSelected] = useState<Member | null>(member || null);
  const [payAmount, setPayAmount] = useState(String(amount || ''));
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const memberList = members || (member ? [member] : []);

  async function handleSubmit() {
    if (!selected) { alert('Sélectionnez un membre'); return; }
    if (!payAmount || parseInt(payAmount) < 1) { alert('Montant invalide'); return; }
    setLoading(true);
    try {
      await paymentsAPI.create(groupId, { payer_id: selected.id, amount: parseInt(payAmount), cycle_number: cycleNumber, notes: notes.trim() || undefined });
      alert(`Paiement de ${fmt(parseInt(payAmount))} FCFA enregistré pour ${selected.name || selected.phone}`);
      nav(-1);
    } catch (e: any) { alert(e.message); }
    finally { setLoading(false); }
  }

  return (
    <div className="screen">
      <div className="screen-header" style={{ paddingTop: 52 }}>
        <button className="back-btn" onClick={() => nav(-1)}>←</button>
        <span className="screen-title">Enregistrer un paiement</span>
        <div style={{ width: 24 }} />
      </div>

      <div style={{ padding: '8px 20px' }}>
        <span style={{ display: 'inline-block', background: 'var(--green-lighter)', color: 'var(--green)', fontWeight: 700, fontSize: 13, padding: '4px 14px', borderRadius: 999, marginBottom: 20 }}>Cycle {cycleNumber}</span>

        {memberList.length > 1 && (
          <>
            <label style={{ fontSize: 13, fontWeight: 500, color: '#4A4A4A', display: 'block', marginBottom: 10 }}>Membre</label>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 20 }}>
              {memberList.map(m => (
                <button key={m.id} onClick={() => setSelected(m)} style={{
                  display: 'flex', alignItems: 'center', gap: 8, padding: '8px 14px',
                  borderRadius: 999, border: 'none', cursor: 'pointer',
                  background: selected?.id === m.id ? 'var(--green)' : '#fff',
                  color: selected?.id === m.id ? '#fff' : 'var(--black)',
                  fontWeight: 600, fontSize: 14, boxShadow: 'var(--shadow-sm)',
                }}>
                  <Avatar name={m.name} size={28} color={selected?.id === m.id ? '#fff' : (m.avatar_color || 'var(--green)')} />
                  {m.name || m.phone}
                </button>
              ))}
            </div>
          </>
        )}

        {selected && memberList.length === 1 && (
          <div style={{ background: '#fff', borderRadius: 14, padding: 16, display: 'flex', alignItems: 'center', gap: 14, marginBottom: 20, boxShadow: 'var(--shadow-sm)' }}>
            <Avatar name={selected.name} size={48} color={selected.avatar_color || 'var(--green)'} />
            <div>
              <p style={{ fontWeight: 700, fontSize: 16 }}>{selected.name || selected.phone}</p>
              <p style={{ fontSize: 12, color: 'var(--gray3)' }}>{selected.phone}</p>
            </div>
          </div>
        )}

        <Input label="Montant (FCFA)" placeholder="25 000" value={payAmount}
          onChange={e => setPayAmount(e.target.value)} type="number" />

        <div style={{ marginBottom: 20 }}>
          <label style={{ fontSize: 13, fontWeight: 500, color: '#4A4A4A', display: 'block', marginBottom: 6 }}>Notes (optionnel)</label>
          <textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Ex: Paiement en espèces"
            style={{ width: '100%', background: '#fff', border: 'none', borderRadius: 12, padding: '14px 16px', fontSize: 15, color: 'var(--black)', resize: 'vertical', minHeight: 80, outline: 'none', boxSizing: 'border-box' }} />
        </div>

        <Button title={`Confirmer — ${fmt(parseInt(payAmount) || 0)} FCFA`} onClick={handleSubmit}
          loading={loading} disabled={!selected || !payAmount} />
      </div>
    </div>
  );
}
