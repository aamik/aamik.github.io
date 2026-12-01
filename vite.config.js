import { defineConfig, loadEnv } from 'vite';

const MASK = [73, 19, 117, 42, 91, 163, 29, 211];

function encodeContact(value) {
  const text = value.trim();
  if (!text) return null;
  const bytes = Buffer.from(text, 'utf8');
  return [...bytes].map((b, i) => b ^ MASK[i % MASK.length] ^ ((i * 13) & 0xff)).reverse();
}

function encodeMailto(b64) {
  if (!b64) return null;
  const email = Buffer.from(b64.trim(), 'base64').toString('utf8').trim();
  return email ? encodeContact(`mailto:${email}`) : null;
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const emailB64 = env.VITE_EMAIL_B64 || process.env.VITE_EMAIL_B64 || '';
  const telegram = env.VITE_TELEGRAM || process.env.VITE_TELEGRAM || '';

  return {
    root: '.',
    base: '/',
    define: {
      __EMAIL_DATA__: JSON.stringify(encodeMailto(emailB64)),
      __TELEGRAM_DATA__: JSON.stringify(encodeContact(telegram)),
    },
    build: {
      outDir: 'dist',
      emptyOutDir: true,
    },
    server: {
      host: '0.0.0.0',
      port: 5173,
    },
  };
});
