const express = require('express');
const axios = require('axios');

const app = express();
app.use(express.json());

// Provide these via environment variables
const FIREBASE_URL  = process.env.FIREBASE_UR https://tortol-3bb1f-default-rtdb.asia-southeast1.firebasedatabase.app/;  // e.g. https://<your-db>.firebaseio.com
const FIREBASE_PATH = process.env.FIREBASE_PATH || 'sensors/';
const FIREBASE_AUTH = process.env.FIREBASE_AUTH || 'rX6hrll0JeXSDSpWUFdVa3QVWtZl7Bkn4EAIyZzW'; // optional
const PROXY_KEY     = process.env.PROXY_KEY || '';     // keep secret

if (!FIREBASE_URL) {
  console.error('FIREBASE_URL not set. Exiting.');
  process.exit(1);
}

app.get('/', (req, res) => res.send('proxy up'));

// POST /upload expects JSON body { deviceID, distance, timestamp }
app.post('/upload', async (req, res) => {
  const key = req.headers['x-api-key'] || req.query.api_key || '';
  if (PROXY_KEY && key !== PROXY_KEY) {
    return res.status(401).json({ ok: false, error: 'invalid api key' });
  }

  const data = req.body;
  if (!data || !data.deviceID) {
    return res.status(400).json({ ok: false, error: 'bad payload' });
  }

  try {
    const fbUrl = `${FIREBASE_URL.replace(/\/+$/,'')}/${FIREBASE_PATH}.json${FIREBASE_AUTH ? '?auth=' + FIREBASE_AUTH : ''}`;
    const fbRes = await axios.post(fbUrl, data, { timeout: 10000 });
    return res.json({ ok: true, firebase: fbRes.data });
  } catch (err) {
    console.error('forward error:', err.message, err.response && err.response.data);
    return res.status(502).json({ ok: false, error: err.message });
  }
});

const PORT = process.env.PORT || 80;
app.listen(PORT, () => console.log(`listening on ${PORT}`));
