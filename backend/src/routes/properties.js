import { Router } from 'express';
import multer from 'multer';
import { requireAuth } from '../middleware/requireAuth.js';
import { createSupabase } from '../supabase.js';

const router = Router();

function haversineKm(lat1, lon1, lat2, lon2) {
  if (
    lat1 == null || lon1 == null ||
    lat2 == null || lon2 == null
  ) {
    return null;
  }
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 8 }, // Max 5 MB per photo, up to 8 photos
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files (JPG, PNG, WebP) are allowed.'));
    }
  },
});

// GET /api/properties/feed
// Paginated discovery feed (20 per page, supports >60 posts) + Near Me radius mode
router.get('/feed', requireAuth, async (req, res) => {
  try {
    res.set('Cache-Control', 'private, max-age=15, stale-while-revalidate=30');
    const supabase = createSupabase(req.accessToken);
    const {
      lat,
      lng,
      city,
      radiusKm = 500,
      strictRadius = 'false',
      purpose,
      limit = 20,
      offset = 0,
    } = req.query;

    const userLat = lat ? Number(lat) : null;
    const userLng = lng ? Number(lng) : null;
    const maxRadius = Number(radiusKm) || 500;
    const isStrict = strictRadius === 'true';
    const pageLimit = Math.min(Math.max(Number(limit) || 20, 1), 50);
    const start = Math.max(Number(offset) || 0, 0);

    // Fetch enough window to support pagination well past 60+ posts
    const fetchWindow = Math.max(start + pageLimit + 40, 200);

    let query = supabase
      .from('properties')
      .select(
        `
        *,
        property_images (id, image_url, is_cover, display_order)
      `,
        { count: 'exact' }
      )
      .eq('status', 'active')
      .order('created_at', { ascending: false })
      .range(0, fetchWindow - 1);

    if (purpose && ['sale', 'rent'].includes(purpose)) {
      query = query.eq('purpose', purpose);
    }

    const [{ data: properties, error }, { data: favs }] = await Promise.all([
      query,
      supabase
        .from('favorites')
        .select('property_id')
        .eq('user_id', req.user.id),
    ]);

    if (error) {
      console.error('[GET /properties/feed]', error.message);
      return res.status(500).json({ message: 'Could not load property feed.' });
    }

    const savedSet = new Set((favs || []).map((f) => f.property_id));

    let enriched = (properties || []).map((prop) => {
      const distanceKm = haversineKm(userLat, userLng, prop.latitude, prop.longitude);
      const cityMatch =
        city && prop.city
          ? prop.city.toLowerCase() === String(city).toLowerCase()
          : false;

      return {
        ...prop,
        distance_km: distanceKm !== null ? Math.round(distanceKm * 1000) / 1000 : null,
        distance_meters: distanceKm !== null ? Math.round(distanceKm * 1000) : null,
        city_match: cityMatch,
        is_saved: savedSet.has(prop.id),
      };
    });

    if (userLat !== null && userLng !== null) {
      enriched = enriched.filter((p) => {
        if (isStrict) {
          return p.distance_km !== null && p.distance_km <= maxRadius;
        }
        return p.distance_km === null || p.distance_km <= maxRadius || p.city_match;
      });

      enriched.sort((a, b) => {
        if (a.distance_km !== null && b.distance_km !== null) {
          return a.distance_km - b.distance_km;
        }
        if (a.city_match !== b.city_match) return a.city_match ? -1 : 1;
        return new Date(b.created_at) - new Date(a.created_at);
      });
    } else if (city) {
      enriched.sort((a, b) => (a.city_match === b.city_match ? 0 : a.city_match ? -1 : 1));
    }

    const end = start + pageLimit;
    const pageItems = enriched.slice(start, end);

    return res.json({
      properties: pageItems,
      total: enriched.length,
      offset: start,
      limit: pageLimit,
      has_more: end < enriched.length,
    });
  } catch (err) {
    console.error('[GET /properties/feed]', err?.message || err);
    return res.status(500).json({ message: 'Failed to load property feed.' });
  }
});

