# qBit MatUI <br/>[![Qbit Material WebUI Build](https://github.com/bill-ahmed/qbit-matUI/actions/workflows/nodejs.yml/badge.svg?branch=master)](https://github.com/bill-ahmed/qbit-matUI/actions/workflows/nodejs.yml)

<img src="builds/images/home_page_dark.png" alt="Home Page"/>

A material-themed UI for [qBittorrent](https://github.com/qbittorrent/qBittorrent). This interface is more slimmed down, although still contains several features such as:

* See torrent contents _before_ downloading
* File system navigation (choose where to save a torrents, create sub-folders, etc.)
* Bulk edit (pause, resume, delete, prioritize, and more)
* Sorting by different metrics (name, size, date completed, etc.)
* Manage local & qBittorrent preferences
* Filter by category and tag from the sidebar, and create them there
* Assign categories and tags from a torrent's right-click menu
* Customizable dark background colors
* A fully material-themed UI (Light & Dark themes)
* ... and more!

## Demo!
A live demo is available here: https://qbit-material-webui-demo.herokuapp.com/


## Installation
This app requires qBittorrent **v5.0** or higher, any lower version are not guaranteed to work.

The category, tag, color and qBittorrent 5 changes are only in builds made from this source. The upstream releases and Docker Mod below do not include them.

### Automatic -- Docker Mods Support!
Thanks to @marzzzello for adding support in LinuxServer.io's qBittorrent container: https://github.com/marzzzello/linuxserver-io-mod-qbit-matui


### Manual
1. Take a production-ready build from [releases](https://github.com/bill-ahmed/qbit-material-WebUI/releases), or [build it yourself](#build)
2. Extract the files into any folder
3. In qBittorrent, under Tools > Options > Web UI > Use alternative Web UI, set the file location as the folder you created in Step 2.
4. Done!


## Customizing the background colors
The dark theme backgrounds are set in `assets/theme.css`:

```css
:root {
  --page-background: #191a1b;     /* behind the panels */
  --surface-background: #191a1b;  /* sidebar, table, dialogs, menus */
}
```

Edit `src/assets/theme.css` before building, or `private/assets/theme.css` in an installed copy and hard-reload the page. Installing a new build overwrites the installed file.


## Development
This app relies on a couple files to work properly.

### General Config
Under `src/assets/` there are two files: `config.json` and `config.prod.json`. This will store general configuration, such as the delimeter used when parsing file paths (Unix vs. Windows).

### HTTP Config
If you wish to configure your endpoints and other data for dev/prod, do so in `src/assets/http_config.json`.


## Running the App
In order to have the most accurate testing environment, we make use of a docker container running qBittorrent. Make
sure you have both Docker and docker-compose installed.

Checkout the instructions in the `dev/` folder on how to set it up.


### Front-end:
1. Run `npm run dev` for a dev server
2. Navigate to `http://localhost:8090/`
3. Username: `admin`; Password: `adminadmin`; This can be changed through the default Web UI.

The app will re-compile everytime you save changes. To see the changes, you must hard-reload the web page (`CTRL + SHIFT + R` on Windows)

## Build

With Docker (no local Node.js needed), from the repository root in PowerShell or a Unix shell:

```sh
docker run --rm -v "${PWD}:/app" -v /app/node_modules -v npm-cache:/root/.npm -w /app node:16 sh -c "npm ci && npm run build_prod && npm run ng -- build --project=login --prod"
```

The main UI is written to `dist/qbit-WebUI` and the login page to `dist/login`.

### Deploy to a server over SSH
qBittorrent expects one folder containing `private/` (main UI) and `public/` (login page). Replace `user@server` and `<ui-folder>`. A relative `<ui-folder>` is resolved from your home folder on the server.

```sh
ssh user@server "mkdir -p <ui-folder> && rm -rf <ui-folder>/private <ui-folder>/public"
scp -r dist/qbit-WebUI user@server:<ui-folder>/private
scp -r dist/login user@server:<ui-folder>/public
```

If qBittorrent runs in Docker, mount `<ui-folder>` into the container (for example at `/qbit-matui`) and use the container path in the Web UI setting.
