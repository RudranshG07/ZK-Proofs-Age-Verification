# Deployment Guide

This guide provides step-by-step instructions for deploying the ZK Age Verification system to various environments.

## 🚀 Quick Start (Local Development)

### Prerequisites
- Node.js 16+ and npm 8+
- Git
- MetaMask browser extension
- 4GB+ RAM (for circuit compilation)

### Setup Steps

1. **Clone and Setup**
```bash
git clone https://github.com/rudranshg/zk-age-verification.git
cd zk-age-verification
npm run setup
```

2. **Install All Dependencies**
```bash
# Root dependencies
npm install

# Circuit dependencies  
cd circuits && npm install && cd ..

# Contract dependencies
cd contracts && npm install && cd ..

# Backend dependencies
cd backend && npm install && cd ..

# Frontend dependencies  
cd frontend && npm install && cd ..
```

3. **Compile Circuits (One-time setup)**
```bash
cd circuits
npm run compile
npm run setup  # This will take 5-10 minutes
cd ..
```

4. **Start Services**
```bash
# Option 1: Start all services with one command
npm run dev

# Option 2: Start services individually
# Terminal 1: Backend
cd backend && npm start

# Terminal 2: Frontend  
cd frontend && npm start
```

5. **Access Application**
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001

## 🌐 Production Deployment

### Backend Deployment (Node.js/Express)

#### Vercel Deployment
1. **Prepare backend for Vercel**
```bash
cd backend
# Add vercel.json
cat > vercel.json << EOF
{
  "version": 2,
  "builds": [
    {
      "src": "server.js",
      "use": "@vercel/node"
    }
  ],
  "routes": [
    {
      "src": "/(.*)",
      "dest": "/server.js"
    }
  ],
  "env": {
    "NODE_ENV": "production"
  }
}
EOF
```

2. **Deploy to Vercel**
```bash
npx vercel --prod
```

#### Railway Deployment
1. **Connect GitHub repository to Railway**
2. **Set environment variables:**
   - `NODE_ENV=production`
   - `PORT=3001`
3. **Railway will auto-deploy from main branch**

#### DigitalOcean App Platform
1. **Create App Spec:**
```yaml
name: zk-age-verification-backend
services:
- name: api
  source_dir: /backend
  github:
    repo: rudranshg/zk-age-verification
    branch: main
  run_command: npm start
  environment_slug: node-js
  instance_count: 1
  instance_size_slug: basic-xxs
  envs:
  - key: NODE_ENV
    value: production
```

### Frontend Deployment (React)

#### Netlify Deployment
1. **Build settings:**
   - Build command: `cd frontend && npm run build`
   - Publish directory: `frontend/build`

2. **Environment variables:**
   - `REACT_APP_BACKEND_URL=https://your-backend-url.com`

#### Vercel Deployment  
1. **Deploy frontend to Vercel**
```bash
cd frontend
npx vercel --prod
```

#### GitHub Pages
1. **Add deployment script to frontend/package.json:**
```json
"scripts": {
  "predeploy": "npm run build",
  "deploy": "gh-pages -d build"
}
```

2. **Deploy:**
```bash
cd frontend
npm install --save-dev gh-pages
npm run deploy
```

### Smart Contract Deployment

#### Local Hardhat Network
```bash
cd contracts
npx hardhat node  # Terminal 1
npx hardhat run scripts/deploy.js --network localhost  # Terminal 2
```

#### Sepolia Testnet
1. **Configure .env in contracts folder:**
```env
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
PRIVATE_KEY=your_private_key_here
ETHERSCAN_API_KEY=your_etherscan_api_key
```

2. **Deploy:**
```bash
cd contracts
npm run deploy:sepolia
```

#### Mainnet Deployment
1. **Configure mainnet in hardhat.config.js**
2. **Deploy with mainnet network:**
```bash
cd contracts  
npx hardhat run scripts/deploy.js --network mainnet
```

## 🐳 Docker Deployment

### Multi-container Setup

1. **Create docker-compose.yml:**
```yaml
version: '3.8'
services:
  backend:
    build: ./backend
    ports:
      - "3001:3001"
    environment:
      - NODE_ENV=production
    volumes:
      - ./circuits:/app/circuits:ro
      
  frontend:
    build: ./frontend  
    ports:
      - "3000:3000"
    environment:
      - REACT_APP_BACKEND_URL=http://localhost:3001
    depends_on:
      - backend
```

2. **Backend Dockerfile:**
```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3001
CMD ["npm", "start"]
```

3. **Frontend Dockerfile:**
```dockerfile
FROM node:16-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/build /usr/share/nginx/html
EXPOSE 3000
CMD ["nginx", "-g", "daemon off;"]
```

