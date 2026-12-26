<p align="center">
  <img src="assets/readme/hero.svg" width="100%" alt="qbit-anyhueUI: a qBittorrent 5 web UI with categories, tags and your choice of background color">
</p>

# qbit-anyhueUI

This is a fork of [qBit MatUI](https://github.com/bill-ahmed/qbit-matUI) by [Bilal Ahmed](https://github.com/bill-ahmed). They built the clean material-style web UI for [qBittorrent](https://github.com/qbittorrent/qBittorrent), and much of this guide is theirs too. Thank you!

I wanted it to work with qBittorrent 5, to organize my torrents with categories and tags, and to choose my own background color. So here we are.

## What you get

New in this fork:

* **Categories and tags.** Filter by them in the sidebar, create new ones there, or right-click a torrent to assign them.
* **Your own dark background.** Change two lines of CSS. No rebuild needed.
* **qBittorrent 5 support.** Pause, resume and torrent states work with the new API.
* **A Settings button** in the sidebar.
* **A clearer login error** when your password is wrong on qBittorrent 5.2+.

Still here from the original:

* A look at a torrent's contents _before_ you download it
* Folder browsing, so you can choose or create where a torrent is saved
* Bulk pause, resume, delete, prioritize and more
* Sorting by name, size, completion date and other columns
* Local and qBittorrent preferences
* Light and dark themes

<img src="builds/images/home_page_dark.png" alt="Home page of the original qBit MatUI"/>

<sub>This screenshot is from the original qBit MatUI. The colors and sidebar here look a bit different.</sub>

## Install

You'll need **qBittorrent 5.0 or newer**. On an older version, use the [original project](https://github.com/bill-ahmed/qbit-matUI).

There are no ready-made releases for this fork yet, so you build it yourself. The original project's releases and Docker Mod don't include the changes above.

### 1. Build it

All you need is Docker. From the repository folder, in PowerShell or a Unix shell:

```sh
docker run --rm -v "${PWD}:/app" -v /app/node_modules -v npm-cache:/root/.npm -w /app node:16 sh -c "npm ci && npm run build_prod && npm run ng -- build --project=login --prod"
```

You'll get the main UI in `dist/qbit-WebUI` and the login page in `dist/login`.

### 2. Copy it over

qBittorrent wants one folder with two folders inside: `private/` for the main UI and `public/` for the login page.

To send it to a server over SSH, replace `user@server` and `<ui-folder>`:

```sh
ssh user@server "mkdir -p <ui-folder> && rm -rf <ui-folder>/private <ui-folder>/public"
scp -r dist/qbit-WebUI user@server:<ui-folder>/private
scp -r dist/login user@server:<ui-folder>/public
```

A relative `<ui-folder>` starts from your home folder on the server. If qBittorrent runs on this same computer, just copy the two folders and rename them.

### 3. Turn it on

In qBittorrent, go to **Tools > Options > Web UI**, tick **Use alternative Web UI** and point it at `<ui-folder>`.

Running qBittorrent in Docker? Mount `<ui-folder>` into the container (say, at `/qbit-anyhue`) and use that path instead.

## Change the colors

The dark theme reads its background colors from `theme.css`:

```css
:root {
  --page-background: #191a1b;     /* behind the panels */
  --surface-background: #191a1b;  /* sidebar, table, dialogs, menus */
}
```

Before building, edit `src/assets/theme.css`. Already installed? Edit `private/assets/theme.css` and hard-reload the page. Just remember that installing a new build overwrites it.

## Hack on it

You'll need Node.js, Docker and docker-compose.

1. Open `dev/docker-compose.yml` and change the image to `linuxserver/qbittorrent:latest`. The committed one is 4.4.5, which is too old for this fork.
2. In `dev/`, run `docker-compose up -d`.
3. Back in the repository folder, run `npm ci`, then `npm run dev`. For the login page, run `npm run dev-login` in a second terminal.
4. Open `http://localhost:8090/` and sign in as `admin`. The temporary password is in `docker logs qbit-matUI-dev-container`.
5. In **Tools > Options > Web UI**, turn on the alternative Web UI and set its location to `/www`.

The app rebuilds when you save. Hard-reload (`CTRL + SHIFT + R` on Windows) to see your changes.

Two config files are worth knowing about:

* `src/assets/config.json` and `config.prod.json` hold general settings, such as the path delimiter (Unix or Windows).
* `src/assets/http_config.json` holds the API endpoints.

## License

[MIT](LICENSE), the same as the original. Copyright for the original work belongs to Bilal Ahmed.