// GET /api/properties/search
router.get('/search', requireAuth, async (req, res) => {
  try {
    res.set('Cache-Control', 'private, max-age=15, stale-while-revalidate=30');
    const supabase = createSupabase(req.accessToken);
    const {
      q,
      city,
      area,
      purpose,
      property_type,
      min_price,
      max_price,
      area_size,
      area_unit,
      lat,
      lng,
      radiusKm = 50,
    } = req.query;

    let query = supabase
      .from('properties')
      .select(`
        *,
        property_images (id, image_url, is_cover, display_order)
      `)
      .eq('status', 'active')
      .order('created_at', { ascending: false })
      .limit(200);

    if (purpose) query = query.eq('purpose', purpose);
    if (property_type) query = query.eq('property_type', property_type);
    if (area_unit) query = query.eq('area_unit', area_unit);

    const [{ data, error }, { data: favs }] = await Promise.all([
      query,
      supabase
        .from('favorites')
        .select('property_id')
        .eq('user_id', req.user.id),
    ]);

    if (error) {
      console.error('[GET /properties/search]', error.message);
      return res.status(500).json({ message: 'Search failed.' });
    }

    const savedSet = new Set((favs || []).map((f) => f.property_id));

    const userLat = lat ? Number(lat) : null;
    const userLng = lng ? Number(lng) : null;
    const maxRadius = Number(radiusKm) || 50;
    const targetSize = area_size ? Number(area_size) : null;
    const minP = min_price ? Number(min_price) : null;
    const maxP = max_price ? Number(max_price) : null;

    const exactMatches = [];
    const closeMatches = [];

    for (const prop of data || []) {
      const distanceKm = haversineKm(userLat, userLng, prop.latitude, prop.longitude);
      const roundedKm = distanceKm !== null ? Math.round(distanceKm * 1000) / 1000 : null;

      if (userLat !== null && userLng !== null && roundedKm !== null) {
        if (roundedKm > maxRadius) continue;
      } else if (city) {
        const c = String(city).toLowerCase();
        const matchesCity =
          prop.city?.toLowerCase().includes(c) || prop.area?.toLowerCase().includes(c);
        if (!matchesCity) continue;
      }

      if (area && !prop.area?.toLowerCase().includes(String(area).toLowerCase())) {
        continue;
      }

      if (q) {
        const term = String(q).toLowerCase();
        const textHit =
          prop.title?.toLowerCase().includes(term) ||
          prop.society?.toLowerCase().includes(term) ||
          prop.area?.toLowerCase().includes(term) ||
          prop.city?.toLowerCase().includes(term);
        if (!textHit) continue;
      }

      let score = 0;
      if (city && prop.city?.toLowerCase().includes(String(city).toLowerCase())) score += 40;
      if (area && prop.area?.toLowerCase().includes(String(area).toLowerCase())) score += 30;
      if (targetSize && prop.area_size === targetSize) score += 25;

      const sizeMismatch =
        targetSize && prop.area_size
          ? Math.abs(prop.area_size - targetSize) / targetSize > 0.25
          : false;

      const propPrice = Number(prop.price);
      const belowMin = minP !== null && propPrice < minP;
      const aboveMax = maxP !== null && propPrice > maxP;

      const enrichedProp = {
        ...prop,
        distance_km: roundedKm,
        distance_meters: distanceKm !== null ? Math.round(distanceKm * 1000) : null,
        match_score: score,
        is_saved: savedSet.has(prop.id),
      };

      if (!belowMin && !aboveMax && !sizeMismatch) {
        exactMatches.push(enrichedProp);
      } else {
        const reasons = [];
        if (aboveMax) reasons.push(`PKR ${(propPrice - maxP).toLocaleString()} above max budget`);
        if (belowMin) reasons.push(`PKR ${(minP - propPrice).toLocaleString()} below min budget`);
        if (sizeMismatch) {
          reasons.push(`Size is ${prop.area_size} ${prop.area_unit} (searched ${targetSize} ${area_unit || prop.area_unit})`);
        }

        closeMatches.push({
          ...enrichedProp,
          mismatch_reason: reasons.join(' · '),
        });
      }
    }

    exactMatches.sort((a, b) => b.match_score - a.match_score);
    closeMatches.sort((a, b) => Number(a.price) - Number(b.price));

    return res.json({
      properties: exactMatches,
      close_matches: closeMatches,
    });
  } catch (err) {
    console.error('[GET /properties/search]', err?.message || err);
    return res.status(500).json({ message: 'Something went wrong during search.' });
  }
});

// GET /api/properties/saved
router.get('/saved', requireAuth, async (req, res) => {
  try {
    res.set('Cache-Control', 'private, max-age=15, stale-while-revalidate=30');
    const supabase = createSupabase(req.accessToken);
    const { data, error } = await supabase
      .from('favorites')
      .select(`
        property_id,
        created_at,
        properties (
          *,
          property_images (id, image_url, is_cover, display_order)
        )
      `)
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) {
      return res.status(500).json({ message: 'Could not load saved properties.' });
    }

    const properties = (data || [])
      .map((row) => row.properties)
      .filter(Boolean)
      .map((p) => ({ ...p, is_saved: true }));

    return res.json({ properties });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load saved properties.' });
  }
});

