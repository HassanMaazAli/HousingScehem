const STORAGE_KEY = 'user_selected_location';

export function getSavedLocation() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveLocation(loc) {
  if (!loc) return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(loc));
}

export async function searchLocations(query) {
  if (!query || query.trim().length < 2) return [];
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=jsonv2&countrycodes=pk&limit=5&q=${encodeURIComponent(query.trim())}`
    );
    if (!res.ok) return [];
    const results = await res.json();
    return results.map((item) => ({
      name: item.display_name.split(',').slice(0, 2).join(', '),
      fullName: item.display_name,
      lat: parseFloat(item.lat),
      lng: parseFloat(item.lon),
    }));
  } catch {
    return [];
  }
}

export function detectBrowserLocation() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by your browser.'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => reject(new Error('Location permission denied or unavailable.')),
      { enableHighAccuracy: false, timeout: 5000, maximumAge: 300000 }
    );
  });
}

export async function reverseGeocodeLocation(lat, lng) {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=16`
    );
    if (!res.ok) return null;
    const data = await res.json();
    const addr = data.address || {};
    const landmark =
      addr.university ||
      addr.college ||
      addr.neighbourhood ||
      addr.suburb ||
      addr.town ||
      addr.village;
    const city = addr.city || addr.county || addr.state_district || '';
    if (landmark && city && landmark.toLowerCase() !== city.toLowerCase()) {
      return `${landmark}, ${city}`;
    }
    return landmark || city || data.display_name?.split(',').slice(0, 2).join(', ') || null;
  } catch {
    return null;
  }
}