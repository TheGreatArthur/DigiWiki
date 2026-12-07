export function Stinger({ label, run }: { label: string; run: number }) {
  if (!run) return null;
  return (
    <div className="stinger" key={run} aria-hidden>
      <span>{label}</span>
    </div>
  );
}
