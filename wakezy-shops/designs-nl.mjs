// Ten Dutch shops, each built on something competitors do (see `seen`). The look is in styles/<slug>.css
// 60% white, 30% black, 10% mint. The mint comes from the cap of the tube.
const PALETTE = { field: '#ffffff', ink: '#0a0a0a', paper: '#ffffff', support: '#4fd8b4', foil: '#f5f5f5' };
const v = (family, file, weight = '100 900') => ({ family, file, weight });
const list = (type, items) => items.map((settings) => ({ type, settings }));
const p = (t) => `<p>${t}</p>`;

const usp = { type: 'usp-bar', settings: {}, list: list('fact', ['Kam zit in de dop', '100 ml', 'Zacht en verkoelend', 'Voor elke dag'].map((text) => ({ text }))) };
const reviews = { type: 'reviews', settings: { heading: 'Wat klanten zeggen' } };
const steps = (heading) => ({ type: 'steps', settings: { heading } });
const grid = (heading) => ({ type: 'product-grid', settings: { heading, limit: 9 } });
const hero = (heading, text, more = {}) => ({ type: 'hero', settings: { heading, text: p(text), use_sample: true, sample_photo: '', ...more } });
const photo = (sample, sample_alt, heading, text, color, flip = false) => ({ type: 'feature', settings: { sample, sample_alt, heading, text: p(text), color, flip } });
const packs = (heading, text, sample) => ({ type: 'packs', settings: { heading, text: p(text), question: 'Hoeveel tubes wil je?', sample }, list: list('pack', [
  { quantity: 1, title: '1 tube', note: 'Om te proberen', selected: true }, { quantity: 2, title: '2 tubes', note: 'Eén thuis, één in je tas', selected: false }, { quantity: 3, title: '3 tubes', note: 'Handig als je deelt', selected: false }]) });
const ingredients = (heading, text) => ({ type: 'ingredients', settings: { heading, text: p(text), all_label: 'Bekijk alle ingrediënten', all: 'Aqua, Glycerin, Hydrogenated Castor Oil, Carbomer, 1,2-Hexanediol, Arginine, Sodium DNA, Hydrolyzed Sponge, Caffeine, Centella Asiatica Extract, Hyaluronic Acid. De lijst op de verpakking is altijd leidend.' }, list: list('ingredient', [
  { name: 'PDRN', text: 'Staat op de verpakking als Sodium DNA. Hier dankt het serum zijn naam aan.', sample: 'dna.jpg' },
  { name: 'Cafeïne', text: 'Bekend uit koffie en al jaren populair in haarverzorging.', sample: 'cafeine.jpg' },
  { name: 'Centella asiatica', text: 'Extract van een plant die je veel in kalmerende verzorging tegenkomt.', sample: 'centella.jpg' },
  { name: 'Hyaluronzuur', text: 'Houdt vocht vast.', sample: 'hyaluron.jpg' }]) });
const QA = [
  ['Hoe gebruik ik het?', 'Was en droog je hoofdhuid. Haal de dop eraf, knijp zachtjes in de tube en kam het serum over je hoofdhuid. Laat het vanzelf intrekken.'],
  ['Moet ik het uitspoelen?', 'Nee, laat het serum gewoon intrekken.'],
  ['Hoe vaak mag ik het gebruiken?', 'Het serum is gemaakt voor dagelijks gebruik.'],
  ['Helpt het tegen haaruitval?', 'Dat beloven we niet. Het serum verzorgt je hoofdhuid. Heb je last van haaruitval? Vraag je huisarts om advies.'],
  ['Kan ik het gebruiken op een gevoelige hoofdhuid?', 'Test het eerst op een klein stukje huid. Stop als het irriteert, en gebruik het niet op een beschadigde huid.'],
  ['Hoeveel zit erin?', '100 ml per tube. Bewaar hem koel en droog.'],
];
const faq = (heading, open = 1, show_buy = false) => ({ type: 'questions', settings: { heading, open, show_buy }, list: list('question', QA.map(([question, a]) => ({ question, answer: p(a) }))) });
const compare = (heading) => ({ type: 'compare', settings: { heading, ours: 'Kam in de dop', theirs: 'Flesje met pipet', show_buy: true }, list: list('row', [
  { label: 'Aanbrengen', us: 'De kam legt je haar opzij en brengt het serum aan', them: 'Eerst een scheiding maken, dan druppelen' },
  { label: 'Verdelen', us: 'Met de kam', them: 'Met je vingertoppen' },
  { label: 'Doseren', us: 'Zachtjes in de tube knijpen', them: 'Druppels tellen' },
  { label: 'Masseren', us: 'Tegelijk met het kammen', them: 'Een extra stap' },
  { label: 'Opbergen', us: 'Dop erop en klaar', them: 'Flesje rechtop zetten' }]) });
