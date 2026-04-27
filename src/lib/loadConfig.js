import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const REQUIRED_MEMBER_FIELDS = ['name', 'avatars', 'statuses', 'quotes'];

export function loadConfig(path = './team.json') {
  const absolute = resolve(process.cwd(), path);

  let raw;
  try {
    raw = readFileSync(absolute, 'utf8');
  } catch (err) {
    if (err.code === 'ENOENT') {
      throw new Error(`team.json not found at ${absolute}`);
    }
    throw err;
  }

  let config;
  try {
    config = JSON.parse(raw);
  } catch (err) {
    throw new Error(`team.json has invalid JSON: ${err.message}`);
  }

  if (!config.title) {
    throw new Error('team.json: "title" is required');
  }
  if (!Array.isArray(config.members) || config.members.length === 0) {
    throw new Error('team.json: "members" must be a non-empty array');
  }

  config.members.forEach((m, i) => {
    for (const field of REQUIRED_MEMBER_FIELDS) {
      const val = m[field];
      const missing = val === undefined || val === null ||
        (Array.isArray(val) && val.length === 0) ||
        (typeof val === 'string' && val.length === 0);
      if (missing) {
        throw new Error(`team.json: members[${i}].${field} is required and non-empty`);
      }
    }
    m.statuses.forEach((s, j) => {
      if (!s.emoji || !s.label) {
        throw new Error(`team.json: members[${i}].statuses[${j}] must have "emoji" and "label"`);
      }
    });
  });

  if (config.triggers !== undefined) {
    if (!Array.isArray(config.triggers)) {
      throw new Error('team.json: "triggers" must be an array');
    }
    const memberNames = new Set(config.members.map((m) => m.name));
    config.triggers.forEach((t, i) => {
      if (!t.from || !memberNames.has(t.from)) {
        throw new Error(`team.json: triggers[${i}].from must be a known member name`);
      }
      if (!t.to || !memberNames.has(t.to)) {
        throw new Error(`team.json: triggers[${i}].to must be a known member name`);
      }
      if (t.from === t.to) {
        throw new Error(`team.json: triggers[${i}] cannot have from === to`);
      }
      if (!t.status && !t.quote) {
        throw new Error(`team.json: triggers[${i}] must specify "status" or "quote"`);
      }
      if (t.becomes) {
        const target = config.members.find((m) => m.name === t.to);
        const known = target.statuses.some((s) => s.label === t.becomes);
        if (!known) {
          throw new Error(
            `team.json: triggers[${i}].becomes "${t.becomes}" not found in ${t.to}'s statuses`
          );
        }
      }
    });
  }

  return {
    tickRateMs: 1000,
    triggers: [],
    ...config,
  };
}
