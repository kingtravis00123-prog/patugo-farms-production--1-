import PageHeader from '@/components/sections/PageHeader'
import AnimatedButton from '@/components/motion/AnimatedButton'
import { openCookieSettings } from '@/lib/consent'
import { site } from '@/data/site'

const Wrap = ({ children }) => <section className="mx-auto max-w-3xl space-y-5 px-5 py-16 text-lg">{children}</section>
const H = ({ children }) => <h2 className="pt-4 text-2xl font-bold text-pond">{children}</h2>

/** STARTER TEXT ONLY. Have a Nigerian lawyer review both pages (including the Nigeria Data Protection Act 2023) before launch. */
export function Privacy() {
  return (
    <>
      <PageHeader title="Privacy policy" />
      <Wrap>
        <p>{site.name} ("we") runs this website. This page explains what personal information we collect and how we use it.</p>
        <H>What we collect</H>
        <p>Details you give us when you place an order, send an enquiry, book a visit or join our newsletter: your name, phone number, email address, the details of your request and any notes you add.</p>
        <H>Why we use it</H>
        <p>To reply to you, process and deliver orders, manage bookings, send the newsletter if you subscribed, keep business records and improve our service.</p>
        <H>Who processes it for us</H>
        <p>We use service providers to run the website and business: our database and hosting provider, an email delivery provider, a payment provider when you pay online, and, only if you allow it, analytics and advertising platforms. We do not sell your information.</p>
        <H>Cookies and tracking</H>
        <p>Essential storage keeps the site working. Analytics and advertising cookies (for example Google, Meta and TikTok) are only used if you accept them, and you can change your choice at any time. <button type="button" onClick={openCookieSettings} className="font-semibold text-patugo-600 underline">Open cookie settings</button>.</p>
        <H>Your rights</H>
        <p>You can ask to see, correct or delete your information, or unsubscribe from the newsletter, by emailing {site.email}. You may also complain to the Nigeria Data Protection Commission.</p>
        <H>Keeping it safe</H>
        <p>We limit access to our records and use secure, encrypted connections. No system is perfectly secure, so please contact us at once if you suspect a problem.</p>
        <p>Last updated: [add date].</p>
      </Wrap>
    </>
  )
}

export function Terms() {
  return (
    <>
      <PageHeader title="Terms of service" />
      <Wrap>
        <p>By using this website or buying from {site.name} you agree to these terms.</p>
        <H>Prices and availability</H>
        <p>Prices and stock shown on the website are a guide. We confirm the final price, quantity and collection details when we accept your order.</p>
        <H>Orders and payment</H>
        <p>An order is accepted only when we confirm it. Where we send a payment link, payment is processed by our payment provider and we never see or store your card details.</p>
        <H>Live and fresh fish</H>
        <p>Fish are harvested to order. Size and weight vary naturally. Please inspect your order on collection or delivery and tell us at once if there is a problem.</p>
        <H>Bookings and visits</H>
        <p>Booking requests are confirmed by us. Visitors must follow farm biosecurity and safety instructions. We may reschedule for weather or operational reasons.</p>
        <H>Content and liability</H>
        <p>Information on this site is for general guidance and is not professional fish-farming advice for your specific situation. To the extent the law allows, we are not liable for losses from relying on it.</p>
        <p>Last updated: [add date]. Governing law: Nigeria.</p>
      </Wrap>
    </>
  )
}

export function PaymentComplete() {
  return (
    <>
      <PageHeader title="Thank you" intro="If your payment went through, we will confirm your order shortly by phone, WhatsApp or email." />
      <Wrap><p>Your order is marked as paid once your bank confirms the payment to us, which is usually within a few minutes. If you have a question, call {site.phones.join(' or ')}.</p><AnimatedButton to="/" variant="green">Back to the homepage</AnimatedButton></Wrap>
    </>
  )
}

export function NotFound() {
  return (
    <>
      <PageHeader title="Page not found" intro="That page does not exist or has moved." />
      <Wrap><AnimatedButton to="/" variant="green">Back to the homepage</AnimatedButton></Wrap>
    </>
  )
}
