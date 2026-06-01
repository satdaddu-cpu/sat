const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const DASHBOARD_PATH = path.join(__dirname, 'dashboard.html');

const server = http.createServer((req, res) => {
    if (req.url === '/' || req.url === '/dashboard') {
        fs.readFile(DASHBOARD_PATH, (err, data) => {
            if (err) {
                res.writeHead(404);
                res.end('Dashboard not found');
            } else {
                res.writeHead(200, { 'Content-Type': 'text/html' });
                res.end(data);
            }
        });
    } else {
        res.writeHead(404);
        res.end('Not Found');
    }
});

server.listen(PORT, () => {
    console.log(`✅ Dashboard running at http://localhost:${PORT}`);
    console.log('Press Ctrl+C to stop the server');
});
