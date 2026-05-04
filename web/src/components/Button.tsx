interface Props {
  title: string; onClick?: () => void; loading?: boolean;
  disabled?: boolean; variant?: 'primary' | 'outline'; style?: React.CSSProperties; type?: 'button' | 'submit';
}

export default function Button({ title, onClick, loading, disabled, variant = 'primary', style, type = 'button' }: Props) {
  const isOutline = variant === 'outline';
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      style={{
        width: '100%', height: 52, borderRadius: 999, fontWeight: 600, fontSize: 15,
        background: isOutline ? '#fff' : 'var(--green)',
        color: isOutline ? 'var(--green)' : '#fff',
        border: isOutline ? '1.5px solid var(--green)' : 'none',
        opacity: (disabled || loading) ? 0.5 : 1,
        cursor: (disabled || loading) ? 'not-allowed' : 'pointer',
        transition: 'opacity 0.15s, transform 0.1s',
        ...style,
      }}
    >
      {loading ? '...' : title}
    </button>
  );
}
