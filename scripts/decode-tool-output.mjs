import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

// id -> repo-relative path
const NAMES = {
  'NTYh90xH_': 'pages/home',
  'DvPx_fFtE': 'pages/work/de-empirez',
  'E1YDxWwYB': 'pages/work/procureai',
  'VZerprYoL': 'pages/work/phaseone',
  'Ivyb4TFBX': 'pages/work/asusu-igbo',
  'WlDnWiIkt': 'pages/work/sprout-organics',
  'TLKtDj4dH': 'pages/work/xexapay',
  'tXQk1zFhm': 'pages/work/vespera',
  'ccN_2aSHw': 'pages/archive',
  'pnWfEXbg8': 'components/service-card',
  'VPgX40tGp': 'components/project-card',
  'j031PyMQa': 'components/mobile-navigation-drawer',
  'yHxwX_gQU': 'design-page',
  'MPQ2jpdBI': 'layout-template',
  'P4YoAnl0o': 'cms/articles',
  'AhZFhlWw9': 'cms/categories',
  'DVEmRlHoh': 'cms/works-and-collateral',
  'colorStyles': 'tokens/color-styles',
  'presets': 'tokens/presets',
};

const outDir = path.resolve('portfolio/snapshot');
const files = process.argv.slice(2);
if (!files.length) {
  console.error('usage: node decode-tool-output.mjs <tool-output-file...>');
  process.exit(1);
}

function findEntries(value, acc) {
  if (Array.isArray(value)) {
    for (const v of value) findEntries(v, acc);
  } else if (value && typeof value === 'object') {
    if (typeof value.b64 === 'string' && (value.id || value.name)) {
      acc.push({ id: value.id ?? null, name: value.name ?? null, b64: value.b64 });
    } else if (Object.values(value).every(v => typeof v === 'string' || v === null) && Object.keys(value).some(k => NAMES[k])) {
      // map of id -> b64 string
      for (const [k, v] of Object.entries(value)) if (typeof v === 'string') acc.push({ id: k, name: null, b64: v });
    } else {
      for (const v of Object.values(value)) findEntries(v, acc);
    }
  }
}

const written = [];
for (const file of files) {
  const raw = fs.readFileSync(file, 'utf8');
  let parsed;
  const start = raw.indexOf('{');
  parsed = JSON.parse(raw.slice(start));
  const acc = [];
  findEntries(parsed, acc);
  for (const entry of acc) {
    if (!entry.id || !NAMES[entry.id]) {
      console.error('SKIP unknown entry', entry.id, entry.name);
      continue;
    }
    const gz = Buffer.from(entry.b64, 'base64');
    let json;
    try {
      json = zlib.gunzipSync(gz).toString('utf8');
    } catch (e) {
      console.error('BAD gzip for', entry.id, String(e));
      continue;
    }
    JSON.parse(json); // validate
    const rel = NAMES[entry.id];
    const dest = path.join(outDir, rel + '.json');
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, JSON.stringify(JSON.parse(json), null, 2));
    written.push({ id: entry.id, file: rel + '.json', bytes: json.length });
  }
}
console.log(JSON.stringify(written, null, 2));
