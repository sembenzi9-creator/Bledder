# Freshblade: tien ontwerpen

Tien Shopify-thema's (Online Store 2.0) voor de geboortesteen armband op freshblade.nl. Ze delen dezelfde kern en verschillen in vormgeving.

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
- In het voorbeeld heet het product "Geboortesteen armband". In Shopify staat nog de Engelse naam van CJ.