// GET /api/properties/my-listings
// Strict multi-tenant isolation: ONLY returns properties owned by req.user.id
router.get('/my-listings', requireAuth, async (req, res) => {
  try {
    res.set('Cache-Control', 'no-store');
    const supabase = createSupabase(req.accessToken);
    const { data, error } = await supabase
      .from('properties')
      .select(`
        *,
        property_images (id, image_url, is_cover, display_order)
      `)
      .eq('owner_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('[GET /properties/my-listings]', error.message);
      return res.status(500).json({ message: 'Could not load your listings.' });
    }

    const ownProperties = (data || []).filter((p) => p.owner_id === req.user.id);

    return res.json({ properties: ownProperties });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load your listings.' });
  }
});

// GET /api/properties/inquiries
router.get('/inquiries', requireAuth, async (req, res) => {
  try {
    const supabase = createSupabase(req.accessToken);
    const { data, error } = await supabase
      .from('inquiries')
      .select(`
        id,
        property_id,
        sender_id,
        receiver_id,
        message,
        phone,
        status,
        created_at,
        properties (id, title, city, area, price, purpose)
      `)
      .or(`sender_id.eq.${req.user.id},receiver_id.eq.${req.user.id}`)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('[GET /properties/inquiries]', error.message);
      return res.status(500).json({ message: 'Could not load inquiries.' });
    }

    const received = (data || []).filter((i) => i.receiver_id === req.user.id);
    const sent = (data || []).filter((i) => i.sender_id === req.user.id);

    return res.json({ received, sent });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load inquiries.' });
  }
});

