const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');

const PORT = 3000;

const server = http.createServer((req, res) => {
  // CORS Headers for local development
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', '*');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    return res.end();
  }

  // Serve the frontend HTML
  if (req.url === '/' || req.url === '/index.html' || req.url === '/chatbot-ui.html') {
    const filePath = path.join(__dirname, 'chatbot-ui.html');
    fs.readFile(filePath, (err, content) => {
      if (err) {
        res.writeHead(500);
        res.end('Arayüz dosyası yüklenemedi: ' + err.code);
      } else {
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end(content, 'utf-8');
      }
    });
    return;
  }

  // Proxy endpoint to bypass CORS
  if (req.url === '/proxy' && req.method === 'POST') {
    const buffers = [];
    
    req.on('data', chunk => {
      buffers.push(chunk);
    });
    
    req.on('end', () => {
      const bodyData = Buffer.concat(buffers);
      const targetUrl = req.headers['x-target-url'];
      if (!targetUrl) {
        res.writeHead(400);
        return res.end(JSON.stringify({ error: { message: "x-target-url header eksik." } }));
      }

      const headers = { ...req.headers };
      delete headers['host'];
      delete headers['x-target-url'];
      delete headers['origin'];
      delete headers['referer'];
      
      // Gelen icerik uzunlugunu koru (Buffer ile gonderilecek)
      headers['content-length'] = bodyData.length;

      let parsedUrl;
      try {
        parsedUrl = new URL(targetUrl);
      } catch (err) {
        res.writeHead(400);
        return res.end(JSON.stringify({ error: { message: "Gecersiz Target URL: " + targetUrl } }));
      }

      const options = {
        hostname: parsedUrl.hostname,
        port: parsedUrl.port || (parsedUrl.protocol === 'https:' ? 443 : 80),
        path: parsedUrl.pathname + parsedUrl.search,
        method: 'POST',
        headers: headers
      };

      const proxyReq = (parsedUrl.protocol === 'https:' ? https : http).request(options, proxyRes => {
        res.writeHead(proxyRes.statusCode, proxyRes.headers);
        proxyRes.pipe(res, { end: true });
      });

      proxyReq.on('error', (e) => {
        res.writeHead(500);
        res.end(JSON.stringify({ error: { message: "Proxy Hatasi: " + e.message } }));
      });

      proxyReq.write(bodyData);
      proxyReq.end();
    });
    return;
  }

  // Fallback for other routes
  res.writeHead(404);
  res.end('Sayfa bulunamadi');
});

server.listen(PORT, () => {
  console.log('========================================================');
  console.log('\x1b[36m%s\x1b[0m', 'NodeJS Proxy Sunucusu Aktif!');
  console.log(`Sunucu adresi: http://localhost:${PORT}`);
  console.log('Tarayıcınız otomatik olarak açılacaktır...');
  console.log('Bu pencereyi kapatırsanız bağlantınız kopar.');
  console.log('========================================================');
});
