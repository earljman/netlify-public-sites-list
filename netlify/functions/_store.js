const { getStore } = require('@netlify/blobs');
const fs = require('fs');
const path = require('path');

function readSiteIdFromNetlifyState() {
  try {
    const statePath = path.join(process.cwd(), '.netlify', 'state.json');
    const json = JSON.parse(fs.readFileSync(statePath, 'utf8'));
    return json.siteId || json.site_id || null;
  } catch (_) {
    return null;
  }
}

function createBlobsStore() {
  const token = process.env.NETLIFY_API_TOKEN || process.env.NETLIFY_AUTH_TOKEN || null;
  const siteID = process.env.NETLIFY_SITE_ID || readSiteIdFromNetlifyState();

  if (token && siteID) {
    return getStore({ name: 'data', token, siteID });
  }

  return getStore('data');
}

module.exports = createBlobsStore;
