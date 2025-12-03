# Deployment Guide

## 📦 Production Deployment Options

### Option 1: Heroku (Backend) + Vercel/Netlify (Frontend)

#### Backend Deployment on Heroku

1. **Install Heroku CLI**
```bash
npm install -g heroku
```

2. **Login to Heroku**
```bash
heroku login
```

3. **Create Heroku App**
```bash
cd backend
heroku create your-finance-app-api
```

4. **Set Environment Variables**
```bash
heroku config:set MONGODB_URI="your_mongodb_atlas_uri"
heroku config:set JWT_SECRET="your_jwt_secret"
heroku config:set GEMINI_API_KEY="your_gemini_key"
heroku config:set NODE_ENV="production"
```

5. **Deploy**
```bash
git init
git add .
git commit -m "Initial deployment"
heroku git:remote -a your-finance-app-api
git push heroku main
```

#### Frontend Deployment on Vercel

1. **Install Vercel CLI**
```bash
npm install -g vercel
```

2. **Update .env**
```
REACT_APP_API_URL=https://your-finance-app-api.herokuapp.com/api
```

3. **Deploy**
```bash
cd frontend
vercel
```

### Option 2: Railway (Full Stack)

1. **Sign up at railway.app**
2. **Create New Project**
3. **Deploy from GitHub**
   - Connect your GitHub repository
   - Railway will auto-detect and deploy both backend and frontend
4. **Add Environment Variables** in Railway dashboard

### Option 3: DigitalOcean App Platform

1. **Sign up at DigitalOcean**
2. **Create App**
3. **Connect GitHub Repository**
4. **Configure Components**:
   - Backend: Node.js service
   - Frontend: Static site
5. **Set Environment Variables**

### Option 4: AWS (Advanced)

#### Backend on EC2
1. Launch EC2 instance (Ubuntu)
2. Install Node.js and MongoDB
3. Clone repository
4. Set up PM2 for process management
5. Configure Nginx as reverse proxy

#### Frontend on S3 + CloudFront
1. Build React app: `yarn build`
2. Upload build folder to S3
3. Configure S3 for static website hosting
4. Set up CloudFront distribution

## 🔧 Pre-Deployment Checklist

### Backend
- [ ] Set strong JWT_SECRET
- [ ] Configure CORS for production domain
- [ ] Set up MongoDB Atlas (not local MongoDB)
- [ ] Enable MongoDB network access for production IPs
- [ ] Add rate limiting middleware
- [ ] Set up error logging (e.g., Winston, Morgan)
- [ ] Add helmet.js for security headers
- [ ] Set NODE_ENV to "production"

### Frontend
- [ ] Update API URL to production backend
- [ ] Remove console.logs
- [ ] Optimize bundle size
- [ ] Add Google Analytics (optional)
- [ ] Configure proper error boundaries
- [ ] Test on multiple devices and browsers

## 🔐 Security Enhancements for Production

### Backend Security

1. **Add Helmet.js**
```bash
npm install helmet
```

```javascript
// In server.js
const helmet = require('helmet');
app.use(helmet());
```

2. **Add Rate Limiting**
```bash
npm install express-rate-limit
```

```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});

app.use('/api', limiter);
```

3. **Update CORS**
```javascript
app.use(cors({
  origin: 'https://your-frontend-domain.com',
  credentials: true
}));
```

### Environment Variables Template

Create `.env.example` for reference:
```
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=generate_strong_random_string
GEMINI_API_KEY=your_gemini_api_key
NODE_ENV=production
```

## 📊 Performance Optimization

### Backend
- Enable compression
- Add Redis for caching
- Optimize database queries with indexes
- Use connection pooling for MongoDB

### Frontend
- Code splitting with React.lazy()
- Image optimization
- Enable service worker for PWA
- Minify and compress assets

## 🔍 Monitoring & Logging

### Recommended Tools
- **Backend Monitoring**: New Relic, DataDog
- **Error Tracking**: Sentry
- **Analytics**: Google Analytics, Mixpanel
- **Uptime Monitoring**: UptimeRobot

## 🚀 Continuous Deployment

### GitHub Actions Example

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v2
    
    - name: Deploy Backend
      run: |
        cd backend
        # Your deployment commands
    
    - name: Deploy Frontend
      run: |
        cd frontend
        yarn build
        # Your deployment commands
```

## 📱 Mobile App Considerations

If you want to create mobile apps later:
- Use React Native with same API
- Or create a PWA (Progressive Web App)
- Backend API is already mobile-ready

## 🌐 Domain Setup

1. **Purchase Domain** (Namecheap, GoDaddy, etc.)
2. **Configure DNS**:
   - Point A record to backend server IP
   - Point CNAME for www to your frontend hosting
3. **Add SSL Certificate** (Let's Encrypt, Cloudflare)

## 💾 Backup Strategy

1. **MongoDB Backups**:
   - Enable automatic backups in MongoDB Atlas
   - Or set up scheduled backups with mongodump

2. **Code Backups**:
   - Keep code in GitHub
   - Tag releases for version control

## 📞 Support & Maintenance

### Regular Tasks
- Monitor error logs
- Check API response times
- Review security updates
- Update dependencies
- Backup database regularly

### Scaling Considerations
- Add load balancer when traffic increases
- Implement Redis for session storage
- Consider microservices architecture
- Use CDN for static assets

## 🎯 Launch Checklist

- [ ] Test all features in production environment
- [ ] Verify SSL certificates
- [ ] Check mobile responsiveness
- [ ] Test payment flows (if added later)
- [ ] Set up monitoring and alerts
- [ ] Create user documentation
- [ ] Prepare customer support channels
- [ ] Set up backup and recovery procedures

## 📈 Post-Launch

1. **Monitor Performance**
   - Track response times
   - Monitor error rates
   - Check server resources

2. **Gather Feedback**
   - Set up user feedback forms
   - Monitor support requests
   - Analyze user behavior

3. **Iterate and Improve**
   - Fix bugs promptly
   - Add requested features
   - Optimize based on usage patterns

---

Good luck with your deployment! 🚀
