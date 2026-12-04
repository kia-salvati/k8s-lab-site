/* 03-04 Ingress hands-on: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (in 03-07) can load it too.
   The numbers are the steps of the scene "route" in 03-04-ingress-hands-on.html. */
K8sLab.onePicture.define("03-04", {
  title: "The book's Ingress: four rules, one address",
  label: "app.yml and ig-all.yml; an IngressClass and its controller; the Ingress mcu-all with four rules; the Ingress proxy; two ClusterIP Services and their Pods; the test requests",
  page: "03-04-ingress-hands-on.html", scene: "route",
  legend: { spec: "desired state: app.yml, ig-all.yml", controller: "control loop: the Ingress controller", extnet: "from outside: curl, the Ingress proxy",
    svcnet: "Services (ClusterIP)", workload: "your workload: Pods", fail: "failure" },
  root: { gap: 18, items: [
    { plain: true, narrow: { cols: 1 }, items: [
      { id: "cls", label: "IngressClass + controller", sub: "the book: class nginx, controller ingress-nginx (retired March 2026). Here: class cloud-provider-kind, a program on your machine", kind: "controller", icon: "cloud", n: [3, 4], wrap: 44 },
      { id: "ing", label: "ig-all.yml → Ingress mcu-all", kind: "spec", icon: "doc", n: [2, 5], flex: 2, wrap: 60, lines: [
        { n: 4, text: "ingressClassName: nginx → cloud-provider-kind" },
        { n: 7, text: "host shield.mcu.com · Prefix / → svc-shield:8080" },
        { n: 8, text: "host hydra.mcu.com · Prefix / → svc-hydra:8080" },
        { n: 9, text: "host mcu.com · Prefix /shield → svc-shield · Prefix /hydra → svc-hydra" },
        "annotation nginx.ingress.kubernetes.io/rewrite-target: / (ingress-nginx only)",
      ] },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { id: "curl", label: "curl / browser", sub: "DNS → the address. Book: /etc/hosts. Here: -H \"Host: …\" or --resolve", kind: "extnet", icon: "client", n: 6, wrap: 36 },
      { id: "proxy", label: "Ingress proxy", sub: "ADDRESS of kubectl get ing, port 80. Reads Host + path, picks the rule", kind: "extnet", icon: "lb", n: [4, 7, 8, 9], wrap: 36 },
    ] },
    { id: "app", label: "app.yml (Namespace default)", cols: 2, narrow: { cols: 1 }, n: 1, items: [
      { id: "svcS", label: "svc-shield (ClusterIP :8080)", sub: "selector env=shield", kind: "svcnet", icon: "service", items: [
        { label: "Pod shield", sub: "k8sbook:shield-ingress · :8080", kind: "workload", icon: "pod" } ] },
      { id: "svcH", label: "svc-hydra (ClusterIP :8080)", sub: "selector env=hydra", kind: "svcnet", icon: "service", items: [
        { label: "Pod hydra", sub: "k8sbook:hydra-ingress · :8080", kind: "workload", icon: "pod" } ] },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { label: "What breaks", tone: "fail", wrap: 46, lines: [
        { n: 3, text: "A class without a controller (the book's nginx, on kind): accepted, ADDRESS empty, no error." },
        { n: 10, text: "mcu.com/ matches no rule: the default backend answers 404." },
        { n: 12, text: "Backend Service misspelled: accepted; describe shows \"not found\"; clients get 503." },
        "Path rewrite: the page loads, its image does not. Rewrites do not fit every app.",
      ] },
      { label: "Remember", wrap: 46, lines: [
        "The book's 7 steps: controller · class · app · Ingress · inspect · DNS · test.",
        { n: 5, text: "get ing: CLASS · HOSTS · ADDRESS · PORTS. describe ing: Rules with Pod IPs, Default backend." },
        { n: 11, text: "Prefix / = the catch-all; the longest match still wins." },
        "Backends are Services of the Ingress's own Namespace.",
        "HTTP and HTTPS only. TLS: spec.tls + a Secret, port 443.",
      ] },
    ] },
  ] },
  links: [
    { from: "cls", to: "ing", both: true },
    { from: "curl", to: "proxy" },
    { from: "proxy", to: "app", narrow: false },
  ],
  flow: [
    "<b>Apps.</b> <code>app.yml</code>: two Pods, two ClusterIP Services.",
    "<b>ig-all.</b> The Ingress, class nginx, four rules.",
    { tag: "problem", html: "<b>nginx?</b> No controller for that class: no address." },
    { tag: "fix", html: "<b>Class.</b> <code>ingressClassName: cloud-provider-kind</code>." },
    "<b>Inspect.</b> <code>get ing</code>, <code>describe ing</code>.",
    "<b>DNS.</b> Three names, one address.",
    "<b>shield.</b> Host shield.mcu.com → svc-shield.",
    "<b>hydra.</b> Host hydra.mcu.com → svc-hydra.",
    "<b>/shield.</b> mcu.com/shield → svc-shield, by path.",
    { tag: "problem", html: "<b>mcu.com/.</b> No rule: 404." },
    { tag: "fix", html: "<b>Rule /.</b> A catch-all path." },
    { tag: "problem", html: "<b>Typo.</b> Backend not found: 503." },
    { tag: "fix", html: "<b>Name.</b> The Service's real name." },
  ],
});
