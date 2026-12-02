# Sauna Survivor

A cartoon endurance duel set in saunas around the world. Outlast your opponent; don't pass out.

Play: https://nnaramor.github.io/sauna-survivor/ (iPhone: Safari → Share → Add to Home Screen)

## Develop

```sh
npm install
npm run dev        # local dev server (desktop keys: A/D balance, ↑ wipe, ←/→ dodge, F feet, L ladle, Space löyly)
npm test           # sim unit tests + balance bot
npm run build      # production build into dist/
npm run art        # regenerate the vector placeholder art + public/assets/manifest.json
```

- Balance numbers: `src/config/tuning.ts`, `src/data/venues.ts`, `src/data/opponents/*.ts`
- Names (incl. the final boss placeholder): `src/config/names.ts`
- Plan: `PLAN.md`
