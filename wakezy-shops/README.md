# Twenty Wakezy shops

Twenty designs for the same store. Shops 1 to 10 are in English. Shops 11 to 20 are in Dutch and based on what competitors do (see `COMPETITORS.md`). Each zip in `zips/` is a complete Shopify theme: upload it under **Online Store > Themes > Add theme > Upload zip file**. It stays unpublished until you publish it.

| # | Shop | Look |
|---|---|---|
| 1 | Citron | Loud and awake. The tube hangs into a citron field. |
| 2 | Plunge | All electric blue, with the tube floating on its side. |
| 3 | Cover | A fashion magazine: big masthead, full photo, black on white. |
| 4 | Lab sheet | A clear fact sheet. Everything a buyer asks, on the first screen. |
| 5 | Midnight | Dark and quiet, with silver type taken from the foil. |
| 6 | Pop tiles | Everything in bright, rounded tiles. |
| 7 | Blush | Soft pink bathhouse with arches and oxblood type. |
| 8 | Price tag | The price is the headline. Direct, red, made for ads. |
| 9 | Story | Full-screen slides, with the buy button always there. |
| 10 | Poster | Huge type and a tilted tube on orange. |
| 11 | Pakket | A dark studio, black-and-white photos and one color: the mint of the tube. |
| 12 | Haartest | Three questions, then advice on how to use it. |
| 13 | Portret | One big face and very few words. |
| 14 | Vergelijk | The comb cap next to an ordinary dropper bottle. |
| 15 | Verhaal | Reads like an article, with the buy button beside it. |
| 16 | Ingrediënten | Opens with what is inside, shown large. |
| 17 | Momenten | Tiles for each moment of the day. |
| 18 | Veld | A flower field and big cheerful letters. |
| 19 | Doos | Tube and box on a mint stage. |
| 20 | Vragen | A conversation with honest answers. |

All twenty share the pages, cart and product fields described in `../wakezy-theme/README.md`, so adding a product works the same in each.

## Changing a design

- `designs.mjs` (1 to 10) and `designs-nl.mjs` (11 to 20): name, colors, fonts and home page text of each shop
- `styles/`: the look of each shop. Shops 11 to 20 share one palette in `styles/palette.css`: 60% white (`#ffffff`), 30% black (`#0a0a0a`) and 10% mint (`#4fd8b4`; Pakket uses the calmer `#7eb7aa`). The last lines of each file say which parts are black or mint
- `../wakezy-theme/`: everything the shops share (this is also shop 1)

Rebuild the zips with Node 18 or newer and `zip`:

```sh
node wakezy-shops/build.mjs
```

## Pakket, the chosen shop

- The photo and the total in the button follow the number of tubes (`assets/nl-pakket/studio-1..3.webp`, cut-outs for a dark background).
- `templates/product.haarserum.json` is the fuller page for the serum. Every other product uses the normal product page.
- `pakket-product/` has the product photos and the Dutch text for Shopify.
- People and ingredients turn black and white in the browser, so any photo you add later matches. The accent is `#7eb7aa`, the real color of the cap.
- Names: the shop is **Maison PDRN** and the product is **PDRN haarserum**, the same name as on the tube. The shop name sits in *Theme settings > Brand > Shop name*.
- The steps show without photos and low on the home page (*Show photos* in the section switches them back on). The product page keeps the photos, below the ingredients.
- Pack deals: *2e halve prijs* for 2 and *2+1 gratis* for 3 (*Theme settings > Pack deals*). They are off in the zip until the matching automatic discounts exist in Shopify; the preview shows them on.
- With deals on, the deal name is the choice (*2e halve prijs*, *2+1 gratis*) and the number of tubes sits below it. With deals off, the choices read 1, 2 and 3 tubes.
