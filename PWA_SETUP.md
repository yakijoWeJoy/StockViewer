# PWA Setup Guide for StockViewer

This guide provides step-by-step instructions to make StockViewer a Progressive Web App (PWA).

## 📱 What You'll Get

- ✅ **Install on Home Screen**: Users can install the app like a native app
- ✅ **Offline Support**: App works without internet (with cached data)
- ✅ **Fast Loading**: Instant loading with Service Worker caching
- ✅ **App-like Experience**: Runs fullscreen without browser UI
- ✅ **Automatic Updates**: Users get notified when new version is available

---

## Step 1: Install Dependencies

```bash
npm install -D vite-plugin-pwa
npm install workbox-window
```

---

## Step 2: Create App Icons

You need icons in multiple sizes. Use one of these tools:

### Option A: Online Generator (Easiest)
1. Go to https://www.pwabuilder.com/imageGenerator
2. Upload your logo (512x512 recommended)
3. Download the generated icons
4. Extract to `public/icons/` folder

### Option B: Manual Creation
Create PNG icons in these sizes:
- 72x72
- 96x96
- 128x128
- 144x144
- 152x152
- 192x192
- 384x384
- 512x512

Save all icons in `public/icons/` folder with names like:
- `icon-72x72.png`
- `icon-96x96.png`
- etc.

---

## Step 3: Configure Vite for PWA

Update `vite.config.js`:

```javascript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'icons/*.png'],

      manifest: {
        name: 'StockViewer - Learn Investing',
        short_name: 'StockViewer',
        description: 'Educational app for kids to learn about stock investing',
        theme_color: '#3b82f6',
        background_color: '#ffffff',
        display: 'standalone',
        start_url: '/',
        icons: [
          {
            src: '/icons/icon-192x192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: '/icons/icon-512x512.png',
            sizes: '512x512',
            type: 'image/png'
          }
        ]
      },

      workbox: {
        // Cache stock API responses for 5 minutes
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/www\.alphavantage\.co\/query.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'stock-api-cache',
              expiration: {
                maxEntries: 100,
                maxAgeSeconds: 60 * 5 // 5 minutes
              }
            }
          }
        ],
        cleanupOutdatedCaches: true
      },

      devOptions: {
        enabled: true // Enable in development for testing
      }
    })
  ]
});
```

---

## Step 4: Add Install Prompt Component

Create `src/components/common/InstallPrompt.jsx`:

```jsx
import { useState, useEffect } from 'react';
import { Download, X } from 'lucide-react';

export function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showPrompt, setShowPrompt] = useState(false);

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowPrompt(true);
    };

    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    setShowPrompt(false);
  };

  if (!showPrompt) return null;

  return (
    <div className="fixed bottom-4 right-4 bg-white rounded-lg shadow-lg border p-4 max-w-sm z-50">
      <button
        onClick={() => setShowPrompt(false)}
        className="absolute top-2 right-2 text-gray-400 hover:text-gray-600"
      >
        <X size={20} />
      </button>

      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center">
          <Download className="text-white" size={24} />
        </div>

        <div>
          <h3 className="font-semibold text-gray-900 mb-1">
            Install StockViewer
          </h3>
          <p className="text-sm text-gray-600 mb-3">
            Install for offline access and better experience!
          </p>
          <button
            onClick={handleInstall}
            className="w-full bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-4 rounded-lg"
          >
            Install App
          </button>
        </div>
      </div>
    </div>
  );
}
```

---

## Step 5: Add Offline Indicator

Create `src/components/common/OfflineIndicator.jsx`:

```jsx
import { useState, useEffect } from 'react';
import { WifiOff, Wifi } from 'lucide-react';

export function OfflineIndicator() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setShow(true);
      setTimeout(() => setShow(false), 3000);
    };

    const handleOffline = () => {
      setIsOnline(false);
      setShow(true);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (!show) return null;

  return (
    <div className={`fixed top-4 right-4 flex items-center gap-2 px-4 py-2 rounded-lg shadow-lg text-white z-50 ${
      isOnline ? 'bg-green-500' : 'bg-orange-500'
    }`}>
      {isOnline ? <Wifi size={20} /> : <WifiOff size={20} />}
      <span>{isOnline ? 'Back online!' : 'You are offline'}</span>
    </div>
  );
}
```

---

## Step 6: Integrate PWA Components

Update `src/App.jsx`:

```jsx
import { InstallPrompt } from './components/common/InstallPrompt';
import { OfflineIndicator } from './components/common/OfflineIndicator';

function App() {
  return (
    <>
      {/* Your existing app content */}
      <YourAppContent />

      {/* Add PWA components */}
      <InstallPrompt />
      <OfflineIndicator />
    </>
  );
}

export default App;
```

---

## Step 7: Add Meta Tags

Add these to your `index.html` `<head>`:

```html
<!-- PWA Meta Tags -->
<meta name="theme-color" content="#3b82f6">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="apple-mobile-web-app-title" content="StockViewer">
<link rel="apple-touch-icon" href="/icons/icon-192x192.png">
```

---

## Step 8: Update Offline Strategy

