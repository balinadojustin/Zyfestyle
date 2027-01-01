# 🍀 Zyfestyle — Our Little World, Organized.

A small private app for two: daily updates, money, lifestyle, schedule, school work and memories.
Installable on your phones, and costs nothing to run under normal use.

## What you use (all free, no card needed at the time of writing)
| Job | Service | Free limits that matter |
|---|---|---|
| Website | GitHub Pages | Repository must be **public**; 1 GB site, 100 GB traffic a month |
| Shared data, login, photos | Supabase Free | 500 MB database, 1 GB photos, **pauses after 1 week without use**, **no automatic backups** |

The app itself: React, Vite, TypeScript, Tailwind, Lucide, Recharts. All free and open source.

## Public code, private data
Anyone can read the code and open the login screen. Your records are in Supabase, protected so that only your two
accounts can read them. So **never put real emails, passwords or backup files in the repository.**
GitHub also says Pages is not meant for sensitive transactions such as sending passwords. Here the password goes
straight from your phone to Supabase, not to GitHub. If you'd rather not use Pages, Cloudflare Pages can host the
same build (`npm run build`, output folder `dist`) from a private repository.

## 1. Database setup (about 10 minutes, once)
1. Make a free account and project at supabase.com (region: Singapore is closest to the Philippines).
2. **SQL Editor**: paste and run `supabase/schema.sql`, then `supabase/storage.sql`.
3. Paste `supabase/add-users.sql` into the editor, type your two real emails there, run it.
4. **Authentication > Sign In / Providers**: turn off "Allow new users to sign up".
5. **Authentication > Users > Add user** for each of you, with "Auto confirm user" ticked.
6. Copy the **Project URL** and the **anon / publishable key** from the project's API settings.
   Never use the `service_role` or secret key anywhere in this app.

## 2. Put it online with GitHub Pages
Use a computer for this part.
1. Create a free GitHub account and a new **public** repository, e.g. `zyfestyle`.
2. Unzip, then upload everything **inside** the `zyfestyle` folder (Add file > Upload files, or GitHub Desktop).
   Check that `.github/workflows/deploy.yml` is there. Computers often hide folders starting with a dot;
   if it is missing, use Add file > Create new file, type that exact path and paste the contents.
3. **Settings > Secrets and variables > Actions > Variables**: add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
4. **Settings > Pages > Source**: choose **GitHub Actions**.
5. **Actions > Deploy > Run workflow**. After a few minutes your site is at `https://YOURNAME.github.io/zyfestyle/`.

Every later change pushed to `main` redeploys by itself. Your data is not affected.

## 3. Add it to your home screens
- **Android (Chrome):** open the address, menu ⋮, "Install app" or "Add to Home screen".
- **iPhone (Safari):** open the address, Share, "Add to Home Screen". Sign in again inside the installed app.

Then open Settings and set your display name, icon and colour.

## Run it on your computer (optional)
Needs Node.js 22 or newer.
```bash
npm install
cp .env.example .env.local    # paste your URL and anon key
npm run dev                   # local preview
npm test                      # database rules and calculations
npm run build                 # production files in dist/
```

## Offline
- The app and the last synced records are kept on the phone, so you can open and read it without internet.
- Adding, editing and deleting need a connection. Photos also need a connection.
- Signing out removes the saved copy from that phone.

## Backup and restore
**Settings > Download backup** saves records and photos in one file. Do it monthly and keep it private.
**Restore backup** adds back what is missing; it never overwrites or deletes.
- Updates, reactions and notes can only be restored by the person who wrote them, so **each of you restores once**.
- Moving to a new Supabase project: do the database setup, set the same display names, then restore.
- Finance > History exports expenses as CSV for Excel or Google Sheets.

## If something goes wrong
- **"Failed to fetch" after a quiet week:** open the Supabase dashboard and restore the paused project.
- **"Almost there" screen:** the two GitHub variables are missing or misspelled; add them and run Deploy again.
- **Blank page or old version:** close the app completely and open it again.
- **Forgot a password:** in the SQL Editor run
  `update auth.users set encrypted_password = extensions.crypt('NEW-PASSWORD', extensions.gen_salt('bf')) where email = 'you@example.com';`

## Editing
| To change… | Edit |
|---|---|
| Categories | `src/config/categories.ts` |
| Quotes, questions, date ideas | `src/config/content.ts` |
| Colours | `src/styles/theme.css` |
| Logo | `src/components/Clover.tsx`, `public/favicon.svg` and the PNG icons in `public/` |
| Home widgets | `src/features/home/widgets.tsx` |
| Pages and navigation | `src/pages.ts` |

```
src/config      categories and text
src/lib         sync, offline copy, login, backup, calculations
src/components  shared UI and forms
src/features    one folder per page
supabase        database, security, photo storage
public          icons
```

## Good to know
- "Personal" is a label. You can both see all records.
- Reminders only appear while the app is open.
- Meal and drink costs are not added to Finance; record those as expenses too.
- Free plans can change. Check them now and then.
