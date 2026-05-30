interface SkeletonProps {
  width?: string | number;
  height?: number;
  borderRadius?: number;
  count?: number;
}

export function LoadingSkeleton({ width = '100%', height = 16, borderRadius = 6, count = 1 }: SkeletonProps) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} style={{
          width, height, borderRadius, background: '#1A1A1A',
          backgroundImage: 'linear-gradient(90deg, #1A1A1A 25%, #262626 50%, #1A1A1A 75%)',
          backgroundSize: '200% 100%',
          animation: 'shimmer 1.5s infinite',
          marginBottom: count > 1 ? 8 : 0,
        }} />
      ))}
      <style>{`@keyframes shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }`}</style>
    </>
  );
}

export function ProjectCardSkeleton() {
  return (
    <div style={{ padding: 20, borderRadius: 12, background: '#111111', border: '1px solid #1E1E1E' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <LoadingSkeleton width={80} height={12} />
        <LoadingSkeleton width={60} height={20} />
      </div>
      <LoadingSkeleton width="70%" height={20} />
      <div style={{ marginTop: 12 }}><LoadingSkeleton height={12} count={2} /></div>
      <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
        <LoadingSkeleton width={60} height={24} borderRadius={20} />
        <LoadingSkeleton width={60} height={24} borderRadius={20} />
      </div>
    </div>
  );
}
