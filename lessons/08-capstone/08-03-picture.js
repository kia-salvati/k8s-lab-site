/* 08-03 Gateway, TLS and autoscaling: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (in lesson 08-05) can load it too.
   The numbers are the steps of the scene "edge" in 08-03-capstone-ingress-tls-scale.html. */
K8sLab.onePicture.define("08-03", {
  title: "The edge: TLS ends at the Gateway, a controller issues the certificate, another one sizes the tier",
  label: "A client reaches the Gateway's proxy over HTTPS. In Namespace links-prod the Gateway and its three routes, the TLS Secret written by cert-manager, the web and api Pods, the HorizontalPodAutoscaler and the PodDisruptionBudgets",
  page: "08-03-capstone-ingress-tls-scale.html", scene: "edge",
  legend: { extnet: "external traffic: client, the Gateway's proxy", spec: "desired state: Gateway, routes, Certificate, PDB", controller: "controllers: cert-manager, the HPA",
    workload: "your workload: web and api Pods", fail: "failure" },
  root: { gap: 18, items: [
    { plain: true, gap: 44, narrow: { cols: 1, gap: 26 }, items: [
      { id: "user", label: "Client", sub: "checks: name · dates · signer in its trust store (--cacert ca.crt)", kind: "extnet", icon: "client", n: [1, 2], wrap: 32 },
      { id: "lb", label: "Gateway proxy", sub: "one address · :80 → 301 · :443 TLS ends here", kind: "extnet", icon: "lb", n: [1, 4], wrap: 28 },
    ] },
    { id: "ns", label: "Namespace links-prod", gap: 40, cols: 1, items: [
      { plain: true, gap: 44, narrow: { cols: 1, gap: 26 }, items: [
        { id: "gwo", label: "Gateway + 3 HTTPRoutes", sub: "https: certificateRefs links-tls · app.links.test → web · go.links.test → api · http: redirect", kind: "spec", icon: "ingress", n: [1, 4], wrap: 34 },
        { id: "web", label: "web", sub: "2 Pods · PDB maxUnavailable 1", kind: "workload", icon: "pod", n: 8, wrap: 22 },
        { id: "pdb", label: "PDB api", sub: "minAvailable: 1 · asked by evictions only", kind: "spec", icon: "shield", n: 8, wrap: 24 },
      ] },
      { plain: true, gap: 44, narrow: { cols: 1, gap: 26 }, items: [
        { id: "sec", label: "Secret links-tls", sub: "tls.crt · tls.key · ca.crt · renewed 30 days before the end", kind: "spec", icon: "secret", n: [3, 4], wrap: 30 },
        { id: "api", label: "api", sub: "2 … 6 Pods · maxSurge 1, maxUnavailable 0 · preStop sleep 5", kind: "workload", icon: "pod", n: [6, 9], wrap: 30 },
        { id: "hpa", label: "HPA api", sub: "CPU 60 % of the request · needs metrics-server · owns spec.replicas", kind: "controller", icon: "loop", n: 6, wrap: 28 },
      ] },
    ] },
    { id: "cm", label: "cert-manager", sub: "Issuer selfsigned → Certificate links-ca (isCA) → Issuer links-ca → Certificate links-tls · real domain: an ACME issuer (HTTP-01 or DNS-01)", kind: "controller", icon: "controller", n: 3, wrap: 70, narrow: { wrap: 34 } },
    { plain: true, narrow: { cols: 1 }, items: [
      { label: "What breaks", tone: "fail", wrap: 46, lines: [
        { n: 2, text: "Plain HTTP: the API key is readable on the path." },
        { n: 5, text: "A peak: 2 Pods at 180 % of their request." },
        { n: 7, text: "A drain evicts every Pod of a tier at once." },
        "A host missing in dnsNames; a client without the CA.",
        "No metrics-server: the HPA does nothing, silently.",
        "minAvailable = replicas: a drain that never ends.",
      ] },
      { label: "Fix and check", wrap: 44, lines: [
        { n: 4, text: "HTTPS listener + redirect; curl --cacert passes, without it: (60)." },
        { n: 6, text: "HPA 2 … 6; watch REPLICAS climb under load." },
        { n: 8, text: "PDB: evictions one at a time; ALLOWED DISRUPTIONS ≥ 1." },
        { n: 9, text: "Rollout under a curl loop: sort codes.txt | uniq -c → only 200." },
      ] },
      { label: "On an Ingress instead", wrap: 40, lines: [
        "spec.tls: - hosts: [...]  secretName: links-tls",
        "Secret type kubernetes.io/tls, same Namespace",
        "one TLS port, 443; ends at the controller",
        "redirects and TLS options: annotations",
      ] },
    ] },
  ] },
  links: [
    { from: "user", to: "lb", label: "https" },
    { from: "lb", to: "ns", label: "plain HTTP to the Pods", narrow: { label: "" } },
    { from: "cm", to: "ns", label: "writes the Secret", narrow: { label: "" } },
  ],
  flow: [
    "<b>Way in.</b> One Gateway, one address, two HTTPRoutes.",
    { tag: "problem", html: "<b>Plain.</b> Over HTTP the API key travels in the open." },
    "<b>Issue.</b> cert-manager turns a Certificate into the Secret links-tls.",
    { tag: "fix", html: "<b>HTTPS.</b> A listener on 443 reads the Secret; port 80 redirects." },
    { tag: "problem", html: "<b>Load.</b> Two API Pods at 180 % of their CPU request." },
    { tag: "fix", html: "<b>Scale.</b> The HPA goes 2 → 4 → 6 and back." },
    { tag: "problem", html: "<b>Drain.</b> Both API Pods are evicted at once: 503." },
    { tag: "fix", html: "<b>Budget.</b> A PDB makes the drain evict one at a time." },
    "<b>Rollout.</b> A new version under traffic: 214 requests, 214 × 200.",
  ],
});
