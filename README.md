# Union Street Map

Self-contained static website for the Union Street property map. It is ready to
be placed in its own GitHub repository and published with GitHub Pages.

## Preview locally

The page must be served over HTTP so that the browser can load the CSV file.
From this folder, run:

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## Update property information

Edit `data/union-street-units.csv`, keeping each existing `unit_id` unchanged.
On a Mac, double-click `Publish Unit Updates.command`. It will:

1. Validate every CSV row.
2. Check that GitHub does not contain newer work.
3. Show the proposed changes.
4. Ask for an update description and confirmation.
5. Commit only the CSV file and push it to GitHub.

GitHub Pages then republishes the live site automatically. The command will
stop without publishing if validation or safety checks fail.

To validate manually without publishing, run:

```sh
node scripts/validate-data.mjs
```

To exercise the publishing checks without committing or pushing, first make a
CSV change and run:

```sh
./Publish\ Unit\ Updates.command --dry-run
```

See `docs/DATA-MANAGEMENT.md` for the full editing and approval process.

## Edit historic trails in geojson.io

The Change Map loads its Historic Trail routes from
`data/historic-trails.geojson`. To tidy the routes visually:

1. Open <https://geojson.io>.
2. Drag `data/historic-trails.geojson` onto the map.
3. Select a trail and move, add or remove its route points.
4. Choose **Save > GeoJSON** and replace the existing file with the download.
5. Run `node scripts/validate-historic-trails.mjs`.
6. Preview `change-map.html` through the local HTTP server before publishing.

Keep each feature as a `LineString`, retain its `name`, `year` and
`investmentType` properties, and do not combine separate trails into one
feature. Coordinates in GeoJSON are stored as longitude followed by latitude.

## Publish with GitHub Pages

1. Create a public GitHub repository named `union-street-map`.
2. Upload or push the contents of this folder. The files in this folder must be
   at the repository root, rather than inside another `union-street-map` folder.
3. In **Settings > Pages**, choose **Deploy from a branch**, `main`, and
   `/(root)`.
4. In **Settings > Pages > Custom domain**, enter
   `ouraberdeendata.co.uk`.
5. Configure the domain's DNS for GitHub Pages, then enable **Enforce HTTPS**.

The included `CNAME` file preserves the custom-domain setting on subsequent
publishes. The GitHub workflow validates the CSV whenever a change is pushed or
a pull request is opened.

## Main files

- `index.html` — map application.
- `data/union-street-units.csv` — editable property register.
- `data/historic-trails.geojson` — GeoJSON routes used by the Change Map.
- `union-street-*.js` — map geometry and linked mapping records.
- `scripts/validate-data.mjs` — property-register validation.
- `scripts/validate-historic-trails.mjs` — Historic Trail GeoJSON validation.
- `Publish Unit Updates.command` — guided validation and GitHub publication.
- `docs/DATA-MANAGEMENT.md` — maintenance procedure and field definitions.

The MapLibre library and the map background are loaded from third-party web
services, so the published map requires an internet connection.
