# Sabi-Sabi Store

A cute mystery set in a Filipino corner store. Sell, give exact change, ask questions, and learn who *saw* something and who only *heard* it. Four cases with five endings each. Case 4 asks if you are a man or a woman and changes four characters to match. You restock every night, and running out costs you money or trust. English by default; Filipino is one tap away on the title screen or in the menu.

All the answers are in [docs/CASES.md](docs/CASES.md). A shorter guide to every ending is `docs/ENDINGS.pdf`.

## Play

| Where | File |
|---|---|
| Desktop browser | `builds/sabi-sabi-store.html` (double click; one file, works offline) |
| Android phone | `builds/sabi-sabi-store-1.3.0.apk` (copy to the phone and open; allow installing from this source) |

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

## Before Google Play

- The app id is `com.sabisabi.store`. It can never change after the first upload, so decide on it first.
- The APK is signed with this Mac's test key. The Play Store needs an `.aab` signed with your own upload key, kept somewhere safe.
- The game collects nothing and needs no internet.

The Android build needs exactly Java 21. A private copy sits in `.jdk/` (not in git). On another computer, unpack a Temurin 21 JDK there, or set `JAVA_HOME_21`.
