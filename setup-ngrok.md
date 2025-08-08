# Webhook Solution Setup

## For Development (Quick Fix)

### Option 1: Use ngrok (Recommended)
1. Install ngrok: `brew install ngrok` (Mac) or download from https://ngrok.com
2. Run: `ngrok http 8080`
3. Copy the https URL (e.g., `https://abc123.ngrok.io`)
4. Update your `apps/backend/.env`:
   ```
   WEBHOOK_BASE_URL=https://abc123.ngrok.io
   ```
5. Restart your backend server

### Option 2: Use Cloudflare Tunnel
1. Install: `brew install cloudflared`
2. Run: `cloudflared tunnel --url http://localhost:8080`
3. Copy the https URL and update WEBHOOK_BASE_URL

## For Production
Deploy your backend to a cloud service (Vercel, Railway, Render, etc.) and use that URL as WEBHOOK_BASE_URL.

## Testing
After setting up the webhook URL, train a new model and check that it automatically updates to "Generated" status when complete.