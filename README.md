# Muchnik Elder Law

Marketing site and content admin for Muchnik Elder Law P.C. Built with Next.js (App Router), Tailwind CSS, Drizzle ORM on Neon Postgres, and deployed on Vercel.

## Getting started

```bash
npm install
cp .env.example .env.local   # fill in the values below
npm run dev
```

The site runs at http://localhost:3000. The admin panel is at `/admin`.

### Environment variables

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Neon Postgres connection string |
| `ADMIN_SESSION_SECRET` | Secret for the admin session cookie (32+ characters) |
| `SUPER_ADMIN_EMAIL`, `SUPER_ADMIN_PASSWORD` | Used once by `npm run db:seed` to create the first admin user |
| `AWS_SES_ACCESS_KEY_ID`, `AWS_SES_SECRET_ACCESS_KEY`, `AWS_SES_REGION`, `AWS_SES_FROM_EMAIL`, `AWS_SES_FROM_NAME` | Outbound email for contact and career form notifications |
| `CONTACT_EMAIL` | Recipient for form notifications |
| `BLOB_READ_WRITE_TOKEN` | Vercel Blob, for admin image uploads |
| `UNSPLASH_ACCESS_KEY` | Unsplash search in the post editor (optional) |
| `NEXT_PUBLIC_FATHOM_SITE_ID` | Fathom Analytics (optional) |
| `NEXT_PUBLIC_SITE_URL` | Canonical origin; defaults to `https://www.muchnikelderlaw.com` |

### Database

```bash
npm run db:generate   # generate a migration from src/lib/db/schema.ts
npm run db:push       # apply the schema to the database in DATABASE_URL
npm run db:seed       # create the super admin user
```

## Project layout

```
src/app/(public)/   public pages
src/app/admin/      admin panel (posts, videos, testimonials, submissions, users)
src/app/api/        route handlers used by the admin panel and forms
src/components/     UI, layout, SEO and section components
src/data/           static content: navigation, practice areas, team, locations, guides
src/lib/            database, auth, email, sanitization, utilities
content/posts/      posts published by scripts/publish-posts.mjs
public/             images, PDFs and other static assets
```

## Content

Blog posts, videos and testimonials are managed in the admin panel and stored in Postgres.

Posts can also be added as JSON files in `content/posts/`. `scripts/publish-posts.mjs` runs before production builds and inserts any post whose slug is not already in the database; it never modifies existing posts. Run it by hand with `npm run publish:posts`.

Team members, practice areas, office locations and downloadable guides are plain data files in `src/data/`.

## Deployment

The site deploys from `main` on Vercel. Preview deployments are created for other branches. Blog, video and testimonial pages are statically cached and revalidate every five minutes.
