import { useEffect } from 'react';

export default function Toast({ message, type = 'success', onClose }) {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [message, onClose]);

  if (!message) return null;

  const styles =
    type === 'error'
      ? 'bg-red-600 text-white'
      : 'bg-emerald-600 text-white';

  return (
    <div className={`fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg text-sm font-medium ${styles}`}>
      <span>{message}</span>
      <button onClick={onClose} className="opacity-80 hover:opacity-100 font-bold">
        ✕
      </button>
    </div>
  );
}