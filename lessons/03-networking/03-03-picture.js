/* 03-03 Ingress theory: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (in 03-07) can load it too.
   The numbers are the steps of the scene "ingress" in 03-03-ingress-theory.html. */
K8sLab.onePicture.define("03-03", {
  title: "Ingress: one load balancer, rules by host and path",
  label: "A client and DNS outside; one cloud load balancer; in the cluster an Ingress controller that reads Ingress rules and forwards to ClusterIP Services and their Pods",
  page: "03-03-ingress-theory.html", scene: "ingress",
  legend: { extnet: "from outside: client, load balancer", controller: "control loop: the Ingress controller", spec: "desired state: the Ingress rules",
    svcnet: "Services (ClusterIP)", workload: "your workload: Pods", plumbing: "plumbing: DNS", fail: "failure" },
  root: { gap: 18, items: [
    { plain: true, narrow: { cols: 1 }, items: [
      { id: "client", label: "Client", sub: "GET /shield · Host: mcu.com", kind: "extnet", icon: "client", n: [7, 8, 9] },
      { id: "dns", label: "DNS (outside)", sub: "shield.mcu.com, hydra.mcu.com, mcu.com → the same IP", kind: "plumbing", icon: "dns", n: 6 },
      { id: "lb", label: "ONE load balancer", sub: "port 80 / 443. Made by the controller's LoadBalancer Service", kind: "extnet", icon: "lb", n: 3 },
    ] },
    { id: "cluster", label: "Cluster", dir: "col", gap: 28, items: [
      { plain: true, narrow: { cols: 1 }, items: [
        { id: "ing", label: "Ingress (networking.k8s.io/v1)", kind: "spec", icon: "doc", n: 5, wrap: 46, lines: [
          { n: 7, text: "host shield.mcu.com → svc-shield:8080" },
          { n: 8, text: "host hydra.mcu.com → svc-hydra:8080" },
          { n: 9, text: "host mcu.com · /shield → svc-shield · /hydra → svc-hydra" },
          "Prefix = by path elements · Exact = whole path · longest match wins",
        ] },
        { id: "ic", label: "Ingress controller", sub: "a reverse proxy + a control loop. Layer 7: reads Host and path. NOT built in: you install one. An IngressClass names it", kind: "controller", icon: "proxy", n: [4, 11], wrap: 42 },
      ] },
      { plain: true, cols: 2, narrow: { cols: 1 }, items: [
        { id: "svcS", label: "svc-shield (ClusterIP)", kind: "svcnet", icon: "service", items: [
          { label: "Pod shield", sub: ":8080", kind: "workload", icon: "pod" } ] },
        { id: "svcH", label: "svc-hydra (ClusterIP)", kind: "svcnet", icon: "service", items: [
          { label: "Pod hydra", sub: ":8080", kind: "workload", icon: "pod" } ] },
      ] },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { label: "What breaks", tone: "fail", wrap: 46, lines: [
        { n: 2, text: "Without Ingress: 1 cloud load balancer per Service. 25 apps = 25 bills, and the quota runs out." },
        { n: 10, text: "An Ingress with no controller for its class: stored, ADDRESS empty, nothing routed, no error." },
        "No rule matches: the default backend answers (404).",
        "Not HTTP or HTTPS: Ingress cannot route it.",
      ] },
      { label: "Remember", wrap: 46, lines: [
        "Resource = rules. Controller = what implements them.",
        "LoadBalancer = Service type · load balancer = the cloud's device.",
        "Service: layer 4 (IP + port). Ingress: layer 7 (Host + path).",
        "GA since 1.19; frozen today. Successor: Gateway API (03-05).",
        "The book's ingress-nginx is retired (March 2026).",
      ] },
    ] },
  ] },
  links: [
    { from: "client", to: "dns" },
    { from: "lb", to: "ic", label: ":80", narrow: false },
    { from: "ing", to: "ic", dashed: true },
    { from: "ic", to: "svcH", mid: false, narrow: false },
  ],
  flow: [
    "<b>Two LBs.</b> One LoadBalancer Service per app.",
    { tag: "problem", html: "<b>25 LBs.</b> Cost and quota." },
    { tag: "fix", html: "<b>Ingress.</b> One load balancer for all." },
    "<b>Controller.</b> A proxy you install.",
    "<b>Rules.</b> The Ingress resource; the controller watches it.",
    "<b>DNS.</b> Every hostname → the one IP.",
    "<b>Host.</b> <code>Host: shield.mcu.com</code> → svc-shield.",
    "<b>Host 2.</b> <code>Host: hydra.mcu.com</code> → svc-hydra.",
    "<b>Path.</b> <code>mcu.com/shield</code> → svc-shield.",
    { tag: "problem", html: "<b>No ctrl.</b> Rules without a controller do nothing." },
    { tag: "fix", html: "<b>Install.</b> A controller for the class." },
  ],
});
