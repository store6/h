import { formatSAR } from '../state/specText.js';

export function SectionCard({ index, title, description, children }) {
  return (
    <section className="card" aria-labelledby={`card-title-${index}`}>
      <header className="card__head">
        <div className="card__head-text">
          <h2 className="card__title" id={`card-title-${index}`}>
            {title}
          </h2>
          {description && <p className="card__description">{description}</p>}
        </div>
      </header>
      <div className="card__body">{children}</div>
    </section>
  );
}

export function Field({ label, hint, children, className = '' }) {
  return (
    <fieldset className={`field ${className}`}>
      <legend className="field__legend">
        {label}
        {hint && <span className="field__hint">{hint}</span>}
      </legend>
      {children}
    </fieldset>
  );
}

export function PriceBadge({ amount, recommended = false }) {
  if (recommended) {
    return <span className="price-badge price-badge--tip">الأفضل لهذا المقاس</span>;
  }
  return (
    <span className={`price-badge${amount > 0 ? '' : ' price-badge--zero'}`}>
      {amount > 0 ? `+${formatSAR(amount)} ر.س` : 'بدون إضافة'}
    </span>
  );
}

export function Choice({
  active = false,
  onClick,
  label,
  hint,
  badge,
  recommended = false,
  variant = 'button',
}) {
  const className = [
    'choice',
    active ? 'choice--active' : '',
    recommended ? 'choice--recommended' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type="button"
      className={className}
      onClick={onClick}
      aria-pressed={active}
      title={recommended ? 'ينصح بإضافة عمود' : undefined}
    >
      <span className="choice__label">{label}</span>
      {hint && <span className="choice__hint">{hint}</span>}
      {badge && <span className="choice__badge">{badge}</span>}
    </button>
  );
}

export function Swatch({ active = false, onClick, color, label, code }) {
  return (
    <button
      type="button"
      className={`swatch${active ? ' swatch--active' : ''}`}
      onClick={onClick}
      aria-pressed={active}
      aria-label={`${label}${code ? `، الكود ${code}` : ''}`}
    >
      <span className="swatch__chip" style={{ backgroundColor: color }} />
      <span className="swatch__meta">
        <span className="swatch__label">{label}</span>
        {code && <span className="swatch__code">{code}</span>}
      </span>
      <span className="swatch__check" aria-hidden="true">
        ✓
      </span>
    </button>
  );
}

export function Pill({ children }) {
  return <span className="pill">{children}</span>;
}
