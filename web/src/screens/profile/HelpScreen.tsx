import { useState } from 'react';
import { ArrowLeft, ChevronDown, ChevronUp, MessageCircle, Mail, BookOpen } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const FAQ = [
  {
    q: 'Comment créer une tontine ?',
    a: 'Appuyez sur le bouton + en bas de l\'écran, remplissez le nom, le montant de cotisation, la fréquence et le nombre de membres, puis cliquez sur "Créer la tontine".',
  },
  {
    q: 'Comment inviter des membres à rejoindre mon groupe ?',
    a: 'Dans le détail d\'un groupe, appuyez sur "Inviter via WhatsApp". Vos contacts recevront un message avec le lien pour rejoindre.',
  },
  {
    q: 'Comment enregistrer un paiement ?',
    a: 'Ouvrez le groupe concerné, trouvez le membre dans la liste et appuyez sur "Payer". Confirmez le montant dans la fenêtre qui s\'ouvre.',
  },
  {
    q: 'Comment envoyer un rappel de cotisation ?',
    a: 'Dans le détail d\'un groupe, appuyez sur le bouton WhatsApp à côté d\'un membre en retard, ou sur "Rappeler" pour envoyer un message groupé.',
  },
  {
    q: 'Mes données sont-elles sécurisées ?',
    a: 'Oui. Djako utilise un chiffrement de bout en bout. Vos informations financières ne sont jamais partagées avec des tiers.',
  },
  {
    q: 'Comment changer mon numéro de téléphone ?',
    a: 'Rendez-vous dans Profil → Sécurité → Changer de numéro. Un code de vérification vous sera envoyé sur votre ancien numéro.',
  },
];

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ borderBottom: '1px solid var(--border)' }}>
      <button onClick={() => setOpen(v => !v)} style={{
        width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '15px 16px', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit', gap: 12,
      }}>
        <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--black)', textAlign: 'left', flex: 1 }}>{q}</span>
        {open ? <ChevronUp size={16} color="var(--green)" /> : <ChevronDown size={16} color="var(--gray3)" />}
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            style={{ overflow: 'hidden' }}
          >
            <p style={{ fontSize: 13, color: 'var(--gray2)', padding: '0 16px 16px', lineHeight: 1.6 }}>{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function HelpScreen() {
  const nav = useNavigate();

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', padding: '56px 24px 90px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 32 }}>
        <button onClick={() => nav(-1)} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex' }}>
          <ArrowLeft size={24} color="var(--black)" />
        </button>
        <h1 style={{ fontSize: 24, fontWeight: 800, color: 'var(--black)' }}>Aide & Support</h1>
      </div>

      {/* FAQ */}
      <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--gray3)', letterSpacing: 1, marginBottom: 8, textTransform: 'uppercase' }}>Questions fréquentes</p>
      <div style={{ background: 'var(--card)', borderRadius: 20, overflow: 'hidden', boxShadow: '0 2px 12px rgba(0,0,0,0.07)', marginBottom: 20 }}>
        {FAQ.map((item, i) => <FaqItem key={i} q={item.q} a={item.a} />)}
      </div>

      {/* Contact */}
      <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--gray3)', letterSpacing: 1, marginBottom: 8, textTransform: 'uppercase' }}>Nous contacter</p>
      <div style={{ background: 'var(--card)', borderRadius: 20, overflow: 'hidden', boxShadow: '0 2px 12px rgba(0,0,0,0.07)', marginBottom: 20 }}>
        {[
          { icon: <MessageCircle size={18} />, label: 'Chat WhatsApp', sub: 'Réponse en moins de 2h', action: () => window.open('https://wa.me/2250000000', '_blank') },
          { icon: <Mail size={18} />, label: 'Envoyer un e-mail', sub: 'support@djako.ci', action: () => window.open('mailto:support@djako.ci') },
          { icon: <BookOpen size={18} />, label: 'Guide d\'utilisation', sub: 'Tutoriels et conseils', action: () => {} },
        ].map((item, i, arr) => (
          <button key={i} onClick={item.action} style={{
            width: '100%', display: 'flex', alignItems: 'center', gap: 14,
            padding: '15px 16px', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit',
            borderBottom: i < arr.length - 1 ? '1px solid var(--border)' : 'none',
          }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--green-lighter)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--green)', flexShrink: 0 }}>
              {item.icon}
            </div>
            <div style={{ flex: 1, textAlign: 'left' }}>
              <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--black)' }}>{item.label}</p>
              <p style={{ fontSize: 12, color: 'var(--gray3)', marginTop: 2 }}>{item.sub}</p>
            </div>
          </button>
        ))}
      </div>

      <p style={{ fontSize: 12, color: 'var(--gray3)', textAlign: 'center', lineHeight: 1.6 }}>
        Djako v1.0.0 · Fait avec ❤️ en Côte d'Ivoire
      </p>
    </div>
  );
}
