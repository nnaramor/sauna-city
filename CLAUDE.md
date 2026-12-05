# Sauna City

- The live site deploys from `main` only (.github/workflows/deploy.yml).
- Start work from the latest `origin/main`. Before finishing, merge `origin/main` into your branch again in case another session landed work.
- When the owner says "push it" (or "ship it", "deploy"), merge your branch into `main` and push `main`. Don't deploy from feature branches.
- `npm test` must pass before merging; `npm run art` regenerates placeholder art and `public/assets/manifest.json`.
