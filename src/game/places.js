// Points of interest and named areas. Edit the text here freely.
import { Y, GAL, SHR, TREE, TWIN, YGATE, YF, DGATE, gardenD } from '../world/layout.js';

// at: where you stand to inspect (x, floor height, z), r: how close, look: what the camera turns to
const spot = (f, a, b, y) => { const [x, z] = f.out(a, b); return [x, y, z]; };
export const PLACES = [
  { id: 'lake', name: 'Lotus lake', at: [0, Y.quay, 63], r: 3.2, look: [2, 0.6, 54], text: 'Pink lotuses open across water so still that it holds the whole palace upside down. The bridge begins just to the left.' },
  { id: 'pavilion', name: 'Water pavilion', at: [-33, Y.quay + 0.45, 33.5], r: 3.6, look: [-33, 4.2, 28.5], text: 'Four gables meet under a single spire. The benches are dressed in silk, and the lotus lamp in the centre never goes out.' },
  { id: 'falls', name: 'Veil falls', at: [-17, Y.quay, 9.4], r: 3, look: [-10, 5, 3], text: 'The terrace stream drops straight into the lake here. Stand close and the sound swallows everything else.' },
  { id: 'bridge', name: 'Jewelled bridge', at: [1.5, 4.9, 40], r: 3.4, look: [-3, 9, -20], text: 'Sapphire, emerald and aquamarine are set along both rails. The top of the arch gives the best view of the climb ahead.' },
  { id: 'tree', name: 'Coral blossom tree', at: [26.6, 1.7, 31.4], r: 4.2, look: [TREE.x, 6.2, TREE.z], text: 'A trunk the colour of coral, white blossoms with gold hearts, and pendants that chime when the wind moves. Musicians play in its shade.' },
  { id: 'assembly', name: 'Hall of assembly', at: [57.5, Y.hall + 0.5, -9], r: 3.4, look: [79, Y.hall + 4.6, -9], text: 'An open hall with no walls, only columns. The gathering sits in silence before the golden image at the far end.' },
  { id: 'elephants', name: 'White elephants', at: [9.6, Y.t3, -57.4], r: 3.4, look: [15, Y.t3 + 6.6, -59], text: 'Two white elephants in full gold regalia guard the last stair. Each one stands taller than three people.' },
  { id: 'town', name: 'Cloud town', at: [-107, 50, -130], r: 4.2, look: [-40, 24, 0], text: 'Four levels of shrines and halls climb the cliffs beside the palace. One stream runs through all of them, step by step, down to the lake.' },
  { id: 'twins', name: 'The twin palace', at: [0, TWIN.court, -172.6], r: 3.6, look: [-46, TWIN.court + 26, -190], text: 'One level above the first palace stand two more, equal to it in every line, joined by a hall of four gables. The Thirty-three gather here.' },
  { id: 'twinhall', name: 'Hall of the second palace', at: [-TWIN.X, TWIN.floor, -86 + TWIN.dz], r: 4.4, look: [-TWIN.X, TWIN.floor + 20, -90.5 + TWIN.dz], text: 'The same dome, the same lotus floor, and yet the sound is different. They say the three halls answer one another when the music begins.' },
  { id: 'skyway', name: 'The long skyway', at: [-89, 53.4, -276], r: 4.2, look: [-20, 70, -190], text: 'Marble below, glass above, and cloud on both sides. From here the covered ways run on from isle to isle, all through the sky.' },
  { id: 'peak', name: 'The high peak', at: [-162, 76, -196.5], r: 4.2, look: [-20, 40, -60], text: 'The highest shrine of the city of the Thirty-three. The palace, its towns and all its isles lie below.' },
  { id: 'yamagate', name: 'Enter Yama Heaven', thai: 'เข้าสู่สวรรค์ชั้นยามา', go: 3, near: 3.3, round: true, at: spot(YF, 0, 1.6, YGATE.y + YGATE.floor), r: 5, look: spot(YF, 0, -1.2, YGATE.y + 5), land: [...spot(YF, 0, 5.4, YGATE.y + YGATE.floor), YGATE.ry + Math.PI], text: 'The gate of light to the third heaven.' },
  { id: 'downgate', name: 'Go down to Catumaharajika', thai: 'ลงสู่สวรรค์ชั้นจาตุมหาราชิกา', go: 1, near: 5.2, at: [0, Y.quay, 77.8], r: 5, look: [0, Y.quay + 4, DGATE.dz], text: 'The gate of light down to the first heaven.' },
  { id: 'cloudbridge', name: 'Bridge to Nandana', at: [82, 28.2, -60], r: 3.6, look: [140, 40, -100], text: 'One arch of white marble, and nothing under it but cloud. On the far side, the garden isle of Nandana hangs in the air with all its waterfalls.' },
  { id: 'nandana', name: 'Nandana isle', at: [139, 51, -130.6], r: 4.2, look: [60, 40, -40], text: 'The garden of delight. It is said that nobody has known joy who has not seen Nandana in flower. Golden and white trees shade its four levels.' },
  { id: 'doors', name: 'Golden doors', at: [2.4, Y.palace, -67.6], r: 3.4, look: [5.4, Y.palace + 5.2, -69.4], text: 'Each leaf is carved with a guardian, palms together in greeting. They stand open, so you are expected.' },
  { id: 'hall', name: 'The great hall', at: [0, Y.palace, -86], r: 4.4, look: [0, Y.palace + 20, -90.5], text: 'A dome of blue glass holds its own night sky. Beneath it, a lotus of white, gold and lapis is laid into the marble.' },
  { id: 'gallery', name: 'The gallery', at: [0, GAL, -76.4], r: 3.6, look: [0, Y.palace + 3.6, -100], text: 'From up here the whole design is clear: the lotus floor, the naga stair, and the shrine, all on a single line.' },
  { id: 'guest', name: 'Guest house', at: [59.2, Y.palace, -73.6], r: 3.6, look: [62.2, Y.palace + 1.4, -77], text: 'Visitors are received here before entering the palace. Four doors face four directions, and a covered walkway leads back to the main wing.' },
  { id: 'naga', name: 'Naga stair', at: [3.6, Y.palace, -106.8], r: 3.2, look: [6.7, Y.palace + 4.6, -107], text: 'Two crested serpents form the rails. In Thai tradition the naga stair links the human world with the sacred one.' },
  { id: 'shrine', name: 'Golden shrine', at: [0, SHR, -124.6], r: 3.0, look: [0, SHR + 4.1, -133], text: 'The seated Buddha rests in meditation behind parted silk. This is the quietest place in the palace.' },
];

