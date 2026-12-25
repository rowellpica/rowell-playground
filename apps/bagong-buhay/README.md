# Bagong Buhay

A small 3D life game. You are 18, with one bag and one rented room. Build a home, fall in love, marry, raise children, and carry on as one of them. **Each new day you play is one year of life.** Works in desktop and phone browsers. Not published.

- **Play:** open `dist/index.html`. It is one file and needs no internet.
- **Change and rebuild:** `npm run dev`, then `npm run build`.
- **Check everything:** `bash tools/both.sh <folder for pictures>`. Builds, tests the rules, and plays the whole story in Chrome at both sizes in about a minute.

| File | What it holds |
| --- | --- |
| `src/catalog.ts` | Furniture, prices, homes, venues, colours |
| `src/events.ts` | The daily events |
| `src/life.ts` | The rules, with no drawing, so they can be tested |
| `src/save.ts` | Progress |
| `src/body.ts`, `src/face.ts`, `src/paint.ts`, `src/wear.ts`, `src/person.ts` | People, in a chibi style (under three heads tall): body and head shape, painted eyes that swap pictures, painted skin and cloth, clothes and hair, movement and idle stances |
| `src/bloom.ts` | Roses, for weddings, lawns and bushes |
| `src/doing.ts` | What each job and chore looks like: props, movements, and which one goes with which furniture or story |
| `src/town.ts` | The block: streets, buildings, places, and where people like to stand |
| `src/models.ts`, `src/world.ts` | Furniture, rooms, venues, camera, and what people do by themselves |
| `src/main.ts`, `src/style.css` | Panels and buttons |

- **Check the block:** `node tools/block.mjs <folder>`. **Check the people:** `node tools/lookbook.mjs <folder>`. **Check jobs and chores:** `node tools/doings.mjs <folder>`. **Close looks:** `bash tools/f.sh <folder> <sets a to e>` for faces (adults, ages, hair, clothes, children), and `node tools/details.mjs`, `moves.mjs`, `wedding.mjs` or `creator.mjs` with a folder. All need a build first.

## Rules to keep
- Progress is never lost in an update. Never rename or remove an id in `catalog.ts` or `events.ts`. To change the shape of a save, raise `FORMAT` in `src/save.ts` and add a step to `STEPS`.
- Being away is never punished: at most one year passes per visit, and needs stop falling at 25.
- Romance is only between adults who are not family. The tests check this.
- Remove "Skip to tomorrow" in `src/main.ts` before publishing.
