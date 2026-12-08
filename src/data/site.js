// Single source of truth for Patugo Farms content. Edit here, not in components.
export const site = {
  name: 'Patugo Farms Ltd',
  short: 'Patugo Farms',
  tagline: 'Fresh, healthy, quality fish, from our farm to your table.',
  phones: ['09034296519', '07077463224'],
  whatsapp: '2349034296519', // international format, no + sign
  email: 'patugofarm001@gmail.com',
  address: 'No 4 Rumuebekwe Estate, along Shell Residential Estate, Port Harcourt, Rivers State',
  mapQuery: 'No4 rumuebekwe estate, along shell residential estate Port Harcourt Rivers State',
  hours: [{ days: 'Monday to Saturday', time: '7:00am to 5:00pm' }, { days: 'Sunday', time: 'Closed' }],
  // Add real links; empty ones are hidden automatically.
  socials: { facebook: '', instagram: '', tiktok: '', youtube: '', x: '' },
  // Put a video at /public/media/hero.mp4 and set this to '/media/hero.mp4'. Leave '' for the animated pond.
  heroVideo: '',
  // Only add numbers you can prove. Items with value null are hidden.
  stats: [
    { value: null, suffix: '+', label: 'Years farming catfish' },
    { value: null, suffix: '+', label: 'Customers served' },
    { value: null, suffix: ' kg', label: 'Monthly harvest capacity' },
    { value: 6, suffix: '', label: 'Days a week we are open' },
    { value: 6, suffix: '', label: 'Product and service lines' },
  ],
}

export const waLink = (text = 'Hello Patugo Farms, I would like to make an enquiry.') =>
  `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`

export const categories = [
  { id: 'table', name: 'Table-size fish', blurb: 'Fresh catfish and tilapia, harvested to order.', unit: 'per kg', tone: 'from-patugo to-pond-2', items: ['Live catfish', 'Fresh catfish', 'Tilapia'], image_url: '/images/table size fish-img.jpg' },
  { id: 'fingerlings', name: 'Fingerlings', blurb: 'Healthy young catfish for stocking your ponds.', unit: 'per piece', tone: 'from-reed to-patugo', items: ['Catfish fingerlings'], image_url: '/images/fingerlings-img.jpg' },
  { id: 'juveniles', name: 'Juveniles', blurb: 'Larger young fish that save farmers weeks of grow-out.', unit: 'per piece', tone: 'from-pond-2 to-patugo-600', items: ['Catfish juveniles'], image_url: '/images/juveniles-img.jpg' },
  { id: 'smoked', name: 'Smoked fish', blurb: 'Processed, dried and packaged for home, market and restaurant.', unit: 'per pack', tone: 'from-amber to-pond-2', items: ['Smoked catfish', 'Smoked tilapia'], image_url: '/images/smoked-fish-img.jpg' },
  { id: 'broodstock', name: 'Broodstock', blurb: 'Breeding stock, where available. Ask us about current stock.', unit: 'enquire', tone: 'from-patugo-600 to-pond', items: ['Catfish broodstock'], image_url: '/images/broodstock-img.jpg' },
  { id: 'services', name: 'Fish farming services', blurb: 'Training, consultancy and farm support for new and growing farmers.', unit: 'enquire', tone: 'from-pond to-patugo', items: ['Pond set-up advice', 'Farmer training', 'Farm consultancy'], image_url: '/images/fish farming service-img.jpg' },
]

export const practices = [
  { id: 'water', icon: 'Droplets', title: 'Water quality management', text: 'Ponds are tested for oxygen, pH, ammonia and temperature, and water is exchanged or treated before conditions slip.' },
  { id: 'health', icon: 'HeartPulse', title: 'Fish health monitoring', text: 'Fish are observed daily for appetite, colour and movement so problems are caught early and isolated fast.' },
  { id: 'feed', icon: 'Wheat', title: 'Feeding practices', text: 'Quality feed is given in measured portions at set times, sized to the fish, to cut waste and keep water clean.' },
  { id: 'clean', icon: 'Sparkles', title: 'Pond cleanliness', text: 'Uneaten feed, sludge and debris are removed on a routine schedule and ponds are cleaned between batches.' },
  { id: 'bio', icon: 'ShieldCheck', title: 'Biosecurity practices', text: 'Controlled access, foot and equipment hygiene, and separate holding for new stock protect every pond.' },
  { id: 'handling', icon: 'Hand', title: 'Safe fish handling', text: 'Gentle netting, clean containers and short holding times reduce stress and keep fish in good condition.' },
  { id: 'env', icon: 'Leaf', title: 'Environmental responsibility', text: 'We manage pond effluent responsibly, use water carefully and keep the farm clean for our neighbours.' },
]

