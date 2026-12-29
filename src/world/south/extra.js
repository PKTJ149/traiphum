// small shared pieces, gathered in one place
import { petalGeo } from '../palace.js';
export { leaf, flower, standard, pedestal, banner, shaft, gemLite } from '../h1/parts.js';
export const petal = (w, L, t) => petalGeo(w, L, t, null, null, 3, 6);
