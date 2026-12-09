# Veilhook

A small webhook designer and live preview for Veiled. No login.

## Run

```sh
npm start
```

Open http://127.0.0.1:4173.

## Settings

- `PORT`: server port. Default `4173`.
- `HOST`: bind address. Default `127.0.0.1`.
- `VEILED_WEBHOOK_HOSTS`: allowed webhook hosts, comma separated. Default `api.veiled.lol,veiled.lol,localhost,127.0.0.1`.

## GitHub Pages

The page also works as a static site at https://veiled-official.github.io/veilhook/. A static site has no server, so the browser posts straight to Veiled. Veiled must allow the site origin in CORS for this to work. Without it, run Veilhook locally.
