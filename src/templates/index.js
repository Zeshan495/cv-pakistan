import executive from './executive.js';
import classic from './classic.js';
import modern from './modern.js';
import ats from './ats.js';
import minimal from './minimal.js';
import tech from './tech.js';
import gulf from './gulf.js';
import elegant from './elegant.js';

export const templates = [executive, classic, modern, ats, minimal, tech, gulf, elegant];

export function getTemplate(id) {
  return templates.find((t) => t.id === id) || executive;
}

export default templates;