const quiz = { type: 'quiz', settings: { heading: 'Doe de haartest', text: p('Drie korte vragen. Daarna weet je hoe je het serum het beste gebruikt.'), result: 'Zo doe jij het', care: 'Gebruik het serum niet op een beschadigde huid. Heb je klachten of veel haaruitval? Vraag je huisarts om advies.', sample: 'lach.jpg', alt: 'Lachende vrouw met lang bruin haar' }, list: list('question', [
  { question: 'Hoe voelt je hoofdhuid meestal?', answers: 'Droog of trekkerig\nGespannen na een lange dag\nSnel vet\nGewoon prima', tips: 'Gebruik het serum na het wassen, op een schone en droge hoofdhuid.\nNeem de tijd voor het kammen. De tandjes masseren terwijl je het serum verdeelt.\nBegin met een klein beetje, en alleen op je hoofdhuid.\nGebruik het zo vaak je wilt. Elke dag mag.' },
  { question: 'Hoe dik is je haar?', answers: 'Fijn\nGemiddeld\nDik of krullend', tips: 'Eén scheiding in het midden is vaak genoeg.\nMaak drie scheidingen: midden, links en rechts.\nWerk in kleine delen, zodat de kam bij je hoofdhuid komt.' },
  { question: 'Wanneer heb je er tijd voor?', answers: '’s Ochtends\n’s Avonds\nAlleen na het wassen', tips: 'Laat het serum eerst intrekken en style daarna je haar.\nBreng het aan voor het slapen en laat het vanzelf intrekken.\nDroog eerst je hoofdhuid en kam het serum er daarna in.' }]) };
const moments = (heading) => ({ type: 'moments', settings: { heading }, list: list('tile', [
  { title: 'Na het wassen', text: 'Op een schone, droge hoofdhuid', sample: 'portret.jpg' },
  { title: 'Na een lange dag', text: 'Even kammen, even koel', sample: 'scheiding.jpg' },
  { title: 'Voor je de deur uitgaat', text: 'Laat intrekken en style je haar', sample: 'lach.jpg' }]) });
const article = { type: 'story-article', settings: { heading: 'Goede haarverzorging begint bij je scheiding', text: p('De meeste producten gaan in je lengtes. Terwijl het levende deel een paar centimeter hoger zit.'), sample: 'duo.webp' }, list: [
  { type: 'photo', settings: { sample: 'scheiding.jpg', alt: 'Een scheiding in donker haar, van dichtbij', caption: 'Je hoofdhuid is gewoon huid. Alleen zie je hem bijna nooit.' } },
  { type: 'text', settings: { heading: 'Je haar is dood, je hoofdhuid niet', text: p('Klinkt hard, maar het klopt: het haar dat je ziet leeft niet meer. Je hoofdhuid wel. Daar zitten de haarzakjes en de talgklieren. Toch krijgt je gezicht elke avond crème, en je hoofdhuid hooguit een restje shampoo.') } },
  { type: 'text', settings: { heading: 'Het probleem zit in het aanbrengen', text: p('Een serum met een pipet belandt al snel in je haar in plaats van op je huid. Je maakt een scheiding, druppelt, wrijft uit en begint opnieuw. Geen wonder dat zo’n flesje vaak achter in de kast belandt.') + p('Bij deze tube zit de kam in de dop. De tandjes leggen je haar opzij, en als je zachtjes knijpt komt het serum er meteen bij.') } },
  { type: 'photo', settings: { sample: 'kam.jpg', alt: 'De mintgroene dop met de kam erin', caption: 'De kam zit onder een doorzichtige dop.' } },
  { type: 'text', settings: { heading: 'Wat je ervan mag verwachten', text: p('Een verkoelend gevoel en een verzorgde hoofdhuid. Het serum bevat onder meer cafeïne, centella asiatica en hyaluronzuur.') + p('Het is geen middel tegen haaruitval, en dat gaan we ook niet beweren. Verlies je veel haar? Ga dan langs je huisarts.') } },
  { type: 'text', settings: { heading: 'Zo doe je het', text: p('Was en droog je hoofdhuid. Kam het serum er gelijkmatig in. Laat het vanzelf intrekken. Dat is alles.') } }] };

