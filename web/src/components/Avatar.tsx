interface Props { name?: string; size?: number; color?: string; style?: React.CSSProperties; }

export default function Avatar({ name, size = 44, color = 'var(--green)', style }: Props) {
  const initials = name
    ? name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()
    : '?';
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%',
      background: color, display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: '#fff', fontWeight: 700, fontSize: size * 0.36, flexShrink: 0, ...style,
    }}>
      {initials}
    </div>
  );
}
