# Veilhook

A small webhook designer and live preview for Veiled. No login.

## Run

```sh
npm start
```

Open http://127.0.0.1:4173.

## Features

- Several messages, sent in order with one click.
- Embeds with optional parts (author, image, thumbnail, footer, timestamp, fields). Each part has a remove button.
- No color means no side bar.
- Image lists, sent together in one box with an optional side color, or at the top of a container.
- Separators with a visible or invisible line.
- Link button rows, or one container with text, separators and link buttons.
- Reorder, collapse, duplicate, copy and paste for embeds and messages.
- Time tag helper (`<t:unix:format>`).
- JSON viewer and editor (show or hide), and a JavaScript code export.
- The preview follows the Veiled renderer: `#` headings, `-#` small text, `>` quotes, lists and time tags.

Veiled webhooks accept JSON only, so they cannot upload files. Images need a public URL.

## Settings

- `PORT`: server port. Default `4173`.
- `HOST`: bind address. Default `127.0.0.1`.
- `VEILED_WEBHOOK_HOSTS`: allowed webhook hosts, comma separated. Default `api.veiled.lol,veiled.lol,localhost,127.0.0.1`.

## GitHub Pages

The page also works as a static site at https://veiled-official.github.io/veilhook/. A static site has no server, so the browser posts straight to Veiled. Veiled must allow the site origin in CORS for this to work. Without it, run Veilhook locally.
