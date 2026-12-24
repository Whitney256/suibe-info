/* Service Worker：每日版本化缓存 + 网络优先 + 超时兜底
 * 策略说明：
 * 1. 缓存名按日期生成（suibe-YYYY-MM-DD），激活时自动清理旧日期缓存，
 *    保证「隔天必换新」，即使 HTTP 层有缓存也不会误用。
 * 2. 页面导航请求：带 no-store 直接走网络（5 秒超时），失败才回退缓存 —— 有网时永远拿最新。
 * 3. 静态资源：网络优先，失败回退缓存，供无网时兜底打开。
 */
const today = new Date();
const y = today.getFullYear();
const m = String(today.getMonth() + 1).padStart(2, "0");
const d = String(today.getDate()).padStart(2, "0");
const CACHE = "suibe-" + y + "-" + m + "-" + d;
const ASSETS = ["./", "./index.html", "./css/style.css", "./js/app.js", "./js/data-news.js", "./js/data-kb.js", "./manifest.json"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

/* 带超时的网络请求：超时视为失败，走缓存兜底 */
function fetchWithTimeout(request, ms) {
  return Promise.race([
    fetch(request, request.mode === "navigate" ? { cache: "no-store" } : undefined),
    new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), ms)),
  ]);
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;

  const isNavigation = req.mode === "navigate" ||
    (req.headers.get("accept") || "").indexOf("text/html") !== -1;

  e.respondWith(
    fetchWithTimeout(req, isNavigation ? 5000 : 4000)
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() =>
        caches.match(req).then((hit) => hit || (isNavigation ? caches.match("./index.html") : undefined))
      )
  );
});
