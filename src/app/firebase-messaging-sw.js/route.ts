/**
 * Serves the Firebase Cloud Messaging service worker at the site root scope
 * (`/firebase-messaging-sw.js`).
 *
 * The Firebase config is injected from server env at request time, so the same
 * worker build works in any environment. The compat SDK is loaded from the
 * official Google CDN, per Firebase docs.
 *
 * Cache-Control: no-cache so updated service workers roll out immediately.
 */
const SW_SDK_VERSION = "10.14.1";

export function GET() {
  const config = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY ?? "",
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ?? "",
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? "",
    messagingSenderId:
      process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? "",
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID ?? "",
  };

  const source = `
/* BrandSearch — FCM service worker (config injected at request time) */
importScripts("https://www.gstatic.com/firebasejs/${SW_SDK_VERSION}/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/${SW_SDK_VERSION}/firebase-messaging-compat.js");

self.FIREBASE_CONFIG = ${JSON.stringify(config)};
self.FCM_SDK_VERSION = "${SW_SDK_VERSION}";

(function init() {
  if (!self.FIREBASE_CONFIG || !self.FIREBASE_CONFIG.apiKey) {
    console.warn("[firebase-messaging-sw] Firebase config missing; push disabled");
    return;
  }

  try {
    firebase.initializeApp(self.FIREBASE_CONFIG);
  } catch (error) {
    console.error("[firebase-messaging-sw] init failed", error);
    return;
  }

  var messaging = firebase.messaging();

  messaging.onBackgroundMessage(function (payload) {
    var notification = payload.notification || {};
    var data = payload.data || {};
    self.registration.showNotification(notification.title || "BrandSearch", {
      body: notification.body || "",
      icon: data.icon || "/images/favicon.png",
      badge: "/images/favicon.png",
      tag: data.tag || "brandsearch",
      renotify: true,
      data: { url: data.url || "/" }
    });
  });
})();

self.addEventListener("notificationclick", function (event) {
  event.notification.close();
  var url = (event.notification.data && event.notification.data.url) || "/";

  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (clientList) {
      for (var i = 0; i < clientList.length; i++) {
        var client = clientList[i];
        if ("focus" in client) {
          client.navigate(url).catch(function () {});
          return client.focus();
        }
      }
      if (self.clients.openWindow) return self.clients.openWindow(url);
    })
  );
});
`;

  return new Response(source.trimStart(), {
    headers: {
      "Content-Type": "application/javascript; charset=utf-8",
      "Cache-Control": "no-cache",
      "Service-Worker-Allowed": "/",
    },
  });
}
