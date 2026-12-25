# NeoGuardian presentation

The interactive exhibition presentation of NeoGuardian, a smart incubator that listens to a baby's cry.
Group 12324, Alexandria STEM School.

## Open it

Download the project and double-click `index.html`. It needs no internet and no installation.
It also works on any web host, such as GitHub Pages or Vercel, with no build step.

## Keys

| Key | What it does |
| --- | --- |
| Right arrow, Page Down | Next |
| Left arrow, Page Up | Back |
| Space | Next, or play and pause the film and the tests |
| M | Menu with all the parts |
| 1 to 5 | Change the tab, on the pages that have tabs |
| F | Full screen |
| Home, End | First and last slide |

A presentation clicker works too. Drag the 3D model to turn it.

## Change it

The slides are in `src/slides-1.js` to `src/slides-4.js`, and the 3D models are in `src/models.js` and `src/scenes.js`.
After a change, run:

```
npm install
npm run bundle
```

This writes `app.js`, the file that the page opens.

NeoGuardian is a school prototype. It was tested with a doll and recorded cries, and it is not for medical use.
