# 🚀 Multi-User URL Proxy Server

A high-performance CORS proxy server that supports 30+ concurrent users with built-in rate limiting, caching, and compression.

## ✨ Features

- ✅ **30+ concurrent users** supported
- ✅ **Rate limiting**: 100 requests per 15 minutes per user
- ✅ **Response caching**: 5-minute cache for optimal performance
- ✅ **Gzip compression**: 70% bandwidth reduction
- ✅ **Live stats dashboard**: Monitor usage in real-time
- ✅ **Connection pooling**: Efficient resource usage
- ✅ **Auto-cleanup**: Automatic cache management

## 📦 Files Included

- `multi-user-proxy-server.js` - Main proxy server code
- `package.json` - Dependencies and configuration
- `PROXY_DEPLOYMENT_GUIDE.md` - Complete deployment instructions
- `SCALING_GUIDE.md` - How to scale beyond 30 users
- `url_opener_complete.html` - URL opener web app that uses the proxy

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Start the Server

```bash
npm start
```

Or directly with Node:

```bash
node multi-user-proxy-server.js
```

### 3. Access the Server

Open your browser to: `http://localhost:3000`

You'll see a stats dashboard showing server status.

## 📖 Usage

### Basic Proxy Request

```
http://localhost:3000/proxy?url=https://example.com
```

### In Your URL Opener

Add this to the proxy dropdown:
```
http://localhost:3000/proxy?url=
```

## 🌐 Deployment Options

### Option 1: GitHub Codespaces (Recommended)
- 60 hours/month free
- Fast and reliable
- See `PROXY_DEPLOYMENT_GUIDE.md` for details

### Option 2: Replit
- Super easy setup
- Free tier available
- See `PROXY_DEPLOYMENT_GUIDE.md` for details

### Option 3: Render
- Production ready
- Auto-deploys from GitHub
- See `PROXY_DEPLOYMENT_GUIDE.md` for details

## 📊 Live Stats Dashboard

Visit your proxy URL (without `/proxy`) to see:
- Active connections in real-time
- Total requests served
- Cache hit rate
- Server uptime
- Current performance

## 🔧 Configuration

### Adjust Rate Limits

Edit `multi-user-proxy-server.js` line 21:

```javascript
max: 100  // Change to 150 for 50+ users, 200 for 100+ users
```

### Adjust Cache Duration

Edit `multi-user-proxy-server.js` line 30:

```javascript
const CACHE_DURATION = 5 * 60 * 1000;  // 5 minutes (default)
const CACHE_DURATION = 10 * 60 * 1000; // 10 minutes (heavy usage)
```

See `SCALING_GUIDE.md` for more optimization tips.

## 👥 Sharing with Others

### For Friends/Classmates

Simply share your proxy URL:
```
https://your-proxy.onrender.com/proxy?url=
```

They add it to their URL opener and it works immediately!

### Best Practices

- ✅ Share with trusted people
- ✅ Monitor stats dashboard regularly
- ✅ Keep URL semi-private
- ❌ Don't post publicly
- ❌ Don't allow illegal content

## 🔐 Optional Authentication

Add API key authentication by editing `multi-user-proxy-server.js`:

```javascript
const API_KEY = 'your-secret-key-here';

app.use('/proxy', (req, res, next) => {
    if (req.query.key !== API_KEY) {
        return res.status(401).send('Unauthorized');
    }
    next();
});
```

Then use: `your-proxy.com/proxy?key=your-secret-key&url=https://example.com`

## 📈 Performance

### Expected Response Times

- **1-10 users**: Instant (<100ms)
- **10-20 users**: Very fast (<1 second)
- **20-30 users**: Fast (1-3 seconds)
- **30+ users**: Good (may queue)

### Optimization

- Cache hit rate >40% = Good performance
- Active connections >25 = Consider scaling
- See `SCALING_GUIDE.md` for capacity increase options

## ❓ Troubleshooting

### "Too many requests" error
User hit rate limit. Wait 15 minutes or increase rate limit.

### Slow responses
Too many concurrent users. Deploy additional instance or upgrade hosting.

### Port not accessible (Codespaces)
Make port public: Ports tab → right click Port 3000 → Port Visibility → Public

### Server crashes
Memory overflow from cache. Reduce cache duration or clean more frequently.

## 🛠️ Dependencies

- **express**: Web server framework
- **cors**: Enable cross-origin requests
- **node-fetch**: HTTP client for fetching URLs
- **express-rate-limit**: Rate limiting middleware
- **compression**: Gzip compression

## 📝 License

MIT License - Created by Rachel Couch

## 🆘 Need Help?

1. Check `PROXY_DEPLOYMENT_GUIDE.md` for setup help
2. Check `SCALING_GUIDE.md` for performance issues
3. Review server logs for error messages
4. Monitor stats dashboard for usage patterns

---

**Ready to deploy?** Follow the step-by-step guide in `PROXY_DEPLOYMENT_GUIDE.md`!
