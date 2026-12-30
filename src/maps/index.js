// The small map: a photograph of each world from straight above. x, z: its centre in metres, h: half its size, r: how far you see around you while walking, edge: the colour beyond the photograph.
// After changing a world, take the pictures again: node tools/pictures.mjs <world>
export const MAPS = {
  1: { x: 0, z: -35, h: 290, r: 75, edge: '#0a2e3f' }, 2: { x: 0, z: -160, h: 300, r: 60, edge: '#0a2f3d' }, 3: { x: 0, z: 0, h: 430, r: 95, edge: '#3b7288' }, 4: { x: 0, z: -35, h: 330, r: 80, edge: '#3f7c7e' }, 5: { x: 0, z: 50, h: 250, r: 62, edge: '#e9dff0' }, 6: { x: 0, z: 300, h: 560, r: 120, edge: '#268297' },
  south: { x: 0, z: 5, h: 225, r: 58, edge: '#0a2e3f' }, west: { x: -40, z: 45, h: 235, r: 62, edge: '#156e79' }, plaza: { x: 0, z: 82, h: 330, r: 75, edge: '#1b6f83' },
};
