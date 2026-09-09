# navigator

A simple web file navigator, for those moments when you need to display the
contents of some folders online. Point it at one or more directories and it
serves a browsable listing with inline preview for images, videos, audio, PDFs
and text/source files (with syntax highlighting), plus download links for
everything else.

## Stack

- PHP 8.3 (no framework, no jQuery — vanilla JS on the frontend)
- highlight.js, marked and DOMPurify vendored in `public/js/vendor/` (no CDN,
  loaded on demand — the listing page itself downloads none of them)
- Runs on Apache via Docker
- Folders to display are configured through a `.env` file (supports a list)

## Configuration

Copy the example env file and edit it:

```bash
cp .env.example .env
```

| Variable          | Description                                                                 |
| ----------------- | --------------------------------------------------------------------------- |
| `NAVIGATOR_ROOTS` | Comma-separated list of folders to show. Each entry is `path` or `Label=path`. |
| `DATA_DIR`        | Host folder mounted read-only at `/data` in the container.                  |
| `APP_PORT`        | Public port on the host (default `8080`).                                   |

`NAVIGATOR_ROOTS` paths are resolved **inside the container**, so they must live
under `/data`. Example showing two folders:

```dotenv
NAVIGATOR_ROOTS=Fotos=/data/fotos,Vídeos=/data/videos
DATA_DIR=/home/me/media
APP_PORT=8080
```

Here the host folder `/home/me/media` is mounted at `/data`, so `Fotos` maps to
`/home/me/media/fotos` and `Vídeos` to `/home/me/media/videos`.

## Running

```bash
docker compose up --build
```

Then open <http://localhost:8080>. The home screen lists each configured folder;
click one to browse it.

## Text preview

Text and source files open in the same lightbox as the other media, with syntax
highlighting, line numbers and an icon toolbar (hover for the tooltip): copy the
whole file, toggle word wrap (also the `w` key) and, for `.md` files, switch
between the highlighted source and the rendered markdown.

Contents are served by `text.php` as JSON and inserted with `textContent`, never
as HTML, so a file can never inject markup into the page. Files are capped at
2 MB: anything bigger is shown truncated, with a warning and the download link
still available. Binary files are refused rather than dumped on screen.

## Security

Requested paths are validated with `realpath()` and must resolve inside one of
the configured roots, so downloads and navigation cannot escape them (no path
traversal). The app is served from `public/`, keeping `.env` and `src/` out of
the web root.
