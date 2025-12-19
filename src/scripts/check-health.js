const DEFAULT_PORT = process.env.APP_PORT || '4000';
const host = process.env.HEALTH_HOST || 'localhost';
const port = process.env.HEALTH_PORT || DEFAULT_PORT;
const timeoutMs = Number(process.env.HEALTH_TIMEOUT_MS) || 5000;
const url = `http://${host}:${port}/health`;

const controller = new AbortController();
const timer = setTimeout(() => controller.abort(), timeoutMs);

console.log(`Checking NJ MERCH SHOP API health at ${url} (timeout ${timeoutMs}ms)...`);

(async () => {
  try {
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);

    if (!response.ok) {
      const body = await response.text().catch(() => 'unable to read body');
      throw new Error(`Unexpected response ${response.status}: ${body}`);
    }

    const payload = await response.json().catch(() => ({}));
    console.log('✅ Health check passed:', payload);
    process.exit(0);
  } catch (error) {
    clearTimeout(timer);
    console.error('❌ Health check failed:', error.message);
    process.exit(1);
  }
})();
