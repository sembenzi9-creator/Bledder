# Productfoto's

`maak_fotos.py` maakt nieuwe productfoto's uit de echte foto's van de armband:
`python3 maak_fotos.py <uitvoermap> [pols bord beige set jaar kaart lach lach2]` (nodig: numpy, scipy, pillow, fonttools, brotli).

- **pols, bord**: de echte foto's, met per maand de steenkleuren die op de productfoto van die maand gemeten zijn.
- **beige, set, jaar, kaart**: de echte armband uit de witte productfoto, op een nagemaakte beige ondergrond met schaduw.
- **lach**: foto van Pexels (`bron/lach.jpg`, pexels-guilhermealmeida-1858175), met de echte armband om de pols gelegd. Aan de persoon zelf is niets veranderd.
- **lach2**: tweede versie van die foto (`bron/lach2.png`, aangeleverd). Alleen de twee stenen zijn vervangen door de echte, want op de foto zat er ruimte tussen.

Let op: voor de herkenbare persoon op `lach` en `lach2` is toestemming (model release) nodig voordat de foto in de live winkel komt.

In de winkel: lach2 (als `lach-NN.webp`), pols en bord (per maand), set juli met maart en alle twaalf. De rest is voor advertenties en social media.

## Scherpe close-ups

`python3 maak_groot.py <uitvoermap>` maakt `groot-NN.webp` en `sluiting.webp`, voor de plekken waar de armband heel groot in beeld staat (bovenaan de homepage, het Valentijnsblok en de sluiting).
De bron staat in `bron/scherp/`: de echte productfoto's, 4x vergroot met Real-ESRGAN x4plus (het model uit het Python-pakket `realesrgan-ncnn-py`, gedraaid met `ncnn` op de processor). De ketting is op alle twaalf productfoto's gelijk, daarom staat die er maar een keer in.
In het thema: `render 'variant-image', ..., close: true` en `render 'variant-data', ..., close: true`.

## Extra foto's van de naamketting

`node maak_ketting.cjs <map met grote druppels> <uitvoermap>` tekent `ketting-dichtbij`, `ketting-goud-en-zilver`, `ketting-drie-namen` en `ketting-stenen` met de ketting van de productpagina zelf. De grote druppels komen uit `maak_druppels.py` (zelfde stenen, `W, H` hoger).
De foto's van de leverancier zijn niet gebruikt: alle zeven zijn van Olivia Jewelry (vergeleken op 27-12-2026 met "Signature Name and Birthstone Necklace"). Vervang de tekeningen door echte foto's zodra er een ketting binnen is.
