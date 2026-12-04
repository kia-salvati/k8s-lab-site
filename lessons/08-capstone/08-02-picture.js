/* 08-02 Build it on kind: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (in lesson 08-05) can load it too.
   The numbers are the steps of the scene "build" in 08-02-capstone-kind.html. */
K8sLab.onePicture.define("08-02", {
  title: "Build: one base, one overlay, one apply. The tiers become Ready in the order of what they need",
  label: "Kustomize files are rendered and applied through the API server into Namespace links-dev: a generated ConfigMap and Secret, the web, api and cache Deployments, the database StatefulSet with its volume claim, and seven NetworkPolicies",
  page: "08-02-capstone-kind.html", scene: "build",
  legend: { spec: "desired state: your files and the objects rendered from them", workload: "your workload: the four tiers", plumbing: "plumbing: kubectl, API server, volume",
    actual: "Ready", fail: "failure" },
  root: { gap: 18, items: [
    { plain: true, gap: 44, narrow: { cols: 1, gap: 26 }, items: [
      { id: "files", label: "base + overlays/dev", sub: "kubectl kustomize: 17 objects · read before you apply", kind: "spec", icon: "doc", n: 1, wrap: 30 },
      { id: "kubectl", label: "kubectl apply -k", sub: "all objects at once; again = repair", kind: "plumbing", icon: "kubectl", n: [2, 12], wrap: 26 },
    ] },
    { id: "ns", label: "Namespace links-dev", sub: "default-deny + allow-dns + one rule per real path", gap: 40, cols: 1, items: [
      { plain: true, gap: 44, narrow: { cols: 1, gap: 26 }, items: [
        { id: "cfg", label: "ConfigMap + Secret", sub: "api-config-<hash> · links-secrets-<hash> · new content = new name = rollout", kind: "spec", icon: "configmap", n: [2, 8], wrap: 28 },
        { id: "api", label: "api", sub: "init wait-for-db → startup → readiness /rest/health · liveness = TCP only", kind: "workload", icon: "pod", n: [4, 5], wrap: 30 },
        { id: "cache", label: "cache", sub: "Redis · no volume", kind: "workload", icon: "memory", n: 3, wrap: 20 },
      ] },
      { plain: true, gap: 44, narrow: { cols: 1, gap: 26 }, items: [
        { id: "web", label: "web", sub: "front end · may not reach db", kind: "workload", icon: "pod", n: [3, 10], wrap: 22 },
        { id: "db", label: "db-0 (StatefulSet)", sub: "PostgreSQL · password read once, at first start", kind: "workload", icon: "db", n: [3, 7], wrap: 28 },
        { id: "pvc", label: "PVC data-db-0", sub: "kept when the Pod or the StatefulSet goes", kind: "plumbing", icon: "volume", n: [3, 7], wrap: 26 },
      ] },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { label: "What breaks", tone: "fail", wrap: 46, lines: [
        { n: 6, text: "Database down: api Running 0/1, readiness 503, 0 restarts." },
        { n: 8, text: "New password only in the Secret: new api Pod CrashLoopBackOff; the old one still serves." },
        { n: 11, text: "No DNS rule: new Pod Init:0/1, nc: bad address 'db'." },
        "Wrong Secret key: CreateContainerConfigError.",
      ] },
      { label: "Fix and check", wrap: 44, lines: [
        { n: 7, text: "Scale db back: same name, same claim, same data." },
        { n: 9, text: "Undo the Secret, or ALTER USER in the database first." },
        { n: 12, text: "kubectl apply -k again: the files restore the policy." },
        { n: 10, text: "Prove policies: nc from web to db times out, from api it opens." },
      ] },
      { label: "STATUS names the closed gate", wrap: 42, lines: [
        "Init:0/1 → logs -c wait-for-db",
        "CreateContainerConfigError → describe pod",
        "CrashLoopBackOff → logs --previous",
        "Running 0/1 → the probe's event",
        "maxUnavailable: 0 = a stuck rollout, not an outage",
      ] },
    ] },
  ] },
  links: [
    { from: "files", to: "kubectl", label: "render" },
    { from: "kubectl", to: "ns", label: "API server" },
    { from: "api", to: "db", label: "5432", narrow: false },
    { from: "db", to: "pvc", label: "mounts", narrow: false },
  ],
  flow: [
    "<b>Render.</b> Base + overlay = 17 objects; read them first.",
    "<b>Config.</b> ConfigMap and Secret are generated with a content hash in the name.",
    "<b>Data.</b> cache, web and db-0 come up; the claim binds.",
    "<b>API.</b> The init container waits for the database, then startup and readiness pass.",
    "<b>Use it.</b> Health passes, a short link is created and redirects.",
    { tag: "problem", html: "<b>DB down.</b> The API is not Ready, and not restarted." },
    { tag: "fix", html: "<b>DB back.</b> The same claim, the same data." },
    { tag: "problem", html: "<b>Bad secret.</b> The new API Pod crash-loops; the rollout stops." },
    { tag: "fix", html: "<b>Same pw.</b> The Secret and the database agree again." },
    "<b>Lock.</b> The network rules, proven with a timeout.",
    { tag: "problem", html: "<b>No DNS.</b> Default-deny without the DNS rule: bad address." },
    { tag: "fix", html: "<b>Re-apply.</b> The files put the policy back." },
  ],
});
