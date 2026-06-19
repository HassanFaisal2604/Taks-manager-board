type BadgeProps = {
  children: React.ReactNode;
  className?: string;
};

export function Badge({ children, className = "" }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full bg-surface-2 px-2 py-0.5 text-xs text-ink-muted ${className}`}
    >
      {children}
    </span>
  );
}
