# Edge Function Deployment Guide

## Overview

This guide explains how to deploy the `create-user` Edge Function and configure the required environment variables.

## Prerequisites

1. Supabase CLI installed: `npm install -g supabase`
2. Access to your Supabase project
3. Service role key from Supabase Dashboard

## Step 1: Deploy Edge Function

### Option A: Using Supabase CLI (Recommended)

```bash
# Navigate to project root
cd /Users/ganeshj/workspace/tattvik

# Login to Supabase (if not already logged in)
supabase login

# Link to your project (if not already linked)
supabase link --project-ref gnjrxrnhjhxnrfquvxoz

# Deploy the function
supabase functions deploy create-user
```

### Option B: Using Supabase Dashboard

1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project
3. Navigate to **Edge Functions** in the left sidebar
4. Click **Create a new function**
5. Name it `create-user`
6. Copy the contents of `supabase/functions/create-user/index.ts`
7. Paste into the function editor
8. Click **Deploy**

## Step 2: Set Environment Variables

Environment variables are required for the Edge Function to work. These are set in Supabase Dashboard, not in your local `.env` file.

### Via Supabase Dashboard:

1. Go to **Project Settings** → **Edge Functions** → **Secrets**
2. Add the following secrets:

| Secret Name | Value | Description |
|------------|-------|-------------|
| `SUPABASE_URL` | `https://gnjrxrnhjhxnrfquvxoz.supabase.co` | Your Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | `your_service_role_key` | Service role key (from Settings → API) |
| `APP_URL` | `http://localhost:8080` (dev) or production URL | Frontend URL for redirects |

### Finding Your Service Role Key:

1. Go to **Project Settings** → **API**
2. Find **service_role** key (not anon key)
3. Copy the key (starts with `eyJ...`)
4. ⚠️ **Never expose this key in frontend code or commit it to git**

### Via Supabase CLI:

```bash
# Set secrets
supabase secrets set SUPABASE_URL=https://gnjrxrnhjhxnrfquvxoz.supabase.co
supabase secrets set SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
supabase secrets set APP_URL=http://localhost:8080
```

## Step 3: Verify Deployment

### Test the Function:

```bash
# Get your access token (from logged-in session)
# Then test with curl:

curl -X POST https://gnjrxrnhjhxnrfquvxoz.supabase.co/functions/v1/create-user \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -H "apikey: YOUR_ANON_KEY" \
  -d '{
    "first_name": "Test",
    "last_name": "User",
    "contact_email": "test@example.com",
    "role": "platform_teacher"
  }'
```

### Check Function Logs:

1. Go to **Edge Functions** → **create-user**
2. Click on **Logs** tab
3. Monitor for any errors

## Step 4: Update Frontend Configuration

Ensure your frontend `.env.local` has:

```env
VITE_SUPABASE_URL=https://gnjrxrnhjhxnrfquvxoz.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key
```

**Note**: The service role key should NEVER be in frontend `.env` files.

## Troubleshooting

### Function Not Found (404)

- Verify the function name matches exactly: `create-user`
- Check that deployment completed successfully
- Ensure you're using the correct project URL

### Unauthorized (401)

- Verify the Authorization header includes a valid JWT token
- Check that the user is authenticated
- Ensure the user has the correct role (platform_admin or school_admin)

### Missing Environment Variables

- Check Supabase Dashboard → Edge Functions → Secrets
- Verify all three secrets are set: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `APP_URL`
- Redeploy function after setting secrets

### CORS Errors

- The function includes CORS headers
- For production, update `corsHeaders` in the function to restrict origins
- Check browser console for specific CORS error messages

## Security Best Practices

1. ✅ **Never commit service role key** to git
2. ✅ **Use environment secrets** in Supabase Dashboard
3. ✅ **Restrict CORS origins** in production
4. ✅ **Monitor function logs** for suspicious activity
5. ✅ **Use HTTPS** for all API calls in production

## Function Endpoint

Once deployed, the function is available at:

```
https://gnjrxrnhjhxnrfquvxoz.supabase.co/functions/v1/create-user
```

The frontend service (`userManagementService.ts`) automatically constructs this URL from `VITE_SUPABASE_URL`.

## Next Steps

After deployment:

1. Test creating a platform teacher as a platform admin
2. Verify default password generation works
3. Test first login password change flow
4. Monitor logs for any issues
5. Update CORS headers for production if needed


