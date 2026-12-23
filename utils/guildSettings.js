const { createStore } = require('./store');
const store = createStore('guildSettings.json');

const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);

function merge(base, override) {
  if (!isObject(override)) return base;

  const result = { ...(isObject(base) ? base : {}) };

  for (const [key, value] of Object.entries(override)) {
    result[key] = isObject(value) && isObject(result[key])
      ? merge(result[key], value)
      : value;
  }

  return result;
}

function getSection(guildId, section) {
  const data = store.get()[guildId]?.[section];
  return isObject(data) ? structuredClone(data) : {};
}

function getValue(guildId, section, path) {
  return path.reduce((node, key) => node?.[key], store.get()[guildId]?.[section]);
}

function setValue(guildId, section, path, value) {
  const db = store.get();
  let node = ((db[guildId] ??= {})[section] ??= {});

  for (const key of path.slice(0, -1)) {
    if (!isObject(node[key])) node[key] = {};
    node = node[key];
  }

  node[path[path.length - 1]] = value;
  store.save();
}

function unsetValue(guildId, section, path) {
  const db = store.get();
  const root = db[guildId]?.[section];
  if (!root) return false;

  const parents = [root];
  let node = root;

  for (const key of path.slice(0, -1)) {
    node = node?.[key];
    if (!isObject(node)) return false;
    parents.push(node);
  }

  const last = path[path.length - 1];
  if (!(last in node)) return false;

  delete node[last];

  for (let i = path.length - 2; i >= 0; i--) {
    if (Object.keys(parents[i + 1]).length) break;
    delete parents[i][path[i]];
  }

  if (!Object.keys(root).length) delete db[guildId][section];
  if (!Object.keys(db[guildId]).length) delete db[guildId];

  store.save();
  return true;
}

function resetSection(guildId, section) {
  const db = store.get();
  if (!db[guildId]?.[section]) return false;

  delete db[guildId][section];
  if (!Object.keys(db[guildId]).length) delete db[guildId];

  store.save();
  return true;
}

module.exports = {
  merge,
  getSection,
  getValue,
  setValue,
  unsetValue,
  resetSection,
};
