/** Moving background: slow drifting light pools plus expanding ripple rings. Pure CSS, cheap on mobile. */
export default function PondBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="absolute -left-1/4 -top-1/4 h-[70%] w-[70%] rounded-full bg-patugo/40 blur-3xl animate-drift" />
      <div className="absolute -bottom-1/4 -right-1/4 h-[60%] w-[60%] rounded-full bg-reed/20 blur-3xl animate-drift [animation-delay:-6s]" />
      {[0, 2, 4].map((d) => (
        <span key={d} className="absolute right-[18%] top-[38%] h-[46vmin] w-[46vmin] rounded-full border border-reed/40 animate-ripple" style={{ animationDelay: `${d}s` }} />
      ))}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,#052e22_100%)]" />
    </div>
  )
}
