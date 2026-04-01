'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = 3000;
const PUBLIC = path.join(__dirname, 'public');
const DATA = path.join(__dirname, 'data', 'entries.json');

function loadEntries() {
  try { return JSON.parse(fs.readFileSync(DATA, 'utf8')); } catch(e) { return []; }
}

function mimeType(ext) {
  const m = { '.html': 'text/html', '.css': 'text/css', '.js': 'application/javascript', '.json': 'application/json' };
  return m[ext] || 'text/plain';
}

http.createServer((req, res) => {
  const p = url.parse(req.url).pathname;

  if (p === '/api/entries') {
    const entries = loadEntries();
    const list = entries
      .slice()
      .sort((a, b) => b.date.localeCompare(a.date) || (a.type === 'morning' ? -1 : 1))
      .map(e => ({
        id: `${e.date}-${e.type}`,
        date: e.date,
        type: e.type,
        text: e.text,
        wordCount: e.text.trim().split(/\s+/).length
      }));
    res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
    return res.end(JSON.stringify(list));
  }

  if (p === '/api/stats') {
    const entries = loadEntries();
    const totalWords = entries.reduce((s, e) => s + e.text.trim().split(/\s+/).length, 0);
    const dates = [...new Set(entries.map(e => e.date))];
    res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
    return res.end(JSON.stringify({
      total: entries.length,
      days: dates.length,
      avgWords: entries.length ? Math.round(totalWords / entries.length) : 0
    }));
  }

  // Static files
  let fp = path.join(PUBLIC, p === '/' ? 'index.html' : p);
  if (!fp.startsWith(PUBLIC) || !fs.existsSync(fp)) {
    res.writeHead(404); return res.end('Not found');
  }
  res.writeHead(200, { 'Content-Type': mimeType(path.extname(fp)) });
  res.end(fs.readFileSync(fp));

}).listen(PORT, () => console.log(`Daily Tracker → http://localhost:${PORT}`));