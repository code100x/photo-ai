
import { createClient } from '@supabase/supabase-js';

const supabaseAdmin = createClient(
  process.env.SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_ROLE_KEY || ''
);

serve(async (req) => {
  try {
    // 1. Get total users
    const { data: { users }, error: usersError } = await supabaseAdmin.auth.admin.listUsers();
    if (usersError) throw usersError;

    // 2. Get active users (e.g., active in the last 7 days)
    // This is a simplified example. A real implementation might track last active timestamps.
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
    const { count: activeUsersCount, error: activeUsersError } = await supabaseAdmin
      .from('user_profiles') // Assuming you have a user_profiles table
      .select('id', { count: 'exact' })
      .gte('last_active', sevenDaysAgo);
    if (activeUsersError) {
        // For now, we'll just count total users as active if this fails
        console.warn('Could not fetch active users, falling back to total users.');
    }

    // 3. Get total photos generated
    const { count: photosCount, error: photosError } = await supabaseAdmin
      .from('user_projects')
      .select('id', { count: 'exact' })
      .in('type', ['photo_enhancement', 'canvas_edit']);
    if (photosError) throw photosError;

    // 4. Get total revenue (simplified)
    // This assumes you have a `payments` table or similar tracking successful checkouts.
    const { data: revenueData, error: revenueError } = await supabaseAdmin
      .from('payments')
      .select('amount')
      .eq('status', 'succeeded');
    if (revenueError) throw revenueError;
    const totalRevenue = revenueData.reduce((acc, payment) => acc + payment.amount, 0) / 100; // Assuming amount is in cents

    const data = {
      totalUsers: users.length,
      activeUsers: activeUsersCount || users.length, // Fallback
      photosGenerated: photosCount || 0,
      revenue: totalRevenue || 0,
    };

    return new Response(JSON.stringify(data), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
});
