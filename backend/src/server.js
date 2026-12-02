import { config, isConfigured } from './config.js';
import app from './app.js';

if (!isConfigured) {
  console.error(
    '\n[config] Supabase is not configured.\n' +
      '         Copy backend/.env.example to backend/.env and set SUPABASE_URL and SUPABASE_ANON_KEY.\n'
  );
  process.exit(1);
}

app.listen(config.port, () => {
  console.log(`Backend running on http://localhost:${config.port}`);
  console.log(`Allowing requests from ${config.frontendUrl}`);
});
