export function CategoryTabs({ categories, activeCategory, onChange }) {
  if (categories.length === 0) return null;

  return (
    <nav className="cc-category-tabs" aria-label="Categorías del menú">
      {categories.map((category) => (
        <button
          key={category.id}
          type="button"
          className={`cc-category-tab ${activeCategory === category.id ? 'is-active' : ''}`}
          aria-pressed={activeCategory === category.id}
          onClick={() => onChange(category.id)}
        >
          {category.label}
        </button>
      ))}
    </nav>
  );
}
