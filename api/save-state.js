export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { GITHUB_TOKEN, GITHUB_REPO } = process.env;

  if (!GITHUB_TOKEN || !GITHUB_REPO) {
    return res.status(500).json({ error: 'Server misconfigured — missing env vars' });
  }

  try {
    const state = req.body;

    if (!state || typeof state !== 'object') {
      return res.status(400).json({ error: 'Invalid state payload' });
    }

    // Stamp the sync time
    state.lastSynced = new Date().toISOString();

    // Get current file SHA (required for updates)
    let sha = null;
    const existing = await fetch(
      `https://api.github.com/repos/${GITHUB_REPO}/contents/state.json`,
      {
        headers: {
          'Authorization': `Bearer ${GITHUB_TOKEN}`,
          'Accept': 'application/vnd.github.v3+json',
          'User-Agent': 'research-library'
        }
      }
    );

    if (existing.ok) {
      const data = await existing.json();
      sha = data.sha;
    }

    // Create or update state.json in the repo
    const payload = {
      message: `📚 Update review state — ${state.reviewed?.length || 0} reviewed`,
      content: Buffer.from(JSON.stringify(state, null, 2)).toString('base64'),
    };
    if (sha) payload.sha = sha;

    const writeRes = await fetch(
      `https://api.github.com/repos/${GITHUB_REPO}/contents/state.json`,
      {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${GITHUB_TOKEN}`,
          'Accept': 'application/vnd.github.v3+json',
          'Content-Type': 'application/json',
          'User-Agent': 'research-library'
        },
        body: JSON.stringify(payload)
      }
    );

    if (!writeRes.ok) {
      const text = await writeRes.text();
      return res.status(502).json({ error: `GitHub write failed: ${writeRes.status}`, detail: text });
    }

    return res.status(200).json({ ok: true, synced: state.lastSynced });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
