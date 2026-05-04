export default function ProgressBar({ progress, style }: { progress: number; style?: React.CSSProperties }) {
  const pct = Math.min(Math.max(progress, 0), 1) * 100;
  return (
    <div className="progress-track" style={style}>
      <div className="progress-fill" style={{ width: `${pct}%` }} />
    </div>
  );
}
