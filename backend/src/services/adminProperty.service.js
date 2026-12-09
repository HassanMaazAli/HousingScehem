import { createSupabaseAdmin } from '../supabase.js';

// 1. Get paginated properties + owner email/name + complete property details
export async function listAllProperties({
  page = 1,
  perPage = 10,
  search = '',
  purpose = '',
  status = '',
} = {}) {
  const supabaseAdmin = createSupabaseAdmin();

  const currentPage = Math.max(1, Number(page) || 1);
  const limit = Math.min(Math.max(1, Number(perPage) || 10), 100);
  const cleanSearch = String(search || '').trim().toLowerCase();

  // Fetch all properties with images + auth users (to map owner_id -> email)
  const [
    { data: propertiesData, error: propError },
    { data: authData, error: authError },
  ] = await Promise.all([
    supabaseAdmin
      .from('properties')
      .select(`
        *,
        property_images (id, image_url, storage_path, is_cover, display_order)
      `)
      .order('created_at', { ascending: false }),
    supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 1000 }),
  ]);

  if (propError) throw propError;
  if (authError) throw authError;

  const allProperties = propertiesData || [];
  const authUsers = authData?.users || [];

  // Map owner_id -> auth user
  const authMap = new Map(authUsers.map((u) => [u.id, u]));

  // Fetch matching owner profiles from public.profiles
  const ownerIds = [...new Set(allProperties.map((p) => p.owner_id).filter(Boolean))];
  let profileMap = new Map();

  if (ownerIds.length > 0) {
    const { data: profiles } = await supabaseAdmin
      .from('profiles')
      .select('id, full_name, phone, city, area')
      .in('id', ownerIds);

    profileMap = new Map((profiles || []).map((p) => [p.id, p]));
  }

  // Global stats across all properties
  const stats = {
    total: allProperties.length,
    active: allProperties.filter((p) => p.status === 'active').length,
    forSale: allProperties.filter((p) => p.purpose === 'sale').length,
    forRent: allProperties.filter((p) => p.purpose === 'rent').length,
  };

  // Enrich every property with owner details & sorted images
  let enriched = allProperties.map((prop) => {
    const authUser = authMap.get(prop.owner_id);
    const profile = profileMap.get(prop.owner_id) || {};

    const sortedImages = [...(prop.property_images || [])].sort(
      (a, b) => (a.display_order ?? 0) - (b.display_order ?? 0)
    );

    return {
      ...prop,
      property_images: sortedImages,
      owner: {
        id: prop.owner_id,
        email: authUser?.email || 'Unknown',
        fullName:
          profile.full_name ||
          authUser?.user_metadata?.full_name ||
          prop.contact_name ||
          'Unnamed Owner',
        phone: profile.phone || prop.contact_phone || null,
      },
    };
  });

  // Apply optional filters (purpose, status, search across property & owner fields)
  if (purpose && ['sale', 'rent'].includes(purpose)) {
    enriched = enriched.filter((p) => p.purpose === purpose);
  }

  if (status && ['active', 'sold', 'rented', 'draft'].includes(status)) {
    enriched = enriched.filter((p) => p.status === status);
  }

  if (cleanSearch) {
    enriched = enriched.filter(
      (p) =>
        p.title?.toLowerCase().includes(cleanSearch) ||
        p.city?.toLowerCase().includes(cleanSearch) ||
        p.area?.toLowerCase().includes(cleanSearch) ||
        p.society?.toLowerCase().includes(cleanSearch) ||
        p.property_type?.toLowerCase().includes(cleanSearch) ||
        p.owner.email?.toLowerCase().includes(cleanSearch) ||
        p.owner.fullName?.toLowerCase().includes(cleanSearch)
    );
  }

  const filteredTotal = enriched.length;
  const start = (currentPage - 1) * limit;
  const paginatedProperties = enriched.slice(start, start + limit);

  return {
    properties: paginatedProperties,
    total: filteredTotal,
    page: currentPage,
    perPage: limit,
    totalPages: Math.max(1, Math.ceil(filteredTotal / limit)),
    stats,
  };
}

// 2. Delete property (plus Supabase Storage images & related rows)
export async function deletePropertyByAdmin(propertyId) {
  const supabaseAdmin = createSupabaseAdmin();

  // Check if property exists & get its storage paths
  const { data: existing, error: fetchError } = await supabaseAdmin
    .from('properties')
    .select('id, property_images (storage_path)')
    .eq('id', propertyId)
    .maybeSingle();

  if (fetchError) throw fetchError;
  if (!existing) {
    const notFound = new Error('Property not found.');
    notFound.status = 404;
    throw notFound;
  }

  // Delete uploaded files from Supabase Storage bucket ('property-images')
  const storagePaths = (existing.property_images || [])
    .map((img) => img.storage_path)
    .filter(Boolean);

  if (storagePaths.length > 0) {
    await supabaseAdmin.storage.from('property-images').remove(storagePaths);
  }

  // Clean up dependent rows
  await supabaseAdmin.from('favorites').delete().eq('property_id', propertyId);
  await supabaseAdmin.from('inquiries').delete().eq('property_id', propertyId);
  await supabaseAdmin.from('property_images').delete().eq('property_id', propertyId);

  // Delete the property itself
  const { error: deleteError } = await supabaseAdmin
    .from('properties')
    .delete()
    .eq('id', propertyId);

  if (deleteError) throw deleteError;

  return { deletedPropertyId: propertyId };
}