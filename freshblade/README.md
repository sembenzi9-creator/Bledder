# Mois & Moi: elf ontwerpen

Elf Shopify-thema's (Online Store 2.0) voor Mois & Moi (voorheen Freshblade). Het product is de Toi et Moi armband met geboortestenen, nu nog te koop op freshblade.nl. Ze delen dezelfde kern en verschillen in vormgeving.

| Map | Inhoud |
|---|---|
| `base/` | De gedeelde kern: secties, winkelwagen, maandkiezer, teksten, instellingen |
| `designs/01…10/` | Per ontwerp: `design.json` (letters, startmaand), `assets/design.css` en soms eigen secties |
| `content/` | Productgegevens van freshblade.nl, menu's, paginateksten en foto's voor de upload |
| `preview/` | Bouwt de thema's en een klikbaar voorbeeld dat de echte Liquid-bestanden gebruikt |

## Bouwen

```sh
cd freshblade/preview && npm install && npm run build
```

- `freshblade/dist/themes/<ontwerp>/` is een compleet thema, klaar om als concept te uploaden.
- `freshblade/dist/site/` is het klikbare voorbeeld.

## Goed om te weten

- Het thema haalt de geboortemaand uit de variantnaam, in het Nederlands of Engels ("February Dark Purple" wordt Februari).
- De productfoto's in `content/images/armband-*.png` zijn uitgeknipt uit de foto's op freshblade.nl. Ze horen bij de varianten, omdat veel ontwerpen een gekleurde achtergrond hebben.
- De naam staat in `content/shop.json`. Een andere naam: pas dat bestand aan, draai `python3 preview/wordmark.py "Nieuwe naam"` (nodig: `pip install fonttools brotli`) en bouw opnieuw.
- In het voorbeeld heet het product "Toi et Moi armband". In Shopify staat nog de Engelse naam van CJ.

## Naar Shopify

`cd preview && node build.mjs ../dist-live 11 live` maakt in `dist-live/themes/11-boutique` het thema voor de winkel zoals die nu is: met de huidige productnamen in de links en zonder menu's of pagina's die nog niet bestaan. Alle foto's zitten in het thema. Zip de inhoud van die map en upload hem bij Online Store, Themes. Hij komt daar als concept te staan.

Na het publiceren: geef de naamketting de template `naamketting` (tot die tijd stuurt het thema bezoekers er zelf heen), maak de pagina's Verzending en Retourneren (teksten in `content/pages.json`), en zet de Nederlandse productnamen in Shopify.

Verzendkosten: gratis in Nederland, België en Luxemburg. Let op: de kassa gebruikt de prijzen bij Markten in Shopify (markt "Netherlands & België"), niet het oude verzendprofiel. Verander je de prijs daar, pas dan ook de teksten aan: balk bovenaan, homepage, productpagina's, winkelwagen (thema-instellingen), het blok Zo werkt het en de pagina Verzending.

Een backup van de producten van voor de komst van Boutique staat in `content/backup/`.

## 11 Boutique

Dit ontwerp volgt de opbouw van de grote sieradenwinkels: maanden in tabs, hoge banners, een productpagina met fotomozaïek en een collectie met grote foto's ertussen. Teksten, foto's, logo en kleuren zijn van Mois & Moi zelf.

- **Set van twee**: de klant kiest twee maanden en krijgt twee losse regels in de winkelwagen. Er zit geen korting op. Aan of uit te zetten in de sectie Product.
- **Beoordelingen**: de sectie blijft verborgen tot er echte beoordelingen van klanten in staan.
- **Zoekbalk**: schuift van boven in beeld en toont tijdens het typen de maanden die bij een maand of kleur passen. Vindt hij niets, dan zoekt hij in de hele winkel.
- **Beweging**: alles opent en wisselt rustig (`assets/motion.js`). Eén instelling regelt alles: thema-editor, Header, "Snelheid van alle bewegingen" (standaard 1200 ms, hoger is langzamer). Wie op zijn toestel "minder beweging" aan heeft staan, ziet geen animaties.
- **Levertijd**: staat alleen nog op de pagina Verzending (`content/pages.json`). Laat hem daar staan: een webwinkel moet de levertijd vóór de bestelling noemen.
- **Kleur en foto's**: alle producten liggen op dezelfde beige wand met zonlicht (`podium.webp`, `podium-zon.webp`, `zonlicht.webp`, class `stage`). De losse armbanden met schaduw komen uit `fotos/maak_fotos.py los`. Kleur van de vlakken: thema-editor, Header.
- **Foto's per maand**: `assets/lach-NN.webp` (homepage), `pols-NN.webp` en `bord-NN.webp` (productpagina) volgen de gekozen maand. Ze zijn gemaakt met `fotos/maak_fotos.py`. Een eigen foto kiezen op de homepage kan in de thema-editor bij Gedeelde hero.
- **Naamketting**: eigen productpagina (`templates/product.naamketting.json`, sectie `main-name-necklace`). De naam gaat als regeleigenschap `Naam` mee in de bestelling. Ook te proberen op de homepage (`name-teaser`). De ketting is zelf getekend (`snippets/necklace.liquid`, stenen uit `fotos/maak_druppels.py`).
  - De keuzes staan in deze volgorde: kleur, geboortesteen, naam, knop. De geboortesteen kies je in een paneel van rechts (`snippets/stone-panel.liquid`). Er staat vooraf geen steen vast: zonder gekozen steen gaat het paneel open en komt er niets in de winkelwagen.
  - De drie labels op de foto zijn instellingen van de sectie. Zet er alleen op wat klopt: waterdicht, hypoallergeen en garantie zijn niet bevestigd door de leverancier.
  - Het rode label Bespaar (`snippets/price-save.liquid`) komt vanzelf als er in Shopify een vergelijkingsprijs staat. Dat moet een prijs zijn die echt is gevraagd.
  - De pagina heeft ook een grote close-up met de getypte naam (`name-closeup`), voorbeelden (`name-ideas`), een muur met twaalf stenen (`stone-wall`) en stappen. De stenen komen uit een programma dat lichtstralen door een geslepen druppel volgt.
  - Gebruik de foto's van de leverancier NIET: het zijn de productfoto's van een concurrent (Olivia Jewelry). De foto's die nu bij het product staan, heeft de winkelier zelf in Shopify gezet. De pagina toont er hoogstens zes (`max_media`).
  - De naam komt bij CJ aan: de winkelier zag hem op 27-12-2026 in CJ bij de eerste bestelling, en in het logboek van CJ staat niet dat hij met de hand is ingevuld. Via de CJ-koppeling (API) lijkt dat veld leeg, dus kijk in CJ zelf.
  - Nog uitzoeken bij CJ: hoeveel letters mogen (de pagina staat op 12), welke tekens en welk lettertype, en de lengte van de ketting.
