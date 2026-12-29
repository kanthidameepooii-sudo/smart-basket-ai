# Smart Basket AI — image storage setup

This repository contains a Cloudflare Worker template for storing training images in a private R2 bucket.

## Important
- Images are NOT uploaded to R2 until the Worker is deployed and its URL/token are configured in the page.
- Never put R2 API secrets in HTML or GitHub.
- Keep the dataset private and avoid capturing customer information.

## Worker setup (ask a parent/guardian to help manage the account)
1. Create an R2 bucket named smart-basket-dataset.
2. Create a Worker and paste the contents of worker.js.
3. Add an R2 bucket binding named DATASET_BUCKET pointing to smart-basket-dataset.
4. Add Worker secret UPLOAD_TOKEN with a long random value.
5. Add Worker variable ALLOWED_ORIGIN = https://kanthidameepooii-sudo.github.io
6. Deploy the Worker and copy its workers.dev URL.
7. Configure the frontend with that URL and token. Protect the site with login/Cloudflare Access before real shop use; a token in a public browser page is not strong authentication.

## API
- POST /upload multipart fields image and label; requires Authorization: Bearer token.
- GET /list?label=prefix returns object keys; requires the same authorization.