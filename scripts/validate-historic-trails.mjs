import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const trailPath = resolve(projectRoot, 'data/historic-trails.geojson');
const expectedNames = new Set([
  'Witches of Aberdeen',
  'Our Medical Marvels',
  'Great Granite City',
  'Our Solar System',
  'Hidden History',
  'Aberdeen Sampler'
]);
const errors = [];
let collection;

try {
  collection = JSON.parse(await readFile(trailPath, 'utf8'));
} catch (error) {
  errors.push(`The GeoJSON file could not be read: ${error.message}`);
}

if (collection) {
  if (collection.type !== 'FeatureCollection') errors.push('The root type must be FeatureCollection.');
  if (!Array.isArray(collection.features)) errors.push('The FeatureCollection must contain a features array.');
  else {
    const names = new Set();
    collection.features.forEach((feature, featureIndex) => {
      const label = `Feature ${featureIndex + 1}`;
      if (feature?.type !== 'Feature') errors.push(`${label}: type must be Feature.`);
      const name = feature?.properties?.name;
      if (typeof name !== 'string' || !name.trim()) errors.push(`${label}: properties.name is required.`);
      else if (names.has(name)) errors.push(`${label}: duplicate trail name "${name}".`);
      else names.add(name);
      if (!Number.isInteger(feature?.properties?.year)) errors.push(`${label}: properties.year must be an integer.`);
      if (feature?.properties?.investmentType !== 'Historic Trail') errors.push(`${label}: properties.investmentType must be "Historic Trail".`);
      if (feature?.geometry?.type !== 'LineString') errors.push(`${label}: geometry.type must be LineString.`);
      const coordinates = feature?.geometry?.coordinates;
      if (!Array.isArray(coordinates) || coordinates.length < 2) errors.push(`${label}: the route needs at least two coordinates.`);
      else coordinates.forEach((point, pointIndex) => {
        if (!Array.isArray(point) || point.length < 2 || !point.slice(0, 2).every(Number.isFinite)) {
          errors.push(`${label}, point ${pointIndex + 1}: expected numeric [longitude, latitude].`);
          return;
        }
        const [longitude, latitude] = point;
        if (longitude < -2.3 || longitude > -1.9 || latitude < 57 || latitude > 57.3) {
          errors.push(`${label}, point ${pointIndex + 1}: coordinate is outside the expected Aberdeen area.`);
        }
      });
    });
    for (const name of expectedNames) if (!names.has(name)) errors.push(`Missing expected trail "${name}".`);
  }
}

if (errors.length) {
  console.error(`Historic trail validation failed with ${errors.length} issue(s):`);
  errors.forEach(error => console.error(`- ${error}`));
  process.exitCode = 1;
} else {
  const points = collection.features.reduce((total, feature) => total + feature.geometry.coordinates.length, 0);
  console.log(`Historic trails valid: ${collection.features.length} LineStrings with ${points} route points.`);
}
