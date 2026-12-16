
const { connectLambda, getStore } = require('@netlify/blobs');
const crypto = require('node:crypto');

const normalize = value =>
  String(value || '')
    .normalize('NFKC')
    .toLocaleLowerCase('id-ID')
    .trim()
    .replace(/\s+/g, ' ');

const digest = value =>
  crypto.createHash('sha256').update(value).digest('hex');

exports.handler = async (event) => {
  const headers = {
    'content-type': 'application/json'
  };

  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({
        message: 'Method not allowed'
      })
    };
  }

  // Connect Netlify Blobs to the Lambda-compatible function
  await connectLambda(event);

  const expected = [
    process.env.ANSWER_NICKNAMES,
    process.env.ANSWER_BIRTH_ORDER,
    process.env.ANSWER_BIRTHDAY
  ];

  if (expected.some(value => !value)) {
    return {
      statusCode: 503,
      headers,
      body: JSON.stringify({
        message: 'Validation belum dikonfigurasi.'
      })
    };
  }

  let body;

  try {
    body = JSON.parse(event.body || '{}');
  } catch {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({
        message: 'Invalid request'
      })
    };
  }

  const { session, step, answer } = body;

  if (
    typeof session !== 'string' ||
    session.length < 8 ||
    session.length > 100 ||
    !Number.isInteger(step) ||
    step < 0 ||
    step > 2 ||
    typeof answer !== 'string' ||
    answer.length > 100
  ) {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({
        message: 'Invalid request'
      })
    };
  }

  const ip =
    event.headers?.['x-nf-client-connection-ip'] ||
    event.headers?.['client-ip'] ||
    'unknown';

  const key = digest(`${ip}:${session}`);

  const store = getStore('little-things-validation');
  const now = Date.now();

  let state = await store.get(key, {
    type: 'json'
  }) || {
    step: 0,
    attempts: 0,
    lockedUntil: 0,
    unlocked: false
  };

  if (state.unlocked) {
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        ok: true,
        unlocked: true
      })
    };
  }

  if (state.lockedUntil > now) {
    return {
      statusCode: 429,
      headers,
      body: JSON.stringify({
        ok: false,
        retryAfter: Math.ceil(
          (state.lockedUntil - now) / 1000
        )
      })
    };
  }

  if (step !== state.step) {
    return {
      statusCode: 409,
      headers,
      body: JSON.stringify({
        ok: false,
        message: 'Yuk, jawab pertanyaannya berurutan dulu.'
      })
    };
  }

  const accepted = expected[step]
    .split('|')
    .map(normalize);

  if (!accepted.includes(normalize(answer))) {
    state.attempts += 1;

    if (state.attempts >= 5) {
      state.attempts = 0;
      state.lockedUntil = now + 30000;
    }

    await store.setJSON(key, state);

    return {
      statusCode: state.lockedUntil > now ? 429 : 200,
      headers,
      body: JSON.stringify({
        ok: false,
        message: state.lockedUntil > now
          ? 'Kita istirahat sebentar, ya.'
          : 'Hmm, kayaknya belum tepat. Coba inget-inget lagi, deh.',
        retryAfter: state.lockedUntil > now ? 30 : undefined
      })
    };
  }

  state.step += 1;
  state.attempts = 0;
  state.lockedUntil = 0;
  state.unlocked = state.step === 3;

  await store.setJSON(key, state);

  return {
    statusCode: 200,
    headers,
    body: JSON.stringify({
      ok: true,
      unlocked: state.unlocked
    })
  };
};