// POST /api/properties/upload-images
router.post('/upload-images', requireAuth, upload.array('images', 8), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: 'No images selected.' });
    }

    const supabase = createSupabase(req.accessToken);
    const uploaded = [];

    for (const file of req.files) {
      const ext = file.originalname.split('.').pop() || 'jpg';
      const filePath = `${req.user.id}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from('property-images')
        .upload(filePath, file.buffer, {
          contentType: file.mimetype,
          upsert: false,
        });

      if (uploadError) {
        console.error('[POST /properties/upload-images]', uploadError.message);
        return res.status(400).json({ message: `Failed to upload ${file.originalname}: ${uploadError.message}` });
      }

      const { data: publicData } = supabase.storage
        .from('property-images')
        .getPublicUrl(filePath);

      uploaded.push({
        image_url: publicData.publicUrl,
        storage_path: filePath,
      });
    }

    return res.status(201).json({ images: uploaded });
  } catch (err) {
    console.error('[POST /properties/upload-images]', err?.message || err);
    return res.status(500).json({ message: err.message || 'Image upload failed.' });
  }
});

// POST /api/properties/:id/favorite
router.post('/:id/favorite', requireAuth, async (req, res) => {
  try {
    const supabase = createSupabase(req.accessToken);
    const propertyId = req.params.id;

    const { data: existing } = await supabase
      .from('favorites')
      .select('id')
      .eq('user_id', req.user.id)
      .eq('property_id', propertyId)
      .maybeSingle();

    if (existing) {
      await supabase.from('favorites').delete().eq('id', existing.id);
      return res.json({ saved: false });
    }

    const { error } = await supabase.from('favorites').insert({
      user_id: req.user.id,
      property_id: propertyId,
    });

    if (error) {
      return res.status(400).json({ message: 'Could not save property.' });
    }

    return res.json({ saved: true });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to toggle favorite.' });
  }
});

// PATCH /api/properties/:id/status
router.patch('/:id/status', requireAuth, async (req, res) => {
  try {
    const supabase = createSupabase(req.accessToken);
    const { status } = req.body;

    if (!['active', 'sold', 'rented', 'draft'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status value.' });
    }

    const { data, error } = await supabase
      .from('properties')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', req.params.id)
      .eq('owner_id', req.user.id)
      .select()
      .single();

    if (error || !data) {
      return res.status(400).json({ message: 'Could not update listing status.' });
    }

    return res.json({ property: data });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update listing status.' });
  }
});

// DELETE /api/properties/:id
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const supabase = createSupabase(req.accessToken);

    const { error } = await supabase
      .from('properties')
      .delete()
      .eq('id', req.params.id)
      .eq('owner_id', req.user.id);

    if (error) {
      return res.status(400).json({ message: 'Could not delete property.' });
    }

    return res.json({ deleted: true });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to delete property.' });
  }
});

// GET /api/properties/:id
router.get('/:id', requireAuth, async (req, res) => {
  try {
    res.set('Cache-Control', 'private, max-age=20, stale-while-revalidate=40');
    const supabase = createSupabase(req.accessToken);
    const { data, error } = await supabase
      .from('properties')
      .select(`
        *,
        property_images (id, image_url, is_cover, display_order)
      `)
      .eq('id', req.params.id)
      .maybeSingle();

    if (error || !data) {
      return res.status(404).json({ message: 'Property not found.' });
    }

    return res.json({ property: data });
  } catch (err) {
    return res.status(500).json({ message: 'Could not load property details.' });
  }
});

// POST /api/properties
// Create a new property post (Seller / Landlord mode)
router.post('/', requireAuth, async (req, res) => {
  try {
    const supabase = createSupabase(req.accessToken);
    const {
      title,
      description,
      purpose,
      property_type,
      price,
      area_size,
      area_unit,
      city,
      area,
      society,
      address,
      latitude,
      longitude,
      bedrooms,
      bathrooms,
      floors,
      facilities,
      contact_name,
      contact_phone,
      images = [],
    } = req.body;

    if (!title || !purpose || !property_type || !price || !area_size || !city || !area || !contact_phone) {
      return res.status(400).json({ message: 'Please fill in all required property fields.' });
    }

    let resolvedContactName =
      contact_name && String(contact_name).trim() && String(contact_name).trim().toLowerCase() !== 'property owner'
        ? String(contact_name).trim()
        : null;

    if (!resolvedContactName) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('full_name')
        .eq('id', req.user.id)
        .maybeSingle();

      resolvedContactName =
        profile?.full_name ||
        req.user.user_metadata?.full_name ||
        req.user.user_metadata?.name ||
        (req.user.email ? req.user.email.split('@')[0] : 'Property Owner');
    }

    const { data: property, error } = await supabase
      .from('properties')
      .insert({
        owner_id: req.user.id,
        title: String(title).trim(),
        description: description ? String(description).trim() : null,
        purpose,
        property_type,
        price: Number(price),
        area_size: Number(area_size),
        area_unit: area_unit || 'marla',
        city: String(city).trim(),
        area: String(area).trim(),
        society: society ? String(society).trim() : null,
        address: address ? String(address).trim() : null,
        latitude: latitude != null ? Number(latitude) : null,
        longitude: longitude != null ? Number(longitude) : null,
        bedrooms: Number(bedrooms) || 0,
        bathrooms: Number(bathrooms) || 0,
        floors: Number(floors) || 1,
        facilities: Array.isArray(facilities) ? facilities : [],
        contact_name: resolvedContactName,
        contact_phone: String(contact_phone).trim(),
      })
      .select()
      .single();

    if (error) {
      console.error('[POST /properties]', error.message);
      return res.status(400).json({ message: error.message });
    }

    if (Array.isArray(images) && images.length > 0) {
      const imageRows = images.map((img, index) => ({
        property_id: property.id,
        image_url: img.image_url,
        storage_path: img.storage_path || null,
        is_cover: index === 0,
        display_order: index,
      }));

      await supabase.from('property_images').insert(imageRows);
    }

    return res.status(201).json({ property });
  } catch (err) {
    console.error('[POST /properties]', err?.message || err);
    return res.status(500).json({ message: 'Failed to publish property post.' });
  }
});

// POST /api/properties/:id/inquire
router.post('/:id/inquire', requireAuth, async (req, res) => {
  try {
    const supabase = createSupabase(req.accessToken);
    const { message, phone } = req.body;

    if (!message || !String(message).trim()) {
      return res.status(400).json({ message: 'Please enter a message for the owner.' });
    }

    const { data: prop } = await supabase
      .from('properties')
      .select('id, owner_id')
      .eq('id', req.params.id)
      .maybeSingle();

    if (!prop) {
      return res.status(404).json({ message: 'Property not found.' });
    }

    const { data: inquiry, error } = await supabase
      .from('inquiries')
      .insert({
        property_id: prop.id,
        sender_id: req.user.id,
        receiver_id: prop.owner_id,
        message: String(message).trim(),
        phone: phone ? String(phone).trim() : null,
      })
      .select()
      .single();

    if (error) {
      return res.status(400).json({ message: 'Could not send inquiry.' });
    }

    return res.status(201).json({ inquiry });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to send inquiry.' });
  }
});

export default router;