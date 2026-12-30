// Gates six to eight: Thailand, China, Japan. The red gate of Russia that stood here first is kept in views/plaza-of-the-first-two/first-russia-and-greece.js.txt
import { china } from './gate-china.js';
import { thaiGate } from './gate-thai.js';
import { japanGate } from './gate-japan.js';
import { light } from './gatelight.js';
import { CHINA } from './layout.js';
export function east(c) { thaiGate(c); china(c); japanGate(c); light(c, 'china', CHINA, { front: [[0, 1, 34, 1.3], [22, -4, 15, 0.8]], hall: [-4, -34, 0.9], back: -41 }); }
