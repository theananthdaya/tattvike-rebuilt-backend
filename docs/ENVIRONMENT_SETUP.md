# Environment Variables Setup

## Edge Function Secrets (Required)

The `create-user` Edge Function requires these secrets to be set in Supabase Dashboard:

### How to Set Secrets:

1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project: **gnjrxrnhjhxnrfquvxoz**
3. Navigate to **Project Settings** → **Edge Functions** → **Secrets**
4. Add each secret:

### Required Secrets:

#### 1. SUPABASE_URL
- **Value**: `https://gnjrxrnhjhxnrfquvxoz.supabase.co`
- **Description**: Your Supabase project URL
- **How to find**: Project Settings → API → Project URL

#### 2. SUPABASE_SERVICE_ROLE_KEY
- **Value**: Your service role key (starts with `eyJ...`)
- **Description**: Service role key for admin operations
- **How to find**: 
  1. Go to Project Settings → API
  2. Find **service_role** key (NOT anon key)
  3. Click "Reveal" to show the key
  4. Copy the entire key
- **⚠️ WARNING**: Never expose this key in frontend code or commit to git

#### 3. APP_URL
- **Value (Development)**: `http://localhost:8080`
- **Value (Production)**: Your production frontend URL (e.g., `https://your-app.vercel.app`)
- **Description**: Frontend URL for redirects and email links
- **Note**: Update this when deploying to production

## Frontend Environment Variables

These go in your `.env.local` file (or Vercel environment variables):

```env
# Supabase Configuration
VITE_SUPABASE_URL=https://gnjrxrnhjhxnrfquvxoz.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key_here

# LLM Configuration
# Select provider: 'gemini' or 'openai'
VITE_LLM_PROVIDER=gemini

# Gemini API Configuration
VITE_GEMINI_API_KEY=your_gemini_api_key_here
VITE_GEMINI_MODEL=gemini-1.5-flash
# Available models: gemini-pro, gemini-1.5-pro, gemini-1.5-flash, gemini-1.5-pro-latest, gemini-1.5-flash-latest
# Note: gemini-1.5 models work best with v1 API version
VITE_GEMINI_API_VERSION=v1
# API version: v1 (recommended for gemini-1.5) or v1beta (for older gemini-pro)

# OpenAI API Configuration
VITE_OPENAI_API_KEY=your_openai_api_key_here
VITE_OPENAI_MODEL=gpt-4o-mini
# Available models: gpt-4o, gpt-4o-mini, gpt-4-turbo, gpt-4, gpt-3.5-turbo
# Optional: Organization ID for OpenAI API (if using organization account)
# VITE_OPENAI_ORG_ID=your_organization_id_here

# App Configuration
VITE_APP_ENV=production
VITE_APP_URL=https://your-app.vercel.app
```

### How to Find Anon Key:

1. Go to Project Settings → API
2. Find **anon** key (public key)
3. Copy the key

### How to Get Gemini API Key:

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey) or [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new API key for Gemini API
3. Copy the API key
4. Add it to your `.env.local` file as `VITE_GEMINI_API_KEY`
5. **Note**: The API key is used in the frontend, so make sure to restrict it in production if possible

### How to Get OpenAI API Key:

1. Go to [OpenAI Platform](https://platform.openai.com/)
2. Sign in or create an account
3. Navigate to [API Keys](https://platform.openai.com/api-keys)
4. Click "Create new secret key"
5. Copy the API key (you won't be able to see it again)
6. Add it to your `.env.local` file as `VITE_OPENAI_API_KEY`
7. **Note**: The API key is used in the frontend, so make sure to restrict it in production if possible
8. **Optional**: If using an organization account, add `VITE_OPENAI_ORG_ID` with your organization ID

## Quick Setup Checklist

- [ ] Edge Function deployed (✅ Already done)
- [ ] Set `SUPABASE_URL` secret in Supabase Dashboard
- [ ] Set `SUPABASE_SERVICE_ROLE_KEY` secret in Supabase Dashboard
- [ ] Set `APP_URL` secret in Supabase Dashboard
- [ ] Verify frontend `.env.local` has `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`
- [ ] Add LLM API key to `.env.local` for Guided AI Chat feature:
  - For Gemini: `VITE_GEMINI_API_KEY`
  - For OpenAI: `VITE_OPENAI_API_KEY`
- [ ] Set `VITE_LLM_PROVIDER` to 'gemini' or 'openai' in `.env.local`
- [ ] Test creating a user via the UI
- [ ] Test Guided AI Chat feature (requires LLM API key)

## Verification

After setting secrets, test the function:

1. Log in as a platform admin
2. Try creating a platform teacher
3. Check Edge Function logs in Supabase Dashboard for any errors
4. Verify the user is created with default password

## Security Notes

- ✅ Service role key is stored securely in Supabase Dashboard secrets
- ✅ Service role key is never exposed to frontend
- ✅ All admin operations go through Edge Function
- ✅ Frontend only uses anon key for regular operations


