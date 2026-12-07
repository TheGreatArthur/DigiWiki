export function Prompts({ items }: { items: [string, string][] }) {
  return (
    <div className="prompts">
      {items.map(([k, label]) => (
        <span key={label}><kbd className="btn-glyph">{k}</kbd>{label}</span>
      ))}
    </div>
  );
}