4. **Deploy:**
```bash
docker-compose up -d
```

## ☁️ Cloud Provider Specific

### AWS Deployment

#### Using AWS Amplify (Frontend)
```bash
npm install -g @aws-amplify/cli
amplify init
amplify add hosting
amplify publish
```

#### Using AWS Lambda (Backend)
1. **Install Serverless Framework:**
```bash
npm install -g serverless
cd backend
serverless create --template aws-nodejs
```

2. **Configure serverless.yml for Lambda deployment**

### Google Cloud Platform

#### App Engine Deployment
1. **Create app.yaml:**
```yaml
runtime: nodejs16
env_variables:
  NODE_ENV: production
```

2. **Deploy:**
```bash
gcloud app deploy
```

### Microsoft Azure

#### Static Web Apps (Frontend)
```bash
az staticwebapp create \
  --name zk-age-verification \
  --source https://github.com/rudranshg/zk-age-verification \
  --location "West US 2" \
  --branch main \
  --app-location "/frontend" \
  --output-location "build"
```

## 🔧 Environment Configuration

### Required Environment Variables

#### Backend (.env)
```env
PORT=3001
NODE_ENV=production
CORS_ORIGIN=https://your-frontend-domain.com
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

#### Frontend (.env)
```env
REACT_APP_BACKEND_URL=https://your-backend-domain.com
REACT_APP_NETWORK_ID=1
REACT_APP_CONTRACT_ADDRESS=0x...
```

#### Contracts (.env)
```env
PRIVATE_KEY=your_private_key
INFURA_API_KEY=your_infura_key  
ETHERSCAN_API_KEY=your_etherscan_key
```

## 📊 Monitoring & Analytics

### Setup Application Monitoring
1. **Add monitoring tools:**
   - New Relic for performance monitoring
   - Sentry for error tracking
   - DataDog for infrastructure monitoring

2. **Health check endpoints:**
   - Backend: `GET /health`
   - Frontend: Service worker registration

### Logging Configuration
```javascript
// backend/logger.js
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
});
```

## 🔒 Security Considerations

### Production Security Checklist
- [ ] Enable HTTPS/SSL certificates
- [ ] Configure CORS properly
- [ ] Set up rate limiting
- [ ] Enable security headers (Helmet.js)
- [ ] Validate all user inputs
- [ ] Secure file upload endpoints
- [ ] Regular dependency updates
- [ ] Environment variable protection
- [ ] Database security (if applicable)
- [ ] Smart contract auditing

### SSL Certificate Setup
```bash
# Using Let's Encrypt with Certbot
sudo certbot --nginx -d your-domain.com
```

## 🚨 Troubleshooting

### Common Issues

#### Circuit Compilation Failures
- **Issue:** Out of memory during compilation
- **Solution:** Increase Node.js memory limit:
```bash
export NODE_OPTIONS="--max-old-space-size=8192"
```

#### Smart Contract Deployment Failures  
- **Issue:** Insufficient funds or gas estimation
- **Solution:** Check account balance and gas prices

#### Frontend Build Issues
- **Issue:** Environment variables not found
- **Solution:** Verify .env file location and variable names

#### Backend API Issues
- **Issue:** CORS errors in production
- **Solution:** Configure CORS for production domain

### Performance Optimization

#### Backend Optimization
```javascript
// Enable gzip compression
app.use(compression());

// Connection pooling for databases
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 20
});
```

#### Frontend Optimization
```javascript
// Code splitting
const LazyComponent = lazy(() => import('./Component'));

// Service worker for caching
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js');
}
```

## 📋 Deployment Checklist

### Pre-deployment
- [ ] All tests passing
- [ ] Security audit completed
- [ ] Environment variables configured
- [ ] SSL certificates ready
- [ ] Domain DNS configured
- [ ] Backup strategy in place

### Post-deployment
- [ ] Health checks passing
- [ ] Monitoring alerts configured
- [ ] Performance metrics baseline
- [ ] Documentation updated
- [ ] Team notified of deployment

## 🆘 Support

For deployment issues:
- Check GitHub Issues: https://github.com/rudranshg/zk-age-verification/issues
- Email: rudranshg07@gmail.com
- Review logs for specific error messages

## 📝 Additional Resources

- [Circom Documentation](https://docs.circom.io/)
- [snarkjs Guide](https://github.com/iden3/snarkjs)
- [Hardhat Deployment Guide](https://hardhat.org/guides/deploying.html)
- [React Deployment Guide](https://create-react-app.dev/docs/deployment/)