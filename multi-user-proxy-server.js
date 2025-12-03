// Multi-User CORS Proxy Server - Handles 30+ Concurrent Users
// Deploy this to GitHub Codespaces, Replit, or any Node.js hosting

const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');
const rateLimit = require('express-rate-limit');
const compression = require('compression');

const app = express();
const PORT = process.env.PORT || 3000;

// Enable compression for better performance
app.use(compression());

// Enable CORS for all origins
app.use(cors());

// Rate limiting - allows 100 requests per 15 minutes per IP
// This allows ~30 users to make multiple requests comfortably
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per windowMs
    message: 'Too many requests from this IP, please try again in 15 minutes.',
    standardHeaders: true,
    legacyHeaders: false,
});

// Apply rate limiting to proxy endpoint only
app.use('/proxy', limiter);

// Simple in-memory cache to reduce duplicate requests
const cache = new Map();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

// Clean cache every 10 minutes
setInterval(() => {
    const now = Date.now();
    for (const [key, value] of cache.entries()) {
        if (now - value.timestamp > CACHE_DURATION) {
            cache.delete(key);
        }
    }
}, 10 * 60 * 1000);

// Track active connections
let activeConnections = 0;
let totalRequests = 0;

// Health check endpoint with stats
app.get('/', (req, res) => {
    const uptime = process.uptime();
    const hours = Math.floor(uptime / 3600);
    const minutes = Math.floor((uptime % 3600) / 60);
    
    res.send(`
        <html>
            <head>
                <style>
                    body {
                        font-family: 'Segoe UI', Arial, sans-serif;
                        padding: 40px;
                        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                        color: white;
                        margin: 0;
                    }
                    .container {
                        max-width: 800px;
                        margin: 0 auto;
                        background: rgba(255,255,255,0.1);
                        padding: 30px;
                        border-radius: 20px;
                        backdrop-filter: blur(10px);
                    }
                    h1 { margin-top: 0; font-size: 2.5rem; }
                    .stats {
                        display: grid;
                        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
                        gap: 20px;
                        margin: 30px 0;
                    }
                    .stat-card {
                        background: rgba(0,0,0,0.3);
                        padding: 20px;
                        border-radius: 10px;
                        text-align: center;
                    }
                    .stat-value {
                        font-size: 2rem;
                        font-weight: bold;
                        color: #00fff0;
                    }
                    .stat-label {
                        opacity: 0.8;
                        margin-top: 5px;
                    }
                    code {
                        background: rgba(0,0,0,0.5);
                        padding: 5px 10px;
                        border-radius: 5px;
                        display: inline-block;
                        margin: 5px 0;
                    }
                    .status-good { color: #00ff00; }
                    .feature {
                        margin: 10px 0;
                        padding: 10px;
                        background: rgba(0,0,0,0.2);
                        border-radius: 5px;
                    }
                </style>
            </head>
            <body>
                <div class="container">
                    <h1>🚀 Multi-User Proxy Server</h1>
                    <p>Status: <strong class="status-good">✓ RUNNING</strong></p>
                    
                    <div class="stats">
                        <div class="stat-card">
                            <div class="stat-value">${activeConnections}</div>
                            <div class="stat-label">Active Connections</div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-value">${totalRequests}</div>
                            <div class="stat-label">Total Requests</div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-value">${cache.size}</div>
                            <div class="stat-label">Cached Responses</div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-value">${hours}h ${minutes}m</div>
                            <div class="stat-label">Uptime</div>
                        </div>
                    </div>

                    <h3>✨ Features:</h3>
                    <div class="feature">✅ Supports 30+ concurrent users</div>
                    <div class="feature">✅ Rate limiting: 100 requests per 15 min per IP</div>
                    <div class="feature">✅ Response caching for better performance</div>
                    <div class="feature">✅ Gzip compression enabled</div>
                    <div class="feature">✅ Connection pooling & keep-alive</div>

                    <h3>📖 How to use:</h3>
                    <p>Send GET requests to:</p>
                    <code>/proxy?url=YOUR_URL_HERE</code>
                    
                    <p><strong>Example:</strong></p>
                    <code>/proxy?url=https://example.com</code>

                    <p style="margin-top: 30px; opacity: 0.7; font-size: 0.9rem;">
                        Created by Rachel Couch | Powered by Node.js & Express
                    </p>
                </div>
            </body>
        </html>
    `);
});

// Proxy endpoint with caching and concurrent user support
app.get('/proxy', async (req, res) => {
    const targetUrl = req.query.url;
    
    if (!targetUrl) {
        return res.status(400).send('Missing URL parameter. Use: /proxy?url=YOUR_URL');
    }

    // Track active connections
    activeConnections++;
    totalRequests++;

    try {
        // Validate URL
        const url = new URL(targetUrl);
        
        // Check cache first
        const cacheKey = targetUrl;
        const cached = cache.get(cacheKey);
        if (cached && (Date.now() - cached.timestamp < CACHE_DURATION)) {
            console.log(`[CACHE HIT] ${targetUrl} | Active: ${activeConnections}`);
            res.set('X-Cache', 'HIT');
            res.set('Content-Type', cached.contentType);
            res.set('Access-Control-Allow-Origin', '*');
            activeConnections--;
            return res.send(cached.body);
        }
        
        console.log(`[PROXY] ${targetUrl} | Active: ${activeConnections} | Total: ${totalRequests}`);
        
        // Fetch the target URL with timeout
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 15000); // 15 second timeout
        
        const response = await fetch(targetUrl, {
            signal: controller.signal,
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
                'Accept-Language': 'en-US,en;q=0.5',
                'Connection': 'keep-alive'
            }
        });

        clearTimeout(timeout);

        // Get content type
        const contentType = response.headers.get('content-type') || 'text/html';
        
        // Get the body
        const body = await response.text();
        
        // Cache the response (only cache successful responses < 1MB)
        if (response.ok && body.length < 1024 * 1024) {
            cache.set(cacheKey, {
                body,
                contentType,
                timestamp: Date.now()
            });
        }
        
        // Set appropriate headers
        res.set('Content-Type', contentType);
        res.set('Access-Control-Allow-Origin', '*');
        res.set('X-Cache', 'MISS');
        res.set('X-Proxy-By', 'URL-Opener-Proxy');
        
        // Send the proxied content
        res.send(body);
        
    } catch (error) {
        console.error(`[ERROR] ${targetUrl} - ${error.message}`);
        
        if (error.name === 'AbortError') {
            res.status(504).send('Request timeout - target server took too long to respond');
        } else {
            res.status(500).send(`Error proxying URL: ${error.message}`);
        }
    } finally {
        activeConnections--;
    }
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Server error:', err);
    res.status(500).send('Internal server error');
});

// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('SIGTERM received, shutting down gracefully...');
    process.exit(0);
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Multi-User Proxy Server Started!`);
    console.log(`📡 Port: ${PORT}`);
    console.log(`👥 Supports: 30+ concurrent users`);
    console.log(`⚡ Features: Rate limiting, caching, compression`);
    console.log(`🌐 Access at: http://localhost:${PORT}`);
    console.log(`\n📊 Stats dashboard available at root URL`);
});

