
import { createClient } from '@supabase/supabase-js';

const supabaseAdmin = createClient(
  process.env.SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_ROLE_KEY || ''
);

serve(async (req) => {
  const { apiKey, endpoint, params } = await req.json();

  if (!apiKey || !endpoint) {
    return new Response(JSON.stringify({ error: 'apiKey and endpoint are required' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // Validate API Key
  const { data: keyData, error: keyError } = await supabaseAdmin
    .from('api_keys')
    .select('user_id')
    .eq('api_key', apiKey)
    .single();

  if (keyError || !keyData) {
    return new Response(JSON.stringify({ error: 'Invalid API Key' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // Route to the correct function
  switch (endpoint) {
    case 'enhance-photo':
      // In a real app, you would invoke the enhance-photo function
      // and pass the params. For now, we'll return a mock response.
      return new Response(JSON.stringify({ resultUrl: `https://placehold.co/800x600/png?text=Enhanced+via+API` }), {
        headers: { 'Content-Type': 'application/json' },
      });
    default:
      return new Response(JSON.stringify({ error: 'Invalid endpoint' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
  }
});
