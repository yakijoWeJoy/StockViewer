# Deployment Guide - GitHub + Cloudflare Pages

This guide will help you deploy StockViewer to Cloudflare Pages via GitHub.

## ✅ Step 1: Create GitHub Repository (Do This First)

### Option A: Using GitHub Web Interface (Recommended)

1. **Go to GitHub**
   - Visit: https://github.com/new
   - Or click the "+" icon in top right → "New repository"

2. **Create Repository**
   - Repository name: `StockViewer` (or your preferred name)
   - Description: `Educational stock market simulator for kids - React PWA`
   - Visibility: **Public** (required for free Cloudflare Pages)
   - ❌ DO NOT initialize with README, .gitignore, or license (we already have them)
   - Click "Create repository"

3. **Copy the Repository URL**
   - You'll see instructions like:
   ```
   git remote add origin https://github.com/YOUR_USERNAME/StockViewer.git
   git branch -M main
   git push -u origin main
   ```
   - Keep this page open, you'll need it!

### Option B: Using GitHub CLI (if installed)

```bash
gh auth login
gh repo create StockViewer --public --source=. --remote=origin --push
```

## ✅ Step 2: Push to GitHub

Once you've created the GitHub repository, run these commands:

```bash
# Add the GitHub repository as remote
git remote add origin https://github.com/YOUR_USERNAME/StockViewer.git

# Push the code
git push -u origin main
```

Replace `YOUR_USERNAME` with your actual GitHub username.

**Verify:** Visit your GitHub repository URL to confirm the code is there.

## ✅ Step 3: Deploy to Cloudflare Pages

### 1. Sign Up / Log In to Cloudflare

- Visit: https://dash.cloudflare.com/sign-up/pages
- Create a free account or log in

### 2. Connect GitHub Repository

1. **Create a New Project**
   - Click "Create a project"
   - Click "Connect to Git"

2. **Authorize Cloudflare**
   - Choose "GitHub"
   - Authorize Cloudflare Pages to access your GitHub account
   - Select "All repositories" or choose "StockViewer" specifically

3. **Select Repository**
   - Find and select your "StockViewer" repository
   - Click "Begin setup"

### 3. Configure Build Settings

**Project name:** `stockviewer` (or your preferred subdomain)

**Production branch:** `main`

**Build settings:**
- Framework preset: **Vite**
- Build command: `npm run build`
- Build output directory: `dist`

**Environment variables:** (Click "Add variable")
- Variable name: `VITE_ALPHA_VANTAGE_KEY`
- Value: `YOUR_API_KEY_HERE` or `demo`

Click **"Save and Deploy"**

### 4. Wait for Build

- First deployment takes 2-3 minutes
- You'll see build logs in real-time
- Green checkmark = successful deployment!

### 5. Access Your Site

Your site will be available at:
```
https://stockviewer.pages.dev
```
Or your custom subdomain if you chose a different name.

## ✅ Step 4: Configure Custom Domain (Optional)

### Using Cloudflare Domain

1. Go to your Pages project
2. Click "Custom domains"
3. Click "Set up a custom domain"
4. Enter your domain (e.g., `stockviewer.yourdomain.com`)
5. Follow the DNS instructions

### Domain Requirements
- Must use Cloudflare for DNS
- Free SSL certificate included
- Automatic HTTPS redirect

## 🔧 Build Configuration Details

### Cloudflare Pages Build Settings

```yaml
Build command: npm run build
Build output directory: dist
Root directory: /
Node version: 18 or higher
```

### Environment Variables

Add these in Cloudflare Pages dashboard (Settings > Variables and Secrets).
Stock API keys are used **only by the server functions** in `functions/api/`, never in the browser.

| Variable | Value | Required |
|----------|-------|----------|
| `FINNHUB_KEY` | Finnhub API key (free, 60 calls/min) | Recommended |
| `ALPHA_VANTAGE_KEY` | Alpha Vantage API key (free, 25 calls/day) | Fallback |
| `LOGS_ADMIN_TOKEN` | Any long random string, lets you read logs via `GET /api/log` | Optional |
| `VITE_STARTING_BALANCE` | 10000 | No (defaults to 10000) |
| `VITE_CACHE_DURATION` | 300000 | No (defaults to 5 min) |

The old `VITE_ALPHA_VANTAGE_KEY` / `VITE_FINNHUB_KEY` names still work on the server, but rename them
when you can: anything starting with `VITE_` is meant for the browser.

**Optional KV binding for stored logs:** Settings > Bindings > Add > KV namespace, variable name `LOGS`.
See [LOGGING.md](LOGGING.md).

