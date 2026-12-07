const VERSION = 'v2';
const CACHE = 'panel-madrese-' + VERSION;
const CORE = [
  './', 'index.html', 'pages/school/', 'pages/accounts/', 'class/', 'manifest.webmanifest',
  'assets/css/app.css', 'assets/css/font-awesome.min.css', 'assets/css/vazirmatn.css',
  'assets/js/app.js', 'assets/js/dashboard.js', 'assets/js/schools.js', 'assets/js/accounts.js', 'assets/js/tailwindcss.js',
  'assets/webfonts/fa-solid-900.woff2', 'assets/webfonts/fa-solid-900.ttf',
  'assets/fonts/vazirmatn/Vazirmatn-Light.ttf', 'assets/fonts/vazirmatn/Vazirmatn-Regular.ttf',
  'assets/fonts/vazirmatn/Vazirmatn-Medium.ttf', 'assets/fonts/vazirmatn/Vazirmatn-SemiBold.ttf', 'assets/fonts/vazirmatn/Vazirmatn-Bold.ttf',
  'assets/images/favicon.svg', 'assets/images/avatar.svg',
  'assets/icons/icon-192.png', 'assets/icons/icon-512.png', 'assets/icons/apple-touch-icon.png'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(CORE.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('panel-madrese-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  // فقط درخواست‌های GET همین دامنه؛ Supabase و بقیهٔ شبکه دست‌نخورده می‌ماند
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  const isPage = req.mode === 'navigate' || req.destination === 'document';
  if (isPage) {
    // صفحه‌ها: اول شبکه (برای به‌روز بودن)، در نبود اینترنت نسخهٔ ذخیره‌شده
    e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(req, c)); return r; })
      .catch(() => caches.match(req, { ignoreSearch: true }).then(m => m || caches.match('index.html'))));
  } else {
    // فایل‌های ثابت: اول حافظه، پشتش به‌روزرسانی
    e.respondWith(caches.match(req).then(m => {
      const net = fetch(req).then(r => { if (r && r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(req, c)); } return r; }).catch(() => m);
      return m || net;
    }));
  }
});