// Pakket: the chosen shop, with more of its own
const facts = (...l) => ({ type: 'usp-bar', settings: {}, list: list('fact', l.map((text) => ({ text }))) });
const parts = { type: 'parts', settings: { heading: 'Van dichtbij', sample: 'studio-tube.webp', sample_alt: 'Tube PDRN haarserum van voren' }, list: list('part', [
  { title: 'Knijptube', text: 'Er zit 100 ml in. Jij bepaalt hoeveel eruit komt.', side: 'left', x: 9, y: 24 },
  { title: 'Past in je tas', text: 'Ruim 16 cm hoog en 8,5 cm breed.', side: 'right', x: 92, y: 36 },
  { title: 'Kam', text: 'De tandjes leggen je haar opzij. Zo komt het serum op je hoofdhuid.', side: 'left', x: 30, y: 86 },
  { title: 'Doorzichtige dop', text: 'Zit over de kam als je hem niet gebruikt.', side: 'right', x: 80, y: 91 }]) };
const pakketIngr = ingredients('Wat zit erin?', 'De vier bekendste ingrediënten op een rij.');
pakketIngr.list[0].settings.text = 'Staat groot op de tube, en als Sodium DNA in de ingrediëntenlijst.';
const pakketFaq = { type: 'questions', settings: { heading: 'Goed om te weten', open: 1, contact: 'contact', contact_text: 'Staat je vraag er niet bij?', contact_label: 'Stuur ons een bericht' }, list: list('question', [...QA, ['Kan ik mijn bestelling terugsturen?', 'Je hebt 14 dagen bedenktijd nadat je het pakketje hebt ontvangen. Stuur ons een bericht, dan leggen we uit hoe het werkt.']].map(([question, a]) => ({ question, answer: p(a) }))) };

