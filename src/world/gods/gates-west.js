// Gates one to five: Persia, Greece and Rome, England, Egypt, India. The first gate of Greece is kept in views/plaza-of-the-first-two/first-russia-and-greece.js.txt
import { persiaGate } from './gate-persia.js';
import { romeGate } from './gate-rome.js';
import { indiaGate } from './gate-india.js';
import { egyptGate } from './gate-egypt.js';
import { englandGate } from './gate-england.js';
import { light } from './gatelight.js';
import { ENGLAND, EGYPT } from './layout.js';
export function west(c) { persiaGate(c); romeGate(c); englandGate(c); egyptGate(c); indiaGate(c);
  light(c, 'england', ENGLAND, { front: [[0, -3, 34, 1.5], [21, -4, 17, 0.9]], hall: [-16, -46, 0.8], back: -52 }); light(c, 'egypt', EGYPT, { front: [[0, -8, 38, 1.5], [22, -8, 16, 0.8]], hall: [-16, -62, 0.8], back: -68 }); }
