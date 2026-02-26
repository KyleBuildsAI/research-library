export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  const { GITHUB_TOKEN, GITHUB_REPO } = process.env;

  if (!GITHUB_TOKEN || !GITHUB_REPO) {
    return res.status(500).json({ error: 'Server misconfigured — missing env vars' });
  }

  try {
    const response = await fetch(
      `https://api.github.com/repos/${GITHUB_REPO}/contents/state.json`,
      {
        headers: {
          'Authorization': `Bearer ${GITHUB_TOKEN}`,
          'Accept': 'application/vnd.github.v3+json',
          'User-Agent': 'research-library'
        }
      }
    );

    if (response.status === 404) {
      return res.status(200).json({ reviewed: [], notes: {}, lastSynced: null });
    }

    if (!response.ok) {
      const text = await response.text();
      return res.status(502).json({ error: `GitHub API error: ${response.status}`, detail: text });
    }

    const data = await response.json();
    const content = JSON.parse(Buffer.from(data.content, 'base64').toString('utf-8'));

    res.setHeader('Cache-Control', 'no-cache');
    return res.status(200).json(content);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
