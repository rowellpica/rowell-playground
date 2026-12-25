# Sabi-Sabi Store

A cute mystery set in a Filipino corner store. Sell, give exact change, ask questions, and learn who *saw* something and who only *heard* it. Four cases with five endings each. Case 4 asks if you are a man or a woman and changes four characters to match. You restock every night, and running out costs you money or trust. English by default; Filipino is one tap away on the title screen or in the menu.

All the answers are in [docs/CASES.md](docs/CASES.md). A shorter guide to every ending is `docs/ENDINGS.pdf`.

## Play

| Where | File |
|---|---|
| Desktop browser | `builds/sabi-sabi-store.html` (double click; one file, works offline) |
| Android phone | `builds/sabi-sabi-store-1.4.1.apk` (copy to the phone and open; allow installing from this source) |

## Work on it

```
npm install
npm run dev -- --port 5188   # play while editing
npm test                     # story checks: both languages complete, every clue can be found, every ending reached
npm run play                 # plays whole weeks in a hidden browser (dev server must be running)
npm run web                  # builds/sabi-sabi-store.html
npm run android              # the APK (Android Studio must be installed)
```

- `src/story/` all dialogue, clues, days and endings: `case1/`, `case2.ts` to `case4.ts`. This is the place to edit words. Each line holds both languages, `Filipino || English`; the same Filipino line must have the same English everywhere, or the game refuses to start. Words on buttons are `tr('Filipino', 'English')` in `src/ui/`.
- `src/engine.ts` rules, prices, money. `src/ui/` screens. `src/art/` the drawings, all made in code. `src/audio.ts` the sound, also made in code.
- `node tools/transcript.mjs 2 en` prints a case (1 to 4) as text for proofreading, in `en` or `fil`. `tools/scenes.mjs` takes screenshots of the main screens. `tools/icons.mjs` draws the app icon.

Written Filipino must use *ng* and *nang* correctly everywhere: it is a clue. The only wrong ones are deliberate (Lola's sign, the tarpaulin, Jepoy's post, the player's list).

## Google Play

The simple step by step guide is `docs/PLAYSTORE.pdf` (made by `tools/playstore-pdf.mjs`).

```
npm run key          # once: makes your upload key in ~/.config/sabi-sabi, outside this folder. Back it up
npm run playstore    # tests, then builds the signed .aab to upload
```

- `store/` has the store words, icon, banner and screenshots (`tools/store-art.mjs`). The privacy and support pages are in `../games-site`, live at games.pinoydev.net.
- The app id is `com.sabisabi.store`. It can never change after the first upload.
- The APK from `npm run android` uses this Mac's test key and is only for trying the game.
- The game collects nothing and needs no internet. If that changes, change the privacy page, the privacy text in the game (`src/ui/game.ts`) and the answers in Play Console.

The Android build needs exactly Java 21. A private copy sits in `.jdk/` (not in git). On another computer, unpack a Temurin 21 JDK there, or set `JAVA_HOME_21`.

## Updates must never erase progress

`src/save.ts` keeps all progress in one record: a game in progress for every case, endings seen, settings and name. The phone app also keeps a second copy in its own files, and the newest good copy wins.

**Add a new case**
1. Write `src/story/case5.ts` and add it at the end of `CASES` in `src/story/cases.ts` with the next free number.
2. Run `npm test`, then `npm run release`. That adds the new names to `test/released.json`.

**Rules after a version is out**
- Never reuse a case number. Never rename or remove a clue, connection, scene, ending or upgrade. The tests stop you. If you must rename one, add it to `RENAMED` in `src/save.ts`.
- Changing dialogue is always safe. So is adding scenes.
- To change the shape of the saved record, raise `FORMAT` and add a step to `STEPS`. Keep the old steps.
- `test/saves/` holds real saves from old versions. Add one for each version you publish.

**In the stores**
- Keep the app ID `com.sabisabi.store` for ever, on both stores.
- Keep the `server` part of `capacitor.config.json` as it is. It is the address the phone files progress under.
- Google Play: use one upload key for ever and keep a safe copy.
- An app installed from the test APK cannot be updated by the Play Store, because the keys differ. It has to be removed first, and that erases its progress.
- Deleting the app erases progress, unless the phone restores it from its own backup.
