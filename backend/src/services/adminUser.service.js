import { config } from '../config.js';
import { createSupabaseAdmin } from '../supabase.js';


// 1. Get paginated users (default 10 per page)
// 1. Get paginated users (default 10 per page) + global dashboard stats
export async function listAllUsers({ page = 1, perPage = 10, search = '' } = {}) {
  const supabaseAdmin = createSupabaseAdmin();

  const currentPage = Math.max(1, Number(page) || 1);
  const limit = Math.min(Math.max(1, Number(perPage) || 10), 100);
  const cleanSearch = String(search || '').trim().toLowerCase();

  // Fetch full user list so stats and search work across all pages
  const { data: allAuthData, error } = await supabaseAdmin.auth.admin.listUsers({
    page: 1,
    perPage: 1000,
  });

  if (error) throw error;

  const allUsers = allAuthData?.users || [];
  const totalAll = allUsers.length;
  const verified = allUsers.filter((u) => Boolean(u.email_confirmed_at)).length;
  const pending = totalAll - verified;

  // Fetch profiles for all users so search also matches profile full_name & phone
  const allIds = allUsers.map((u) => u.id);
  let profileMap = new Map();
  if (allIds.length > 0) {
    const { data: profiles } = await supabaseAdmin
      .from('profiles')
      .select('id, full_name, phone, city, area')
      .in('id', allIds);

    profileMap = new Map((profiles || []).map((p) => [p.id, p]));
  }

  let formatted = allUsers.map((u) => {
    const profile = profileMap.get(u.id) || {};
    return {
      id: u.id,
      email: u.email,
      fullName: profile.full_name || u.user_metadata?.full_name || null,
      phone: profile.phone || null,
      city: profile.city || null,
      emailConfirmed: Boolean(u.email_confirmed_at),
      createdAt: u.created_at,
    };
  });

  // Apply search across all users if query is provided
  if (cleanSearch) {
    formatted = formatted.filter(
      (u) =>
        u.email?.toLowerCase().includes(cleanSearch) ||
        u.fullName?.toLowerCase().includes(cleanSearch) ||
        u.phone?.toLowerCase().includes(cleanSearch)
    );
  }

  const filteredTotal = formatted.length;
  const start = (currentPage - 1) * limit;
  const paginatedUsers = formatted.slice(start, start + limit);

  return {
    users: paginatedUsers,
    total: filteredTotal,
    page: currentPage,
    perPage: limit,
    totalPages: Math.max(1, Math.ceil(filteredTotal / limit)),
    stats: {
      total: totalAll,
      verified,
      pending,
    },
  };
}
// 2. Add user & send Supabase invite email (or set password directly)
export async function createUserByAdmin({ email, fullName, password, sendInvite = true }) {
  const supabaseAdmin = createSupabaseAdmin();
  const cleanEmail = email.trim().toLowerCase();
  const cleanName = fullName.trim();

  let createdUser = null;

  if (sendInvite) {
    const { data, error } = await supabaseAdmin.auth.admin.inviteUserByEmail(cleanEmail, {
      data: { full_name: cleanName },
      redirectTo: `${config.frontendUrl}/reset-password`,
    });
    if (error) throw error;
    createdUser = data.user;
  } else {
    const { data, error } = await supabaseAdmin.auth.admin.createUser({
      email: cleanEmail,
      password,
      email_confirm: true,
      user_metadata: { full_name: cleanName },
    });
    if (error) throw error;
    createdUser = data.user;
  }

  await supabaseAdmin.from('profiles').upsert(
    {
      id: createdUser.id,
      full_name: cleanName,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'id' }
  );

  return {
    id: createdUser.id,
    email: createdUser.email,
    fullName: cleanName,
    emailConfirmed: Boolean(createdUser.email_confirmed_at),
    createdAt: createdUser.created_at,
  };
}

// 3. Delete user
export async function deleteUserByAdmin(userId) {
  const supabaseAdmin = createSupabaseAdmin();

  await supabaseAdmin.from('favorites').delete().eq('user_id', userId);
  await supabaseAdmin.from('profiles').delete().eq('id', userId);

  const { error } = await supabaseAdmin.auth.admin.deleteUser(userId);
  if (error) throw error;

  return { deletedUserId: userId };
}