import { createSupabaseAdmin } from '../supabase.js';

const ALLOWED_STATUSES = ['unread', 'read', 'contacted', 'closed'];

// 1. Get paginated inquiries + sender, receiver, and property details
export async function listAllInquiries({
  page = 1,
  perPage = 10,
  search = '',
  status = '',
} = {}) {
  const supabaseAdmin = createSupabaseAdmin();

  const currentPage = Math.max(1, Number(page) || 1);
  const limit = Math.min(Math.max(1, Number(perPage) || 10), 100);
  const cleanSearch = String(search || '').trim().toLowerCase();
  const cleanStatus = String(status || '').trim().toLowerCase();

  // Fetch inquiries, properties, and auth users in parallel
  const [
    { data: inquiriesData, error: inqError },
    { data: propertiesData, error: propError },
    { data: authData, error: authError },
  ] = await Promise.all([
    supabaseAdmin
      .from('inquiries')
      .select('id, property_id, sender_id, receiver_id, message, phone, status, created_at')
      .order('created_at', { ascending: false }),
    supabaseAdmin
      .from('properties')
      .select('id, title, city, area, society, price, purpose, owner_id'),
    supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 1000 }),
  ]);

  if (inqError) throw inqError;
  if (propError) throw propError;
  if (authError) throw authError;

  const allInquiries = inquiriesData || [];
  const propertyMap = new Map((propertiesData || []).map((p) => [p.id, p]));
  const authMap = new Map((authData?.users || []).map((u) => [u.id, u]));

  // Collect all unique user IDs (senders + receivers) to fetch their profile names/phones in one query
  const userIds = [
    ...new Set(
      allInquiries
        .flatMap((inq) => [inq.sender_id, inq.receiver_id])
        .filter(Boolean)
    ),
  ];

  let profileMap = new Map();
  if (userIds.length > 0) {
    const { data: profiles } = await supabaseAdmin
      .from('profiles')
      .select('id, full_name, phone')
      .in('id', userIds);

    profileMap = new Map((profiles || []).map((p) => [p.id, p]));
  }

  // Enrich each inquiry with sender, receiver, and property info
  let enriched = allInquiries.map((inq) => {
    const senderAuth = inq.sender_id ? authMap.get(inq.sender_id) : null;
    const senderProfile = inq.sender_id ? profileMap.get(inq.sender_id) || {} : {};

    const receiverAuth = inq.receiver_id ? authMap.get(inq.receiver_id) : null;
    const receiverProfile = inq.receiver_id ? profileMap.get(inq.receiver_id) || {} : {};

    const property = inq.property_id ? propertyMap.get(inq.property_id) || null : null;
    const normalizedStatus = (inq.status || 'unread').toLowerCase();

    return {
      id: inq.id,
      propertyId: inq.property_id,
      sender: {
        id: inq.sender_id,
        fullName:
          senderProfile.full_name ||
          senderAuth?.user_metadata?.full_name ||
          'Unknown Sender',
        email: senderAuth?.email || '—',
        phone: inq.phone || senderProfile.phone || '—',
      },
      receiver: {
        id: inq.receiver_id,
        fullName:
          receiverProfile.full_name ||
          receiverAuth?.user_metadata?.full_name ||
          'Unknown Owner',
        email: receiverAuth?.email || '—',
        phone: receiverProfile.phone || '—',
      },
      message: inq.message || '',
      phone: inq.phone || senderProfile.phone || '—',
      status: normalizedStatus,
      createdAt: inq.created_at,
      property: property
        ? {
            id: property.id,
            title: property.title,
            location: [property.society, property.area, property.city]
              .filter(Boolean)
              .join(', '),
            price: property.price,
            purpose: property.purpose,
          }
        : null,
    };
  });

  // Global stats across all inquiries
  const stats = {
    total: enriched.length,
    unread: enriched.filter((i) => i.status === 'unread').length,
    contacted: enriched.filter((i) => i.status === 'contacted').length,
    closed: enriched.filter((i) => i.status === 'closed').length,
  };

  // Optional status filter
  if (cleanStatus && ALLOWED_STATUSES.includes(cleanStatus)) {
    enriched = enriched.filter((i) => i.status === cleanStatus);
  }

  // Optional search across sender, receiver, phone, message, and property
  if (cleanSearch) {
    enriched = enriched.filter(
      (i) =>
        i.sender.fullName?.toLowerCase().includes(cleanSearch) ||
        i.sender.email?.toLowerCase().includes(cleanSearch) ||
        i.receiver.fullName?.toLowerCase().includes(cleanSearch) ||
        i.receiver.email?.toLowerCase().includes(cleanSearch) ||
        i.phone?.toLowerCase().includes(cleanSearch) ||
        i.message?.toLowerCase().includes(cleanSearch) ||
        i.property?.title?.toLowerCase().includes(cleanSearch) ||
        i.property?.location?.toLowerCase().includes(cleanSearch)
    );
  }

  const filteredTotal = enriched.length;
  const start = (currentPage - 1) * limit;
  const paginatedInquiries = enriched.slice(start, start + limit);

  return {
    inquiries: paginatedInquiries,
    total: filteredTotal,
    page: currentPage,
    perPage: limit,
    totalPages: Math.max(1, Math.ceil(filteredTotal / limit)),
    stats,
  };
}

// 2. Update inquiry status ('unread' | 'read' | 'contacted' | 'closed')
export async function updateInquiryStatusByAdmin(inquiryId, status) {
  const cleanStatus = String(status || '').trim().toLowerCase();

  if (!ALLOWED_STATUSES.includes(cleanStatus)) {
    const err = new Error(`Invalid status. Allowed values: ${ALLOWED_STATUSES.join(', ')}`);
    err.status = 400;
    throw err;
  }

  const supabaseAdmin = createSupabaseAdmin();

  const { data, error } = await supabaseAdmin
    .from('inquiries')
    .update({ status: cleanStatus })
    .eq('id', inquiryId)
    .select('id, status')
    .maybeSingle();

  if (error) throw error;
  if (!data) {
    const notFound = new Error('Inquiry not found.');
    notFound.status = 404;
    throw notFound;
  }

  return data;
}

// 3. Delete an inquiry
export async function deleteInquiryByAdmin(inquiryId) {
  const supabaseAdmin = createSupabaseAdmin();

  const { error } = await supabaseAdmin
    .from('inquiries')
    .delete()
    .eq('id', inquiryId);

  if (error) throw error;

  return { deletedInquiryId: inquiryId };
}