/** Input validation and sanitisation. Runs in the browser; the database repeats the key checks. */

/* eslint-disable no-control-regex */
export function sanitize(value, max = 500, { multiline = false } = {}) {
  let s = String(value ?? '')
    .replace(/<[^>]*>/g, '')                               // strip HTML tags
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '') // strip control characters
  s = multiline ? s.replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n') : s.replace(/\s+/g, ' ')
  return s.trim().slice(0, max)
}
/* eslint-enable no-control-regex */

export const normalizePhone = (p) => String(p ?? '').replace(/[\s\-()]/g, '')
export const isPhone = (p) => {
  const n = normalizePhone(p)
  return /^0[789][01]\d{8}$/.test(n) || /^\+?234[789][01]\d{8}$/.test(n) || /^\+[1-9]\d{7,14}$/.test(n)
}
export const isEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(e ?? ''))

/** 08012345678 or +2348012345678 becomes 2348012345678 (the format wa.me needs). */
export function toIntlPhone(p) {
  const n = normalizePhone(p).replace(/^\+/, '')
  return n.startsWith('0') && n.length === 11 ? `234${n.slice(1)}` : n
}

/** rules: { field: { label, required, type: 'phone' | 'email', max, min, multiline } } */
export function validate(data, rules) {
  const values = {}, errors = {}
  for (const [key, r] of Object.entries(rules)) {
    const v = sanitize(data[key], r.max ?? 200, { multiline: r.multiline })
    values[key] = v
    if (!v) { if (r.required) errors[key] = `${r.label} is required.` ; continue }
    if (r.type === 'phone' && !isPhone(v)) errors[key] = 'Enter a valid phone number, for example 08012345678.'
    else if (r.type === 'email' && !isEmail(v)) errors[key] = 'Enter a valid email address.'
    else if (r.min && v.length < r.min) errors[key] = `${r.label} is too short.`
  }
  return { values, errors, ok: Object.keys(errors).length === 0 }
}
