export function BoardSkeleton() {
  return (
    <div className="flex gap-4 overflow-x-auto p-6">
      {[1, 2, 3, 4].map((i) => (
        <div
          key={i}
          className="h-96 w-72 shrink-0 animate-pulse rounded-lg border border-hairline bg-surface-1"
        />
      ))}
    </div>
  );
}
