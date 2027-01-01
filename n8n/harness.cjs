// Runs the n8n Code-node scripts locally with fake $json / $() so they can be tested without n8n.
const fs = require('fs');
const path = require('path');
function runNode(file, json, nodes) {
  const src = fs.readFileSync(path.join(__dirname, 'code', file), 'utf8');
  const $ = (name) => ({ first: () => ({ json: nodes[name] }), item: { json: nodes[name] } });
  return new Function('$json', '$', src)(json, $).json;
}
module.exports = { runNode };
