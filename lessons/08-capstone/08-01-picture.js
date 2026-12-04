/* 08-01 Capstone design: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (in lesson 08-05) can load it too.
   The numbers are the steps of the scene "design" in 08-01-capstone-design.html. */
K8sLab.onePicture.define("08-01", {
  title: "Design: one need, one object. Four tiers, one of them with data",
  label: "A browser outside the cluster reaches a Gateway in Namespace links-prod. Behind it the web and api Deployments, the Redis cache, the PostgreSQL StatefulSet with its volume claim, the ConfigMap and Secret, and the guard rails of the Namespace",
  page: "08-01-capstone-design.html", scene: "design",
  legend: { workload: "your workload: the four tiers", spec: "desired state: objects and numbers you decide", plumbing: "plumbing: the volume",
    extnet: "external traffic: the Gateway", fail: "a weak spot" },
  root: { gap: 18, items: [
    { id: "user", label: "Browser", sub: "loads web, then calls api itself", kind: "extnet", icon: "client", n: 1, wrap: 34 },
    { id: "ns", label: "Namespace links-prod", sub: "Pod Security labels · ResourceQuota · LimitRange · 7 NetworkPolicies", gap: 40, cols: 1, items: [
      { id: "gw", label: "Gateway + 2 HTTPRoutes", sub: "HTTPS · app.links.test → web · go.links.test → api", kind: "extnet", icon: "lb", n: 5, wrap: 52 },
      { plain: true, gap: 44, narrow: { cols: 1, gap: 26 }, items: [
        { id: "web", label: "web", sub: "Deployment + Service · 2 replicas · 25m / 32Mi", kind: "workload", icon: "pod", n: [2, 7], wrap: 26 },
        { id: "api", label: "api", sub: "Deployment + Service · HPA 2 … 6 · PDB · 200m / 256Mi", kind: "workload", icon: "pod", n: [2, 7, 9], wrap: 28 },
        { id: "cfg", label: "ConfigMap + Secret", sub: "settings · password, API key", kind: "spec", icon: "configmap", n: 4, wrap: 24 },
      ] },
      { plain: true, gap: 44, narrow: { cols: 1, gap: 26 }, items: [
        { id: "cache", label: "cache (Redis)", sub: "Deployment + Service · no volume · 50m / 64Mi", kind: "workload", icon: "memory", n: 2, wrap: 26 },
        { id: "db", label: "db (PostgreSQL)", sub: "StatefulSet db-0 + headless Service · 250m / 256Mi", kind: "workload", icon: "db", n: 3, wrap: 28 },
        { id: "pvc", label: "PVC data-db-0", sub: "from volumeClaimTemplates · 1Gi", kind: "plumbing", icon: "volume", n: 3, wrap: 24 },
      ] },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { label: "What breaks", tone: "fail", wrap: 46, lines: [
        { n: 6, text: "replicas: 1: every drain, update or crash is an outage." },
        { n: 8, text: "No requests: the scheduler is blind; the database is evicted first." },
        "Workers sized from the node's CPUs inside a small memory limit.",
        "An API key shipped to every browser.",
        "A quota that refuses a Pod: only the ReplicaSet's events say so.",
      ] },
      { label: "Fix and check", wrap: 44, lines: [
        { n: 7, text: "2 replicas on different nodes + PDB + HPA." },
        { n: 9, text: "Requests and memory limits; the sum at max replicas + 1 surge Pod fits." },
        { n: 10, text: "default-deny + DNS + one allow rule per real path." },
        "Run the review checklist on paper, then on the YAML.",
      ] },
      { label: "The capacity sum", wrap: 42, lines: [
        "web 2 × 25m + api 2 × 200m + db 250m + cache 50m = 750m",
        "at 6 API Pods: 1550m · + 1 surge Pod: 1750m",
        "≤ nodes × allocatable − system Pods",
        "≤ the Namespace's ResourceQuota",
        "check again with one node drained",
      ] },
    ] },
  ] },
  links: [
    { from: "user", to: "gw", label: "443" },
    { from: "api", to: "db", label: "5432", narrow: false },
    { from: "db", to: "pvc", label: "mounts", narrow: false },
  ],
  flow: [
    "<b>The app.</b> Four tiers; write down image, port, state and health of each.",
    "<b>Stateless.</b> web, api and cache: a Deployment and a Service each.",
    "<b>State.</b> The database: a StatefulSet, its claim and a headless Service.",
    "<b>Config.</b> A ConfigMap for settings, a Secret for the password and the key.",
    "<b>Way in.</b> One Gateway with TLS, two HTTPRoutes.",
    { tag: "problem", html: "<b>One Pod.</b> A single API replica: a drain means 503." },
    { tag: "fix", html: "<b>Replicas.</b> Two, spread out, with a PDB and an HPA." },
    { tag: "problem", html: "<b>No sizes.</b> No requests: everything on one node, the database evicted." },
    { tag: "fix", html: "<b>Sized.</b> Requests, memory limits, a quota, and a sum that fits." },
    "<b>Isolate.</b> Default-deny, then one NetworkPolicy per real path.",
  ],
});