## 🚀 Automatic Deployments

Cloudflare Pages automatically deploys when you:
- Push to `main` branch → Production deployment
- Create a pull request → Preview deployment
- Push to other branches → Preview deployment

### Making Updates

```bash
# Make your changes
git add .
git commit -m "Update: your changes"
git push origin main
```

Cloudflare automatically builds and deploys in ~2 minutes!

## 📊 Monitoring & Analytics

### Cloudflare Dashboard
- Real-time visitor analytics
- Build logs and history
- Deployment status
- Custom domain settings

### Web Analytics (Optional)
- Enable Cloudflare Web Analytics (free)
- No tracking cookies
- Privacy-friendly

## 🐛 Troubleshooting

### Build Fails

**Error: "Command failed: npm run build"**
- Check build logs for specific errors
- Ensure all dependencies are in `package.json`
- Verify Node version compatibility

**Error: "Module not found"**
- Missing dependency in package.json
- Check import paths (case-sensitive)

### Site Shows Blank Page

**Check browser console for errors**
- API key issues → Add environment variables
- JavaScript errors → Check build logs
- Wrong build directory → Should be `dist`

### API Not Working

**Stock search returns no results**
- Add `VITE_ALPHA_VANTAGE_KEY` environment variable
- Verify API key is valid
- Check API rate limits (25 req/day free tier)

### Environment Variables Not Working

- Must start with `VITE_` prefix
- Redeploy after adding variables
- Check spelling and capitalization

## 🔐 Security Notes

### What's Safe to Deploy

✅ Safe in repository:
- All source code
- `.env.example` (template only)
- `package.json`
- Documentation

❌ Never commit:
- `.env` (actual secrets) - Already in .gitignore
- `node_modules` - Already in .gitignore
- API keys in code

### API Keys

- Store in Cloudflare environment variables
- Never hardcode in source files
- Use `.env.example` as template
- Actual `.env` is gitignored

## 📈 Performance

### What Cloudflare Pages Provides

- ✅ Global CDN (200+ cities)
- ✅ Automatic HTTPS
- ✅ Infinite scalability
- ✅ DDoS protection
- ✅ Fast builds (2-3 minutes)
- ✅ Atomic deployments
- ✅ Instant rollback

### PWA Benefits

- ✅ Offline functionality
- ✅ App-like experience
- ✅ Home screen installation
- ✅ Fast loading
- ✅ Low bandwidth usage

## 💰 Pricing

**Cloudflare Pages Free Tier:**
- Unlimited sites
- Unlimited requests
- Unlimited bandwidth
- 500 builds/month
- 1 concurrent build

**More than enough for this project!**

## 🎯 Next Steps After Deployment

1. **Test the Live Site**
   - Visit your Pages URL
   - Test stock search
   - Try buying stocks
   - Check mobile responsiveness
   - Test PWA installation

2. **Share Your Project**
   - Add live URL to GitHub README
   - Share with friends/family
   - Get feedback

3. **Monitor Usage**
   - Check Cloudflare analytics
   - Monitor API usage (Alpha Vantage)
   - Track build success rate

4. **Iterate**
   - Make improvements
   - Push to GitHub
   - Auto-deploy!

## 📝 Quick Reference

### Deployment Checklist

- [ ] GitHub repository created
- [ ] Code pushed to GitHub
- [ ] Cloudflare account created
- [ ] Repository connected to Cloudflare
- [ ] Build settings configured
- [ ] Environment variables added
- [ ] First deployment successful
- [ ] Site is accessible
- [ ] Stock search works
- [ ] PWA installs correctly

### Useful Commands

```bash
# Check git status
git status

# Create new commit
git add .
git commit -m "Your message"

# Push to GitHub (triggers deploy)
git push origin main

# View deployment logs
# Visit: https://dash.cloudflare.com/

# Local development
npm run dev

# Local production preview
npm run build
npm run preview
```

### Important Links

- **GitHub Repo:** https://github.com/YOUR_USERNAME/StockViewer
- **Cloudflare Dashboard:** https://dash.cloudflare.com/
- **Live Site:** https://stockviewer.pages.dev
- **Alpha Vantage:** https://www.alphavantage.co/

## 🎉 Success!

Your StockViewer app is now:
- ✅ Hosted on GitHub
- ✅ Deployed on Cloudflare Pages
- ✅ Accessible globally
- ✅ Auto-deploying on updates
- ✅ Fast and secure

**Congratulations!** 🚀

---

Need help? Check:
- Cloudflare Docs: https://developers.cloudflare.com/pages/
- This README: Issues section
- Stack Overflow: Tag `cloudflare-pages`
