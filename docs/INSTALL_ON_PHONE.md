# Putting MathMentor PH on a phone

MathMentor PH is a **Progressive Web App (PWA)**. Once it is online at an `https://` address, it can be added to
a phone's home screen. After that it opens full-screen like a native app, works offline, and keeps progress
on the phone. No App Store or Play Store is needed.

## Step 1 — Put it online (one time, free, about 5 minutes)

Phones can only install the app from an `https://` address, so it has to be hosted. Vercel's free Hobby plan
is enough.

1. Go to <https://vercel.com/signup> and choose **Continue with GitHub**.
2. Click **Add New… → Project**.
3. Find **MathMentor-PH** and click **Import**. If it is not listed, click **Adjust GitHub App Permissions**
   and allow access to the repository.
4. Under **Branch**, deploy the branch that has the app (`claude/loving-lamport-yjncpn`), or merge it into
   `main` first.
5. Leave all settings at their defaults. **No environment variables are needed.** Click **Deploy**.
6. When it finishes you get an address like `https://mathmentor-ph.vercel.app`. That is the app's address.

Every later push to that branch redeploys automatically. Installed phones pick up the update the next time
the app is opened while online.

## Step 2 — Install it on the phone

### iPhone (Safari)

1. Open the address in **Safari**. It has to be Safari: in-app browsers such as Messenger or Facebook cannot
   install apps.
2. Tap the **Share** button (the square with an arrow pointing up).
3. Scroll down and tap **Add to Home Screen**, then tap **Add**.
4. Open **MathMentor** from the home screen.

### Android (Chrome)

1. Open the address in **Chrome**.
2. Tap **Install** when the prompt appears. If there is no prompt, tap **⋮ → Install app** (or
   **Add to Home screen**).
3. Open **MathMentor** from the home screen or the app drawer.

The app also shows these steps on the dashboard (phones only) and under **Settings → Install on your phone**.

## Good to know

- **Offline:** right after installing, the app downloads every lesson, word problem and curriculum page in the
  background. Open it once on Wi-Fi and it then works in airplane mode.
- **Progress stays on that phone.** Nothing is uploaded. Use **Settings → Export backup** before changing
  phones, then **Import backup** on the new phone. Cloud sync arrives with the backend phase.
- **Keep the home-screen app.** iPhone Safari can clear data for websites that have not been visited for a few
  weeks, but home-screen apps are exempt. Deleting the app's home-screen icon on iPhone also deletes its saved
  progress, so export a backup first.
- **Updates** download automatically when the app is opened online.
