const https = require('https');

const API_HOST = 'api.littlegolem.net';

// Fetch a URL via HTTPS, returns { statusCode, body }
function httpsGet(host, path) {
  return new Promise((resolve, reject) => {
    const req = https.get({ host, port: 443, path }, (res) => {
      const chunks = [];
      res.on('data', chunk => chunks.push(Buffer.from(chunk)));
      res.on('end', () => resolve({ statusCode: res.statusCode, body: Buffer.concat(chunks).toString() }));
    });
    req.on('error', reject);
  });
}

// Extract the first complete JSON value from a string that may contain
// duplicate JSON objects concatenated together. String-aware so that a
// '}{' sequence appearing inside a string value (e.g. a jmove field like
// "}{") is not mistaken for the boundary between two objects.
function firstJsonValue(text) {
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inString) {
      if (escaped) { escaped = false; }
      else if (ch === '\\') { escaped = true; }
      else if (ch === '"') { inString = false; }
      continue;
    }
    if (ch === '"') { inString = true; }
    else if (ch === '{' || ch === '[') { depth++; }
    else if (ch === '}' || ch === ']') {
      depth--;
      if (depth === 0) return text.slice(0, i + 1);
    }
  }
  return text;
}

// Fetch the raw JSON body for a game from the LittleGolem API.
// Returns { statusCode, body }; callers decide how to handle errors.
function fetchGameDetail(gameNumber) {
  return httpsGet(API_HOST, `/games/gamedetail/${gameNumber}`);
}

module.exports = { httpsGet, firstJsonValue, fetchGameDetail };