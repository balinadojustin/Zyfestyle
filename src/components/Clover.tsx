export function Clover({ size = 28, className = '' }: { size?: number; className?: string }) {
  const leaf = 'M50 46C45 39 30 31 33 21c3-10 14-8 17 0 3-8 14-10 17 0 3 10-12 18-17 25Z'
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={`text-brand ${className}`} aria-hidden="true">
      {[45, 135, 225, 315].map((r) => <path key={r} d={leaf} transform={`rotate(${r} 50 48)`} fill="currentColor" />)}
      <path d="M50 50q0 26 14 40" stroke="currentColor" strokeWidth="6" fill="none" strokeLinecap="round" />
    </svg>
  )
}
export const Loading = () => (
  <div className="grid min-h-[50vh] place-items-center" role="status">
    <div className="text-center"><Clover size={56} className="spin-clover mx-auto" /><p className="mt-3 text-sm text-muted">Loading…</p></div>
  </div>
)
