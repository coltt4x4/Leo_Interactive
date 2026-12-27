import * as MC from './mc.js';
import * as ENTRY from './entry.js';
import * as COUNT from './count.js';
import * as MATCH from './match.js';
import * as SORT from './sort.js';
import * as BUILDER from './builder.js';

const ENGINES = {
  mc: MC, entry: ENTRY, count: COUNT, match: MATCH, sort: SORT,
  array: BUILDER, builder: BUILDER, grid: BUILDER, coords: BUILDER, volume: BUILDER
};

export function createActivity(name) { return ENGINES[name] || ENTRY; }
export const ACTIVITY_NAMES = Object.keys(ENGINES);
export { renderVisual } from './visuals.js';
