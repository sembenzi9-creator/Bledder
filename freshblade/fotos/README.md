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

## Foto's van de naamketting

`ketting3d/ketting3d.py` bouwt de naamketting in 3D met Blender en maakt er een foto van: schakels, naam uit een stuk metaal, geslepen steen met drie klauwen, en een halsbuste waar de ketting overheen valt.

    pip install bpy numpy fonttools shapely        (Python 3.13)
    python ketting3d/ketting3d.py ketting3d/F1-gedragen.json uit.png
    python ketting3d/kaart.py F6-stenen.png stenen.png        (zet de maanden erbij)

In een json-bestand staan naam, maand (1 tot 12), metaal (goud of zilver), licht en camera. Een foto van 1500 x 1500 duurt ongeveer 2,5 minuut. Kies voorbeeldnamen zonder losse punt (geen i of j).

Alles is op maat nagemaakt, maar het blijven voorbeelden: dat staat ook onder de grote ketting op de productpagina. Vervang ze door echte foto's zodra er een ketting binnen is.
De foto's van de leverancier zijn niet gebruikt: alle zeven zijn van Olivia Jewelry (vergeleken op 27-12-2026 met "Signature Name and Birthstone Necklace").

`maak_ketting.cjs` maakte de eerdere, getekende versies met de ketting van de productpagina zelf.

## Foto's voor het blok "Gemaakt om vaak te dragen"

`ketting3d/B1-belofte-ketting.json`, `B2-belofte-armband.json` en `B3-zandgolven.json` geven de avondzonfoto's en de zandgolven (script `ketting3d.py`). De zandgolven zijn daarna voor 45% met beige gemengd, zodat de tekst goed leesbaar blijft.
In de winkel staan ze bij Bestanden in Shopify (`belofte-ketting.jpg`, `belofte-armband.jpg`, `zandgolven.jpg`).

De tekst belooft alleen wat bekend is: roestvrij staal, verstelbaar, op naam gemaakt. Waterdicht, 18 karaat verguld, nikkelvrij en garantie staan er bewust niet in: dat heeft de leverancier nog niet bevestigd.

## Filmpjes voor de videoslider

Met een blok `film` in het json-bestand maakt `ketting3d.py` een reeks beelden waarin de camera langzaam beweegt. De acht scenes staan in `ketting3d/film/`.

    python ketting3d/ketting3d.py ketting3d/film/ketting-emma.json beelden/ketting-emma        (36 beelden, ongeveer 15 seconden per beeld)
    bash ketting3d/film/maakfilm.sh beelden/ketting-emma films/film-ketting-emma                (geeft .mp4 en .webp)

Het filmpje loopt heen en terug, dus het kan zonder sprong blijven draaien. `van` en `naar` zijn de camera aan het begin en aan het eind, `zon` is de stand van de zon. Tussenbeelden berekenen kan niet voor alle beelden: dan verdwijnt de schittering in de steen.

In de winkel staan ze bij Bestanden in Shopify (`film-ketting-emma.mp4` enzovoort). Het blijven voorbeelden van de computer: dat staat ook onder de slider. Vervang ze door eigen filmpjes zodra die er zijn. Gebruik nooit filmpjes van een andere winkel.

## Tennisarmband

`ketting3d.py` kan ook een armband met een rij ronde stenen maken: 57 vlakken per steen, vierkante bakjes met vier klauwen, een karabijnsluiting en een verlengkettinkje. De opdrachten staan in `ketting3d/tennis/`.

    python ketting3d/ketting3d.py ketting3d/tennis/hoofd.json hoofd            (24 foto's: 12 maanden in goud en zilver, ongeveer 80 seconden per foto)
    python ketting3d/ketting3d.py ketting3d/tennis/breed.json breed.png        (dezelfde foto, maar breder)
    python ketting3d/ketting3d.py ketting3d/tennis/steentje.json rond          (12 losse stenen met doorzichtige achtergrond)
    python ketting3d/ketting3d.py ketting3d/tennis/film-pols.json film-pols    (36 beelden, daarna `ketting3d/film/maakfilm.sh film-pols <uitvoer> .88`)

De 24 foto's zijn vierkant. `ketting3d/tennis/zet.py` plakt ze in de brede foto, zodat de armband ook op een laptop helemaal in beeld blijft. De kleuren van de stenen (`r1` tot en met `r12`) zijn op het oog gelijk gemaakt aan de foto's van de leverancier. In `tennis-twaalf-maanden` is één te felle glinstering met de hand weggehaald.

Twee foto's zijn van de leverancier zelf, zonder merknaam erop: `tennis-goud-en-zilver.jpg` en `tennis-gedragen.jpg`. De andere foto's van de leverancier hebben de naam eManco in beeld en gebruiken we niet.
