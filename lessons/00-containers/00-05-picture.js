/* 00-05 Microservices and why we need an orchestrator: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (this lesson) can load it too.
   The numbers are the steps of the scene "byhand" in 00-05-why-orchestration.html. */
K8sLab.onePicture.define("00-05", {
  title: "Six microservices, a few hosts, and who looks after them",
  label: "Users call a shop made of six microservices, one per container, spread over hosts. By hand, you place, restart, move, connect and update them. An orchestrator on its own machines does those jobs continuously",
  page: "00-05-why-orchestration.html", scene: "byhand",
  legend: { workload: "your workload: microservices as containers", controller: "the orchestrator: watches and acts", plumbing: "plumbing: you, hosts", extnet: "users' traffic", fail: "failure" },
  root: { gap: 22, items: [
    { plain: true, cols: 2, narrow: { cols: 1 }, items: [
      { id: "users", label: "Users", sub: "one shop to them; they never see hosts or containers", kind: "extnet", icon: "client" },
      { id: "ops", label: "You, by hand", sub: "SSH + podman run on each host: scheduler, pager, phone book, release engineer", kind: "plumbing", icon: "user", n: 2 },
    ] },
    { id: "shop", label: "The shop · 6 microservices · one per container", sub: "each: own image, own small team, own release cycle, own number of copies. They talk over APIs", dir: "col", gap: 20, n: 1, items: [
      { plain: true, cols: 3, gap: 14, mid: { cols: 1 }, narrow: { cols: 1 }, items: [
        { id: "h1", label: "Host 1", cols: 1, gap: 8, n: 5, items: [
          { id: "web", label: "web front-end", sub: "× 3 on a sale day", kind: "workload", icon: "container" },
          { id: "cart", label: "shopping cart", sub: "crashes at 3 am", kind: "workload", icon: "container", n: [3, 4] },
          { id: "catalog", label: "catalog", kind: "workload", icon: "container" },
        ] },
        { id: "h2", label: "Host 2", cols: 1, gap: 8, items: [
          { id: "auth", label: "authentication", kind: "workload", icon: "container" },
          { id: "logging", label: "logging", kind: "workload", icon: "container" },
          { id: "store", label: "store", sub: "calls the cart by name", kind: "workload", icon: "container", n: 8 },
        ] },
        { id: "h3", label: "Host 3", sub: "had room", optional: true, cols: 1, gap: 8, items: [
          { id: "moved", label: "web · cart · catalog", sub: "started again here: new addresses", kind: "workload", icon: "container", n: [6, 7] },
          { label: "new web copies", sub: "one at a time, old ones after", kind: "workload", icon: "container", n: 10 },
        ] },
      ] },
    ] },
    { id: "orch", label: "Orchestrator (Kubernetes)", sub: "on its own machines, plus an agent on every host. You declare what should exist; it deploys, scales, self-heals and updates, and responds to every change", kind: "controller", icon: "loop", n: 11, wrap: 110 },
    { plain: true, narrow: { cols: 1 }, items: [
      { label: "What breaks, by hand", tone: "fail", wrap: 46, lines: [
        { n: 3, text: "A container crashes: it stays down until a human starts it." },
        { n: 5, text: "A host dies: all its containers are gone, and so is any restart policy on it." },
        { n: 7, text: "A moved container has a new address: callers still use the old one." },
        { n: 9, text: "A release = stop old, start new: a gap with no answer, and a slow rollback." },
      ] },
      { label: "What an orchestrator does instead", wrap: 46, lines: [
        { n: 4, text: "Restart: a watcher next to the container (Kubernetes: kubelet, restartPolicy)." },
        { n: 6, text: "Reschedule: a watcher outside the hosts starts replacements where there is room." },
        { n: 8, text: "Discovery: a stable name in front of moving containers (a Service)." },
        { n: 10, text: "Rolling update: new copies first, old ones after; roll back with one command." },
      ] },
    ] },
  ] },
  links: [
    { from: "users", to: "shop", label: "requests", narrow: false },
    { from: "ops", to: "shop", dashed: true, at: 0.8 },
    { from: "orch", to: "shop", both: true, label: "watches, acts", narrow: { label: "" } },
  ],
  flow: [
    "<b>Six.</b> The book's shop: web front-end, catalog, shopping cart, authentication, logging, store.",
    "<b>Scale.</b> More copies of one service = more containers; by hand, you place each one.",
    { tag: "problem", html: "<b>Crash.</b> The cart's process exits; nobody restarts it." },
    { tag: "fix", html: "<b>Restart.</b> A restart policy: a watcher on the same host." },
    { tag: "problem", html: "<b>Host dies.</b> Three services gone, the restart policy with them." },
    { tag: "fix", html: "<b>Reschedule.</b> A watcher on other machines starts them on a healthy host." },
    { tag: "problem", html: "<b>Lost.</b> The moved services have new addresses; callers use the old ones." },
    { tag: "fix", html: "<b>Names.</b> A stable name per service, kept pointing at the healthy copies." },
    { tag: "problem", html: "<b>Release.</b> Stop old, start new, by hand: gaps, and no quick way back." },
    { tag: "fix", html: "<b>Rolling.</b> Replace a few at a time; stop and roll back if the new ones fail." },
    "<b>Declare.</b> You state what should run; the orchestrator keeps it true. Kubernetes is the de facto one.",
  ],
});
