# Ledger — Personal Expense Tracker

A static, client-side budget tracker — add income/expenses, see your running
balance, and view a category breakdown. No backend, no database: everything
runs in the browser and persists via `localStorage`.

Built as the "static website" project referenced on my resume — hosted on
Amazon S3 with CloudFront as the CDN, with IAM controlling access to the
origin bucket.

## Why this instead of a marketing page

A landing page mostly proves you can write CSS. This project has actual
client-side logic — state management, data persistence, derived calculations
(balance, category totals) — while staying **100% static** (no server, no
database), which is exactly what S3 + CloudFront is built to host.

## Features

- Add income or expense entries with description, amount, category, and date
- Running balance, plus separate income/expense totals
- Filter the ledger by type (all / income / expenses)
- Category breakdown with proportional bars
- Delete any entry
- Data persists in the browser via `localStorage` — refresh the page and it's still there

## Local preview

```bash
python -m http.server 8000
```
Open `http://127.0.0.1:8000`

No build step, no dependencies — plain HTML/CSS/JS.

## Deploying to AWS

```bash
aws s3 mb s3://your-bucket-name
aws s3 website s3://your-bucket-name --index-document index.html
chmod +x deploy.sh
./deploy.sh your-bucket-name YOUR_CLOUDFRONT_DISTRIBUTION_ID
```

Set up a CloudFront distribution pointing at the bucket (with an Origin
Access Control so the bucket itself can stay private), then `deploy.sh`
syncs files to S3 and invalidates the CloudFront cache on every update.

## Project structure

```
budget-tracker/
├── index.html
├── css/style.css
├── js/main.js       # all app logic: state, localStorage, rendering
├── deploy.sh
└── README.md
```

## Design notes

- **Ledger/checkbook register concept** — dotted leader lines between
  description and amount (like a receipt), monospace numbers, category
  tags styled like stamped labels. Grounded in the actual subject (a
  personal ledger) rather than a generic dashboard look.
- **No frameworks** — deliberately plain JS. `js/main.js` handles all
  state, persistence, and rendering with no dependencies, since a static
  hosting target has nowhere to run a build step anyway.
- **Data stays local** — since this has no backend, all data is stored in
  the browser's `localStorage`. Nothing is sent anywhere, which is worth
  being upfront about in the UI (see the footer note).
