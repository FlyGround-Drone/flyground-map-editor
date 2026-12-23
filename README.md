# FlyGround 3D Map Editor

Build a scene from scratch, import your own models and lay out a course with gates and checkpoints.

## Run locally

Install Docker with Compose. Clone the repository and run the following in a terminal.

```sh
git clone https://github.com/FlyGround-Drone/flyground-map-editor.git
cd flyground-map-editor
docker compose up --build
```

Open [127.0.0.1:3201](http://127.0.0.1:3201) in a current Chrome browser. No account, API key or database is required. Stop with `docker compose down`.

Start with **Create a map** or open a JSON backup with **Import files**. Use **Build** to add objects. You can also import GLB, GLTF with its files, or a SPLAT scan. Use **Save locally** to keep a draft. Choose **Export project (.json)** to move it to the simulator. The GLB export contains the scene geometry.

The editor owns the `formats` and `editor` groups in `exports.json`. Share format changes with the video tool before updating the simulator. Test flights are available when the editor runs inside the simulator.

![3D editing workspace](docs/desktop.png)

[Touch layout](docs/touch.png)

## Develop

Use Node 22 and npm 11.6.0. A `devenv.nix` shell is included.

```sh
npx --yes npm@11.6.0 ci
npm run dev
```

Stop the development server before running the production browser tests.

```sh
npm run check
npm run licenses
npm run build
npx playwright install chrome
npm run test:browser
```

[Open an issue](https://github.com/FlyGround-Drone/flyground-map-editor/issues) or read [Contributing](CONTRIBUTING.md) to submit changes.

This repository owns the 3D editor, the portable project format and the shared interface primitives. `npm run upstream` checks the exported files against the package allowlist.

[Simulator](https://github.com/FlyGround-Drone/flyground-app) · [3D editor](https://github.com/FlyGround-Drone/flyground-map-editor) · [Video to map](https://github.com/FlyGround-Drone/flyground-video-to-map)

## License

[Source-available for noncommercial use](LICENSE). Commercial use and public hosting require prior written permission. Third-party components retain their [own terms](THIRD_PARTY_NOTICES.md). Use only media you have the right to process and share.
