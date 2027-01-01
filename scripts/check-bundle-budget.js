import { readdir, readFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';

const baseline = JSON.parse(await readFile('docs/release-gates/bundle-baseline.treeways-build-week.json', 'utf8'));
const assets = await readdir('dist/assets');
const bytes = async file => gzipSync(await readFile(`dist/assets/${file}`)).byteLength;
const resolveAsset = pattern => {
  const regex = new RegExp(`^${pattern.replace(/\./g, '\\.').replace(/\*/g, '.*')}$`);
  const match = assets.find(file => regex.test(file));
  if (!match) throw new Error(`Required bundle asset is missing: ${pattern}`);
  return match;
};
const sumGroup = async group =>
  (await Promise.all(group.assets.map(resolveAsset).map(bytes))).reduce((total, value) => total + value, 0);

const coreBytes = await sumGroup(baseline.coreEntry);
const trailBytes = await sumGroup(baseline.onDemandTrail);
const walkBytes = baseline.onDemandWalk ? await sumGroup(baseline.onDemandWalk) : 0;
const fieldGuideBytes = baseline.onDemandFieldGuide ? await sumGroup(baseline.onDemandFieldGuide) : 0;
const cssBytes = await bytes(resolveAsset(baseline.css.asset));
const thirdPartyBytes = await sumGroup(baseline.defaultThirdParty);
const cityBytes = gzipSync(await readFile(`public/cities/vancouver/${baseline.cityData.artifact}`)).byteLength;
const fullCityBytes = gzipSync(await readFile(`public/cities/vancouver/${baseline.fullCityData.artifact}`)).byteLength;

const fail = (label, value, limit) => { if (value > limit) throw new Error(`${label} is ${value} gzip bytes; limit is ${limit}`); };
const relativeCoreLimit = Math.floor(baseline.coreEntry.gzipBytes * (1 + baseline.coreEntry.maxRelativeGrowth));
fail('Core entry relative growth', coreBytes, relativeCoreLimit);
fail('Core entry absolute cap', coreBytes, baseline.coreEntry.absoluteMaxGzipBytes);
fail('On-demand trail experience', trailBytes, baseline.onDemandTrail.absoluteMaxGzipBytes);
if (baseline.onDemandWalk) fail('On-demand walk generator', walkBytes, baseline.onDemandWalk.absoluteMaxGzipBytes);
if (baseline.onDemandFieldGuide) fail('On-demand field guide', fieldGuideBytes, baseline.onDemandFieldGuide.absoluteMaxGzipBytes);
fail('CSS', cssBytes, baseline.css.absoluteMaxGzipBytes);
fail('City data', cityBytes, baseline.cityData.absoluteMaxGzipBytes);
fail('Full city data', fullCityBytes, baseline.fullCityData.absoluteMaxGzipBytes);
fail('Default third-party', thirdPartyBytes, baseline.defaultThirdParty.absoluteMaxGzipBytes);

console.log(`Core entry ${coreBytes}/${relativeCoreLimit} relative and ${baseline.coreEntry.absoluteMaxGzipBytes} absolute gzip bytes (baseline ${baseline.coreEntry.gzipBytes}, +${((coreBytes / baseline.coreEntry.gzipBytes - 1) * 100).toFixed(2)}%).`);
console.log(`On-demand trail ${trailBytes}/${baseline.onDemandTrail.absoluteMaxGzipBytes}; walk ${walkBytes}/${baseline.onDemandWalk?.absoluteMaxGzipBytes ?? 0}; field-guide ${fieldGuideBytes}/${baseline.onDemandFieldGuide?.absoluteMaxGzipBytes ?? 0} gzip bytes.`);
console.log(`CSS ${cssBytes}; startup city data ${cityBytes}; optional full city data ${fullCityBytes}; default third-party ${thirdPartyBytes} gzip bytes.`);