Enhance your `useStockPrice` hook to handle offline mode:

```javascript
// src/hooks/useStockPrice.js

export function useStockPrice(symbol) {
  const [price, setPrice] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchPrice = async () => {
    // Check if offline
    if (!navigator.onLine) {
      // Try to use cached price
      const cached = localStorage.getItem(`price_${symbol}`);
      if (cached) {
        setPrice(JSON.parse(cached));
        return;
      }
      setError('No cached data available offline');
      return;
    }

    // Online: fetch from API
    setLoading(true);
    try {
      const data = await stockApiService.getStockPrice(symbol);
      setPrice(data);
      // Cache the result
      localStorage.setItem(`price_${symbol}`, JSON.stringify(data));
      setError(null);
    } catch (err) {
      // Try cached data on error
      const cached = localStorage.getItem(`price_${symbol}`);
      if (cached) {
        setPrice(JSON.parse(cached));
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return { price, loading, error, refetch: fetchPrice };
}
```

---

## Step 9: Test the PWA

### Test in Development

```bash
# Build the app
npm run build

# Preview the production build
npm run preview
```

### Test in Chrome DevTools

1. Open the app in Chrome
2. Open DevTools (F12)
3. Go to **Application** tab
4. Check:
   - **Manifest**: Verify all settings
   - **Service Workers**: Should be registered
   - **Cache Storage**: Check cached files

### Test Offline Mode

1. In DevTools, go to **Network** tab
2. Change throttling to **Offline**
3. Try using the app
4. Should still show cached data

### Test Installation

1. Look for install button in address bar (Chrome/Edge)
2. Or use the install prompt in the app
3. Click to install
4. App should appear on home screen/desktop

---

## Step 10: Test on Mobile

### Android (Chrome)
1. Open the app in Chrome
2. Tap the menu (⋮)
3. Look for "Install app" or "Add to Home screen"
4. Install and test

### iOS (Safari)
1. Open the app in Safari
2. Tap the Share button
3. Tap "Add to Home Screen"
4. Install and test

---

## Testing Checklist

Use this checklist to verify everything works:

- [ ] Icons generated (all sizes)
- [ ] Icons placed in `public/icons/`
- [ ] `vite.config.js` updated with PWA plugin
- [ ] `InstallPrompt` component created
- [ ] `OfflineIndicator` component created
- [ ] Components integrated in App.jsx
- [ ] Meta tags added to index.html
- [ ] Build completes without errors
- [ ] Service Worker registers successfully
- [ ] Manifest loads correctly (check DevTools)
- [ ] Install prompt appears
- [ ] App can be installed on desktop
- [ ] App can be installed on mobile
- [ ] Offline mode works (cached data shown)
- [ ] Online/offline indicator works
- [ ] App works in standalone mode (after install)
- [ ] API responses are cached
- [ ] Lighthouse PWA score > 90

---

## Lighthouse Audit

Run a Lighthouse audit to check PWA quality:

1. Open DevTools
2. Go to **Lighthouse** tab
3. Select **Progressive Web App**
4. Click **Analyze page load**
5. Aim for 90+ score

Common issues to fix:
- Missing icons
- Service worker not registered
- Manifest issues
- No offline support

---

## Deployment Notes

When deploying to Vercel/Netlify:

1. **Vercel**: Works out of the box, no extra config needed
2. **Netlify**: Add `_headers` file for proper caching:

```
# public/_headers

/sw.js
  Cache-Control: no-cache, no-store, must-revalidate

/manifest.json
  Cache-Control: max-age=3600
```

---

## Troubleshooting

### Install prompt doesn't appear
- Wait 30 seconds after page load
- Ensure HTTPS (required for PWA)
- Check DevTools console for errors
- Verify manifest is valid

### Service Worker not registering
- Check DevTools → Application → Service Workers
- Look for errors in console
- Ensure running on HTTPS or localhost
- Clear cache and try again

### Offline mode doesn't work
- Check Service Worker is active
- Verify cache strategies in vite.config.js
- Check Network tab for cached responses
- Ensure workbox is configured correctly

### Icons not showing
- Verify all icon files exist
- Check paths in manifest
- Use absolute paths (start with /)
- Verify icon sizes are correct

---

## Additional Resources

- [PWA Builder](https://www.pwabuilder.com/) - Test and improve your PWA
- [Vite PWA Plugin Docs](https://vite-pwa-org.netlify.app/)
- [Workbox Documentation](https://developers.google.com/web/tools/workbox)
- [Web.dev PWA Guide](https://web.dev/progressive-web-apps/)

---

## Hebrew Support (עברית)

To add Hebrew language support later:

1. Add `dir="rtl"` to manifest for RTL support
2. Add `lang="he"` to HTML
3. Update manifest with Hebrew name/description
4. Consider using i18n library (react-i18next)

---

## Summary

After following these steps, your StockViewer app will:

✅ Be installable on desktop and mobile
✅ Work offline with cached data
✅ Load instantly with Service Worker
✅ Show install and offline prompts
✅ Provide app-like experience
✅ Cache API responses efficiently

Users can now enjoy learning about stocks even without an internet connection!
