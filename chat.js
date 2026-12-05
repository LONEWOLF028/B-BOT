// Keeps the API key on the server. Set ANTHROPIC_API_KEY and RON_PASSCODE in your host's settings.
module.exports = async (req, res) => {
  const { ANTHROPIC_API_KEY, RON_PASSCODE } = process.env;
  if (req.method !== 'POST') return res.status(405).end();
  if (!ANTHROPIC_API_KEY || !RON_PASSCODE) return res.status(500).json({ error: 'Server not configured' });
  if (req.headers['x-ron-code'] !== encodeURIComponent(RON_PASSCODE)) return res.status(401).end();
  const messages = req.body && req.body.messages;
  if (!Array.isArray(messages) || messages.length > 15 || JSON.stringify(messages).length > 40000) return res.status(400).end();
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: 'claude-haiku-5-5', max_tokens: 1024, messages }),
  });
  if (!r.ok) return res.status(r.status === 429 ? 429 : 502).end();
  const data = await r.json();
  res.json({ text: data.content.filter(b => b.type === 'text').map(b => b.text).join('') });
};
