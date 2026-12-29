// The two gates of Tusita: up to Nimmanarati in the hall that lies furthest out in the gardens of the court, and down to Yama behind the crown of the bridge.
import { lightDoor } from '../h1/skygate.js';
import { doorTo } from '../../art/doorlight.js';
import { downTerrace } from '../downterrace.js';
import { fence, flame, pier } from './parts.js';
import { DGATE, UPGATE } from './layout.js';

// In the axes of the hall, which is drawn UPGATE.size times as large
export const upGate = (c) => { const z = c.zone; c.zone = 'upgate'; c.at(0, 0, 0, 0, UPGATE.door / UPGATE.size, () => lightDoor(c, 3.9, { light: doorTo(5), both: true, gems: ['crystal', 'sapphire'] })); c.zone = z; };
export const upGateR = (5.2 * UPGATE.door) / UPGATE.size; // the ground it takes there

export const downGate = (c) => downTerrace(c, DGATE, { W: 'stoneRoyal', FL: 'floorRoyal', fence, lamp: (c, x, y, z) => { pier(c, x, y, z, 1.0, 1.7); flame(c, x, y + 1.7, z, 0.8); }, to: 3, gems: ['crystal', 'sapphire'] });
