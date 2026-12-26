<p align="center">
  <img src="assets/readme/hero.svg" width="100%" alt="qbit-anyhueUI: a qBittorrent 5 web UI with categories, tags and your choice of background color">
</p>

# qbit-anyhueUI

This is a fork of [qBit MatUI](https://github.com/bill-ahmed/qbit-matUI) by [Bilal Ahmed](https://github.com/bill-ahmed). They built the material-style web UI for [qBittorrent](https://github.com/qbittorrent/qBittorrent), and much of this guide is theirs too. Thank you!

I wanted it to work with qBittorrent 5, to organize my torrents with categories and tags, and to choose my own background color.

## What you get

New in this fork:

* Categories and tags: filter by them in the sidebar, create new ones there, or right-click a torrent to assign them
* Your own dark background, set with two lines of CSS and no rebuild
* qBittorrent 5 support, so pause, resume and torrent states work with the new API
* A Settings button in the sidebar
* A clearer login error when your password is wrong on qBittorrent 5.2+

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

With Node.js 16 and npm, from the repository folder:

```sh
npm ci
npm run build_prod
npm run ng -- build --project=login --prod
```

You'll get the main UI in `dist/qbit-WebUI` and the login page in `dist/login`.

### 2. Put the files in a folder

Pick any folder qBittorrent can read. Copy `dist/qbit-WebUI` into it as `private/`, and `dist/login` as `public/`.

### 3. Turn it on

In qBittorrent, go to **Tools > Options > Web UI**, tick **Use alternative Web UI** and point it at that folder.

## Change the colors

The dark theme reads its background colors from `theme.css`:

```css
:root {
  --page-background: #191a1b;     /* behind the panels */
  --surface-background: #191a1b;  /* sidebar, table, dialogs, menus */
}
```

Before building, edit `src/assets/theme.css`. Already installed? Edit `private/assets/theme.css` and hard-reload the page. Installing a new build overwrites that file.

## Development

You'll need Node.js 16 and a running qBittorrent 5.

1. Run `npm ci`, then `npm run dev`. For the login page, run `npm run dev-login` in a second terminal.
2. In qBittorrent, go to **Tools > Options > Web UI**, turn on the alternative Web UI and point it at the `dev/www` folder of this repository.
3. Open the qBittorrent Web UI in your browser.

For a throwaway qBittorrent, I recommend Docker:

1. In `dev/docker-compose.yml`, change the image to `linuxserver/qbittorrent:latest`. The committed one is 4.4.5, which is too old for this fork.
2. In `dev/`, run `docker-compose up -d`.
3. Open `http://localhost:8090/` and sign in as `admin`. The temporary password is in `docker logs qbit-matUI-dev-container`.
4. Set the alternative Web UI location to `/www`.

The app rebuilds when you save. Hard-reload (`CTRL + SHIFT + R` on Windows) to see your changes.

The config files are here:

* `src/assets/config.json` and `config.prod.json` hold general settings, such as the path delimiter (Unix or Windows).
* `src/assets/http_config.json` holds the API endpoints.

## License

[MIT](LICENSE), the same as the original. Copyright for the original work belongs to Bilal Ahmed.