export const operations = [
  { id: 'ponds', icon: 'Waves', title: 'Ponds and production facilities', text: 'Grow-out ponds where catfish are raised from stocking to harvest size.' },
  { id: 'hatchery', icon: 'Egg', title: 'Hatchery operations', text: 'Breeding and nursery work that supplies fingerlings and juveniles.' },
  { id: 'feeding', icon: 'Wheat', title: 'Feeding processes', text: 'Scheduled, measured feeding adjusted to fish size and water conditions.' },
  { id: 'water', icon: 'Droplets', title: 'Water management systems', text: 'Supply, drainage and monitoring that keep each pond within safe limits.' },
  { id: 'harvest', icon: 'Fish', title: 'Fish harvesting', text: 'Harvests are planned around orders so customers get fish at their freshest.' },
  { id: 'storage', icon: 'Snowflake', title: 'Storage and handling', text: 'Clean holding, chilling and packing for fresh and smoked products.' },
  { id: 'infra', icon: 'Warehouse', title: 'Infrastructure and equipment', text: 'Pumps, nets, aeration, smoking and packing equipment supporting daily work.' },
]

export const faqs = [
  { q: 'How do I place an order?', a: 'Use the order form on the Order page. It prepares a WhatsApp message to our team with your selection. You can also call 09034296519 or 07077463224.' },
  { q: 'Do you supply restaurants, wholesalers and distributors?', a: 'Yes. Tell us the species, size, quantity and how often you need supply, and we will confirm availability and a price.' },
  { q: 'Can I buy fingerlings or juveniles for my own pond?', a: 'Yes. We supply catfish fingerlings and larger juveniles. Contact us for current stock and quantities.' },
  { q: 'Where is the farm and when can I visit?', a: 'We are at No 4 Rumuebekwe Estate, along Shell Residential Estate, Port Harcourt. We are open 7:00am to 5:00pm, Monday to Saturday. Please call ahead before visiting.' },
  { q: 'Do you offer training or farm support?', a: 'We offer training, consultancy and farm support where available. Send us a message with what you need.' },
  { q: 'How do I pay?', a: 'Payment details are confirmed with your order. Online payment will be added in a later release.' },
]

export const testimonials = [
  { name: 'Obi Miracle', role: 'Fish Farmer.', quote: 'I have bought fingerlings from Patugo Farms several times, and the quality has been impressive. They are healthy, active and growing well in my ponds.' },
  { name: 'Ogechi', role: 'Fish Trader.', quote: 'Since I started buying from Patugo, getting quality catfish for my customers has been easier. Their fish sizes are good, and the price and supply has been reliable.' },
  { name: 'Madam Happy', role: 'Restaurant Owner.', quote: 'My customers love fresh, good-sized catfish, and Patugo Farms has been a dependable supplier. I’m happy with the quality they deliver.' },
]

export const values = [
  { title: 'Quality first', text: 'Healthy fish begin with clean water and careful feeding.' },
  { title: 'Honesty', text: 'Clear prices, real availability and straight answers.' },
  { title: 'Care for the farm and its neighbours', text: 'We farm responsibly and keep our impact low.' },
  { title: 'Service', text: 'Easy ordering and reliable supply for every customer.' },
]

// About page content. Draft wording: edit with your real story. Leave arrays empty until you have verified entries.
export const about = {
  story: [
    'Patugo Farms Ltd is a catfish farm at Rumuebekwe, Port Harcourt, in Rivers State. We raise catfish and tilapia and supply table-size fish, fingerlings, juveniles, broodstock and smoked fish to households, restaurants, wholesalers and fellow farmers.',
    'We are a working farm first: our days are spent on water, feed and fish health, and we sell what we would be proud to eat ourselves.',
  ],
  mission: 'To supply healthy, fresh, fairly priced fish and fish-farming support to our customers, grown with care for water, animals and community.',
  vision: 'To be the first name people in Rivers State think of for quality catfish and trusted fish-farming support.',
  philosophy: 'Good fish come from good water. We keep ponds clean, feed sensibly, watch the fish daily and harvest to order, so quality is built in long before the fish reach you.',
  different: [
    'One farm for every need: table fish, fingerlings, juveniles, broodstock and smoked fish.',
    'Support for farmers as well as buyers, including training and consultancy where available.',
    'Easy ordering by WhatsApp, phone or the website.',
    'Open six days a week, with a real farm address you can visit.',
  ],
  team: [
    { name: 'Fred Nwosu ugochukwu', role: 'Director', image: '/images/director-img.jpg' },
    { name: 'lolo Nwosu ugochukwu', role: 'Assitant Director', image: '/images/asst-director-img.jpg' },
  ],
  milestones: [], // [{ year, text }]
  certifications: [], // e.g. ['NAFDAC registration', 'Ministry of Agriculture approval']. Add only what you hold.
}
