# FixIt API

Express + Prisma + PostgreSQL backend for FixIt. Real JWT (httpOnly cookie)
authentication, role-based authorization, and S3-backed image uploads.

## 1. Requirements

- Node.js 20+
- A running PostgreSQL server (14+)
- (Optional) An AWS account with an S3 bucket, for image uploads — see
  [Image uploads (Amazon S3)](#image-uploads-amazon-s3) below. Everything
  else works without it.

## 2. Create the database

Connect with `psql` (or any client) and run:

```sql
CREATE DATABASE fixit;
```

## 3. Configure environment variables

```bash
cp .env.example .env
```

Edit `.env`:

- `DATABASE_URL` — your local connection string, e.g.
  `postgresql://USERNAME:PASSWORD@localhost:5432/fixit?schema=public`
- `JWT_SECRET` — any long random string
- `AWS_*` — optional, see the S3 section below

## 4. Install dependencies

```bash
npm install
```

## 5. Run the migration

```bash
npm run prisma:migrate
```

This creates the schema (`users`, `categories`, `issues`, `issue_updates`)
in your `fixit` database.

## 6. Seed demo data

```bash
npm run prisma:seed
```

Seeds 5 users (1 admin, 4 regular), all 10 categories, 15 realistic issues,
and their update history. All seeded accounts share the password:

```
Password123!
```

| Role  | Email                     |
|-------|---------------------------|
| Admin | admin@fixit.io            |
| User  | sarah.chen@fixit.io       |
| User  | marcus.bell@fixit.io      |
| User  | priya.nair@fixit.io       |
| User  | james.oconnor@fixit.io    |

## 7. Start the API

```bash
npm run dev    # nodemon, auto-restarts on change
# or
npm start      # plain node
```

## 8. Test it

```bash
curl http://localhost:5000/api/health

curl -c cookies.txt -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"sarah.chen@fixit.io","password":"Password123!"}'

curl -b cookies.txt "http://localhost:5000/api/issues?status=OPEN&priority=HIGH&page=1&limit=10"
```

Auth is real (httpOnly JWT cookie) — see `POST /api/auth/register`,
`POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`.
`src/middleware/authenticate.js` and `src/middleware/requireAdmin.js` guard
every other route.

## Image uploads (Amazon S3)

Issue photos are uploaded through the Express API, which streams them to a
private S3 bucket — the API never writes uploads to local disk (multer uses
`memoryStorage()` only), and the bucket is never made public. PostgreSQL
stores only the S3 **object key**; the API generates a short-lived signed
URL on every response instead of persisting a permanent link.

**Upload flow:** browser (`multipart/form-data`) → Express (`multer`,
in-memory buffer) → S3 (`PutObjectCommand`) → object key stored on the
`Issue` row → API responses resolve that key to a signed GET URL
(`getSignedUrl`, 15-minute expiry) on the way out.

### Required environment variables

```
AWS_REGION=us-east-1
AWS_S3_BUCKET_NAME=your-fixit-bucket-name
AWS_ACCESS_KEY_ID=your-dev-iam-user-access-key
AWS_SECRET_ACCESS_KEY=your-dev-iam-user-secret-key
```

All four are **optional** — the server runs normally without them (auth,
issue CRUD, admin features all work); only image upload/replace is disabled
until they're set, returning a clean `"Image upload is not configured on
this server."` error instead of crashing.

`AWS_ACCESS_KEY_ID` / `AWS_SECRET_ACCESS_KEY` are never read directly by
FixIt's own code — they're picked up automatically by the AWS SDK v3's
default credential provider chain because they're standard AWS env var
names. That's intentional: **on EC2, leave those two unset and attach an IAM
role to the instance instead** — the SDK will pick up the role's temporary
credentials from the instance metadata service automatically, with zero code
changes. Local dev is the only place long-lived access keys should exist,
and even then, use a dedicated IAM *user* scoped to this bucket — never your
AWS account's root credentials.

### Bucket setup (one-time, in your AWS account)

1. Create a private S3 bucket (default settings — **Block Public Access
   stays fully enabled**; FixIt never needs it turned off).
2. No bucket policy or CORS configuration is required for the default setup,
   because the browser never talks to S3 directly — it uploads to Express,
   and Express uploads to S3 server-to-server. (Bucket CORS would only be
   needed if you later switch to direct browser→S3 presigned-POST uploads.)
3. Create an IAM user (or role) for the API with a policy scoped to just
   this bucket and the `issues/*` prefix:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["s3:PutObject", "s3:GetObject", "s3:DeleteObject"],
      "Resource": "arn:aws:s3:::your-fixit-bucket-name/issues/*"
    }
  ]
}
```

Do not grant `s3:*` or attach `AdministratorAccess` — the API only ever
puts, gets, and deletes objects under `issues/`.

### Object naming

```
issues/{userId}/{timestamp}-{randomHex}-{sanitized-filename}.{ext}
```

Example: `issues/cmt2pewco0002.../1787304042000-8d21c4a1-leaking-pipe.jpg`

Scoped per-user, timestamped, and randomized to avoid collisions — never
relies on the original filename alone. Filenames are sanitized to
alphanumerics/hyphens before being included in the key.

### Limits & supported types

- Max size: **5 MB** per image
- Allowed types: `image/jpeg`, `image/png`, `image/webp` (validated
  server-side against the file's declared MIME type — never trust the
  frontend's `accept` attribute alone)

### Manual test (once real AWS credentials are set)

```bash
curl -b cookies.txt -X POST http://localhost:5000/api/issues \
  -F "title=Broken vending machine" \
  -F "description=Machine takes payment but does not dispense." \
  -F "location=Building A Lobby" \
  -F "categoryId=<a category id>" \
  -F "priority=LOW" \
  -F "image=@/path/to/photo.jpg;type=image/jpeg"
```

The response's `data.imageUrl` should be a signed `https://<bucket>.s3...`
URL that resolves to the photo. Re-fetching the issue later (`GET
/api/issues/:id`) returns a freshly re-signed URL each time — signed URLs
are never stored, only generated on demand.

## Prisma scripts reference

| Script                  | What it does                          |
|--------------------------|----------------------------------------|
| `npm run prisma:generate`| Regenerate the Prisma client            |
| `npm run prisma:migrate` | Create/apply a migration (dev)          |
| `npm run prisma:seed`    | Re-run `prisma/seed.js`                 |
| `npm run prisma:studio`  | Open Prisma Studio (DB browser UI)      |
