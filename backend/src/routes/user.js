
import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { createSupabase } from '../supabase.js';

const router = Router();

// GET /api/user/profile
// Fetch the logged-in user's profile.
router.get('/profile', requireAuth, async (req, res) => {
  try {
    const supabase = createSupabase(req.accessToken);

    const { data, error } = await supabase
      .from('profiles')
      .select('id, full_name, phone, address, created_at, updated_at')
      .eq('id', req.user.id)
      .maybeSingle();

    if (error) {
      console.error('[GET /user/profile]', error.message);
      return res.status(500).json({
        message: 'Could not fetch your profile.',
      });
    }

    if (!data) {
      return res.status(404).json({
        message: 'Profile not found.',
      });
    }

    return res.json({ profile: data });
  } catch (err) {
    console.error('[GET /user/profile]', err?.message || err);

    return res.status(500).json({
      message: 'Something went wrong while fetching your profile.',
    });
  }
});

// GET /api/user/profile
// Fetch the logged-in user's profile.
router.get('/profile', requireAuth, async (req, res) => {
  try {
    const supabase = createSupabase(req.accessToken);

    const { data, error } = await supabase
      .from('profiles')
      .select('id, full_name, phone, address, city, area, latitude, longitude, created_at, updated_at')
      .eq('id', req.user.id)
      .maybeSingle();

    if (error) {
      console.error('[GET /user/profile]', error.message);
      return res.status(500).json({
        message: 'Could not fetch your profile.',
      });
    }

    if (!data) {
      return res.status(404).json({
        message: 'Profile not found.',
      });
    }

    return res.json({ profile: data });
  } catch (err) {
    console.error('[GET /user/profile]', err?.message || err);

    return res.status(500).json({
      message: 'Something went wrong while fetching your profile.',
    });
  }
});

// PATCH /api/user/profile
// Update the logged-in user's profile and default location.
router.patch('/profile', requireAuth, async (req, res) => {
  try {
    const supabase = createSupabase(req.accessToken);
    const { full_name, phone, address, city, area, latitude, longitude } = req.body;

    if (!full_name || !String(full_name).trim()) {
      return res.status(400).json({ message: 'Full name is required.' });
    }

    const updates = {
      id: req.user.id,
      full_name: String(full_name).trim(),
      phone: phone ? String(phone).trim() : null,
      address: address ? String(address).trim() : null,
      city: city ? String(city).trim() : null,
      area: area ? String(area).trim() : null,
      latitude: latitude != null ? Number(latitude) : null,
      longitude: longitude != null ? Number(longitude) : null,
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from('profiles')
      .upsert(updates, { onConflict: 'id' })
      .select('id, full_name, phone, address, city, area, latitude, longitude, created_at, updated_at')
      .single();

    if (error) {
      console.error('[PATCH /user/profile]', error.message);
      return res.status(400).json({ message: 'Could not update your profile.' });
    }

    return res.json({ profile: data });
  } catch (err) {
    console.error('[PATCH /user/profile]', err?.message || err);
    return res.status(500).json({ message: 'Something went wrong while updating your profile.' });
  }
});

// GET /api/user/plots
// Fetch plots for the housing scheme map.
router.get('/plots', requireAuth, async (req, res) => {
  try {
    const supabase = createSupabase(req.accessToken);

    const { data, error } = await supabase
      .from('plots')
      .select(`
        id,
        plot_number,
        block,
        size,
        size_unit,
        price,
        status,
        description,
        map_x,
        map_y,
        map_width,
        map_height
      `)
      .order('block')
      .order('plot_number');

    if (error) {
      console.error('[GET /user/plots]', error.message);
      return res.status(500).json({
        message: 'Could not fetch plots.',
      });
    }

    return res.json({
      plots: data || [],
    });
  } catch (err) {
    console.error('[GET /user/plots]', err?.message || err);

    return res.status(500).json({
      message: 'Something went wrong while fetching plots.',
    });
  }
});

export default router;
