# Ten Wakezy shops

Ten designs for the same store. Each zip in `zips/` is a complete Shopify theme: upload it under **Online Store > Themes > Add theme > Upload zip file**. It stays unpublished until you publish it.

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

All ten share the pages, cart and product fields described in `../wakezy-theme/README.md`, so adding a product works the same in each.

## Changing a design

- `designs.mjs`: name, colors, fonts and home page text of each shop
- `styles/`: the look of each shop
- `../wakezy-theme/`: everything the shops share (this is also shop 1)

Rebuild the zips with Node 18 or newer and `zip`:

```sh
node wakezy-shops/build.mjs
```
