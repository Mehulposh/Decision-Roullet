function Input({ label, type = "text", ...props }) {
  return (
    <div>
      <label className="block text-xs mb-1 opacity-50 uppercase">
        {label}
      </label>
      <input
        type={type}
        placeholder={label}
        {...props}
        className="w-full px-3 py-2 rounded-lg bg-[var(--color-surface2)] border border-[var(--color-border2)] outline-none focus:border-indigo-500 text-white"
      />
    </div>
  );
}

export default Input