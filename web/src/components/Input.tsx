import React from 'react';

interface Props extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string; error?: string; wrapStyle?: React.CSSProperties;
}

export default function Input({ label, error, wrapStyle, ...props }: Props) {
  return (
    <div style={{ marginBottom: 16, ...wrapStyle }}>
      {label && <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#4A4A4A', marginBottom: 6 }}>{label}</label>}
      <input
        {...props}
        style={{
          width: '100%', background: '#fff', border: error ? '1.5px solid #E63946' : 'none',
          borderRadius: 12, padding: '14px 16px', fontSize: 15, color: '#1A1A1A',
          outline: 'none', boxSizing: 'border-box',
          ...(props.style || {}),
        }}
      />
      {error && <span style={{ fontSize: 11, color: '#E63946', marginTop: 4, display: 'block' }}>{error}</span>}
    </div>
  );
}
