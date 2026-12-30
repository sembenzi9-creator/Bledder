# Wakezy Shopify theme

A Shopify theme built from scratch for wakezy. Every product in the store uses the same product page, so new products need no design work.

## Add a product

1. Add it in Shopify (or list it from CJ) with a title, price, description and photos. It shows up on the home page, in the shop and on its own page straight away.
2. For the extra parts of the page, fill in these fields under **Metafields** on the product. Each one is optional, and anything left empty is hidden.

| Field | What it shows |
|---|---|
| Tagline | One sentence under the title |
| Benefits | Short lines under the add-to-cart button |
| How to use | One line per step |
| How to use photos | One photo per step, in the same order |

The first photo should be the product on a plain white background, square, 2048 × 2048 px.

## Change the home page

Go to **Online Store > Themes > Customize**. You can pick another main product, change every text and photo, reorder the sections, and change the colors under **Theme settings**.

Choose the product for the home page once, under **Theme settings > Main product**.

The main banner looks best with a cut-out photo (PNG or WebP with a transparent background). It uses the serum cut-out until you choose another one.

## Metafields the theme reads

| Key | Type |
|---|---|
| `custom.tagline` | `single_line_text_field` |
| `custom.benefits` | `list.single_line_text_field` |
| `custom.how_to_use` | `list.single_line_text_field` |
| `custom.how_to_use_images` | `list.file_reference` (images) |

Shop texts are in English and Dutch (`locales/`). Shopify picks the one that matches the store language.
