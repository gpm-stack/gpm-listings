// Adds the areas in tools/coverage-additions.geojson to docs/coverage.geojson.
// Run it after every export from Google My Maps (tools/kml2geo.py), which does not know about them:
//   node tools/merge-coverage-additions.js
// Safe to run twice: an area that is already in the file is skipped.
const fs = require('fs'), path = require('path');
const covPath = path.join(__dirname, '..', 'docs', 'coverage.geojson');
const cov = JSON.parse(fs.readFileSync(covPath, 'utf8'));
const add = JSON.parse(fs.readFileSync(path.join(__dirname, 'coverage-additions.geojson'), 'utf8'));
const have = new Set(cov.features.map(f => JSON.stringify(f.geometry.coordinates)));
let n = 0;
for (const f of add.features) {
  if (have.has(JSON.stringify(f.geometry.coordinates))) continue;
  // Same shape as the exported areas: only "status" in properties.
  cov.features.push({ type: 'Feature', properties: { status: f.properties.status }, geometry: f.geometry });
  n++;
}
fs.writeFileSync(covPath, JSON.stringify(cov));
console.log(n + ' area(s) added, ' + (add.features.length - n) + ' already there, ' + cov.features.length + ' in the file');
