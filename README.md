# Fusion — Cross-Platform Sales CRM & Admin Dashboard

A faithful, enhanced rebuild of **Dashboard v55 ("Fusion")** engineered to run everywhere from one zero-build codebase:
- **Public Webpage** (GitHub Pages, Netlify, Vercel, Cloudflare Pages)
- **Installable Offline App (PWA)** for **macOS, Windows, Linux, iPhone (iOS), and Android**
- **Native Desktop Installers** via Electron (`macOS .dmg/.zip`, `Windows .exe`, `Linux .AppImage/.deb`)
- **Native Mobile Apps** via Capacitor (`Android .apk/.aab`, `iOS Xcode`)

---

## 1. Publish Publicly for Review (Fastest Way to Share with Your Manager)

Once published to HTTPS, anyone can open the live webpage **and** install it natively onto macOS, Windows, Linux, iPhone, or Android with offline support and full app icons.

### Option A — GitHub Pages (Free, Automated)
1. Push this folder to a public GitHub repository (`main` branch).
2. In GitHub → **Settings → Pages → Build and deployment**, set Source to **GitHub Actions**.
3. The included [.github/workflows/deploy-and-build.yml](.github/workflows/deploy-and-build.yml) automatically publishes your live public URL (`https://<username>.github.io/<repo>/`).

### Option B — Netlify Drop (30 Seconds, No Git Needed)
1. Visit https://app.netlify.com/drop
2. Drag and drop the `fusion-admin-dashboard` folder onto the page — `netlify.toml` is already configured.

### Option C — Vercel
Import the repository into Vercel (`vercel.json` is pre-configured) and deploy in one click.

---

## 2. Install as an App on Every Device (From the Public URL)

Open the live URL (or tap **Account → Install App** inside Fusion):
- **macOS**: Click the **Install** icon in Chrome/Edge address bar, or in Safari choose **File → Add to Dock**.
- **Windows**: Click the **Install** icon in Edge/Chrome to add Fusion to the Start Menu & Taskbar.
- **Linux**: Click **Install** in Chrome/Chromium/Brave for a standalone desktop window.
- **iPhone / iPad (iOS)**: Open in Safari → tap **Share (↑)** → **Add to Home Screen**.
- **Android**: Open in Chrome → tap **Install App** (or menu **⋮ → Install app**).

---

## 3. Build Native Desktop & Mobile Binaries

### Automated Cloud Builds (No Local SDKs Required)
Push a version tag (e.g. `git tag v1.0.0 && git push --tags`) or trigger **Actions → Deploy Public Webpage & Build Native Apps → Run workflow** on GitHub to automatically compile downloadable installers for:
- **macOS** (`.dmg` & `.zip` Universal)
- **Windows** (`.exe` NSIS installer & Portable)
- **Linux** (`.AppImage` & `.deb`)
- **Android** (`.apk`)

### Local Builds (Requires Node.js 20+)
```bash
npm install

# Run native Electron desktop app locally
npm run desktop

# Build desktop installers
npm run build:mac
npm run build:win
npm run build:linux

# Build mobile projects with Capacitor (Android Studio / Xcode)
npm run mobile:prepare
npx cap add android   # first time only
npx cap add ios       # first time only (macOS + Xcode)
npm run mobile:android
npm run mobile:ios
```

---

## 4. Run Locally (Zero Dependencies)

```bash
python3 -m http.server 8090
```
Open http://localhost:8090 in your browser.
