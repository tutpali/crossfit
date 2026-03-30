# WOD Archive - PWA Setup Guide

## What Was Implemented

Your "WOD Archive" has been converted into a Progressive Web App (PWA) that can be installed on phones and work offline!

### New Files Created
- `manifest.json` - PWA configuration
- `service-worker.js` - Offline caching system
- `icons/` - Directory for app icons (needs 3 PNG files)

### Modified Files
- `index.html` - Added PWA meta tags
- `app.js` - Added service worker, install prompt, and offline indicator

---

## STEP 1: Create App Icons (REQUIRED)

The PWA won't work properly without icons. You need to create 3 PNG files in the `icons/` directory:

### Required Files
1. **icon-192.png** (192×192 pixels) - Android home screen
2. **icon-512.png** (512×512 pixels) - Android splash screen
3. **apple-touch-icon.png** (180×180 pixels) - iOS home screen

### Design Recommendations
- **Background**: Dark blue-black (#0a0e27)
- **Text/Border**: Terminal green (#00ff00)
- **Style**: Retro/pixelated 8-bit look
- **Content**: "WOD Archive" text or logo

### Quick Options

**Option A: Use an Icon Generator**
1. Go to: https://www.pwabuilder.com/imageGenerator
2. Upload a square image (512×512 or larger)
3. Download the generated icons
4. Place them in the `icons/` folder

**Option B: Use Placeholders for Testing**
1. Go to: https://dummyimage.com/512x512/0a0e27/00ff00&text=WOD
2. Right-click → Save image as `icon-512.png`
3. Resize to 192×192 and save as `icon-192.png`
4. Resize to 180×180 and save as `apple-touch-icon.png`

**Option C: Use Canva (Free)**
1. Go to: https://www.canva.com
2. Create a custom size: 512×512
3. Design your icon with dark background and green text
4. Download as PNG
5. Resize for other sizes using an image editor

---

## STEP 2: Test Locally

PWAs require a web server (can't just open index.html directly).

### Start a Local Server

**Option A: Python** (if you have Python installed)
```bash
cd website
python -m http.server 8000
```

**Option B: Node.js** (if you have Node installed)
```bash
npx http-server website -p 8000
```

**Option C: VS Code Extension**
1. Install "Live Server" extension in VS Code
2. Right-click `index.html` → "Open with Live Server"

### Test in Browser
1. Open: http://localhost:8000
2. Open Chrome DevTools (F12)
3. Go to **Application** tab

#### Check Service Worker
- Click "Service Workers" in left sidebar
- Should show "activated and running" with green dot

#### Check Manifest
- Click "Manifest" in left sidebar
- Should show your app name and settings
- Will show warnings about missing icons until you add them

#### Check Offline Mode
1. Go to **Network** tab in DevTools (F12)
2. Look for the **throttling dropdown** (says "No throttling" by default)
   - It's near the top, next to the filter box
   - Or look for "Disable cache" checkbox and the dropdown is nearby
3. Click the dropdown and select **"Offline"**
4. Refresh the page (F5) - should still work!
5. Try using timers - everything should function offline
6. Set back to "No throttling" to go back online

#### Test Install Prompt
- Look for "💾 INSTALL APP" button in the header
- Click it to see the install dialog
- Or look for install icon in browser address bar

---

## STEP 3: Deploy to Web (REQUIRED for Mobile Testing)

PWAs require HTTPS (except on localhost). You need to deploy to test on actual phones.

### Option A: GitHub Pages (Recommended - Free & Easy)

1. **Create a GitHub Repository**
   ```bash
   cd wod
   git init
   git add .
   git commit -m "Initial commit - WOD Archive PWA"
   ```

2. **Push to GitHub**
   - Create new repo on github.com (don't initialize with README)
   - Follow the instructions to push your code:
   ```bash
   git remote add origin https://github.com/YOUR-USERNAME/wod-archive.git
   git branch -M main
   git push -u origin main
   ```

3. **Enable GitHub Pages**
   - Go to your repo on GitHub
   - Click "Settings" → "Pages"
   - Source: Deploy from branch
   - Branch: main → /website folder
   - Click "Save"
   - Wait 1-2 minutes

4. **Access Your Site**
   - URL will be: https://YOUR-USERNAME.github.io/wod-archive/
   - Test on your phone!

### Option B: Netlify (Easier than GitHub Pages)

1. Go to: https://www.netlify.com
2. Sign up (free account)
3. Drag and drop your `website` folder onto Netlify
4. Get instant URL: https://random-name.netlify.app
5. Test on your phone!

### Option C: Vercel

1. Go to: https://vercel.com
2. Sign up (free account)
3. Import your project or drag & drop `website` folder
4. Get instant URL
5. Test on your phone!

---

## STEP 4: Install on Mobile

### Android (Chrome or Edge)

1. Open your deployed site (https://your-site.com) in Chrome
2. You'll see a banner: "Add WOD Archive to Home screen"
   - Tap "Install" or "Add"
3. **OR** use the menu:
   - Tap the 3-dot menu (⋮)
   - Select "Install app" or "Add to Home Screen"
4. Confirm the installation
5. App icon appears on your home screen!
6. Tap icon - opens in full screen (no browser UI)

### iOS (Safari)

1. Open your deployed site in Safari
2. Tap the **Share** button (square with arrow)
3. Scroll down and tap "Add to Home Screen"
4. Edit the name if needed (shows as "WOD Archive")
5. Tap "Add"
6. App icon appears on your home screen!
7. Tap icon - opens in standalone mode

---

## STEP 5: Verify PWA Features

### Test Offline Support
1. Open the app on your phone
2. Let it load completely (first time needs internet)
3. Turn on Airplane Mode
4. Close and reopen the app
5. Should work completely offline!
6. Try browsing workouts, using timers, etc.

### Test Install Button
- When viewing in browser (not installed yet)
- Look for "💾 INSTALL APP" button in header
- Click to trigger install prompt

### Test Offline Banner
- Open the app
- Turn on Airplane Mode
- Should see yellow banner: "⚠️ OFFLINE MODE - Using cached data"

### Test Full Features
- ✅ Browse all 1,813 workouts offline
- ✅ Use all 5 timers (Stopwatch, Tabata, EMOM, AMRAP, For Time)
- ✅ Add/remove favorites
- ✅ Search workouts
- ✅ Calendar navigation
- ✅ Dark mode toggle
- ✅ Voice coaching
- ✅ Fullscreen mode

---

## Troubleshooting

### "Service Worker registration failed"
- **Cause**: Not using HTTPS or localhost
- **Fix**: Deploy to GitHub Pages/Netlify/Vercel

### "Failed to fetch manifest"
- **Cause**: manifest.json path is wrong
- **Fix**: Make sure manifest.json is in same folder as index.html

### Icons not showing
- **Cause**: Icon files don't exist yet
- **Fix**: Create the 3 PNG files in icons/ directory
- **Temporary**: PWA will still work, just no pretty icon

### Install button doesn't appear
- **Normal on iOS Safari** - use Share → Add to Home Screen
- **On Android**: Make sure you're using Chrome/Edge
- **Fix**: Deploy to HTTPS URL (not localhost)

### App doesn't work offline
- **Cause**: Service worker not activated yet
- **Fix**:
  1. Visit app online first (lets it cache files)
  2. Refresh the page once
  3. Check DevTools → Application → Service Workers
  4. Should show "activated and running"

### Changes not showing after update
- **Cause**: Service worker is serving cached version
- **Fix**:
  1. Update the CACHE_NAME in service-worker.js (change v1 to v2)
  2. Redeploy
  3. Or clear cache in browser: DevTools → Application → Clear storage

### Wake Lock not working on iPhone
- **Expected**: iOS has limited Wake Lock API support
- **Workaround**: Tell users to adjust auto-lock in Settings
- **Note**: Works perfectly on Android

---

## PWA Features Summary

### What Works
✅ Install to home screen (iOS & Android)
✅ Full offline support (all workouts + timers)
✅ Full-screen mode (no browser UI)
✅ Fast loading (cached assets)
✅ Automatic updates
✅ Voice coaching
✅ All timer features
✅ Favorites persist offline
✅ Works on desktop too!

### Limitations
❌ iOS: Limited Wake Lock (screen may dim during timers)
❌ iOS: Can't run in background
❌ Not in app stores (users install from website)
❌ No push notifications (yet - can be added later)

---

## File Structure

```
wod/
├── website/
│   ├── index.html              # Main HTML (modified)
│   ├── app.js                  # JavaScript (modified)
│   ├── styles.css              # Styles (unchanged)
│   ├── workouts.json           # Workout data (unchanged)
│   ├── manifest.json           # PWA config (NEW)
│   ├── service-worker.js       # Offline support (NEW)
│   └── icons/                  # Icons directory (NEW)
│       ├── icon-192.png        # ⚠️ YOU NEED TO CREATE
│       ├── icon-512.png        # ⚠️ YOU NEED TO CREATE
│       ├── apple-touch-icon.png # ⚠️ YOU NEED TO CREATE
│       └── README.md           # Icon design guide
```

---

## Quick Start Checklist

- [ ] Create 3 icon files in `icons/` folder
- [ ] Test locally with a web server
- [ ] Deploy to GitHub Pages, Netlify, or Vercel
- [ ] Open site on phone and install to home screen
- [ ] Test offline mode (airplane mode)
- [ ] Enjoy your PWA! 🎉

---

## Need Help?

### Check Service Worker Status
```
DevTools → Application → Service Workers
Should show: "activated and running"
```

### Clear Cache and Reset
```
DevTools → Application → Storage → Clear site data
Refresh page to re-cache everything
```

### Update Cache Version
Edit `service-worker.js` line 1:
```javascript
const CACHE_NAME = 'wod-memory-lane-v2'; // Change v1 to v2
```

---

## Future Enhancements (Optional)

After your PWA is working, you can add:
- Push notifications for workout reminders
- Workout history tracking
- Progress photos with camera API
- Social sharing features
- More theme colors

---

## Resources

- PWA Icon Generator: https://www.pwabuilder.com/imageGenerator
- Test PWA Score: https://www.pwa-directory.com/
- Chrome PWA Docs: https://web.dev/progressive-web-apps/
- iOS PWA Support: https://developer.apple.com/web/

---

**That's it! Your WOD Archive is now a Progressive Web App!** 💪📱

Create those 3 icons, deploy to a web server, and you're ready to go! 🚀
