type Status = 'paid' | 'pending' | 'late';

const CONFIG: Record<Status, { label: string; bg: string; color: string }> = {
  paid:    { label: '✓ Payé',      bg: '#dcfce7', color: '#16803d' },
  pending: { label: 'En attente',  bg: '#fef9c3', color: '#a16207' },
  late:    { label: 'En retard',   bg: '#fee2e2', color: '#dc2626' },
};

export default function StatusBadge({ status }: { status: Status }) {
  const c = CONFIG[status] ?? CONFIG.pending;
  return (
    <span style={{
      background: c.bg, color: c.color,
      fontSize: 11, fontWeight: 700,
      padding: '3px 10px', borderRadius: 999,
      whiteSpace: 'nowrap', flexShrink: 0,
    }}>
      {c.label}
    </span>
  );
}
