const createStore = require('./_store');

exports.handler = async () => {
  try {
    const store = createStore();
    const json = await store.get('sites-processed.json');
    if (!json) {
      return { statusCode: 404, body: 'No data yet. POST /api/refresh-sites first.' };
    }
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
      body: json
    };
  } catch (e) {
    return { statusCode: 500, body: e.message };
  }
};


