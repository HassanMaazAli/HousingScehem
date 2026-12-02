export default function Alert({ type = 'error', children }) {
  if (!children) return null;
  const isSuccess = type === 'success';
  return (
    <div className={`alert ${isSuccess ? 'alert-success' : 'alert-error'}`} role={isSuccess ? 'status' : 'alert'}>
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" className="alert-icon">
        {isSuccess ? (
          <path fill="currentColor" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-1.2 14.4-4-4 1.4-1.4 2.6 2.6 5-5 1.4 1.4-6.4 6.4Z" />
        ) : (
          <path fill="currentColor" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm1 15h-2v-2h2v2Zm0-4h-2V7h2v6Z" />
        )}
      </svg>
      <span>{children}</span>
    </div>
  );
}
