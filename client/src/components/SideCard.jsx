function SideCard({ title, badge, children }) {
  return (
    <div className="rounded-2xl p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-xs font-bold uppercase tracking-widest text-gray-500" >
          {title}
        </h3>
        {badge !== undefined && (
          <span className="text-xs font-bold" style={{ color: "var(--color-indigo-light)" }}>{badge}</span>
        )}
      </div>
      {children}
    </div>
  );
}

export default SideCard