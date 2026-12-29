/* ==========================================================================
   UPRA — store content
   --------------------------------------------------------------------------
   Product names, claims, key ingredients and net weight are taken from the
   printed UPRA packs. Anything still marked PLACEHOLDER must be confirmed:
     - price            -> PLACEHOLDER, set real MRP
     - color / layer2   -> bar colours are estimated from the pack colours;
                           set them to the real two layers of each bar
   Fields set to `null` are hidden on the site (e.g. rating).
   Do not add claims that are not printed on the pack or otherwise verified.
   ========================================================================== */

export const STORE = {
  currency: 'INR',
  locale: 'en-IN',
  shipping: { standard: 0, express: 150 },   // PLACEHOLDER — set your real policy
  freeShippingNote: null,
};

export const CATEGORIES = ['Botanical', 'Aromatic', 'Fresh'];

// Printed on every pack
const BASE_ACTIVES = ['Kojic Acid', 'Niacinamide', 'Alpha Arbutin'];

export const PRODUCTS = [
  {
    id: 'de-tan',
    name: 'De-Tan',
    fullName: 'De-Tan Bathing Bar',
    tagline: 'Saffron & Sandalwood',
    short: 'Saffron & Sandalwood bathing bar with Kojic Acid and Niacinamide.',
    description:
      'The UPRA De-Tan Bathing Bar pairs saffron and sandalwood with Kojic Acid, Niacinamide and Alpha Arbutin in a two-layer bar. Suitable for all skin types.',
    category: 'Aromatic',
    mood: ['Saffron', 'Sandalwood'],
    infused: [...BASE_ACTIVES, 'Sandalwood', 'Saffron'],
    price: 199,                 // PLACEHOLDER
    weight: '125 g',
    color: '#d99a4e', speck: '#8c4f1c', layer2: '#f3e6cf',
    pack: { color: '#e3c99b', ink: '#2a2420', title: 'DE-TAN', sub: 'Saffron & Sandalwood' },
    rating: null, reviews: null,
    featured: true,
  },
  {
    id: 'amber-oud',
    name: 'Amber Oud',
    fullName: 'Amber Oud Bathing Bar',
    tagline: 'Royal Radiance',
    short: 'Oud-fragranced bathing bar with sandalwood, Kojic Acid and Niacinamide.',
    description:
      'The UPRA Amber Oud Bathing Bar is a rich, oud-fragranced two-layer bar with sandalwood, Kojic Acid, Niacinamide and Alpha Arbutin. Suitable for all skin types.',
    category: 'Aromatic',
    mood: ['Oud', 'Sandalwood'],
    infused: [...BASE_ACTIVES, 'Oud Fragrance', 'Sandalwood'],
    price: 249,                 // PLACEHOLDER
    weight: '125 g',
    color: '#5e211b', speck: '#2e0d0a', layer2: '#e8d4c0',
    pack: { color: '#5c2a22', ink: '#f6ede2', title: 'AMBER OUD', sub: 'ROYAL RADIANCE' },
    rating: null, reviews: null,
    featured: true,
  },
  {
    id: 'neem-tulsi',
    name: 'Neem-Tulsi',
    fullName: 'Neem-Tulsi Bathing Bar',
    tagline: 'Deep Purification & Detox',
    short: 'Neem extract and tulsi oil bathing bar with Kojic Acid and Niacinamide.',
    description:
      'The UPRA Neem-Tulsi Bathing Bar brings together neem extract and tulsi oil with Kojic Acid, Niacinamide and Alpha Arbutin in a two-layer bar. Suitable for all skin types.',
    category: 'Botanical',
    mood: ['Neem', 'Tulsi'],
    infused: [...BASE_ACTIVES, 'Neem Extract', 'Tulsi Oil'],
    price: 199,                 // PLACEHOLDER
    weight: '125 g',
    color: '#8fa547', speck: '#45561c', layer2: '#eef0dc',
    pack: { color: '#b5c94f', ink: '#1f3a1c', title: 'NEEM-TULSI', sub: 'Deep Purification & Detox' },
    rating: null, reviews: null,
    featured: true,
  },
  {
    id: 'rice-potato',
    name: 'Rice Potato',
    fullName: 'Rice Potato Bathing Bar',
    tagline: 'Brightening & Radiance',
    short: 'Rice husk and potato starch bathing bar with Kojic Acid and Niacinamide.',
    description:
      'The UPRA Rice Potato Bathing Bar combines rice husk and potato starch with Kojic Acid, Niacinamide and Alpha Arbutin in a two-layer bar. Suitable for all skin types.',
    category: 'Botanical',
    mood: ['Rice Husk', 'Potato Starch'],
    infused: [...BASE_ACTIVES, 'Rice Husk', 'Potato Starch'],
    price: 199,                 // PLACEHOLDER
    weight: '125 g',
    color: '#eadfae', speck: '#a8955a', layer2: '#faf6ea',
    pack: { color: '#e6dc8a', ink: '#2a2620', title: 'RICE POTATO', sub: 'Brightening & Radiance' },
    rating: null, reviews: null,
    featured: false,
  },
  {
    id: 'coolaqua',
    name: 'Coolaqua',
    fullName: 'Coolaqua Bathing Bar',
    tagline: 'Cooling Bar',
    short: 'Menthol and mint extract cooling bar with Kojic Acid and Niacinamide.',
    description:
      'The UPRA Coolaqua Bathing Bar is a cooling bar with menthol and mint extract, plus Kojic Acid, Niacinamide and Alpha Arbutin, in a two-layer bar. Suitable for all skin types.',
    category: 'Fresh',
    mood: ['Menthol', 'Mint'],
    infused: [...BASE_ACTIVES, 'Menthol', 'Mint Extract'],
    price: 199,                 // PLACEHOLDER
    weight: '125 g',
    color: '#8ccbd8', speck: '#3f7f8e', layer2: '#f1f7f7',
    pack: { color: '#a9d8e6', ink: '#1f3550', title: 'COOLAQUA', sub: 'COOLING BAR' },
    rating: null, reviews: null,
    featured: false,
  },
];

