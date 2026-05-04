import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ArrowRight, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../../services/api';

const CODES = [
  { code: '+225', flag: '🇨🇮', label: "Côte d'Ivoire" },
  { code: '+221', flag: '🇸🇳', label: 'Sénégal' },
  { code: '+223', flag: '🇲🇱', label: 'Mali' },
  { code: '+224', flag: '🇬🇳', label: 'Guinée' },
  { code: '+226', flag: '🇧🇫', label: 'Burkina Faso' },
  { code: '+33',  flag: '🇫🇷', label: 'France' },
];

const FEATURES = [
  { icon: '🤝', text: 'Gérez vos tontines' },
  { icon: '📊', text: 'Suivez les cotisations' },
  { icon: '🔔', text: 'Rappels automatiques' },
];

export default function PhoneScreen() {
  const nav = useNavigate();
  const [cc, setCc] = useState('+225');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPicker, setShowPicker] = useState(false);
  const selected = CODES.find(c => c.code === cc)!;

  async function handleSubmit() {
    if (!phone.trim() || phone.trim().length < 8) { setError('Numéro invalide'); return; }
    setLoading(true); setError('');
    try {
      const full = `${cc}${phone.trim().replace(/\s/g, '')}`;
      const data = await authAPI.requestOTP(full);
      nav('/otp', { state: { phone: full, debugCode: data.debug_code } });
    } catch (e: unknown) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--green)', overflow: 'hidden' }}>

      {/* Hero vert */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '60px 32px 40px', position: 'relative' }}>

        {/* Cercles décoratifs */}
        <div style={{ position: 'absolute', top: -60, right: -60, width: 220, height: 220, borderRadius: '50%', background: 'rgba(255,255,255,0.06)' }} />
        <div style={{ position: 'absolute', top: 40, right: -20, width: 120, height: 120, borderRadius: '50%', background: 'rgba(255,255,255,0.06)' }} />
        <div style={{ position: 'absolute', bottom: 60, left: -40, width: 160, height: 160, borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }} />

        {/* Logo */}
        <motion.div
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          style={{ marginBottom: 20 }}
        >
          <div style={{ width: 90, height: 90, borderRadius: 28, background: 'rgba(255,255,255,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(8px)', border: '1.5px solid rgba(255,255,255,0.25)', boxShadow: '0 8px 32px rgba(0,0,0,0.12)' }}>
            <span style={{ fontSize: 50 }}>🐿️</span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.4 }}
          style={{ textAlign: 'center', marginBottom: 36 }}
        >
          <h1 style={{ fontSize: 38, fontWeight: 900, color: '#fff', letterSpacing: -1, marginBottom: 6 }}>Djako</h1>
          <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.75)', lineHeight: 1.5 }}>
            L'épargne collective,{'\n'}simplifiée pour vous
          </p>
        </motion.div>

        {/* Features pills */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.4 }}
          style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}
        >
          {FEATURES.map((f, i) => (
            <div key={i} style={{ background: 'rgba(255,255,255,0.15)', borderRadius: 999, padding: '6px 14px', display: 'flex', alignItems: 'center', gap: 6, border: '1px solid rgba(255,255,255,0.2)' }}>
              <span style={{ fontSize: 14 }}>{f.icon}</span>
              <span style={{ fontSize: 12, color: '#fff', fontWeight: 600 }}>{f.text}</span>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Carte formulaire */}
      <motion.div
        initial={{ y: 60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.45, ease: 'easeOut' }}
        style={{
          background: 'var(--bg)',
          borderRadius: '32px 32px 0 0',
          padding: '32px 24px 40px',
          boxShadow: '0 -4px 40px rgba(0,0,0,0.12)',
        }}
      >
        <div style={{ width: 36, height: 4, borderRadius: 999, background: 'var(--border)', margin: '0 auto 28px' }} />

        <h2 style={{ fontSize: 20, fontWeight: 800, color: 'var(--black)', marginBottom: 4 }}>Connexion / Inscription</h2>
        <p style={{ fontSize: 13, color: 'var(--gray3)', marginBottom: 24, lineHeight: 1.6 }}>
          Entrez votre numéro pour recevoir un code par SMS
        </p>

        {/* Indicatif */}
        <div style={{ marginBottom: 12, position: 'relative', zIndex: 20 }}>
          <button onClick={() => setShowPicker(v => !v)} style={{
            width: '100%', background: 'var(--card)', borderRadius: 14, padding: '13px 16px',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            border: `1.5px solid ${showPicker ? 'var(--green)' : 'var(--border)'}`,
            cursor: 'pointer', fontFamily: 'inherit', fontSize: 15, color: 'var(--black)',
            transition: 'border-color 0.2s',
          }}>
            <span style={{ fontWeight: 500 }}>{selected.flag} {selected.code} — {selected.label}</span>
            <motion.div animate={{ rotate: showPicker ? 180 : 0 }} transition={{ duration: 0.2 }}>
              <ChevronDown size={16} color="var(--gray3)" />
            </motion.div>
          </button>

          <AnimatePresence>
            {showPicker && (
              <motion.div
                initial={{ opacity: 0, y: -8, scaleY: 0.9 }}
                animate={{ opacity: 1, y: 0, scaleY: 1 }}
                exit={{ opacity: 0, y: -8, scaleY: 0.9 }}
                style={{ position: 'absolute', top: '100%', left: 0, right: 0, background: 'var(--card)', borderRadius: 14, overflow: 'hidden', boxShadow: '0 8px 24px rgba(0,0,0,0.12)', border: '1.5px solid var(--border)', marginTop: 4, transformOrigin: 'top' }}
              >
                {CODES.map((c, i) => (
                  <button key={c.code} onClick={() => { setCc(c.code); setShowPicker(false); }} style={{
                    width: '100%', padding: '13px 16px', textAlign: 'left',
                    border: 'none', borderBottom: i < CODES.length - 1 ? '1px solid var(--border)' : 'none',
                    background: c.code === cc ? 'var(--green-lighter)' : 'var(--card)',
                    cursor: 'pointer', fontSize: 14, fontFamily: 'inherit',
                    color: c.code === cc ? 'var(--green)' : 'var(--black)', fontWeight: c.code === cc ? 600 : 400,
                  }}>
                    {c.flag} {c.code} — {c.label}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Numéro */}
        <div style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', borderRadius: 14, border: `1.5px solid ${error ? 'var(--red)' : 'var(--border)'}`, overflow: 'hidden', background: 'var(--card)', transition: 'border-color 0.2s' }}>
            <div style={{ padding: '0 14px', display: 'flex', alignItems: 'center', borderRight: '1px solid var(--border)', background: 'var(--bg)' }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--green)' }}>{cc}</span>
            </div>
            <input
              value={phone}
              onChange={e => { setPhone(e.target.value); setError(''); }}
              onKeyDown={e => e.key === 'Enter' && handleSubmit()}
              placeholder="07 12 34 56 78"
              type="tel"
              inputMode="numeric"
              style={{
                flex: 1, height: 52, padding: '0 16px', border: 'none',
                background: 'transparent', fontSize: 16, color: 'var(--black)',
                fontFamily: 'inherit',
              }}
            />
          </div>
          <AnimatePresence>
            {error && (
              <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                style={{ fontSize: 12, color: 'var(--red)', marginTop: 6 }}>
                {error}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {/* Bouton */}
        <button onClick={handleSubmit} disabled={!phone.trim() || loading} style={{
          width: '100%', height: 56, borderRadius: 16,
          background: !phone.trim() || loading ? 'var(--border)' : 'var(--green)',
          color: '#fff', border: 'none', fontWeight: 700, fontSize: 16,
          cursor: !phone.trim() || loading ? 'not-allowed' : 'pointer', fontFamily: 'inherit',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
          transition: 'background 0.25s', boxShadow: !phone.trim() || loading ? 'none' : '0 4px 20px rgba(34,163,90,0.40)',
        }}>
          {loading ? <Loader2 size={20} /> : <>Continuer <ArrowRight size={18} /></>}
        </button>

        <p style={{ fontSize: 11, color: 'var(--gray3)', textAlign: 'center', marginTop: 20, lineHeight: 1.6 }}>
          En continuant, vous acceptez nos conditions d'utilisation.{'\n'}Vos données sont protégées et chiffrées.
        </p>
      </motion.div>
    </div>
  );
}
