export default function ModeSwitcher({ mode, onChange }) {
  return (
    <div className="mode-switcher" role="group" aria-label="Account Mode">
      <button
        type="button"
        className={`mode-btn ${mode === 'buyer' ? 'active' : ''}`}
        onClick={() => onChange('buyer')}
      >
        Buyer / Renter
      </button>
      <button
        type="button"
        className={`mode-btn ${mode === 'seller' ? 'active' : ''}`}
        onClick={() => onChange('seller')}
      >
        Seller / Landlord
      </button>
    </div>
  );
}