/* Benefits — all drawn from what is printed on every UPRA pack. */
export const BENEFITS = [
  { icon: 'form', title: 'Two Layers Bars', text: 'Every UPRA bar is made in two layers, as named on every pack.' },
  { icon: 'ritual', title: 'Kojic & Niacinamide', text: 'Each bar is infused with Kojic Acid, Niacinamide and Alpha Arbutin.' },
  { icon: 'leaf', title: 'Botanical Signatures', text: 'Saffron, sandalwood, oud, neem, tulsi, rice, potato and mint: one signature per bar.' },
  { icon: 'mood', title: 'All Skin Types', text: 'Every bar in the collection is labelled suitable for all skin types. 125 g each.' },
];

/* Ingredient showcase — botanicals as printed on the packs */
export const BOTANICALS = [
  { name: 'Saffron & Sandalwood', product: 'de-tan' },
  { name: 'Oud & Sandalwood', product: 'amber-oud' },
  { name: 'Neem & Tulsi', product: 'neem-tulsi' },
  { name: 'Rice Husk & Potato Starch', product: 'rice-potato' },
  { name: 'Menthol & Mint', product: 'coolaqua' },
];

export const FAQS = [
  { q: 'What does “Two Layers Bars” mean?', a: 'Every UPRA bathing bar is made in two layers, as printed on the pack.' },
  { q: 'Which ingredients are in every bar?', a: 'Each UPRA bar is infused with Kojic Acid, Niacinamide and Alpha Arbutin, plus its own signature botanicals. See each product page for the full “Infused With” list from the pack.' },
  { q: 'Which skin types are the bars for?', a: 'Every UPRA bar is labelled suitable for all skin types.' },
  { q: 'How much does each bar weigh?', a: 'Each bar has a net weight of 125 g.' },
  { q: 'How should I store my bar?', a: 'Keep it on a draining soap dish away from standing water so it stays firm between uses.' },
  { q: 'How do I track my order?', a: '[Add your order-tracking process here.]' },
];

export const SOCIAL = {
  instagram: '#',
  facebook: '#',
  pinterest: '#',
  whatsapp: null,               // e.g. '919876543210' (country code, no +) shows a WhatsApp button
  email: 'hello@example.com',   // PLACEHOLDER
  phone: null,                  // e.g. '+91 98765 43210' shows a phone row in the footer
  address: 'Diamond Industrial Estate, Ketki Pada, Dahisar East, Mumbai – 400068, Maharashtra, India.',
  mapPin: '19.2548074,72.8714864',   // Google Maps listing "Diamond Industrial Estate, Dahisar East"
};
