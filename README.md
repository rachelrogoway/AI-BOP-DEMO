# AI-Business-Operation-Platform-DEMO

This project contains a minimal Node.js demo to integrate with the Monday.com GraphQL API.

Files added:

- [package.json](package.json) — project manifest
- [index.js](index.js) — demo runner
- [lib/monday.js](lib/monday.js) — Monday.com API helper
- [.env.example](.env.example) — example environment variables

Quick start

1. Copy `.env.example` to `.env` and set your Monday.com API token:

```bash
copy .env.example .env
# then edit .env and replace the token
```

2. Install dependencies:

```bash
npm install
```

3. Run the demo:

```bash
npm start
```

This demo will fetch the first Monday board, read its tasks, and print a lightweight status summary.

Note: The demo reads `MONDAY_API_TOKEN` from environment variables. Do not share your token publicly.
