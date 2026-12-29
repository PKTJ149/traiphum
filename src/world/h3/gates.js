// The two gates of Yama: down to Tavatimsa behind the landing place, and up to Tusita in the quiet hall behind the palace.
import { lightDoor } from '../h1/skygate.js';
import { doorTo } from '../../art/doorlight.js';
import { downTerrace } from '../downterrace.js';
import { DGATE, UPGATE } from './layout.js';

// In the axes of the hall, which is drawn UPGATE.size times as large
export const upGate = (c) => { const z = c.zone; c.zone = 'upgate'; c.at(0, 0, 0, 0, UPGATE.door / UPGATE.size, () => lightDoor(c, 3.9, { light: doorTo(4), both: true, gems: ['crystal', 'sapphire'] })); c.zone = z; };
export const upGateR = (5.2 * UPGATE.door) / UPGATE.size; // the ground it takes there

export const downGate = (c, how) => downTerrace(c, DGATE, { ...how, to: 2, gems: ['sapphire', 'crystal'] });
