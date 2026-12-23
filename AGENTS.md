# FlyGround Map Editor

Use Node 22 and npm 11.6 with the committed lockfile. Start with README.md and CONTRIBUTING.md.
Read `.agents/skills/flyground-map-editor/SKILL.md` for project checks. Use the local React, frontend design and devenv skills when relevant.
Read the installed Next.js documentation before changing routing or builds.

Keep files local. Avoid telemetry, identity providers, remote databases and hosted assets.
Preserve existing behavior, CSS, keyboard and touch access, and English, French and Spanish messages.
Exercise undo, redo, save, reload and a JSON round trip. Keep collision geometry and editor previews aligned.
Keep exports.json and the package file allowlist aligned. Review all shared consumers when changing exported files.
Validate with `npm run check`, `npm run build` and `npm run test:browser`.