// Mood per area: exposure, haze (inside = 1 removes outdoor haze), and the sound mix.
const A = (name, o) => ({ name, exp: 1, inside: 0, water: 0.5, wind: 0.5, music: 0.55, echo: 0.25, lamp: 1, ...o });
export const AREAS = {
  lake: A('Lotus Lake', { water: 0.55, wind: 0.35 }), pavilion: A('Water Pavilion', { water: 0.6, wind: 0.3 }), falls: A('Veil Falls', { water: 1, music: 0.25 }),
  garden: A('Coral Garden', { water: 0.45, music: 0.95, wind: 0.3, exp: 1.02 }), terrace: A('Cloud Terrace', { water: 0.65, wind: 0.75 }), assembly: A('Hall of Assembly', { water: 0.2, wind: 0.4, music: 0.5, echo: 0.55, exp: 1.06, inside: 0.35 }),
  town: A('Cloud Town', { water: 0.6, wind: 0.7, music: 0.6 }),
  skies: A('The Sky Isles', { water: 0.45, wind: 0.9, music: 0.75 }),
  nandana: A('Nandana Isle', { water: 0.65, wind: 0.6, music: 0.7 }),
  court: A('Elephant Court', { water: 0.15, wind: 0.9 }), hall: A('The Great Hall', { water: 0.12, wind: 0.18, music: 0.8, echo: 0.9, inside: 0.8, exp: 1.0, lamp: 1 }), gallery: A('The Gallery', { water: 0.1, wind: 0.3, music: 0.8, echo: 0.9, inside: 0.8, exp: 0.98, lamp: 1 }),
  guest: A('Guest House', { water: 0.2, wind: 0.35, music: 0.65, echo: 0.55, inside: 0.3 }),
  twins: A('The Twin Palace', { water: 0.35, wind: 0.8, music: 0.7 }), twinhall: A('Hall of the Twin Palace', { water: 0.12, wind: 0.18, music: 0.8, echo: 0.9, inside: 0.8 }),
  shrine: A('Golden Shrine', { water: 0.3, wind: 0.45, music: 0.65, echo: 0.5, exp: 1.0 }),
};
export function areaAt(x, y, z) {
  if (z < -164 && z > -248 && Math.abs(x) < 128 && y > 38.5 && y < 60) return y > 42 && z < -190.6 && z > -222.6 && Math.abs(Math.abs(x) - TWIN.X) < 23.5 ? 'twinhall' : 'twins';
  if (z < -164 || x < -146 || x > 184) return 'skies';
  if (x > 88 && z < -10) return 'nandana';
  if (x < -73.9 || (x < -50 && z < -18 && y < 20 && y > 13)) return 'town';
  if (y > 28 && Math.abs(x) > 53.5) return 'guest';
  if (z < -105.6 && Math.abs(x) < 40) return 'shrine';
  if (z < -72.6 && Math.abs(x) < 23.5 && y > 28) return y > GAL - 1.5 && (x > -19.3 || z > -84) ? 'gallery' : 'hall';
  if (z < -28 && y > 15) return 'court';
  if (x > 49 && y > 12) return 'assembly';
  if (y > 6.5) return 'terrace';
  if (gardenD(x, z) > 0) return 'garden';
  if (Math.hypot(x + 17, z - 9.4) < 6) return 'falls';
  if (Math.hypot(x + 33, z - 31) < 9 || Math.hypot(x + 39, z - 6) < 6.5) return 'pavilion';
  return 'lake';
}
