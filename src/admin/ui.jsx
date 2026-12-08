import { cn } from '@/lib/utils'

const tones = {
  new: 'bg-amber/25 text-amber-900', pending: 'bg-amber/25 text-amber-900', confirmed: 'bg-sky-100 text-sky-900', replied: 'bg-sky-100 text-sky-900',
  paid: 'bg-emerald-100 text-emerald-900', completed: 'bg-emerald-100 text-emerald-900', closed: 'bg-slate-200 text-slate-700', cancelled: 'bg-red-100 text-red-800',
}
export const StatusBadge = ({ status }) => <span className={cn('inline-block rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide', tones[status] || 'bg-slate-200')}>{status}</span>

export const Card = ({ className, children, ...p }) => <div className={cn('rounded-3xl bg-white p-6 shadow-sm ring-1 ring-pond/5', className)} {...p}>{children}</div>

export const Kpi = ({ label, value, hint, trend }) => (
  <Card>
    <p className="text-sm font-semibold text-ink/60">{label}</p>
    <p className="mt-1 font-display text-3xl font-extrabold text-pond sm:text-4xl">{value}</p>
    <p className="mt-1 text-sm text-ink/60">
      {trend != null && <span className={cn('mr-1 font-bold', trend >= 0 ? 'text-emerald-700' : 'text-red-700')}>{trend >= 0 ? '▲' : '▼'} {Math.abs(trend)}%</span>}{hint}
    </p>
  </Card>
)

export const PageTitle = ({ title, children }) => (
  <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><h1 className="text-3xl font-extrabold text-pond">{title}</h1><div className="flex flex-wrap gap-2">{children}</div></div>
)

export const Btn = ({ variant = 'solid', className, ...p }) => (
  <button className={cn('min-h-11 rounded-full px-5 font-semibold transition disabled:opacity-50',
    variant === 'solid' && 'bg-pond text-white hover:bg-pond-2', variant === 'green' && 'bg-patugo text-white hover:bg-patugo-600',
    variant === 'ghost' && 'border-2 border-pond/20 text-pond hover:border-pond', variant === 'danger' && 'border-2 border-red-300 text-red-700 hover:bg-red-50', className)} {...p} />
)

export const Chips = ({ options, value, onChange, counts = {} }) => (
  <div className="flex flex-wrap gap-2" role="tablist">
    {options.map((o) => (
      <button key={o} role="tab" aria-selected={value === o} onClick={() => onChange(o)} className={cn('min-h-10 rounded-full px-4 text-sm font-semibold capitalize', value === o ? 'bg-pond text-white' : 'bg-white text-pond ring-1 ring-pond/15 hover:ring-pond/40')}>
        {o}{counts[o] != null && <span className="ml-1.5 opacity-70">{counts[o]}</span>}
      </button>
    ))}
  </div>
)

export const Search = ({ value, onChange, placeholder }) => (
  <input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder}
    className="min-h-11 w-full rounded-full border-2 border-pond/15 bg-white px-5 sm:w-72" />
)

export const Empty = ({ children }) => <Card className="text-center text-ink/70">{children}</Card>
export const ErrorNote = ({ children }) => children ? <p role="alert" className="mb-4 rounded-2xl bg-red-100 p-3 font-semibold text-red-800">{children}</p> : null
export const selectCls = 'min-h-11 rounded-xl border-2 border-pond/15 bg-white px-3'
