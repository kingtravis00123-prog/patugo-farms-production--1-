import { useState } from 'react'
import PageHeader from '@/components/sections/PageHeader'
import AnimatedButton from '@/components/motion/AnimatedButton'
import Field from '@/components/ui/Field'
import Social from '@/components/ui/Social'
import { waLink } from '@/data/site'
import { createOrder } from '@/lib/api'
import { validate } from '@/lib/validate'
import { trackEvent } from '@/lib/tracking'
import { useProducts } from '@/hooks/useProducts'

const rules = {
  name: { label: 'Your name', required: true, max: 120 },
  phone: { label: 'Phone number', required: true, type: 'phone', max: 30 },
  email: { label: 'Email', type: 'email', max: 200 },
  product: { label: 'Product', required: true, max: 200 },
  quantity: { label: 'Quantity', required: true, max: 200 },
  delivery: { label: 'Collection', max: 100 },
  notes: { label: 'Notes', max: 1000, multiline: true },
}

/** Records the order for the admin dashboard (if a backend is set up), then opens WhatsApp so no sale is lost. */
export default function Order() {
  const products = useProducts()
  const [errors, setErrors] = useState({})
  const submit = async (e) => {
    e.preventDefault()
    const { values: v, errors: errs, ok } = validate(Object.fromEntries(new FormData(e.target)), rules)
    setErrors(errs)
    if (!ok) return
    const wa = window.open('', '_blank')
    await createOrder(v)
    trackEvent('order', { product: v.product })
    const text = `Hello Patugo Farms, I would like to place an order.\nName: ${v.name}\nPhone: ${v.phone}\nProduct: ${v.product}\nQuantity: ${v.quantity}\nCollection: ${v.delivery}\nNotes: ${v.notes || 'None'}`
    if (wa) { wa.opener = null; wa.location.href = waLink(text) }
  }
  return (
    <>
      <PageHeader title="Place an order" intro="Fill in the form and send it to us on WhatsApp. We will reply to confirm availability, price and collection." />
      <section className="mx-auto max-w-2xl px-5 py-20">
        <form onSubmit={submit} noValidate className="space-y-5 rounded-3xl bg-white p-8 shadow-sm" aria-label="Order form">
          <Field label="Your name" name="name" error={errors.name} autoComplete="name" required />
          <Field label="Phone number" name="phone" type="tel" error={errors.phone} autoComplete="tel" required />
          <Field label="Email (optional, for your order confirmation)" name="email" type="email" error={errors.email} autoComplete="email" />
          <Field as="select" label="Product" name="product" error={errors.product}>{products.map((c) => <option key={c.id}>{c.name}</option>)}</Field>
          <Field label="Quantity and size (for example, 50 kg or 500 fingerlings)" name="quantity" error={errors.quantity} required />
          <Field as="select" label="Collection" name="delivery"><option>Pickup at farm</option><option>Delivery (please advise)</option></Field>
          <Field as="textarea" label="Notes" name="notes" rows={3} error={errors.notes} />
          <AnimatedButton type="submit" variant="green" className="w-full"><Social name="whatsapp" className="h-5 w-5" /> Send order on WhatsApp</AnimatedButton>
        </form>
      </section>
    </>
  )
}
