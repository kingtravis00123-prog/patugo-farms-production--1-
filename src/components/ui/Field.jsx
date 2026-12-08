import { cn } from '@/lib/utils'

const base = 'mt-1 w-full rounded-2xl border-2 bg-white px-4 focus:border-patugo focus:outline-none'

/** Labelled form field with an accessible error message. as: 'input' | 'select' | 'textarea' */
export default function Field({ label, name, error, as: Tag = 'input', className, children, ...rest }) {
  const errId = `${name}-error`
  return (
    <div>
      <label htmlFor={name} className="block font-semibold">{label}</label>
      <Tag id={name} name={name} aria-invalid={error ? 'true' : undefined} aria-describedby={error ? errId : undefined}
        className={cn(base, Tag === 'textarea' ? 'py-3' : 'min-h-12', error ? 'border-red-600' : 'border-pond/15', className)} {...rest}>
        {children}
      </Tag>
      {error && <p id={errId} role="alert" className="mt-1 text-sm font-semibold text-red-700">{error}</p>}
    </div>
  )
}
