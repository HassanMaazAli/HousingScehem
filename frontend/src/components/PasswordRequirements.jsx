import { passwordRules } from '../lib/validation';

export default function PasswordRequirements({ password }) {
  const passed = passwordRules.filter((r) => r.test(password)).length;
  const pct = (passed / passwordRules.length) * 100;
  const level = passed <= 2 ? 'weak' : passed <= 4 ? 'medium' : 'strong';

  return (
    <div className="pw-rules" aria-live="polite">
      <div className="strength">
        <div className={`strength-bar strength-${password ? level : 'none'}`} style={{ width: `${password ? pct : 0}%` }} />
      </div>
      <p className="strength-label">
        Password strength: <strong>{password ? level : '—'}</strong>
      </p>
      <ul>
        {passwordRules.map((rule) => {
          const ok = rule.test(password);
          return (
            <li key={rule.id} className={ok ? 'ok' : ''}>
              <span className="rule-dot" aria-hidden="true">
                {ok ? '✓' : '•'}
              </span>
              {rule.label}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
