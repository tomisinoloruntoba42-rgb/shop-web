export default function QtyInput({ value, max = 100, onChange, label = 'Quantity' }) {
  const limit = Math.max(1, Math.min(100, max));
  const set = (n) => onChange(Math.max(1, Math.min(limit, n)));
  return (
    <div className="qty">
      <button type="button" className="qty__btn" aria-label="Decrease quantity" onClick={() => set(value - 1)} disabled={value <= 1}>−</button>
      <input
        className="qty__input"
        type="number"
        min="1"
        max={limit}
        value={value}
        aria-label={label}
        onChange={(e) => { const n = parseInt(e.target.value, 10); if (!Number.isNaN(n)) set(n); }}
      />
      <button type="button" className="qty__btn" aria-label="Increase quantity" onClick={() => set(value + 1)} disabled={value >= limit}>+</button>
    </div>
  );
}
