/* Service worker template. tools/build-site.mjs fills in VERSION and FILES and writes the result to <site root>/sw.js,
 * so its scope is the whole site (lessons/ too). Not copied to the site from here.
 *
 *   install   download every site file into a cache named after this build
 *   fetch     answer from that cache; only if a file is not in it, ask the network
 *   activate  delete the caches of older builds
 * A new build has a new VERSION, so the browser sees a changed sw.js, installs it next to the old one,
 * and it waits until the page says "skip-waiting" (the Reload button in pwa.js). */
const VERSION = "f46b39c1cef31b46";
const FILES = ["404.html","assets/lab.js","assets/pwa/apple-touch-icon.png","assets/pwa/icon-192.png","assets/pwa/icon-512.png","assets/pwa/icon-maskable-512.png","assets/pwa/icon-maskable.svg","assets/pwa/icon.svg","assets/pwa/pwa.css","assets/pwa/pwa.js","assets/style.css","index.html","lessons/00-containers/00-01-picture.js","lessons/00-containers/00-01-why-containers.html","lessons/00-containers/00-02-images-registries.html","lessons/00-containers/00-02-picture.js","lessons/00-containers/00-03-namespaces-cgroups.html","lessons/00-containers/00-03-picture.js","lessons/00-containers/00-04-picture.js","lessons/00-containers/00-04-run-and-build.html","lessons/00-containers/00-05-picture.js","lessons/00-containers/00-05-why-orchestration.html","lessons/01-big-picture/01-01-picture.js","lessons/01-big-picture/01-01-primer.html","lessons/01-big-picture/01-02-architecture.html","lessons/01-big-picture/01-02-picture.js","lessons/01-big-picture/01-03-declarative-model.html","lessons/01-big-picture/01-03-picture.js","lessons/01-big-picture/01-04-cluster-kind.html","lessons/01-big-picture/01-04-picture.js","lessons/01-big-picture/01-05-cluster-cloud.html","lessons/01-big-picture/01-05-picture.js","lessons/01-big-picture/01-06-kubectl-kubeconfig.html","lessons/01-big-picture/01-06-picture.js","lessons/02-workloads/02-01-picture.js","lessons/02-workloads/02-01-pod-theory.html","lessons/02-workloads/02-02-multi-container-pods.html","lessons/02-workloads/02-02-picture.js","lessons/02-workloads/02-03-picture.js","lessons/02-workloads/02-03-pod-manifests.html","lessons/02-workloads/02-04-picture.js","lessons/02-workloads/02-04-pod-lifecycle-exec.html","lessons/02-workloads/02-05-namespaces.html","lessons/02-workloads/02-05-picture.js","lessons/02-workloads/02-06-deployment-theory.html","lessons/02-workloads/02-06-picture.js","lessons/02-workloads/02-07-deployments-scale.html","lessons/02-workloads/02-07-picture.js","lessons/02-workloads/02-08-picture.js","lessons/02-workloads/02-08-rolling-updates.html","lessons/03-networking/03-01-picture.js","lessons/03-networking/03-01-service-theory.html","lessons/03-networking/03-02-picture.js","lessons/03-networking/03-02-services-hands-on.html","lessons/03-networking/03-03-ingress-theory.html","lessons/03-networking/03-03-picture.js","lessons/03-networking/03-04-ingress-hands-on.html","lessons/03-networking/03-04-picture.js","lessons/03-networking/03-05-gateway-api.html","lessons/03-networking/03-05-picture.js","lessons/03-networking/03-06-picture.js","lessons/03-networking/03-06-service-discovery.html","lessons/03-networking/03-07-dns-troubleshooting.html","lessons/03-networking/03-07-picture.js","lessons/04-state-and-config/04-01-picture.js","lessons/04-state-and-config/04-01-storage-theory.html","lessons/04-state-and-config/04-02-picture.js","lessons/04-state-and-config/04-02-storage-hands-on.html","lessons/04-state-and-config/04-03-configmaps.html","lessons/04-state-and-config/04-03-picture.js","lessons/04-state-and-config/04-04-picture.js","lessons/04-state-and-config/04-04-secrets.html","lessons/04-state-and-config/04-05-picture.js","lessons/04-state-and-config/04-05-statefulset-theory.html","lessons/04-state-and-config/04-06-picture.js","lessons/04-state-and-config/04-06-statefulsets-hands-on.html","lessons/05-api-and-security/05-01-api-request-authn.html","lessons/05-api-and-security/05-01-picture.js","lessons/05-api-and-security/05-02-picture.js","lessons/05-api-and-security/05-02-rbac.html","lessons/05-api-and-security/05-03-admission-control.html","lessons/05-api-and-security/05-03-picture.js","lessons/05-api-and-security/05-04-api-server-rest.html","lessons/05-api-and-security/05-04-picture.js","lessons/05-api-and-security/05-05-api-groups-crds.html","lessons/05-api-and-security/05-05-picture.js","lessons/05-api-and-security/05-06-picture.js","lessons/05-api-and-security/05-06-stride-spoofing-tampering.html","lessons/05-api-and-security/05-07-picture.js","lessons/05-api-and-security/05-07-stride-disclosure-dos.html","lessons/05-api-and-security/05-08-picture.js","lessons/05-api-and-security/05-08-pod-security.html","lessons/05-api-and-security/05-09-picture.js","lessons/05-api-and-security/05-09-supply-chain.html","lessons/05-api-and-security/05-10-isolation-iam-audit.html","lessons/05-api-and-security/05-10-picture.js","lessons/06-wasm/06-01-picture.js","lessons/06-wasm/06-01-wasm-primer.html","lessons/06-wasm/06-02-picture.js","lessons/06-wasm/06-02-wasm-runtimes.html","lessons/06-wasm/06-03-picture.js","lessons/06-wasm/06-03-wasm-hands-on.html","lessons/07-beyond-the-book/07-01-picture.js","lessons/07-beyond-the-book/07-01-probes-lifecycle.html","lessons/07-beyond-the-book/07-02-picture.js","lessons/07-beyond-the-book/07-02-resources-qos.html","lessons/07-beyond-the-book/07-03-autoscaling.html","lessons/07-beyond-the-book/07-03-picture.js","lessons/07-beyond-the-book/07-04-jobs-cronjobs.html","lessons/07-beyond-the-book/07-04-picture.js","lessons/07-beyond-the-book/07-05-daemonsets.html","lessons/07-beyond-the-book/07-05-picture.js","lessons/07-beyond-the-book/07-06-picture.js","lessons/07-beyond-the-book/07-06-scheduling.html","lessons/07-beyond-the-book/07-07-networkpolicy.html","lessons/07-beyond-the-book/07-07-picture.js","lessons/07-beyond-the-book/07-08-helm.html","lessons/07-beyond-the-book/07-08-picture.js","lessons/07-beyond-the-book/07-09-kustomize.html","lessons/07-beyond-the-book/07-09-picture.js","lessons/07-beyond-the-book/07-10-observability.html","lessons/07-beyond-the-book/07-10-picture.js","lessons/07-beyond-the-book/07-11-debugging-playbook.html","lessons/07-beyond-the-book/07-11-picture.js","lessons/07-beyond-the-book/07-12-gitops.html","lessons/07-beyond-the-book/07-12-picture.js","lessons/07-beyond-the-book/07-13-node-maintenance.html","lessons/07-beyond-the-book/07-13-picture.js","lessons/08-capstone/08-01-capstone-design.html","lessons/08-capstone/08-01-picture.js","lessons/08-capstone/08-02-capstone-kind.html","lessons/08-capstone/08-02-picture.js","lessons/08-capstone/08-03-capstone-ingress-tls-scale.html","lessons/08-capstone/08-03-picture.js","lessons/08-capstone/08-04-capstone-cloud.html","lessons/08-capstone/08-04-picture.js","lessons/08-capstone/08-05-capstone-pwa.html","lessons/08-capstone/08-05-picture.js","lessons/glossary.html","manifest.webmanifest"];

