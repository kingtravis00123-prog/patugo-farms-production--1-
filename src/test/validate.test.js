import { describe, it, expect } from 'vitest'
import { sanitize, isPhone, isEmail, toIntlPhone, validate } from '@/lib/validate'

describe('sanitize', () => {
  it('strips HTML tags and control characters', () => {
    expect(sanitize('<script>alert(1)</script>Hello <b>world</b>')).toBe('alert(1)Hello world')
    expect(sanitize('a\u0000b\u0007c')).toBe('abc')
  })
  it('collapses spaces, trims and limits length', () => {
    expect(sanitize('  a   b  ')).toBe('a b')
    expect(sanitize('x'.repeat(600), 500)).toHaveLength(500)
  })
  it('keeps line breaks for multiline text', () => {
    expect(sanitize('line1\nline2', 100, { multiline: true })).toBe('line1\nline2')
  })
})

describe('phone and email', () => {
  it('accepts Nigerian and international numbers', () => {
    for (const p of ['09034296519', '07077463224', '0803 123 4567', '+2348031234567', '2348031234567', '+14155552671']) expect(isPhone(p)).toBe(true)
  })
  it('rejects bad numbers', () => {
    for (const p of ['', '123', 'abcdefghijk', '0123456789012']) expect(isPhone(p)).toBe(false)
  })
  it('validates email', () => {
    expect(isEmail('patugofarm001@gmail.com')).toBe(true)
    expect(isEmail('no-at-sign')).toBe(false)
    expect(isEmail('a@b')).toBe(false)
  })
  it('converts to WhatsApp format', () => {
    expect(toIntlPhone('09034296519')).toBe('2349034296519')
    expect(toIntlPhone('+234 903 429 6519')).toBe('2349034296519')
  })
})

describe('validate()', () => {
  const rules = { name: { label: 'Name', required: true }, phone: { label: 'Phone', required: true, type: 'phone' }, email: { label: 'Email', type: 'email' } }
  it('returns errors and sanitised values', () => {
    const r = validate({ name: '<i>Ada</i>', phone: '12', email: 'x' }, rules)
    expect(r.ok).toBe(false)
    expect(r.values.name).toBe('Ada')
    expect(r.errors.phone).toBeTruthy()
    expect(r.errors.email).toBeTruthy()
  })
  it('passes good data and allows an empty optional email', () => {
    expect(validate({ name: 'Ada', phone: '08031234567', email: '' }, rules).ok).toBe(true)
  })
})
