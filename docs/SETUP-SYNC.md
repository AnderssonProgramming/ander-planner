# Set up Google sign-in and sync

This takes about 15 minutes, once. You'll create two free projects (Supabase and Google Cloud), connect them, and give Vercel two values. Until this is done the planner keeps working exactly as before, saving in your browser only, and the sign-in button stays hidden.

You'll handle three kinds of values. Keep them apart:

| Value | Where it goes | Secret? |
|---|---|---|
| Supabase **Project URL** and **Publishable key** | Vercel (and `.env.local` for local testing) | No: they're meant for the browser |
| Google **Client ID** | Supabase's Google provider page | No |
| Google **Client secret** | Supabase's Google provider page **only** | **Yes**: never in Vercel, the code or a chat |

Never use Supabase's **secret** / `service_role` key anywhere in this app.

---

## 1. Create the Supabase project

1. Sign in at [supabase.com](https://supabase.com/dashboard) (you can use your GitHub account) and click **New project**.
2. Name it `ander-planner`. Choose a database password and save it in your password manager; the app doesn't need it.
3. **Region:** *South America (São Paulo)*, the closest to Bogotá. Plan: **Free**. Click **Create new project** and wait a minute or two.
4. Open **SQL Editor → New query**, paste the whole of [`supabase/schema.sql`](../supabase/schema.sql), and click **Run**. You should see *Success. No rows returned*.
5. Open **Project Settings → API Keys** and keep this tab open. You'll need:
   - the **Project URL**, like `https://abcdefghijkl.supabase.co`. The part before `.supabase.co` is your *project ref*;
   - the **Publishable key**, starting with `sb_publishable_`. If your project only shows the older **anon public** key, use that one instead.

## 2. Create the Google sign-in client

1. Go to [console.cloud.google.com](https://console.cloud.google.com/) with your personal Gmail account.
2. In the project picker at the top, choose **New project**, name it `ander-planner` and select it.
3. Open **Google Auth Platform** (search for it in the top bar) and click **Get started**:
   - **App name:** `ander/planner`. **User support email:** your Gmail.
   - **Audience:** **External**.
   - **Contact information:** your Gmail. Accept the policy and click **Create**.
4. **Audience → Test users → Add users:** add your Gmail. While the app is in *Testing*, only the accounts listed here can sign in, which is what you want for a personal app.
5. **Clients → Create client:**
   - **Application type:** *Web application*. **Name:** `ander-planner web`.
   - **Authorized JavaScript origins:** add `https://ander-planner.vercel.app` and `http://localhost:5173`.
   - **Authorized redirect URIs:** add `https://<project-ref>.supabase.co/auth/v1/callback`, with your project ref from step 1.5.
   - Click **Create**. Copy the **Client ID** and the **Client secret** (you can see them again later under Clients).

Step 1 only asks Google for your name, email and photo. Those are basic permissions, so Google shows no "unverified app" warning. That warning comes with Calendar access in step 2, and the guide will be updated then.

## 3. Connect Google to Supabase

1. In Supabase, open **Authentication → Sign In / Providers → Google**.
2. Turn it **on**, paste the **Client ID** and **Client secret**, and click **Save**.
3. Open **Authentication → URL Configuration**:
   - **Site URL:** `https://ander-planner.vercel.app`
   - **Redirect URLs → Add URL**, one by one:
     - `https://ander-planner.vercel.app/**`
     - `http://localhost:5173/**`
     - `https://ander-planner-*-andersson-sanchezs-projects.vercel.app/**` (Vercel previews of pull requests)

## 4. Give Vercel the two values

1. In [Vercel](https://vercel.com/), open the **ander-planner** project → **Settings → Environment Variables**.
2. Add both of these for **Production** and **Preview**:
   - `VITE_SUPABASE_URL` = your Project URL
   - `VITE_SUPABASE_PUBLISHABLE_KEY` = your Publishable key
3. Open **Deployments**, choose the latest one → **⋯ → Redeploy**. Vite bakes these values in at build time, so a redeploy is needed.

To try it on your computer before deploying, copy `.env.example` to `.env.local`, fill in the same two values, and run `npm run dev`.

## 5. Check it

1. Open the planner on your computer. A **Sign in with Google** button appears in the sidebar (or top bar on a phone).
2. Sign in. The tasks already in this browser are uploaded the first time.
3. Open the planner on your phone and sign in with the same Gmail account. Your tasks appear. Tick one off on the phone and watch it change on the computer within a few seconds.

## How sync behaves

- **Local first:** every change is saved in the browser immediately, then sent to Supabase. Without internet, the planner keeps working and catches up when you're back online.
- **Newest change wins:** if the same task is edited on two devices, the later edit is kept, by each device's clock. Deleted tasks stay deleted everywhere.
- **Signing out** stops syncing but leaves your tasks on that device.
- **Privacy:** only you can read your tasks (Row Level Security in `supabase/schema.sql`). To delete everything, delete the Supabase project, or your user under **Authentication → Users**, which deletes its tasks too.

## Troubleshooting

| What you see | Likely cause |
|---|---|
| No sign-in button | Vercel variables missing, or no redeploy after adding them |
| Google says `redirect_uri_mismatch` | The redirect URI in step 2.5 doesn't exactly match `https://<project-ref>.supabase.co/auth/v1/callback` |
| Google says the app is only for test users | Your Gmail isn't in **Audience → Test users** |
| Back on the planner but still signed out | The site's address is missing from Supabase's **Redirect URLs** (step 3.3) |
| Signed in but status says *Sync paused* | `supabase/schema.sql` wasn't run, or was run in another project |
