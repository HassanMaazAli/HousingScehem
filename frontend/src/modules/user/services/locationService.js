export const PAKISTAN_CITIES = [
  { name: 'Kamra / Attock', city: 'Kamra', lat: 33.7467, lng: 72.4008 },
  { name: 'Islamabad', city: 'Islamabad', lat: 33.6844, lng: 73.0479 },
  { name: 'Rawalpindi', city: 'Rawalpindi', lat: 33.5651, lng: 73.0169 },
  { name: 'Lahore', city: 'Lahore', lat: 31.5204, lng: 74.3587 },
  { name: 'Karachi', city: 'Karachi', lat: 24.8607, lng: 67.0011 },
  { name: 'Peshawar', city: 'Peshawar', lat: 34.0151, lng: 71.5249 },
  { name: 'Faisalabad', city: 'Faisalabad', lat: 31.4504, lng: 73.1350 },
  { name: 'Multan', city: 'Multan', lat: 30.1575, lng: 71.5249 },
  { name: 'Wah Cantt / Taxila', city: 'Wah Cantt', lat: 33.7715, lng: 72.7511 },
];

const STORAGE_KEY = 'user_selected_location';

export function getSavedLocation() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : PAKISTAN_CITIES[0];
  } catch {
    return PAKISTAN_CITIES[0];
  }
}

export function saveLocation(loc) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(loc));
}

export function detectBrowserLocation() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by your browser.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        resolve({
          name: 'Current GPS Location',
          city: '',
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          isGps: true,
        });
      },
      (err) => {
        reject(
          new Error(
            err.code === 1
              ? 'Location permission denied. Please choose your city manually.'
              : 'Could not detect your location. Please select a city.'
          )
        );
      },
      { enableHighAccuracy: false, timeout: 10000 }
    );
  });
}