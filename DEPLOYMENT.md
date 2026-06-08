# Vercel Deployment Guide

## Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher)
- [Git](https://git-scm.com/) installed and configured
- [Vercel CLI](https://vercel.com/cli) (optional, for local testing)
- Supabase project with URL and API keys

## Logo and Branding Assets

The app includes the Tattvik AI logo in multiple formats:
- **SVG Logo**: `/public/logo.svg` (120x120) - Main app logo
- **SVG Favicon**: `/public/favicon.svg` (32x32) - Browser favicon
- **PNG Favicon**: `/public/favicon.png` (32x32) - Legacy browser support
- **Apple Touch Icon**: `/public/apple-touch-icon.png` (180x180) - iOS home screen

**Note**: PNG files need to be generated from the SVG sources. Use online converters or design tools.

## Step 1: Prepare Your Environment

### 1.1 Create Environment Variables
Copy `env.example` to `.env.local` and fill in your values:
```bash
cp env.example .env.local
```

Edit `.env.local` with your actual Supabase credentials:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_actual_anon_key
VITE_APP_ENV=production
VITE_APP_URL=https://your-app.vercel.app
```

### 1.2 Test Local Build
```bash
npm run build
```
Ensure the build completes successfully without errors.

## Step 2: Deploy to Vercel

### Option A: Deploy via Vercel Dashboard (Recommended for first deployment)

1. **Go to [Vercel Dashboard](https://vercel.com/dashboard)**
2. **Click "New Project"**
3. **Import your Git repository**
   - Connect your GitHub/GitLab/Bitbucket account
   - Select your repository
4. **Configure Project Settings:**
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`
5. **Add Environment Variables:**
   - Go to Project Settings → Environment Variables
   - Add each variable from your `.env.local` file
6. **Click "Deploy"**

### Option B: Deploy via Vercel CLI

1. **Install Vercel CLI:**
   ```bash
   npm i -g vercel
   ```

2. **Login to Vercel:**
   ```bash
   vercel login
   ```

3. **Deploy:**
   ```bash
   vercel
   ```

4. **Follow the prompts:**
   - Link to existing project or create new
   - Confirm build settings
   - Add environment variables when prompted

## Step 3: Configure Environment Variables

### In Vercel Dashboard:
1. Go to your project
2. Navigate to Settings → Environment Variables
3. Add the following variables:

| Name | Value | Environment |
|------|-------|-------------|
| `VITE_SUPABASE_URL` | `https://your-project.supabase.co` | Production, Preview, Development |
| `VITE_SUPABASE_ANON_KEY` | `your_anon_key` | Production, Preview, Development |
| `VITE_APP_ENV` | `production` | Production |
| `VITE_APP_ENV` | `preview` | Preview |
| `VITE_APP_URL` | `https://your-app.vercel.app` | Production, Preview, Development |

## Step 4: Test Your Deployment

1. **Check Build Logs:**
   - Go to your project in Vercel Dashboard
   - Click on the latest deployment
   - Review build logs for any errors

2. **Test Your App:**
   - Visit your deployed URL
   - Test key functionality (login, database operations)
   - Check browser console for errors

3. **Verify Environment Variables:**
   - Check if Supabase connection works
   - Verify authentication flows

## Step 5: Custom Domain (Optional)

1. **Add Custom Domain:**
   - Go to Settings → Domains
   - Add your custom domain
   - Follow DNS configuration instructions

2. **Update Environment Variables:**
   - Update `VITE_APP_URL` with your custom domain

## Troubleshooting

### Common Issues:

1. **Build Fails:**
   - Check build logs in Vercel Dashboard
   - Ensure all dependencies are in `package.json`
   - Verify Node.js version compatibility

2. **Environment Variables Not Working:**
   - Ensure variables are added to all environments
   - Check variable names match exactly
   - Redeploy after adding variables

3. **Supabase Connection Issues:**
   - Verify Supabase URL and keys
   - Check Supabase project settings
   - Ensure RLS policies are configured

4. **Routing Issues:**
   - Verify `vercel.json` configuration
   - Check if SPA routing is working

### Debug Commands:
```bash
# Test build locally
npm run build

# Preview build locally
npm run preview

# Check Vercel configuration
vercel --version
```

## Next Steps

After successful deployment:

1. **Set up automatic deployments** from your main branch
2. **Configure preview deployments** for pull requests
3. **Set up monitoring** and error tracking
4. **Configure CI/CD** if needed

## Support

- [Vercel Documentation](https://vercel.com/docs)
- [Vite Documentation](https://vitejs.dev/)
- [Supabase Documentation](https://supabase.com/docs)
