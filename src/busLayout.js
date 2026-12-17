import { clamp } from './kit.js';

// FOXTRON Model T (first generation) as run by Taichung Bus. Low floor between the doors.
// Behind the middle door five rows of 2 + 2 seats climb over the rear axle, one step per row
// from the second row on.
export const rearDoor = 1.3;
export const rearRows = [2.39, 3.13, 3.87, 4.61, 5.35];
const rises = [0, 0.13, 0.26, 0.37, 0.48];
export const stepStart = (i) => rearRows[i] - 0.37;
// Floor height above the low deck at x. `soft` blends each step over that many metres.
export function floorRise(x, soft = 0) {
  let r = 0;
  for (let i = 1; i < rearRows.length; i++) {
    const k = soft ? clamp((x - stepStart(i) + soft / 2) / soft, 0, 1) : x >= stepStart(i) ? 1 : 0;
    r += (rises[i] - rises[i - 1]) * k * k * (3 - 2 * k);
  }
  return r;
}
// Stanchions with bell pushes: two in the low floor, two between the raised rows.
export const poles = [-3.69, -0.95, 2.76, 4.24];
