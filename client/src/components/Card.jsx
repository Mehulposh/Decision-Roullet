function Card({ title, badge, action, children }) {
  return (
    <div className="rounded-2xl p-5" style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)" }}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-bold tracking-wide">{title}</h3>
          {badge}
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}

export default Card