# Ledger

A simple budget tracker that runs entirely in the browser — no backend, no
database. Add your income and expenses, see your balance update live, and
get a quick breakdown of where your money's going by category.

Hosted as a static site on Amazon S3, served through CloudFront.

## Features

- Add income/expense entries with description, amount, category, date
- Running balance + income/expense totals
- Filter by all / income / expenses
- Category breakdown with bars
- Delete entries
- Data saved in localStorage, so it's still there when you refresh

## Running it

```bash
python -m http.server 8000
```
Open `http://127.0.0.1:8000`. No install, no dependencies — just HTML/CSS/JS.

## Deploying

```bash
aws s3 mb s3://your-bucket-name
aws s3 website s3://your-bucket-name --index-document index.html
chmod +x deploy.sh
./deploy.sh your-bucket-name YOUR_CLOUDFRONT_DISTRIBUTION_ID
```

Set up a CloudFront distribution in front of the bucket (with an Origin
Access Control so the bucket stays private), then `deploy.sh` handles
syncing files and busting the CDN cache.

## Structure

```
budget-tracker/
├── index.html
├── css/style.css
├── js/main.js
├── deploy.sh
└── README.md
```
