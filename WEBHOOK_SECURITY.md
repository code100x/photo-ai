# Webhook Security Implementation

## Overview

This document explains the webhook security implementation for 100xPhoto, specifically for Fal.AI webhooks.

## Problem

Previously, Fal.AI webhooks were not secured, meaning anyone with the webhook URL could send malicious requests to our backend. This posed a security risk as:

1. Unauthorized users could trigger fake training completions
2. Attackers could manipulate image generation results
3. System resources could be wasted processing fraudulent requests

## Solution

We've implemented HMAC-SHA256 signature verification for all Fal.AI webhooks, similar to how Clerk webhooks are secured using Svix.

### How It Works

1. **Secret Key**: A shared secret (`FAL_WEBHOOK_SECRET`) is configured on both Fal.AI dashboard and our backend
2. **Signature Generation**: Fal.AI signs each webhook payload using HMAC-SHA256 with the secret
3. **Signature Verification**: Our backend verifies the signature before processing the webhook
4. **Rejection**: Invalid signatures are rejected with a 401 Unauthorized response

### Implementation Details

#### Middleware

```typescript
const verifyFalAIWebhook = (req, res, next) => {
  const FAL_WEBHOOK_SECRET = process.env.FAL_WEBHOOK_SECRET;
  const signature = req.headers["x-fal-signature"];
  
  // Create HMAC hash of the payload
  const payload = JSON.stringify(req.body);
  const hmac = crypto.createHmac("sha256", FAL_WEBHOOK_SECRET);
  const digest = hmac.update(payload).digest("hex");
  
  // Verify signature matches
  if (signature !== digest) {
    return res.status(401).json({ message: "Invalid signature" });
  }
  
  next();
};
```

#### Protected Routes

- `/api/webhook/fal-ai/train` - Training completion webhooks
- `/api/webhook/fal-ai/image` - Image generation webhooks

## Configuration

### Environment Variables

Add to your `.env` file:

```env
FAL_WEBHOOK_SECRET=your_secure_secret_here
```

### Fal.AI Dashboard Setup

1. Go to Fal.AI webhook settings
2. Add the webhook secret key (same as `FAL_WEBHOOK_SECRET`)
3. Configure webhook URLs:
   - Training: `https://your-domain.com/api/webhook/fal-ai/train`
   - Image: `https://your-domain.com/api/webhook/fal-ai/image`

## Testing

### Valid Request

```bash
# Generate signature
PAYLOAD='{"request_id":"123","status":"COMPLETED"}'
SECRET="your_secret"
SIGNATURE=$(echo -n "$PAYLOAD" | openssl dgst -sha256 -hmac "$SECRET" | cut -d' ' -f2)

# Send request
curl -X POST https://your-domain.com/api/webhook/fal-ai/train \
  -H "Content-Type: application/json" \
  -H "x-fal-signature: $SIGNATURE" \
  -d "$PAYLOAD"
```

### Invalid Request (Should Fail)

```bash
curl -X POST https://your-domain.com/api/webhook/fal-ai/train \
  -H "Content-Type: application/json" \
  -H "x-fal-signature: invalid_signature" \
  -d '{"request_id":"123","status":"COMPLETED"}'
```

## Security Benefits

✅ **Authentication**: Only requests from Fal.AI with valid signatures are processed  
✅ **Integrity**: Payload tampering is detected and rejected  
✅ **Replay Protection**: Can be extended with timestamp validation  
✅ **Consistency**: Uses same security pattern as Clerk webhooks  

## Related Issues

- Closes #26 - Secure webhooks

## References

- [Clerk Webhook Security](https://clerk.com/docs/webhooks/sync-data)
- [HMAC Authentication](https://en.wikipedia.org/wiki/HMAC)
- [Svix Webhook Security](https://docs.svix.com/receiving/verifying-payloads/how)
