import { motion } from 'motion/react'
import Social from '@/components/ui/Social'
import { waLink } from '@/data/site'

export default function WhatsAppButton() {
  return (
    <motion.a href={waLink()} target="_blank" rel="noreferrer" aria-label="Chat with Patugo Farms on WhatsApp"
      initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1.6, type: 'spring' }} whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.94 }}
      className="fixed bottom-5 right-5 z-[60] grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-lg">
      <Social name="whatsapp" className="h-7 w-7" />
    </motion.a>
  )
}
