# Illia Clock

[Illia Clock by iluha2vuha](https://iluha2vuha.github.io/exam-clock/) is a free, full-screen exam-room clock. You might also know it as the iluha 2 vuha clock.

The clock reads local time from the device. It does not synchronise the computer with an external time service. Before an exam, check the device clock and time zone, keep the display awake, and keep a second time source available.

## Appearance

Open the colour dot in the lower-left corner. Glasgow Yellow is the default when no valid theme is saved. Featured also includes Black and White and Nixie Clock. Theme choices apply immediately and leave the picker open. Click outside, press Escape or use the close icon to close it and keep the last selection. Display preferences stay in the current browser when storage is available.

## Implementation

GitHub Pages serves the static files from the root of the main branch. The HTML contains the interface, the clock scheduler and embedded WebAssembly. The C++ hand-position functions are in `src/clock.cpp`. JavaScript provides the equivalent hand positions when WebAssembly is unavailable. Nixie artwork is loaded on demand. While the artwork is loading or if its renderer fails, the digital clock stays visible.

## Regression checks

From the repository root, with Node 22 and Python 3 installed, run:

```sh
cd tests
npm ci
npx playwright install --with-deps chromium firefox webkit
npm test
```

For three consecutive Chromium runs use `npm test -- --project=chromium --repeat-each=3`. The tests start a loopback server on port 8745 and use isolated browser contexts. They check the actual published files, independent of your saved clock preferences. GitHub Actions runs the suite for Chromium, Firefox and WebKit on pushes and pull requests. Pages deployment and test workflows are separate.

The tests cover a full day of hand positions, simulated time jumps, UK daylight-saving boundaries, settings, all themes, keyboard and pointer menu dismissal, blocked storage, missing WebAssembly, Nixie module failure, reduced motion and small screens. Simulated jumps exercise recovery logic. They do not reproduce physical sleep on every device or prove a maximum display latency.