const SCOPE = self.registration.scope;                 // https://host/sub-path/
const PREFIX = `k8s-lab ${SCOPE} `;                  // other sites on the same host keep their own caches
const CACHE = PREFIX + VERSION;

self.addEventListener("install", (event) => {
  /* cache: "reload" = skip the browser's HTTP cache, so every file really is from this build. All or nothing. */
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES.map((file) => new Request(new URL(file, SCOPE), { cache: "reload" })))));
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) if (name.startsWith(PREFIX) && name !== CACHE) await caches.delete(name);
    await self.clients.claim();                        // the first visit is controlled (and offline-ready) without a reload
  })());
});

self.addEventListener("message", (event) => { if (event.data === "skip-waiting") self.skipWaiting(); });

self.addEventListener("fetch", (event) => {
  const request = event.request, url = new URL(request.url);
  if (request.method !== "GET" || !url.href.startsWith(SCOPE)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    let key = url.origin + url.pathname;               // no ?query, no #hash
    if (key.endsWith("/")) key += "index.html";
    const hit = await cache.match(key);
    if (hit) return hit;
    try { return await fetch(request); } catch (error) {
      const page = request.mode === "navigate" && await cache.match(`${SCOPE}404.html`);
      if (page) return new Response(page.body, { status: 404, headers: page.headers });
      throw error;
    }
  })());
});
