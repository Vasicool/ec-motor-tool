/**
 * EC Motor Selection Tool — Pure Node.js Server
 * No Python. No API key. No cost. Completely free.
 * Uses pdfjs-dist to read Mekar PDFs.
 */
const http   = require('http');
const fs     = require('fs');
const path   = require('path');
const url    = require('url');
const os     = require('os');

const PORT = process.env.PORT || 3000;
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js':   'application/javascript',
  '.css':  'text/css',
  '.json': 'application/json',
  '.ico':  'image/x-icon',
};

const server = http.createServer((req, res) => {
  const parsed = url.parse(req.url);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }

  // ── POST /api/parse ─────────────────────────────────────────────────────
  if (req.method === 'POST' && parsed.pathname === '/api/parse') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', async () => {
      try {
        const { pdf_base64 } = JSON.parse(body);
        if (!pdf_base64) throw new Error('Missing pdf_base64');

        const pdfBuffer = Buffer.from(pdf_base64, 'base64');
        const { parseMekarPDF } = require('./parse_pdf.js');
        const pages = await parseMekarPDF(pdfBuffer);

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(pages));

      } catch (e) {
        console.error('Parse error:', e.message);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: e.message }));
      }
    });
    return;
  }

  // ── Static files ─────────────────────────────────────────────────────────
  let filePath = parsed.pathname === '/' ? '/index.html' : parsed.pathname;
  filePath = path.join(__dirname, filePath);
  fs.readFile(filePath, (err, data) => {
    if (err) { res.writeHead(404); res.end('Not found'); return; }
    const ext = path.extname(filePath);
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    res.end(data);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  const nets = os.networkInterfaces();
  let ip = 'YOUR-IP';
  for (const n of Object.keys(nets))
    for (const net of nets[n])
      if (net.family === 'IPv4' && !net.internal) { ip = net.address; break; }
  console.log('\n✅  EC Motor Selection Tool — FREE (No Python needed)');
  console.log(`\n   Local:   http://localhost:${PORT}`);
  console.log(`   Network: http://${ip}:${PORT}  ← share with colleagues\n`);
});
