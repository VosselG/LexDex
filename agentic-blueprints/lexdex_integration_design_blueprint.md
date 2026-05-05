# LexDex Integration Design Blueprint

## Objective
Integrate the LexDex sub-website into the main portfolio to ensure it is accessible via `vossel.ca/lexdex`, fully indexed by Google Search Console, and featured on the main homepage.

## 1. Portfolio Homepage Integration (`index.html`)
- **Action:** Add a new project entry to the `project-browser` dropdown list.
- **Position:** Place it as `06 // LEXDEX` under the "PROJECTS" category.
- **Adjustment:** Shift the "VALORANT RE-DESIGN" entry under "DESIGN" to be `07`.
- **Card Data:**
  - **Name:** LexDex
  - **Slug/URL:** `/lexdex/`
  - **Logo:** Use the existing `assets/images/projects/lexdex.jpg`.
  - **Logo Label:** `LD`
  - **Description:** "A speed-typing game with collectible word cards featuring dynamic WPM targets, survival/trials modes, and a persistent library."

## 2. 404 Error Page (`lexdex/404.html`)
- **Action:** Create a dedicated 404 page for the LexDex sub-website.
- **Content:** 
  - Standard LexDex styling (linking to `/lexdex/style.css` and using the standard font/icons with absolute paths to avoid broken assets on deep 404s).
  - A clear "404 - Page Not Found" message.
  - A CTA button to return to the main LexDex game (`/lexdex/`).
- **SEO/Metadata:** Include `<meta name="robots" content="noindex">` to prevent indexing of the error page itself.

## 3. SEO & Indexing (`sitemap.xml` & `robots.txt`)
- **Sitemap Action:** Add a new `<url>` block for `https://vossel.ca/lexdex/` to `sitemap.xml` with today's `lastmod` date.
- **Robots Action:** Confirm no changes are needed for `robots.txt` since the main site allows crawling by default, and the new sitemap entry will signal Google Search Console.

## 4. Hosting Config (`lexdex/_headers`)
- **Action:** Add a `_headers` file to the `lexdex` directory.
- **Content:** Mirror the caching and security policies used in other sub-projects (e.g., `Cache-Control` max-age for assets, no-cache for HTML) to ensure robust performance and security.

## Summary of Assets
- No new image assets required (`lexdex.jpg` already exists).
- No major restructuring of the `lexdex` directory required.