export function SkeletonCard() {
  return (
    <div className="glass-card-solid p-6 animate-pulse space-y-4">
      <div className="skeleton h-48 w-full rounded-xl" />
      <div className="skeleton h-5 w-3/4 rounded" />
      <div className="skeleton h-4 w-1/2 rounded" />
      <div className="skeleton h-4 w-full rounded" />
    </div>
  );
}

export function SkeletonReview() {
  return (
    <div className="glass-card-solid p-5 animate-pulse space-y-3">
      <div className="flex items-center gap-3">
        <div className="skeleton h-10 w-10 rounded-full" />
        <div className="space-y-2 flex-1">
          <div className="skeleton h-4 w-1/3 rounded" />
          <div className="skeleton h-3 w-20 rounded" />
        </div>
      </div>
      <div className="skeleton h-4 w-full rounded" />
      <div className="skeleton h-4 w-5/6 rounded" />
    </div>
  );
}

export function SkeletonList({ count = 3 }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonReview key={i} />
      ))}
    </div>
  );
}
