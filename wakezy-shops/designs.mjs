// Name, colors, fonts and home page of each shop. The look itself is in styles/<slug>.css
const steps = (heading) => ({ type: 'steps', settings: { heading } });
const grid = (heading) => ({ type: 'product-grid', settings: { heading, limit: 9 } });
const feature = (sample, sample_alt, heading, text, color, flip = false) => ({ type: 'feature', settings: { sample, sample_alt, heading, text: `<p>${text}</p>`, color, flip } });
const hero = (heading, text, more = {}) => ({ type: 'hero', settings: { heading, text: `<p>${text}</p>`, use_sample: true, ...more } });
const COMB = 'Close-up of the clear comb teeth on the serum tube';
const USE = 'Woman combing the serum along her hair part';
const FACE = 'Woman pressing the comb cap against her scalp';
const v = (family, file, range = '100 900') => ({ family, file, weight: range });

export default [
  { slug: '01-citron', name: 'Citron', line: 'Loud and awake. The tube hangs into a citron field.', core: true },
  {
    slug: '02-plunge', name: 'Plunge', line: 'All electric blue, with the tube floating on its side.', tube: 'dark',
    colors: { field: '#1b3bff', ink: '#ffffff', paper: '#1b3bff', support: '#0f27c4', foil: '#ffffff' },
    head: 'Unbounded,"Arial Black",sans-serif', headWeight: 500, body: 'Figtree,"Segoe UI",sans-serif',
    fonts: [v('Unbounded', 'unbounded-latin-wght', '200 900'), v('Figtree', 'figtree-latin-wght', '300 900')],
    home: { hero: hero('Cool your scalp down', 'A brush-on scalp serum with a gentle, cooling effect.'), steps: steps('In at the roots'), use: feature('serum-face.jpg', FACE, 'Feel it where it lands', 'The comb parts your hair, so the serum goes on right at the scalp.', 'support'), grid: grid('More to try') },
  },
  {
    slug: '03-cover', name: 'Cover', line: 'A fashion magazine: big masthead, full photo, black on white.',
    colors: { field: '#ffffff', ink: '#111111', paper: '#ffffff', support: '#ecebe8', foil: '#f4f4f2' },
    head: '"Bodoni Moda",Didot,"Times New Roman",serif', headWeight: 500, body: '"Instrument Sans","Helvetica Neue",sans-serif',
    fonts: [v('Bodoni Moda', 'bodoni-moda-latin-wght', '400 900'), v('Instrument Sans', 'instrument-sans-latin-wght', '400 700')],
    home: { hero: hero('The scalp gets its own routine', 'A brush-on serum with the comb built in.', { use_sample: false, sample_photo: 'serum-scene.jpg' }), use: feature('serum-comb.jpg', COMB, 'A comb, and the serum inside it', 'Squeeze the tube and clear teeth apply the serum while they part your hair.', 'paper', true), steps: steps('How it is done'), face: feature('serum-face.jpg', FACE, 'Gentle, cooling, daily', 'It nourishes and soothes the scalp and leaves it comfortable and refreshed.', 'support'), grid: grid('The selection') },
  },
  {
    slug: '04-lab', name: 'Lab sheet', line: 'A clear fact sheet. Everything a buyer asks, on the first screen.',
    colors: { field: '#ffffff', ink: '#0d1616', paper: '#ffffff', support: '#d9f3ef', foil: '#eff3f3' },
    head: '"IBM Plex Sans","Helvetica Neue",sans-serif', headWeight: 500, body: '"IBM Plex Sans","Helvetica Neue",sans-serif',
    fonts: [v('IBM Plex Sans', 'ibm-plex-sans-latin-400', '400'), v('IBM Plex Sans', 'ibm-plex-sans-latin-500', '500'), v('IBM Plex Sans', 'ibm-plex-sans-latin-600', '600'), v('IBM Plex Mono', 'ibm-plex-mono-latin-400', '400')],
    home: {
      sheet: { type: 'fact-sheet', settings: { heading: 'Brush‑on scalp serum', text: '<p>Cooling care for your scalp, applied with the comb in the cap.</p>', facts_heading: 'The facts', use_sample: true }, blocks: { a: ['Type', 'Scalp serum'], b: ['Feel', 'Gentle, cooling'], c: ['Applicator', 'Built-in comb'], d: ['Hair', 'Dry or towel-dried'], e: ['Rinse', 'No, leave it in'], f: ['Use', 'Daily'] }, block_type: 'fact' },
      steps: steps('Directions'), comb: feature('serum-comb.jpg', COMB, 'Applicator', 'Clear teeth part your hair and apply the serum at the roots.', 'support', true), grid: grid('All products'),
    },
  },
  {
    slug: '05-midnight', name: 'Midnight', line: 'Dark and quiet, with silver type taken from the foil.', tube: 'dark',
    colors: { field: '#07110f', ink: '#e9efee', paper: '#07110f', support: '#12312d', foil: '#e6eaea' },
    head: '"Tenor Sans",Optima,sans-serif', headWeight: 400, body: '"Albert Sans","Segoe UI",sans-serif',
    fonts: [v('Tenor Sans', 'tenor-sans-latin-400', '400'), v('Albert Sans', 'albert-sans-latin-wght')],
    home: { hero: hero('The last step before bed', 'Comb it in, massage, leave it. A cooling serum for your scalp.'), steps: steps('Tonight'), use: feature('serum-face.jpg', FACE, 'Leave it in tonight', 'No rinsing. It nourishes and soothes the scalp.', 'support', true), grid: grid('Also in the dark') },
  },
  {
    slug: '06-tiles', name: 'Pop tiles', line: 'Everything in bright, rounded tiles. Playful and quick to scan.',
    colors: { field: '#ffd1e3', ink: '#2b0a3d', paper: '#ffffff', support: '#ff9a3d', foil: '#efe6ff' },
    head: 'Rubik,"Arial Rounded MT Bold",sans-serif', headWeight: 800, body: 'Rubik,"Segoe UI",sans-serif',
    fonts: [v('Rubik', 'rubik-latin-wght', '300 900')],
    home: { tiles: { type: 'tiles', settings: { heading: 'Squeeze, comb, done', text: '<p>A cooling scalp serum with the comb in the cap.</p>', note: 'No rinsing needed', photo_alt: FACE, use_sample: true } }, grid: grid('Grab another') },
  },
  {
    slug: '07-blush', name: 'Blush', line: 'Soft pink bathhouse with arches and oxblood type.',
    colors: { field: '#f8c8cf', ink: '#5b0f20', paper: '#fde8ea', support: '#ee9fab', foil: '#ffffff' },
    head: '"Young Serif",Georgia,serif', headWeight: 400, body: 'Figtree,"Segoe UI",sans-serif',
    fonts: [v('Young Serif', 'young-serif-latin-400', '400'), v('Figtree', 'figtree-latin-wght', '300 900')],
    home: { hero: hero('Be kind to your scalp', 'A gentle, cooling serum you comb in every day.', { sample_photo: 'serum-face.jpg' }), steps: steps('A small ritual'), use: feature('serum-scene.jpg', USE, 'Leave it in and carry on', 'No rinsing. The serum soothes your scalp and leaves it comfortable and refreshed.', 'support'), grid: grid('More care') },
  },
  {
    slug: '08-price-tag', name: 'Price tag', line: 'The price is the headline. Direct, red, made for ads.',
    colors: { field: '#e4002b', ink: '#120507', paper: '#ffffff', support: '#ffffff', foil: '#f1f1f1' },
    head: 'Archivo,"Arial Black",sans-serif', headWeight: 850, body: 'Archivo,Arial,sans-serif', tube: 'dark',
    fonts: [{ family: 'Archivo', file: 'archivo-latin-wdth', weight: '100 900', stretch: '62% 125%' }],
    home: { hero: hero('Scalp serum with a comb in the cap', 'Gentle, cooling, no rinsing.'), steps: steps('Three moves'), comb: feature('serum-comb.jpg', COMB, 'Squeeze here, comb there', 'Clear teeth part your hair and apply the serum at the roots.', 'support', true), grid: grid('Same shelf') },
  },
  {
    slug: '09-story', name: 'Story', line: 'Full-screen slides you scroll through, with the buy button always there.',
    colors: { field: '#ff6b4a', ink: '#0d0b14', paper: '#ffffff', support: '#d9c9ff', foil: '#f2f0f7' },
    head: '"Schibsted Grotesk","Helvetica Neue",sans-serif', headWeight: 800, body: '"Schibsted Grotesk","Helvetica Neue",sans-serif',
    fonts: [v('Schibsted Grotesk', 'schibsted-grotesk-latin-wght', '400 900')],
    home: { story: { type: 'story', settings: { heading: 'Your scalp, combed cool', text: '<p>A gentle, cooling serum with the comb built into the cap.</p>', end_heading: 'That is the whole routine', photo_alt: FACE, use_sample: true } }, grid: grid('Next up') },
  },
  {
    slug: '10-poster', name: 'Poster', line: 'Huge type and a tilted tube on orange. Built to stop a thumb.', tube: 'dark',
    colors: { field: '#ff4d17', ink: '#190a05', paper: '#ffffff', support: '#62cbc5', foil: '#f3f0ee' },
    head: 'Anton,Impact,sans-serif', headWeight: 400, body: 'Archivo,Arial,sans-serif',
    fonts: [v('Anton', 'anton-latin-400', '400'), { family: 'Archivo', file: 'archivo-latin-wdth', weight: '100 900', stretch: '62% 125%' }],
    home: { hero: hero('Comb it in', 'Cooling scalp serum with the comb in the cap.'), steps: steps('Do this'), use: feature('serum-use.jpg', USE, 'Then get on with your day', 'Leave it in. Your scalp feels comfortable and refreshed.', 'support', true), grid: grid('The rest') },
  },
];
