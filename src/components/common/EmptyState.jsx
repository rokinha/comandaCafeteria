export function EmptyState({ title, description, action, icon = null }) {
  return (
    <div className="cc-empty">
      {icon && <div className="cc-empty__icon">{icon}</div>}
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {action}
    </div>
  );
}
