# stella migmar

Personal site, built with [Astro](https://astro.build) and TypeScript.

## Run it

You need Node 22.23.4 or newer (`node -v` shows yours).

```sh
npm install
npm run dev      # live preview at http://localhost:4321
npm run build    # checks the types, then builds into dist/
```

## Change the words

| File | What it holds |
| --- | --- |
| `src/data/site.ts` | the intro, github and linkedin |
| `src/data/work.ts` | the work list |
| `src/data/lately.ts` | the five stars and their notes |

## Where everything else is

- `src/components/`: the home, work and lately pages
- `src/styles/global.css`: colours, fonts and layout
- `src/scripts/main.ts`: pages, scrolling, buttons and the animation loop
- `src/scripts/art/`: the letter screen, the cliffs, the constellation and the stars
- `public/`: photos, fonts and icons

## Credit

The Cosmic Cliffs image is by NASA, ESA, CSA and STScI. Keep the caption on the home page.
