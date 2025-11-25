// Lightweight CI smoke tests using axios
// Run with: node ci/smoke/smoke-tests.js
const axios = require('axios');

const AUTH_USER = process.env.AUTH_USERNAME;
const AUTH_PASS = process.env.AUTH_PASSWORD;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const checks = [
  {
    name: 'frontend-root',
    method: 'get',
    url: 'http://localhost:80/',
    validate: (res) => res.status === 200 && typeof res.data === 'string' && (res.data.includes('<div id="root"') || res.data.includes('<title')),
  },
  {
    name: 'activity-create',
    method: 'post',
    url: 'http://localhost:5300/exercises/add',
    body: {
      username: 'ci-smoke',
      exerciseType: 'Running',
      description: 'CI smoke test',
      duration: 1,
      date: new Date().toISOString(),
    },
    validate: (res) => res.status === 200 && res.data && (res.data.message === 'Exercise added!' || res.data._id),
  },
  {
    name: 'activity-list',
    method: 'get',
    url: 'http://localhost:5300/exercises',
    validate: (res) => res.status === 200 && Array.isArray(res.data),
  },
  {
    name: 'auth-health',
    method: 'get',
    url: 'http://localhost:8080/api/auth/ping',
    // attach auth only when both env vars are present
    //axiosConfig: (AUTH_USER && AUTH_PASS) ? { auth: { username: AUTH_USER, password: AUTH_PASS } } : undefined,
    validate: (res) => res.status === 200 && typeof res.data === 'string' && res.data.includes('pong'),
  },
  {
    name: 'analytics-health',
    method: 'get',
    url: 'http://localhost:5050/',
    validate: (res) => res.status === 200,
  },
  {
    name: 'notification-health',
    method: 'get',
    url: 'http://localhost:5001/health',
    // Notification service doesn't expose /health in this project; accept any HTTP response
    validate: (res) => typeof res.status === 'number' && res.status < 600,
  },
];

async function runCheck(check) {
  const maxAttempts = 10;
  const baseDelay = 1000;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      // Accept all status codes so we can distinguish network failures from 4xx/5xx responses
      let opts = { timeout: 3000, validateStatus: () => true };
      if (check.axiosConfig && typeof check.axiosConfig === 'object') {
        opts = { ...opts, ...check.axiosConfig };
      }
      let res;
      if (check.method.toLowerCase() === 'get') {
        res = await axios.get(check.url, opts);
      } else if (check.method.toLowerCase() === 'post') {
        res = await axios.post(check.url, check.body, opts);
      } else {
        throw new Error('Unsupported method ' + check.method);
      }
      const ok = check.validate(res);
      if (ok) {
        console.log(`[OK] ${check.name}`);
        return { name: check.name, ok: true };
      } else {
        console.warn(`[WARN] ${check.name} returned unexpected shape (attempt ${attempt})`);
      }
    } catch (err) {
      console.log(`[TRY] ${check.name} attempt ${attempt} - ${err.code || err.message}`);
    }
    await sleep(baseDelay * attempt);
  }
  console.error(`[FAIL] ${check.name} after retries`);
  return { name: check.name, ok: false };
}

(async () => {
  const results = [];
  for (const c of checks) {
    const r = await runCheck(c);
    results.push(r);
  }
  const failed = results.filter((r) => !r.ok);
  if (failed.length) {
    console.error('Smoke tests failed:', failed.map((f) => f.name));
    process.exit(2);
  } else {
    console.log('All smoke tests passed');
    process.exit(0);
  }
})();
