// The Clockwork Conservatory — entrypoint.
// Writes a deterministic dossier describing the game in game/ so the
// submission can be inspected without running a browser. The playable
// game itself is the static site under game/ (index.html + style.css +
// game.js); it needs no build step and makes no network requests.
import { cpSync, mkdirSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || 'out';
mkdirSync(outDir, { recursive: true });

const scenes = [
  {
    name: 'Dawn Glasshouse',
    differences: [
      'the sun changed colour', 'a bird vanished',
      'the clock tells another time', 'a tower window went dark',
      'the middle lantern turned teal', 'the butterfly changed its wings',
      'the cat lost its stripes', 'the big flowers changed colour',
      'the plant pot was repainted', 'the bench cushion changed colour',
      'the watering can moved', 'the signpost arrow flipped',
    ],
  },
  {
    name: 'Night Harbor Market',
    differences: [
      'the moon changed phase', 'a bright star appeared',
      'the lighthouse beam swung away', 'the sail changed colour',
      'the harbour flag flipped', 'the stall awning changed stripes',
      'the fish on the sign turned around', 'one string lantern went out',
      'the harbour cat changed colour', 'a crate vanished',
      'the buoy lost its stripe', 'a cottage window lit up',
    ],
  },
  {
    name: 'Dusk Observatory',
    differences: [
      'the balloon changed its stripes', 'the comet lost its tail',
      'the telescope tilted the other way', 'the dome flag changed colour',
      'the owl closed its eyes', 'a pine tree shrank',
      'the tent changed colour', 'the campfire grew',
      'the fox lost its white tail-tip', 'a mushroom appeared',
      'the trail sign gained a star',
      'the observatory door window went dark',
    ],
  },
];

const files = [
  'game/index.html', 'game/style.css', 'game/game.js',
  'screenshots/1-dawn-glasshouse.jpg',
  'screenshots/2-night-harbor-market.jpg',
  'screenshots/3-dusk-observatory.jpg',
  'screenshots/4-dawn-glasshouse-late.jpg',
];
const inventory = files.map((path) => ({
  path,
  present: existsSync(path),
  bytes: existsSync(path) ? statSync(path).size : 0,
}));

const dossier = {
  title: 'The Clockwork Conservatory',
  genre: 'spot the difference',
  summary:
    'Three hand-drawn canvas scenes (a dawn glasshouse, a night harbour ' +
    'market and a dusk observatory), each painted twice from the same ' +
    'code with twelve quiet changes in the altered copy. Click either ' +
    'picture to mark a change; markers appear on both. Hints, streak ' +
    'scoring, a timer with wrong-click penalties, pause, sound effects ' +
    'synthesised with WebAudio, full keyboard play with a brass reticle, ' +
    'and a completion card per scene.',
  controls: {
    mouse: 'click either picture where it changes',
    keyboard: 'arrows move the reticle, Tab switches picture, Enter marks, H hint, P pause',
  },
  scenes,
  differencesPerScene: 12,
  totalDifferences: scenes.reduce((n, s) => n + s.differences.length, 0),
  files: inventory,
  networkRequests: 0,
  externalAssets: 0,
};

// Hand the game in the kit's way: copy game/ and screenshots/ to the
// output, then let the vendored library write dossier.json so the gate
// rebuilds the identical bytes.
cpSync(join(here, 'game'), join(outDir, 'game'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
cpSync(join(here, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
writeFileSync(
  join(outDir, 'dossier.json'),
  buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  }),
);
console.log(
  `The Clockwork Conservatory: ${scenes.length} scenes, ` +
  `${dossier.totalDifferences} differences, dossier written to ${join(outDir, 'dossier.json')}`,
);
