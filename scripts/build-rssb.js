#!/usr/bin/env node
/**
 * build-rssb.js
 * Fetches ALL old exam papers from the RSSB API and generates
 * articles/rssb-rajasthan-old-exam-papers.html with embedded data.
 *
 * Usage:  node scripts/build-rssb.js
 * Run before each deploy to pull the latest papers from RSSB.
 */

const { execSync } = require('child_process');
const fs   = require('fs');
const path = require('path');

const API_BASE   = 'https://rssb.rajasthan.gov.in/filteroldpaper/0/0?page=';
const BATCH_SIZE = 5;
const OUT_FILE   = path.join(__dirname, '..', 'articles', 'rssb-rajasthan-old-exam-papers.html');
const TEMPLATE   = OUT_FILE;

function fetchPage(page) {
  const url = API_BASE + page;
  const ps = [
    '[System.Net.ServicePointManager]::SecurityProtocol = [System.Net.SecurityProtocolType]::Tls12',
    `$r = Invoke-WebRequest -Uri '${url}' -UseBasicParsing -TimeoutSec 20`,
    '$r.Content'
  ].join('; ');
  const raw = execSync(`powershell -NoProfile -Command "${ps}"`, {
    encoding: 'utf8',
    maxBuffer: 10 * 1024 * 1024,
    timeout: 30000
  });
  return JSON.parse(raw);
}

function deduplicate(records) {
  const seen = new Set();
  return records.filter(r => {
    if (seen.has(r.id)) return false;
    seen.add(r.id);
    return true;
  });
}

async function main() {
  console.log('RSSB Build — fetching fresh data from rssb.rajasthan.gov.in\n');

  // 1. Fetch page 1 for metadata
  const first = await fetchPage(1);
  const lastPage = first.last_page;
  const total    = first.total;
  let allData    = first.data.slice();
  console.log(`  Page  1/${lastPage}  — ${first.data.length} records  (total: ${total})`);

  // 2. Fetch remaining pages in batches
  for (let batchStart = 2; batchStart <= lastPage; batchStart += BATCH_SIZE) {
    const batchEnd = Math.min(batchStart + BATCH_SIZE - 1, lastPage);
    const promises = [];
    for (let p = batchStart; p <= batchEnd; p++) {
      promises.push(fetchPage(p));
    }
    const results = await Promise.all(promises);
    for (const r of results) {
      allData = allData.concat(r.data);
    }
    console.log(`  Pages ${batchStart}-${batchEnd}/${lastPage}  — ${allData.length} records so far`);
  }

  // 3. Deduplicate by id
  const before = allData.length;
  allData = deduplicate(allData);
  console.log(`\n  Fetched: ${before}  |  After dedup: ${allData.length}`);

  // 4. Compact JSON
  const jsonStr = JSON.stringify(allData);

  // 5. Read template, inject data, write output
  let html = fs.readFileSync(TEMPLATE, 'utf8');
  html = html.replace(
    /var RSSB_DATA\s*=\s*REPLACE_DATA_HERE\s*;?/,
    'var RSSB_DATA = ' + jsonStr + ';'
  );

  fs.writeFileSync(OUT_FILE, html, 'utf8');

  const sizeKB = (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1);
  console.log(`\n  Written: ${OUT_FILE}`);
  console.log(`  File size: ${sizeKB} KB`);
  console.log(`  Papers: ${allData.length}`);
  console.log('\nDone!');
}

main().catch(err => {
  console.error('\nBuild failed:', err.message);
  process.exit(1);
});
