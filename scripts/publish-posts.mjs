// Inserts blog posts defined in content/posts/*.json into the database if a
// post with the same slug does not already exist. Existing posts are never
// modified, so edits made later in the admin UI are preserved.
//
// Runs automatically before production builds (see package.json "build").
// Run manually with: npm run publish:posts
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { neon } from '@neondatabase/serverless';

const force = process.argv.includes('--force');
const isProductionBuild = process.env.VERCEL_ENV === 'production';

if (!force && !isProductionBuild) {
  console.log('[publish-posts] Skipping: not a production build (use --force to run anyway).');
  process.exit(0);
}

if (!process.env.DATABASE_URL) {
  console.warn('[publish-posts] Skipping: DATABASE_URL is not set.');
  process.exit(0);
}

const postsDir = path.join(process.cwd(), 'content', 'posts');

try {
  const files = (await readdir(postsDir)).filter((f) => f.endsWith('.json')).sort();
  const sql = neon(process.env.DATABASE_URL);

  for (const file of files) {
    const post = JSON.parse(await readFile(path.join(postsDir, file), 'utf8'));
    const published = post.published !== false;

    const rows = await sql`
      INSERT INTO posts (title, slug, content, excerpt, featured_image, meta_title, meta_description, published, published_at)
      VALUES (
        ${post.title},
        ${post.slug},
        ${post.content},
        ${post.excerpt ?? null},
        ${post.featuredImage ?? null},
        ${post.metaTitle ?? post.title},
        ${post.metaDescription ?? post.excerpt ?? null},
        ${published},
        ${published ? new Date() : null}
      )
      ON CONFLICT (slug) DO NOTHING
      RETURNING slug
    `;

    if (rows.length > 0) {
      console.log(`[publish-posts] Inserted: ${post.slug}`);
    } else {
      console.log(`[publish-posts] Already exists, left unchanged: ${post.slug}`);
    }
  }
} catch (error) {
  // Never fail the build over a content sync problem.
  console.error('[publish-posts] Failed:', error);
}
