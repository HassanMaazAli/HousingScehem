import { useEffect, useState } from 'react';

const BASE = import.meta.env.VITE_API_URL || '';

async function checkInternetAccess() {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return false;
  }
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    const res = await fetch(`${BASE}/api/health?t=${Date.now()}`, {
      cache: 'no-store',
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) return false;
    const data = await res.json();
    return Boolean(data?.online);
  } catch {
    return false;
  }
}

export default function OfflinePopup() {
  const [isOffline, setIsOffline] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    let active = true;

    const verifyConnection = async () => {
      const online = await checkInternetAccess();
      if (!active) return;
      setIsOffline((prev) => {
        if (!online && !prev) setDismissed(false);
        if (online && prev) setDismissed(false);
        return !online;
      });
    };

    verifyConnection();

    const handleOffline = () => {
      setIsOffline(true);
      setDismissed(false);
    };

    const handleOnline = () => verifyConnection();
    const handleNetworkError = () => verifyConnection();

    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);
    window.addEventListener('app:network-offline', handleNetworkError);

    const interval = setInterval(verifyConnection, 3000);

    return () => {
      active = false;
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('app:network-offline', handleNetworkError);
      clearInterval(interval);
    };
  }, []);

  if (!isOffline) return null;

  return (
    <>
      {dismissed ? (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            zIndex: 99999,
            backgroundColor: '#b91c1c',
            color: '#ffffff',
            padding: '8px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '12px',
            fontSize: '13px',
            fontWeight: 500,
          }}
        >
          <span>📡 No Internet — Please connect to Wi-Fi to sign in or load data.</span>
          <button
            type="button"
            onClick={() => setDismissed(false)}
            style={{
              background: 'rgba(255,255,255,0.2)',
              border: 'none',
              color: '#fff',
              padding: '3px 10px',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '12px',
            }}
          >
            Details
          </button>
        </div>
      ) : (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 99999,
            backgroundColor: 'rgba(15, 23, 42, 0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '16px',
              padding: '24px 28px',
              maxWidth: '400px',
              width: '100%',
              textAlign: 'center',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.25)',
            }}
          >
            <div
              style={{
                width: '52px',
                height: '52px',
                borderRadius: '50%',
                backgroundColor: '#fee2e2',
                color: '#dc2626',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '24px',
                margin: '0 auto 14px',
              }}
            >
              📡
            </div>

            <h3 style={{ margin: '0 0 8px', fontSize: '18px', color: '#0f172a' }}>
              No Internet Connection
            </h3>

            <p style={{ margin: '0 0 20px', fontSize: '14px', color: '#475569', lineHeight: 1.5 }}>
              Please connect to Wi-Fi to continue. Click <strong>Keep Typing</strong> to write freely in any field while offline.
            </p>

            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
              <button
                type="button"
                onClick={async () => {
                  const online = await checkInternetAccess();
                  if (online) setIsOffline(false);
                }}
                style={{
                  backgroundColor: '#0f3d68',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '10px 18px',
                  fontWeight: 600,
                  fontSize: '14px',
                  cursor: 'pointer',
                }}
              >
                Retry Connection
              </button>

              <button
                type="button"
                onClick={() => setDismissed(true)}
                style={{
                  backgroundColor: '#f1f5f9',
                  color: '#334155',
                  border: '1px solid #cbd5e1',
                  borderRadius: '8px',
                  padding: '10px 16px',
                  fontWeight: 500,
                  fontSize: '14px',
                  cursor: 'pointer',
                }}
              >
                Keep Typing
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}