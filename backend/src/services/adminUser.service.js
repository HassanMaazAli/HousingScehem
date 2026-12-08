import { config } from '../config.js';
import { createSupabaseAdmin } from '../supabase.js';

// 1. Get all users
export async function listAllUsers() {
  const supabaseAdmin = createSupabaseAdmin();

  const { data: authData, error } = await supabaseAdmin.auth.admin.listUsers();
  if (error) throw error;

  const authUsers = authData?.users || [];
  const userIds = authUsers.map((u) => u.id);

  let profileMap = new Map();
  if (userIds.length > 0) {
    const { data: profiles } = await supabaseAdmin
      .from('profiles')
      .select('id, full_name, phone, city, area')
      .in('id', userIds);

    profileMap = new Map((profiles || []).map((p) => [p.id, p]));
  }

  return authUsers.map((u) => {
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