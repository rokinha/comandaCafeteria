export function Switch({
  checked,
  onChange,
  label,
  disabled = false,
  hint = null,
  ariaLabel = null,
}) {
  return (
    <label className={`cc-switch ${disabled ? 'is-disabled' : ''}`}>
      <input
        type="checkbox"
        checked={Boolean(checked)}
        onChange={(event) => onChange(event.target.checked)}
        disabled={disabled}
        aria-label={ariaLabel || undefined}
      />
      <span className="cc-switch__track" aria-hidden="true">
        <span className="cc-switch__thumb" />
      </span>
      <span className="cc-switch__text">
        {label}
        {hint && <small>{hint}</small>}
      </span>
    </label>
  );
}