export default [
  { slug: '11-pakket', name: 'Pakket', line: 'A dark studio, black-and-white photos and one color: the mint of the tube.', seen: 'Neofollics and Lujaine Hair give a discount from two or three items, and Vitalyn runs a bundle app.',
    colors: { ...PALETTE, support: '#7eb7aa' }, head: '"Gilda Display",Georgia,serif', headWeight: 400, body: '"Hanken Grotesk","Segoe UI",sans-serif', fonts: [v('Gilda Display', 'gilda-display-latin-400', '400'), v('Hanken Grotesk', 'hanken-grotesk-latin-wght')],
    theme: 'Maison PDRN', settings: { shop_name: 'Maison PDRN', promises: '14 dagen bedenktijd', deals_on: false, deal_2_name: '2e halve prijs', deal_2_off: 50, deal_3_name: '2+1 gratis', deal_3_off: 100 }, assets: 'nl-pakket',
    home: {
      packs: { type: 'packs', settings: { heading: 'PDRN', text: p('Verkoelend haarserum, met de kam in de dop.'), question: 'Hoeveel tubes wil je?', show_bar: true }, list: list('pack', [
        { quantity: 1, title: '1 tube', note: '100 ml', selected: true, sample: 'studio-1.webp' }, { quantity: 2, title: '2 tubes', note: '200 ml', selected: false, sample: 'studio-2.webp' }, { quantity: 3, title: '3 tubes', note: '300 ml', selected: false, sample: 'studio-3.webp' }]) },
      usp: facts('Kam in de dop', '100 ml', 'Verkoelend', 'Elke dag'), skin: photo('scheiding.jpg', 'Een scheiding in donker haar, van dichtbij', 'Precies op je hoofdhuid', 'De kam legt je haar opzij. Zo komt het serum op je huid en niet in je lengtes.', 'paper', true), parts, compare: compare('Waarom een kam?'), ingredients: pakketIngr, reviews, steps: { type: 'steps', settings: { heading: 'Zo gebruik je het', photos: false } }, faq: pakketFaq, grid: grid('Combineer met'),
      closing: { type: 'feature', settings: { sample: 'lok.jpg', sample_alt: 'Vrouw met lang bruin haar kijkt opzij', heading: 'Begin bij je hoofdhuid', text: p('Een verkoelend serum, met de kam in de dop. Eén tube bevat 100 ml.'), color: 'support', flip: false, show_buy: true } } },
    product: { suffix: 'haarserum', sections: { main: { type: 'main-product', settings: { show_express: true, counts: true, unit_one: 'tube', unit_more: 'tubes' } }, parts, ingredients: pakketIngr, steps: steps('Zo gebruik je het'), reviews, faq: pakketFaq, related: { type: 'related', settings: { heading: 'Meer uit de shop' } } } } },
  { slug: '12-haartest', name: 'Haartest', line: 'Starts with three questions and ends with personal advice on how to use it.', seen: 'Hairgivers, Chāmpo, Neofollics, Yuaia and Frøya all offer a hair test or routine finder.',
    colors: PALETTE, head: 'Gabarito,"Arial Rounded MT Bold",sans-serif', headWeight: 800, body: 'Figtree,"Segoe UI",sans-serif', fonts: [v('Gabarito', 'gabarito-latin-wght', '400 900'), v('Figtree', 'figtree-latin-wght', '300 900')],
    home: { quiz, steps: steps('In drie stappen'), lead: photo('kam.jpg', 'De mintgroene dop met de kam', 'Eén tube, geen losse kam nodig', 'Knijp zachtjes en kam. Het serum komt meteen op je hoofdhuid.', 'field'), reviews, faq: faq('Nog een vraag?'), grid: grid('Ook in de shop') } },
  { slug: '13-portret', name: 'Portret', line: 'One big face and very few words. Calm and expensive.', seen: 'Chāmpo opens with a full-screen portrait and one or two sentences.',
    colors: PALETTE, head: 'Jost,Futura,"Century Gothic",sans-serif', headWeight: 400, body: 'Jost,Futura,"Century Gothic",sans-serif', fonts: [v('Jost', 'jost-latin-wght')],
    home: { hero: hero('Zorg voor de huid onder je haar', 'Een verkoelend haarserum met de kam in de dop.', { sample_photo: 'portret.jpg' }), text: photo('scheiding.jpg', 'Een scheiding in donker haar', 'Precies op je scheiding', 'De kam legt je haar opzij en brengt het serum op je hoofdhuid.', 'paper'), steps: steps('Je routine'), lok: photo('lok.jpg', 'Vrouw met lang bruin haar', 'Laat het intrekken', 'Uitspoelen hoeft niet. Je hoofdhuid voelt fris en verzorgd.', 'support', true), reviews, faq: faq('Vragen', 0), grid: grid('De collectie') } },
  { slug: '14-vergelijk', name: 'Vergelijk', line: 'Puts the comb cap next to an ordinary dropper bottle.', seen: 'Vitalyn advertises “others” against its own serum.',
    colors: PALETTE, head: '"Familjen Grotesk","Helvetica Neue",sans-serif', headWeight: 700, body: '"Familjen Grotesk","Helvetica Neue",sans-serif', fonts: [v('Familjen Grotesk', 'familjen-grotesk-latin-wght', '400 700')],
    home: { hero: hero('Geen pipet. Gewoon kammen.', 'Haarserum met de kam in de dop.'), compare: compare('Wat is het verschil?'), comb: photo('scheiding.jpg', 'Een scheiding in donker haar', 'Op je huid, niet in je haar', 'De tandjes komen bij je scheiding. Daar hoort het serum.', 'field', true), steps: steps('Zo makkelijk is het'), reviews, faq: faq('Eerlijke antwoorden'), grid: grid('Meer') } },
  { slug: '15-verhaal', name: 'Verhaal', line: 'Reads like an article, with the buy button beside it.', seen: 'HiCurlies advertises with long personal stories instead of short product text.',
    colors: PALETTE, head: '"Newsreader",Georgia,serif', headWeight: 600, body: '"Newsreader",Georgia,serif', fonts: [v('Newsreader', 'newsreader-latin-wght', '200 800')],
    home: { article, steps: steps('In het kort'), ingredients: ingredients('Wat staat er op de tube?', 'Zonder grote woorden.'), reviews, faq: faq('Lezers vragen'), grid: grid('Ook in de winkel') } },
  { slug: '16-ingredienten', name: 'Ingrediënten', line: 'Opens with what is inside, shown large.', seen: 'Act+Acre and Neofollics sell on ingredients and explanation.',
    colors: PALETTE, head: '"Red Hat Display","Segoe UI",sans-serif', headWeight: 800, body: '"Red Hat Display","Segoe UI",sans-serif', fonts: [v('Red Hat Display', 'red-hat-display-latin-wght', '300 900')],
    home: { ingredients: ingredients('Vier dingen in één tube', 'PDRN, cafeïne, centella en hyaluronzuur, in een serum dat je er zo in kamt.'), packs: packs('PDRN haarserum', '100 ml, met de kam in de dop.', 'hero-tube.webp'), steps: steps('Zo gebruik je het'), lead: photo('scheiding.jpg', 'Een scheiding in donker haar', 'Voor je hoofdhuid', 'Verzorgt en verkoelt. Laat het vanzelf intrekken.', 'support', true), reviews, faq: faq('Alles wat je wilt weten'), grid: grid('Meer producten') } },
  { slug: '17-momenten', name: 'Momenten', line: 'Tiles for each moment of the day.', seen: 'Yuaia uses a colorful panel, short facts on top and tiles per wish.',
    colors: PALETTE, head: 'Gloock,Georgia,serif', headWeight: 400, body: '"Nunito Sans","Segoe UI",sans-serif', fonts: [v('Gloock', 'gloock-latin-400', '400'), v('Nunito Sans', 'nunito-sans-latin-wght', '200 1000')],
    home: { usp, hero: hero('Een fijn moment voor je hoofdhuid', 'Kam het verkoelende serum erin en laat het intrekken.', { sample_photo: 'lach.jpg' }), moments: moments('Wanneer gebruik jij het?'), steps: steps('Zo doe je het'), comb: photo('kam.jpg', 'De mintgroene dop met de kam', 'Kam inbegrepen', 'Hij zit onder de doorzichtige dop. Altijd bij de hand.', 'support', true), reviews, faq: faq('Veelgestelde vragen'), grid: grid('Meer voor je haar') } },
  { slug: '18-veld', name: 'Veld', line: 'A flower field and big cheerful letters.', seen: 'Frøya opens with a nature photo instead of a product shot.',
    colors: PALETTE, head: 'Caprasimo,"Cooper Black",serif', headWeight: 400, body: 'Figtree,"Segoe UI",sans-serif', fonts: [v('Caprasimo', 'caprasimo-latin-400', '400'), v('Figtree', 'figtree-latin-wght', '300 900')],
    home: { hero: hero('Fris van boven', 'Verkoelend haarserum dat je er zo in kamt.', { sample_photo: 'veld.jpg' }), steps: steps('Kammen maar'), centella: photo('centella.jpg', 'Blad van de centella asiatica met druppels', 'Met centella asiatica', 'Een plant die je veel in kalmerende verzorging tegenkomt. Net als cafeïne en hyaluronzuur zit hij in dit serum.', 'support', true), blond: photo('blond.jpg', 'Vrouw met lang blond haar', 'Uitspoelen? Hoeft niet', 'Laat het vanzelf intrekken en ga naar buiten.', 'field'), reviews, faq: faq('Even checken'), grid: grid('Pluk er nog een') } },
  { slug: '19-doos', name: 'Doos', line: 'Tube and box as the centerpiece on a mint stage.', seen: 'Bask & Lather puts its products large on a stage.', stage: true,
    colors: PALETTE, head: '"Krona One","Arial Black",sans-serif', headWeight: 400, body: 'Sora,"Segoe UI",sans-serif', fonts: [v('Krona One', 'krona-one-latin-400', '400'), v('Sora', 'sora-latin-wght', '100 800')],
    home: { hero: hero('Haarserum met een kam', 'Tube van 100 ml, netjes in een doos.', { sample_cutout: 'duo.webp' }), steps: steps('Uitpakken en kammen'), lead: photo('lok.jpg', 'Vrouw met lang bruin haar', 'Koel op je hoofdhuid', 'Zacht en verkoelend. Laat het vanzelf intrekken.', 'support'), ingredients: ingredients('Binnenin', 'Vier ingrediënten om te onthouden.'), reviews, faq: faq('Voor je bestelt'), grid: grid('Nog meer moois') } },
  { slug: '20-vragen', name: 'Vragen', line: 'A conversation: the visitor asks, the shop answers honestly.', seen: 'Act+Acre and Hairgivers win trust with reviews and advice. Without reviews yet, honest answers do that job.',
    colors: PALETTE, head: 'Onest,"Segoe UI",sans-serif', headWeight: 750, body: 'Onest,"Segoe UI",sans-serif', fonts: [v('Onest', 'onest-latin-wght')],
    home: { faq: faq('Vraag maar raak', 6, true), packs: packs('Overtuigd?', 'Haarserum met de kam in de dop, 100 ml.', 'duo.webp'), steps: steps('Laat zien hoe het werkt'), lead: photo('lach.jpg', 'Lachende vrouw met lang bruin haar', 'Geen grote beloftes', 'Wel een fijn, verkoelend serum voor elke dag.', 'field', true), reviews, grid: grid('Wat hebben jullie nog meer?') } },
];
