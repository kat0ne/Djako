import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Share2, Users, Check, Loader2, MessageCircle, RefreshCw, ChevronLeft, ChevronRight, Trash2, LogOut } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { groupsAPI, paymentsAPI } from '../../services/api';
import type { Group, Member, CycleSummary } from '../../types';
import StatusBadge from '../../components/StatusBadge';

const fmt = (n: number) => new Intl.NumberFormat('fr-FR').format(n);

export default function GroupDetailScreen() {
  const { id } = useParams<{ id: string }>();
  const nav = useNavigate();
  const { user } = useAuth();

  const [group, setGroup] = useState<Group | null>(null);
  const [summary, setSummary] = useState<CycleSummary | null>(null);
  const [viewCycle, setViewCycle] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [paying, setPaying] = useState(false);
  const [advancing, setAdvancing] = useState(false);

  const loadData = useCallback(async (cycle?: number) => {
    if (!id) return;
    try {
      const [{ group: g }, s] = await Promise.all([
        groupsAPI.get(id),
        paymentsAPI.summary(id, cycle),
      ]);
      setGroup(g);
      setSummary(s);
      if (cycle === undefined) setViewCycle(g.current_cycle);
    } catch {}
    setLoading(false);
  }, [id]);

  useEffect(() => { loadData(); }, [loadData]);

  const members = summary?.members ?? [];
  const paidCount = summary?.paid_count ?? 0;
  const total = summary?.total_members ?? group?.member_count ?? 0;
  const unpaidMembers = members.filter(m => !m.paid_this_cycle);
  const pct = total > 0 ? (paidCount / total) * 100 : 0;
  const isAdmin = group?.admin_id === user?.id || group?.is_admin;
  const currentCycle = group?.current_cycle ?? 1;
  const displayCycle = viewCycle ?? currentCycle;
  const isCurrentCycle = displayCycle === currentCycle;

  // Calcul du tour du membre courant
  const myPosition = group?.my_position;
  const myTurnCycle = myPosition != null && total > 0
    ? myPosition + Math.ceil(Math.max(0, currentCycle - myPosition) / total) * total
    : null;
  const isMyTurnNow = myPosition != null && total > 0
    && ((currentCycle - 1) % total) + 1 === myPosition;

  async function confirmPay() {
    if (!selectedMember || !group || !id) return;
    setPaying(true);
    try {
      await paymentsAPI.create(id, {
        payer_id: selectedMember.id,
        amount: group.contribution_amount,
        cycle_number: displayCycle,
      });
      setSummary(prev => prev ? {
        ...prev,
        paid_count: prev.paid_count + 1,
        unpaid_count: prev.unpaid_count - 1,
        total_collected: prev.total_collected + group.contribution_amount,
        members: prev.members.map(m =>
          m.id === selectedMember.id ? { ...m, paid_this_cycle: true, paid_amount: group.contribution_amount } : m
        ),
      } : prev);
      setShowSuccess(true);
      setTimeout(() => { setShowSuccess(false); setSelectedMember(null); setPaying(false); }, 1500);
    } catch (e: unknown) {
      alert((e as Error).message || 'Erreur lors du paiement');
      setPaying(false);
    }
  }

  async function handleNextCycle() {
    if (!id || !confirm('Passer au cycle suivant ? Cette action est irréversible.')) return;
    setAdvancing(true);
    try {
      const { new_cycle } = await paymentsAPI.nextCycle(id);
      setViewCycle(new_cycle);
      setLoading(true);
      await loadData(new_cycle);
    } catch (e: unknown) {
      alert((e as Error).message || 'Erreur');
    }
    setAdvancing(false);
  }

  async function handleRemind() {
    if (!id) return;
    try {
      const { message } = await paymentsAPI.remind(id);
      alert(message);
    } catch (e: unknown) {
      alert((e as Error).message || 'Erreur lors de l\'envoi des rappels');
    }
  }

  async function handleDeleteGroup() {
    if (!id || !confirm('Supprimer définitivement ce groupe et tous ses paiements ?')) return;
    try {
      await groupsAPI.delete(id);
      nav('/groups', { replace: true });
    } catch (e: unknown) {
      alert((e as Error).message || 'Erreur');
    }
  }

  async function handleLeaveGroup() {
    if (!id || !confirm('Quitter ce groupe ?')) return;
    try {
      await groupsAPI.leave(id);
      nav('/groups', { replace: true });
    } catch (e: unknown) {
      alert((e as Error).message || 'Erreur');
    }
  }

  async function switchCycle(cycle: number) {
    if (cycle < 1 || cycle > currentCycle) return;
    setViewCycle(cycle);
    setLoading(true);
    await loadData(cycle);
  }

  function sendWhatsApp(member: Member) {
    const phone = member.phone.replace(/\s+/g, '').replace(/^\+/, '');
    const text = `Bonjour ${member.name?.split(' ')[0] ?? ''} 👋\n\nRappel : ta cotisation de ${fmt(group?.contribution_amount ?? 0)} FCFA pour la tontine "${group?.name}" est en attente.\n\nMerci de régulariser dès que possible ! 🙏`;
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(text)}`, '_blank');
  }

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: 'var(--bg)' }}>
      <div style={{ width: 40, height: 40, borderRadius: '50%', border: '3px solid var(--green-lighter)', borderTopColor: 'var(--green)', animation: 'spin 0.7s linear infinite' }} />
    </div>
  );

  if (!group) return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh', background: 'var(--bg)', gap: 12 }}>
      <p style={{ color: 'var(--gray2)' }}>Groupe introuvable</p>
      <button onClick={() => nav(-1)} style={{ color: 'var(--green)', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit', fontSize: 14, fontWeight: 600 }}>Retour</button>
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', paddingBottom: 90 }}>
      {/* Header vert */}
      <div style={{ background: 'var(--green)', padding: '52px 24px 28px', borderBottomLeftRadius: 32, borderBottomRightRadius: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
          <button onClick={() => nav(-1)} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex' }}>
            <ArrowLeft size={24} color="#fff" />
          </button>
          <h1 style={{ fontSize: 20, fontWeight: 700, color: '#fff', flex: 1 }}>{group.name}</h1>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <StatBox label="Cotisation" value={`${fmt(group.contribution_amount)} F`} />
          <StatBox label="Total collecté" value={`${fmt(summary?.total_collected ?? 0)} F`} />
        </div>
      </div>

      <div style={{ padding: '24px 24px 0' }}>

        {/* Banner tour du membre */}
        {myPosition != null && (
          <div style={{
            background: isMyTurnNow ? 'rgba(34,163,90,0.12)' : 'var(--card)',
            border: `1.5px solid ${isMyTurnNow ? 'var(--green)' : 'var(--border)'}`,
            borderRadius: 14, padding: '12px 16px', marginBottom: 16,
            display: 'flex', alignItems: 'center', gap: 10,
          }}>
            <span style={{ fontSize: 22 }}>{isMyTurnNow ? '🎉' : '🗓️'}</span>
            <div>
              {isMyTurnNow ? (
                <>
                  <p style={{ fontWeight: 700, fontSize: 14, color: 'var(--green)' }}>C'est votre tour ce cycle !</p>
                  <p style={{ fontSize: 12, color: 'var(--gray3)' }}>Vous recevez {fmt(group.contribution_amount * total)} FCFA</p>
                </>
              ) : (
                <>
                  <p style={{ fontWeight: 600, fontSize: 14, color: 'var(--black)' }}>Votre tour : cycle {myTurnCycle}</p>
                  <p style={{ fontSize: 12, color: 'var(--gray3)' }}>Position {myPosition} sur {total}</p>
                </>
              )}
            </div>
          </div>
        )}

        {/* Progression + sélecteur de cycle */}
        <div style={{ background: 'var(--card)', borderRadius: 20, boxShadow: '0 2px 12px rgba(0,0,0,0.07)', padding: 16, marginBottom: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button onClick={() => switchCycle(displayCycle - 1)} disabled={displayCycle <= 1}
                style={{ background: 'none', border: 'none', cursor: displayCycle <= 1 ? 'default' : 'pointer', opacity: displayCycle <= 1 ? 0.3 : 1, display: 'flex' }}>
                <ChevronLeft size={18} color="var(--gray3)" />
              </button>
              <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--black)' }}>
                Cycle {displayCycle}{!isCurrentCycle && <span style={{ fontSize: 11, color: 'var(--gray3)', marginLeft: 4 }}>(historique)</span>}
              </span>
              <button onClick={() => switchCycle(displayCycle + 1)} disabled={displayCycle >= currentCycle}
                style={{ background: 'none', border: 'none', cursor: displayCycle >= currentCycle ? 'default' : 'pointer', opacity: displayCycle >= currentCycle ? 0.3 : 1, display: 'flex' }}>
                <ChevronRight size={18} color="var(--gray3)" />
              </button>
            </div>
            <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--green)' }}>{paidCount}/{total} payés</span>
          </div>
          <div style={{ height: 10, background: 'var(--bg)', borderRadius: 999, overflow: 'hidden' }}>
            <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8, ease: 'easeOut' }}
              style={{ height: '100%', background: 'var(--green)', borderRadius: 999 }} />
          </div>
          {summary?.beneficiary && (
            <p style={{ fontSize: 12, color: 'var(--gray3)', marginTop: 8 }}>
              Bénéficiaire : <strong style={{ color: 'var(--black)' }}>{summary.beneficiary.name ?? summary.beneficiary.phone}</strong>
            </p>
          )}
        </div>

        {/* Actions admin */}
        {isAdmin && isCurrentCycle && (
          <button onClick={handleNextCycle} disabled={advancing} style={{
            width: '100%', height: 44, borderRadius: 12,
            background: advancing ? 'var(--bg)' : 'rgba(34,163,90,0.10)',
            color: 'var(--green)', border: '1.5px solid var(--green)', fontWeight: 600, fontSize: 14,
            cursor: advancing ? 'not-allowed' : 'pointer', fontFamily: 'inherit',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
            marginBottom: 20, opacity: advancing ? 0.6 : 1,
          }}>
            {advancing ? <Loader2 size={16} /> : <RefreshCw size={16} />}
            Passer au cycle suivant
          </button>
        )}

        {/* Membres */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Users size={18} color="var(--green)" />
            <span style={{ fontWeight: 700, fontSize: 16, color: 'var(--black)' }}>Membres ({total})</span>
          </div>
          {unpaidMembers.length > 0 && isCurrentCycle && (
            <button onClick={handleRemind} style={{
              height: 28, padding: '0 10px', borderRadius: 8,
              border: '1.5px solid var(--orange)', background: 'none',
              color: 'var(--orange)', fontSize: 12, fontWeight: 600,
              cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, fontFamily: 'inherit',
            }}>
              <MessageCircle size={13} /> Rappeler
            </button>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {members.map((member, i) => (
            <motion.div key={member.id}
              initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
              style={{ background: 'var(--card)', borderRadius: 14, boxShadow: '0 1px 6px rgba(0,0,0,0.05)', padding: '12px 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1, minWidth: 0 }}>
                <div style={{ width: 38, height: 38, borderRadius: '50%', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, position: 'relative' }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--black)' }}>
                    {(member.name ?? member.phone).split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase()}
                  </span>
                  <span style={{ position: 'absolute', bottom: -2, right: -2, background: 'var(--green)', color: '#fff', fontSize: 9, fontWeight: 700, width: 15, height: 15, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1.5px solid var(--card)' }}>
                    {member.order_position}
                  </span>
                </div>
                <div style={{ minWidth: 0 }}>
                  <p style={{ fontWeight: 500, fontSize: 13, color: 'var(--black)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {member.name ?? member.phone}
                    {member.id === user?.id && <span style={{ fontSize: 10, color: 'var(--green)', marginLeft: 4, fontWeight: 700 }}>Vous</span>}
                  </p>
                  <p style={{ fontSize: 11, color: 'var(--gray3)' }}>{member.phone}</p>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexShrink: 0 }}>
                <StatusBadge status={member.paid_this_cycle ? 'paid' : 'pending'} />
                {!member.paid_this_cycle && isAdmin && isCurrentCycle && (
                  <>
                    <button onClick={() => sendWhatsApp(member)} style={{ width: 26, height: 26, borderRadius: 7, background: 'rgba(244,162,97,0.12)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <MessageCircle size={13} color="var(--orange)" />
                    </button>
                    <button onClick={() => setSelectedMember(member)} style={{
                      height: 26, padding: '0 8px', borderRadius: 7, flexShrink: 0,
                      border: '1.5px solid var(--green)', background: 'none',
                      color: 'var(--green)', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
                    }}>
                      Payer
                    </button>
                  </>
                )}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Invite WhatsApp */}
        <button
          onClick={() => {
            const t = `Rejoins ma tontine "${group.name}" sur Djako !\nCode d'invitation : ${group.invite_code}`;
            window.open(`https://wa.me/?text=${encodeURIComponent(t)}`, '_blank');
          }}
          style={{
            width: '100%', marginTop: 24, height: 56, borderRadius: 16,
            background: 'var(--green)', color: '#fff', border: 'none',
            fontWeight: 600, fontSize: 16, fontFamily: 'inherit', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
          }}
        >
          <Share2 size={20} /> Inviter via WhatsApp
        </button>

        {/* Quitter / Supprimer */}
        {isAdmin ? (
          <button onClick={handleDeleteGroup} style={{
            width: '100%', marginTop: 12, height: 48, borderRadius: 16,
            background: 'none', color: 'var(--red)', border: '1.5px solid var(--red)',
            fontWeight: 600, fontSize: 15, fontFamily: 'inherit', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
          }}>
            <Trash2 size={18} /> Supprimer le groupe
          </button>
        ) : (
          <button onClick={handleLeaveGroup} style={{
            width: '100%', marginTop: 12, height: 48, borderRadius: 16,
            background: 'none', color: 'var(--gray2)', border: '1.5px solid var(--border)',
            fontWeight: 600, fontSize: 15, fontFamily: 'inherit', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
          }}>
            <LogOut size={18} /> Quitter le groupe
          </button>
        )}
      </div>

      {/* Modal confirmation paiement */}
      <AnimatePresence>
        {selectedMember && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 300, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}
            onClick={e => { if (e.target === e.currentTarget && !paying) setSelectedMember(null); }}
          >
            <motion.div initial={{ y: 80 }} animate={{ y: 0 }} exit={{ y: 80 }}
              style={{ background: 'var(--card)', borderRadius: '24px 24px 0 0', padding: '28px 24px 40px', width: '100%', maxWidth: 430 }}
            >
              <AnimatePresence mode="wait">
                {showSuccess ? (
                  <motion.div key="success" initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }}
                    style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '24px 0', gap: 12 }}
                  >
                    <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'rgba(34,163,90,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Check size={32} color="var(--green)" />
                    </div>
                    <p style={{ fontWeight: 700, fontSize: 18, color: 'var(--black)' }}>Paiement confirmé !</p>
                  </motion.div>
                ) : (
                  <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <p style={{ fontWeight: 700, fontSize: 18, color: 'var(--black)', marginBottom: 6 }}>Confirmer le paiement</p>
                    <p style={{ fontSize: 14, color: 'var(--gray2)', marginBottom: 20, lineHeight: 1.5 }}>
                      Cotisation de <strong>{fmt(group.contribution_amount)} FCFA</strong> pour <strong>{selectedMember.name ?? selectedMember.phone}</strong>.
                    </p>
                    <div style={{ background: 'var(--bg)', borderRadius: 14, padding: 16, marginBottom: 20 }}>
                      {([
                        ['Membre', selectedMember.name ?? selectedMember.phone],
                        ['Montant', `${fmt(group.contribution_amount)} F`],
                        ['Cycle', `${displayCycle}`],
                      ] as [string, string][]).map(([k, v]) => (
                        <div key={k} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                          <span style={{ fontSize: 13, color: 'var(--gray3)' }}>{k}</span>
                          <span style={{ fontSize: 13, fontWeight: 600, color: k === 'Montant' ? 'var(--green)' : 'var(--black)' }}>{v}</span>
                        </div>
                      ))}
                    </div>
                    <button onClick={confirmPay} disabled={paying} style={{
                      width: '100%', height: 52, borderRadius: 14, background: 'var(--green)',
                      color: '#fff', border: 'none', fontWeight: 600, fontSize: 16,
                      cursor: paying ? 'not-allowed' : 'pointer', fontFamily: 'inherit',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 8,
                      opacity: paying ? 0.7 : 1,
                    }}>
                      {paying ? <><Loader2 size={18} /> Confirmation…</> : 'Confirmer le paiement'}
                    </button>
                    <button onClick={() => setSelectedMember(null)} disabled={paying} style={{
                      width: '100%', height: 48, borderRadius: 14, background: 'none',
                      color: 'var(--gray2)', border: 'none', fontWeight: 500, fontSize: 15, cursor: 'pointer', fontFamily: 'inherit',
                    }}>
                      Annuler
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function StatBox({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ background: 'rgba(255,255,255,0.15)', borderRadius: 14, padding: 14 }}>
      <p style={{ color: 'rgba(255,255,255,0.65)', fontSize: 12, marginBottom: 4 }}>{label}</p>
      <p style={{ color: '#fff', fontWeight: 700, fontSize: 18 }}>{value}</p>
    </div>
  );
}
