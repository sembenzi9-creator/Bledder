# Productfoto's

`maak_fotos.py` maakt nieuwe productfoto's uit de echte foto's van de armband:
`python3 maak_fotos.py <uitvoermap> [pols bord beige set jaar kaart lach lach2]` (nodig: numpy, scipy, pillow, fonttools, brotli).

- **pols, bord**: de echte foto's, met per maand de steenkleuren die op de productfoto van die maand gemeten zijn.
- **beige, set, jaar, kaart**: de echte armband uit de witte productfoto, op een nagemaakte beige ondergrond met schaduw.
- **lach**: foto van Pexels (`bron/lach.jpg`, pexels-guilhermealmeida-1858175), met de echte armband om de pols gelegd. Aan de persoon zelf is niets veranderd.
- **lach2**: tweede versie van die foto (`bron/lach2.png`, aangeleverd). Alleen de twee stenen zijn vervangen door de echte, want op de foto zat er ruimte tussen.

Let op: voor de herkenbare persoon op `lach` en `lach2` is toestemming (model release) nodig voordat de foto in de live winkel komt.

In de winkel: lach2 (als `lach-NN.webp`), pols en bord (per maand), set juli met maart en alle twaalf. De rest is voor advertenties en social media.
