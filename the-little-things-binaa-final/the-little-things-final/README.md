# The Little Things — for Binaa

A personalized, mobile-first scrapbook birthday website. It includes the uploaded photo collection, a three-step entry check, scrapbook chapters, photo lightbox, little reminder notes, soundtrack links, birthday letter, and an interactive wish finale.

## Before deploying

The validation answers are checked by a Netlify Function, not stored in the browser JavaScript. **Do not share the site until the Netlify environment variables are configured and the validation endpoint has been tested.**

### 1. Deploy through Git (recommended)

Netlify Drop is suitable for static-only sites, but this project uses a serverless function and Netlify Blobs for server-side answer checking and attempt cooldown. Deploy it from a Git repository so Netlify builds the function and installs its dependency.

1. Extract this ZIP.
2. Create a private GitHub repository and upload the contents of this folder (not the ZIP itself). `index.html`, `styles.css`, `app.js`, `netlify.toml`, `package.json`, and `netlify/` must be at the repository root.
3. In Netlify, choose **Add new site → Import an existing project**, connect the repository, and deploy.
4. In **Site configuration → Environment variables**, add:

   | Variable | Value |
   |---|---|
   | `ANSWER_NICKNAMES` | `Bina|Abin` |
   | `ANSWER_BIRTH_ORDER` | `2` |
   | `ANSWER_BIRTHDAY` | `17 Desember` |

5. Trigger a fresh deploy after adding the variables.
6. Test all three questions and confirm the fifth wrong answer triggers the cooldown before sharing the URL.

The values above are the accepted answers. They are stored as Netlify environment variables and are not included in the public frontend source. Netlify Blobs stores progress and cooldown state for the session/IP combination.

### 2. Local preview

You can preview the visual design by opening `index.html`, but the validation function will not run from a local `file://` URL. For a full local test, install the Netlify CLI and run `netlify dev` from this folder after setting the three environment variables in a local `.env` file. Do not commit `.env` to Git.

## Content and design notes

- All 20 supplied photos are included under `assets/photos/` as optimized WebP files.
- The four music references are linked to Spotify search pages. No music autoplays and no copyrighted audio is copied into the project.
- Reality Club appears twice: **Anything You Want** and **Thank You for Hijacking My Existential Crisis**. The latter is also the title of Chapter 03.
- The birthday letter uses the user's supplied wording with light edits. The final line is exactly **“Happy birthday, Binaa!!!!”**
- The guestbook is intentionally omitted.
- The video section is omitted for now; a video can be added later if supplied.
- The three answers are normalized for case and extra spaces. The birthday answer is `17 Desember`.

## Project structure

```text
.
├── index.html
├── styles.css
├── app.js
├── netlify.toml
├── package.json
├── netlify/
│   └── functions/
│       └── validate.js
└── assets/
    └── photos/
```
