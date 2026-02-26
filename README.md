# 🔬 Research Library

Personal research link library managed by [OpenClaw](https://openclaw.ai).

Links are automatically fetched, summarized, and categorized by the Info & Research agent during heartbeat cycles. Review state and notes sync across all devices via GitHub.

## Stack

- **Frontend:** Single HTML file, zero dependencies
- **Backend:** Vercel Serverless Functions (2 routes)
- **Storage:** GitHub repo (`state.json` for review state, `data.json` for links)
- **Hosting:** Vercel (free tier)

## Setup

### 1. Create this repo on GitHub

```bash
# Clone or create a new private repo
gh repo create research-library --private
git clone https://github.com/YOUR_USERNAME/research-library.git
cd research-library

# Copy all files from this directory, then:
git add -A
git commit -m "Initial research library"
git push
```

### 2. Create a GitHub Personal Access Token

1. Go to: https://github.com/settings/tokens?type=beta
2. Click **Generate new token** (fine-grained)
3. Name: `research-library`
4. Repository access → **Only select repositories** → pick `research-library`
5. Permissions → **Repository permissions** → **Contents**: Read and Write
6. Generate and copy the token

### 3. Deploy to Vercel

1. Go to: https://vercel.com/new
2. Import your `research-library` GitHub repo
3. Framework Preset: **Other**
4. Click **Deploy**

### 4. Set Environment Variables in Vercel

Go to your project → **Settings** → **Environment Variables** and add:

| Variable | Value | Example |
|---|---|---|
| `GITHUB_TOKEN` | Your fine-grained PAT | `github_pat_abc123...` |
| `GITHUB_REPO` | `owner/repo` | `KyleBuildsAI/research-library` |

Then redeploy: **Deployments** → latest → **Redeploy**

### 5. Done!

Visit your Vercel URL (e.g. `https://research-library.vercel.app`) on any device.

## How It Works

### Adding links
Send a link to the Info & Research agent in Telegram. It gets added to `data.json` and processed during the next heartbeat cycle.

### Processing (automatic)
Every heartbeat, the agent:
1. Checks for unprocessed links
2. Fetches each URL
3. Writes a 1-2 sentence summary
4. Categorizes it
5. Pushes updated `data.json` to this repo
6. Vercel auto-redeploys

### Reviewing (you)
Open the dashboard on any device:
- ✅ Check off links you've reviewed
- 📝 Add personal notes to any link
- 🔍 Search and filter by status
- State syncs across devices via GitHub

## File Structure

```
├── index.html          # Dashboard UI (self-contained)
├── data.json           # Link data (updated by agent)
├── state.json          # Review state (updated by dashboard)
├── api/
│   ├── get-state.js    # GET /api/get-state → reads state.json from GitHub
│   └── save-state.js   # POST /api/save-state → writes state.json to GitHub
├── vercel.json         # Vercel routing config
├── package.json        # Metadata
└── README.md           # This file
```

## Future Enhancements

- [ ] Telegram Mini App integration (open dashboard inline in Telegram)
- [ ] RSS feed for new links
- [ ] Tag system for cross-category organization
- [ ] Weekly digest generation
