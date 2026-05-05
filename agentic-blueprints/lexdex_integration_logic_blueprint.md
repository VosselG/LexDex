# LexDex Integration Logic & Implementation Blueprint

## Objective
Implement the changes necessary to integrate the LexDex sub-website into the main portfolio, making it accessible, indexable, and fully featured on the homepage.

## 1. Homepage Modification (`index.html`)

-   **Target File:** `index.html` (root directory)
-   **Changes:**
    -   Locate the `<div id="project-browser">` element.
    -   Insert a new `<a class="project-option ...">` tag for LexDex immediately after the entry for `05 // STREAM BASKETBALL` (around line 181).
    -   The new anchor tag will have the following attributes:
        -   `class="project-option text-on-surface-variant text-[10px] text-left"`
        -   `data-description="A speed-typing game with collectible word cards featuring dynamic WPM targets, survival/trials modes, and a persistent library."`
        -   `data-logo="./assets/images/projects/lexdex.jpg"`
        -   `data-logo-label="LD"`
        -   `data-project-option=""`
        -   `data-slug="lexdex"`
        -   `data-url="/lexdex/"`
        -   `href="/lexdex/"`
        -   Inner text: `06 // LEXDEX`
    -   Update the existing "VALORANT RE-DESIGN" entry:
        -   Change its inner text from `06 // VALORANT RE-DESIGN` to `07 // VALORANT RE-DESIGN`.

## 2. 404 Error Page (`lexdex/404.html`)

-   **Target File:** `lexdex/404.html` (new file)
-   **Content Structure:**
    -   Create an HTML5 document skeleton.
    -   Include `<meta name="robots" content="noindex">`.
    -   Link to the main stylesheet: `<link rel="stylesheet" href="/lexdex/style.css">`. Note the absolute path `/lexdex/` to ensure styling works regardless of the requested missing path depth (e.g. `/lexdex/missing/page`).
    -   Link to required font resources (Material Symbols).
    -   Construct a simple layout utilizing existing classes from `style.css` if applicable (e.g., matching the overall dark theme and font).
    -   Include a prominent message like "404 - Page Not Found".
    -   Add a clear Call to Action (CTA) link `<a href="/lexdex/">Return to LexDex</a>`.

## 3. SEO Sitemap Updates (`sitemap.xml`)

-   **Target File:** `sitemap.xml` (root directory)
-   **Changes:**
    -   Add a new `<url>` block for LexDex just before the `</urlset>` closing tag or alongside other root project URLs.
    -   Content to append:
        ```xml
        <url>
          <loc>https://vossel.ca/lexdex/</loc>
          <lastmod>2026-05-05</lastmod> <!-- Current date -->
        </url>
        ```

## 4. Hosting Headers (`lexdex/_headers`)

-   **Target File:** `lexdex/_headers` (new file)
-   **Content Structure:**
    -   Define caching and security rules specific to the LexDex directory, mirroring the setup of other projects.
    -   Content to write:
        ```text
        /*
          X-Content-Type-Options: nosniff
          X-Frame-Options: DENY
          Referrer-Policy: strict-origin-when-cross-origin

        /src/assets/*
          Cache-Control: public, max-age=31536000, immutable

        /*.html
          Cache-Control: public, max-age=0, must-revalidate
        ```
    -   *Note on paths:* The `assets` directory for LexDex is under `src/assets/`, so the cache rule is adjusted accordingly to target `/src/assets/*` rather than just `/assets/*`.

## Quality Assurance & Risk Review
-   **Pathing Risks:** Double-checked the `assets` folder path for LexDex. It is located at `lexdex/src/assets/`, which means the `_headers` file needs to specifically target `/src/assets/*` for long-term caching, not just `/assets/*` as in other projects. The blueprint has been updated to reflect this.
-   **404 Asset Paths:** Confirmed the CSS and font links in the proposed `404.html` must be absolute (e.g., `/lexdex/style.css`) to prevent broken styles on nested 404 routes (e.g., `vossel.ca/lexdex/foo/bar`).
-   **Index Shift Risk:** Updating the numbering for Valorant Redesign from `06` to `07` is necessary for sequential consistency.

This implementation blueprint provides precise instructions for all required code modifications and file creations.