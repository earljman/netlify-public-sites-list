const createStore = require('./_store');

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Use POST' };
  }

  const token = process.env.NETLIFY_API_TOKEN || process.env.NETLIFY_AUTH_TOKEN;
  if (!token) {
    return { statusCode: 500, body: 'Missing NETLIFY_API_TOKEN' };
  }

  try {
    const perPage = 100;
    let page = 1;
    let sites = [];

    // Paginate through all sites
    // https://docs.netlify.com/api/admin/#operation/listSites
    // Uses per_page + page to fetch all records
    // "fetch" is available in Netlify Functions runtime
    // eslint-disable-next-line no-constant-condition
    while (true) {
      const resp = await fetch(`https://api.netlify.com/api/v1/sites?per_page=${perPage}&page=${page}` , {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!resp.ok) {
        return { statusCode: resp.status, body: `Netlify API error: ${resp.status}` };
      }
      const chunk = await resp.json();
      sites = sites.concat(chunk);
      if (chunk.length < perPage) break;
      page++;
    }

    const store = createStore();
    await store.set('sites-raw.json', JSON.stringify(sites));

    const processed = sites
      .map((site) => {
        const lastDeploy = site.published_deploy;
        return {
          name: site.name,
          url: site.ssl_url || site.url,
          created_at: site.created_at,
          updated_at: site.updated_at,
          last_deploy_at: (lastDeploy && (lastDeploy.published_at || lastDeploy.created_at)) || null,
          repo_url: (site.build_settings && site.build_settings.repo_url) || null,
          state: site.state,
          custom_domain: site.custom_domain || null
        };
      })
      .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));

    await store.set('sites-processed.json', JSON.stringify(processed));

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ raw_count: sites.length, processed_count: processed.length })
    };
  } catch (e) {
    return { statusCode: 500, body: e.message };
  }
};


