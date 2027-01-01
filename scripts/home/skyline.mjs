// Writes public/art/jerusalem.svg from Jewish Today's own drawing.
// Usage: node scripts/home/skyline.mjs ../jewish-today/public/index.html
import { readFileSync, writeFileSync } from "node:fs";

const html = readFileSync(process.argv[2], "utf8");
const scene = html.slice(html.indexOf('<svg id="scene"'));
const between = (from, to) =>
  scene.slice(scene.indexOf(from), scene.indexOf(to));
const flat = (svg) => svg.replace(/<!--.*?-->\n?/g, "");

const hill = between('<path style="fill:var(--hill)"', '<g id="birds"');
const houses = flat(between("<!-- stone houses", '<g id="wins"'));
const domes = flat(
  between('<g transform="translate(610 800)', '<g id="trees"'),
);
const windows = [
  [30, 730],
  [120, 750],
  [200, 745],
  [350, 725],
  [440, 700],
  [500, 690],
  [545, 730],
  [930, 720],
  [1000, 745],
  [1040, 690],
  [1210, 725],
  [1255, 760],
  [1320, 710],
  [1385, 715],
  [1450, 755],
  [1500, 700],
  [1560, 720],
]
  .map(([x, y]) => `<path d="M${x} ${y + 22}v-15q7-10 14 0v15z"/>`)
  .join("");
const cypress = (x, h) =>
  `<path style="fill:var(--leaf)" d="M${x} 815q-${h / 9} -${h * 0.55} 0 -${h}q${h / 9} ${h * 0.45} 0 ${h}z"/>`;
const olive = (x, s) =>
  `<g transform="translate(${x} 812) scale(${s})"><path style="stroke:var(--leaf)" stroke-width="9" fill="none" d="M0 0q-6-24 4-42M2-30l-22-22M3-34l24-20"/><g style="fill:var(--leaf)"><circle cx="-28" cy="-60" r="26"/><circle cx="4" cy="-74" r="32"/><circle cx="34" cy="-58" r="25"/></g></g>`;
const palm = (x, h) =>
  `<g transform="translate(${x} 815)" style="stroke:var(--leaf)" fill="none" stroke-linecap="round"><path stroke-width="9" d="M0 0q10-${h / 2} 0-${h}"/><path transform="translate(0 -${h})" stroke-width="7" d="M0 0q-34-24-60 14M0 0q34-24 60 14M0 0q-22-44-54-30M0 0q22-44 54-30M0 0q-2-36-10-48"/></g>`;
const trees =
  palm(590, 185) +
  cypress(575, 150) +
  cypress(842, 175) +
  cypress(1000, 130) +
  olive(505, 0.9) +
  olive(1060, 1) +
  palm(1130, 150) +
  cypress(250, 150) +
  cypress(285, 110) +
  olive(170, 1.1) +
  olive(1380, 1.1) +
  cypress(1490, 160);

let seed = 7;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
let wall = '<path style="fill:var(--shade)" d="M0 806H1600V900H0z"/>';
let y = 806;
for (const [h, a, b] of [
  [22, 34, 58],
  [24, 40, 64],
  [44, 80, 150],
]) {
  for (let x = -random() * 60; x < 1600;) {
    const w = a + random() * (b - a);
    wall += `<rect x="${(x + 1.5).toFixed(1)}" y="${y + 1.5}" width="${(w - 3).toFixed(1)}" height="${h - 3}" rx="3" style="fill:var(--stone)"/>`;
    x += w;
  }
  y += h;
}

const svg =
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 420 1600 476"><g id="city">${hill}${houses}<g fill="#ffd98a" class="win">${windows}</g>${domes}${trees}${wall}</g></svg>\n`
    .replaceAll('class="win"', 'style="opacity:var(--lit)"')
    .replaceAll(/ (id="flag"|class="flag")/g, "");
writeFileSync("public/art/jerusalem.svg", svg);
console.log(svg.length);