- **Videoslider**: `sections/video-slider.liquid` en `assets/film-row.js`, op beide productpagina's direct onder het product. Elk blok is een video uit Bestanden in Shopify. De pijlen schuiven langzaam een filmpje op, een tik opent het filmpje groot. Zonder video's blijft de sectie verborgen. De acht filmpjes zijn zelf gemaakt met `fotos/ketting3d`; alleen eigen filmpjes of filmpjes met toestemming gebruiken.
- **Tennisarmband**: `sections/main-row-bracelet.liquid`, `assets/row-bracelet.js` en `templates/product.tennisarmband.json`. Het product heeft 24 varianten met namen zoals "Apr white gold"; het thema haalt daar de maand en de kleur uit. De grote foto is de variantfoto in Shopify, de kleine foto's zijn de andere productfoto's. Kies het product bij Thema-instellingen > Maanden > Tennisarmband, dan komt het in het menu en in de zoekbalk. Feiten van de leverancier: roestvrij staal 304, ronde zirkonia, 2 mm breed, 15 cm plus 3 cm verlenging. Het is geen diamant en geen goud: dat staat er bewust bij. In Shopify staan de foto's bij het product zelf (24 variantfoto's en 5 gewone foto's vooraan, de foto's van de leverancier achteraan) en de stenen, films en grote foto's bij Bestanden. Het webadres is nog dat van de leverancier. Op de homepage staat hij in `sections/row-teaser.liquid`: wie een steen kiest, ziet de armband langzaam die kleur krijgen, en de rest van de pagina volgt die maand.
- **Winkelwagen**: `sections/cart-drawer.liquid` met `snippets/cart-lines.liquid`, `cart-extra.liquid` en `cart-summary.liquid`. Regels als kaarten, een naamketting met de naam van de klant erop, een tweede sieraad in dezelfde maand ("Maak het af"), de andere producten, en onderaan altijd het totaal, de knop en drie zekerheden. Alle teksten staan bij Thema-instellingen > Winkelwagen. Bewust geen balk voor gratis verzending, geen beoordelingscijfer en geen garantietermijn: zet daar alleen neer wat echt klopt.
- **Setkorting**: vanaf twee Toi et Moi armbanden gaat er per armband € 5 af (set € 69,90 in plaats van € 79,90). De korting zelf is de automatische korting "Setkorting" in Shopify, sinds 28-12-2026, zonder einddatum. Het thema laat hem alleen zien: Thema-instellingen > Set van twee > `set_off` (in euro per set). Verander altijd allebei. `snippets/set-price.liquid` toont de prijs, op de productpagina en in het blok Set van twee op de homepage.
- **Beoordelingen**: `sections/reviews.liquid`, op beide productpagina's. Aantal en gemiddelde worden geteld uit de blokken. Het formulier komt per e-mail binnen; pas na controle van het bestelnummer voegt de winkelier de beoordeling toe als blok. Alleen echte beoordelingen.
- **Valentijnsblok**: verdwijnt vanzelf na 26 januari 2027. De datum staat in de sectie Cadeau.

## Logo

In `logo/` staan de logo's, bijvoorbeeld voor de Meta-pagina: een ronde armband met de naam erin (licht en donker), de twee stenen met de naam, en alleen de naam. Elk logo is er als SVG en als PNG van 2048 x 2048, met genoeg ruimte om er een rondje van te maken. `python3 logo.py` tekent ze opnieuw, `node png.cjs` maakt de PNG's. De letter is Marcellus (Open Font License, ook voor een winkel vrij te gebruiken).
