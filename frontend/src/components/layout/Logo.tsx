export default function Logo({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <svg viewBox="0 0 32 32" className="h-8 w-8" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="#f5c518" />
        <path d="M7 23V9.5L12 16l4-6.5 4 6.5 5-6.5V23" fill="none" stroke="#0a0a0c" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="text-lg font-extrabold tracking-tight text-fg">
        Movie<span className="text-brand">Wrap</span>
      </span>
    </span>
  )
}
