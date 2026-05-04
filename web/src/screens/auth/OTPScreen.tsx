import { useState, useRef, useEffect } from 'react';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../services/api';

export default function OTPScreen() {
  const { login } = useAuth();
  const nav = useNavigate();
  const { state } = useLocation() as { state: { phone: string; debugCode?: string } };
  const { phone, debugCode } = state || {};

  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [countdown, setCountdown] = useState(60);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    inputs.current[0]?.focus();
    const t = setInterval(() => setCountdown(c => c > 0 ? c - 1 : 0), 1000);
    return () => clearInterval(t);
  }, []);

  function handleInput(val: string, i: number) {
    const d = val.replace(/\D/g, '').slice(-1);
    const next = [...digits]; next[i] = d; setDigits(next);
    if (d && i < 5) inputs.current[i + 1]?.focus();
  }

  function handleKey(e: React.KeyboardEvent, i: number) {
    if (e.key === 'Backspace' && !digits[i] && i > 0) inputs.current[i - 1]?.focus();
  }

  async function handleVerify() {
    const code = digits.join('');
    if (code.length < 6) { setError('Entrez les 6 chiffres'); return; }
    setLoading(true); setError('');
    try {
      const data = await login(phone, code);
      nav(data.is_new_user ? '/set-name' : '/');
    } catch (e: unknown) {
      setError((e as Error).message);
      setDigits(['', '', '', '', '', '']);
      inputs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  }

  async function resend() {
    if (countdown > 0) return;
    try { await authAPI.requestOTP(phone); setCountdown(60); setError(''); } catch {}
  }

  const filled = digits.filter(d => d).length;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', padding: '52px 24px 24px' }}>

      <button onClick={() => nav('/login')} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', marginBottom: 32 }}>
        <ArrowLeft size={24} color="var(--black)" />
      </button>

      <div style={{ marginBottom: 36 }}>
        <h2 style={{ fontSize: 26, fontWeight: 800, color: 'var(--black)', marginBottom: 8 }}>Code de vérification</h2>
        <p style={{ fontSize: 14, color: 'var(--gray3)', lineHeight: 1.6 }}>
          Code envoyé au<br />
          <strong style={{ color: 'var(--green)', fontSize: 15 }}>{phone}</strong>
        </p>
      </div>

      {/* Bandeau debug */}
      {debugCode && (
        <div style={{ background: '#FFF9C4', borderRadius: 12, padding: '12px 16px', marginBottom: 28, display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 16 }}>🛠</span>
          <span style={{ fontSize: 13, color: '#7A6200' }}>Mode dev — Code : <strong style={{ letterSpacing: 2 }}>{debugCode}</strong></span>
        </div>
      )}

      {/* Cases OTP */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 28, justifyContent: 'space-between' }}>
        {digits.map((d, i) => (
          <input key={i}
            ref={el => { inputs.current[i] = el; }}
            value={d}
            onChange={e => handleInput(e.target.value, i)}
            onKeyDown={e => handleKey(e, i)}
            maxLength={1}
            inputMode="numeric"
            style={{
              width: 48, height: 58, textAlign: 'center', fontSize: 24, fontWeight: 700,
              borderRadius: 14, fontFamily: 'inherit',
              border: `2px solid ${d ? 'var(--green)' : 'var(--border)'}`,
              background: d ? 'var(--green-lighter)' : 'var(--card)',
              color: 'var(--black)', outline: 'none', transition: 'border-color 0.15s, background 0.15s',
            }}
          />
        ))}
      </div>

      {error && (
        <p style={{ color: 'var(--red)', fontSize: 13, textAlign: 'center', marginBottom: 16 }}>{error}</p>
      )}

      <button onClick={handleVerify} disabled={filled < 6 || loading} style={{
        width: '100%', height: 56, borderRadius: 16, background: 'var(--green)',
        color: '#fff', border: 'none', fontWeight: 700, fontSize: 16,
        cursor: filled < 6 || loading ? 'not-allowed' : 'pointer', fontFamily: 'inherit',
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
        opacity: filled < 6 || loading ? 0.6 : 1, marginBottom: 20, transition: 'opacity 0.2s',
      }}>
        {loading ? <Loader2 size={20} /> : 'Vérifier'}
      </button>

      <button onClick={resend} style={{
        width: '100%', textAlign: 'center', fontSize: 14, fontWeight: 600,
        color: countdown > 0 ? 'var(--gray3)' : 'var(--green)',
        background: 'none', border: 'none', cursor: countdown > 0 ? 'default' : 'pointer',
        fontFamily: 'inherit',
      }}>
        {countdown > 0 ? `Renvoyer le code dans ${countdown}s` : 'Renvoyer le code'}
      </button>
    </div>
  );
}
