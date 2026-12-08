import { Droplets, HeartPulse, Wheat, Sparkles, ShieldCheck, Hand, Leaf, Waves, Egg, Fish, Snowflake, Warehouse } from 'lucide-react'

// Explicit map keeps the bundle small (importing * from lucide would ship every icon).
const icons = { Droplets, HeartPulse, Wheat, Sparkles, ShieldCheck, Hand, Leaf, Waves, Egg, Fish, Snowflake, Warehouse }
export default function Icon({ name, ...props }) {
  const C = icons[name] || Fish
  return <C aria-hidden="true" {...props} />
}
