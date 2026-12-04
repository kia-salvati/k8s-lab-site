/* 07-07 NetworkPolicy: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (in lesson 07-13) can load it too.
   The numbers are the steps of the scene "netpol" in 07-07-networkpolicy.html. */
K8sLab.onePicture.define("07-07", {
  title: "NetworkPolicy: selected = isolated, then only listed traffic passes. The CNI plugin enforces",
  label: "A cluster with a flat Pod network: Namespace shop with the Pods web, api and db and its NetworkPolicies, Namespace other with a Pod that must not reach the database, CoreDNS in kube-system, and the CNI plugin on every node that turns policies into packet-filter rules",
  page: "07-07-networkpolicy.html", scene: "netpol",
  legend: { workload: "your workload: Pods", spec: "desired state: the NetworkPolicies you write", plumbing: "plumbing: the CNI plugin, CoreDNS",
    actual: "allowed", fail: "failure" },
  root: { gap: 18, items: [
    { id: "cluster", label: "Cluster · one flat Pod network", gap: 40, cols: 1, items: [
      { id: "shop", label: "Namespace shop", gap: 44, narrow: { cols: 1, gap: 26 }, items: [
        { id: "web", label: "Pod web", sub: "app=web", kind: "workload", icon: "pod", n: 5 },
        { id: "api", label: "Pod api", sub: "app=api · egress: DNS + db only", kind: "workload", icon: "pod", n: [5, 7], wrap: 26 },
        { id: "db", label: "Pod db", sub: "app=db · ingress: from app=api, port 5432", kind: "workload", icon: "db", n: [3, 4], wrap: 26 },
        { id: "np", label: "NetworkPolicies", kind: "spec", icon: "doc", wrap: 40, lines: [
          { n: 3, text: "default-deny: podSelector {} + policyTypes, no rules" },
          { n: 4, text: "allow: podSelector (who is protected) + from/to + ports" },
          "policies only allow; they add up; no order",
          { n: 9, text: "one from item = AND · a dash more = OR" },
        ] },
      ] },
      { plain: true, gap: 44, narrow: { cols: 1, gap: 26 }, items: [
        { id: "other", label: "Namespace other", items: [
          { id: "tools", label: "Pod tools", sub: "another team, or an attacker", kind: "workload", icon: "pod", n: [1, 2], wrap: 24 },
        ] },
        { id: "ks", label: "kube-system", items: [
          { id: "dns", label: "CoreDNS", sub: "k8s-app=kube-dns · UDP + TCP 53", kind: "plumbing", icon: "dns", n: [6, 7], wrap: 26 },
        ] },
        { id: "cni", label: "CNI plugin", sub: "an agent on every node · watches policies, programs the packet filter · kind: kindnet since v0.24.0", kind: "plumbing", icon: "shield", n: [10, 11], wrap: 34 },
      ] },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { label: "What breaks", tone: "fail", wrap: 46, lines: [
        { n: 2, text: "No policies: any Pod reaches your database port." },
        { n: 6, text: "Default-deny egress also drops DNS: \"bad address\"." },
        { n: 8, text: "A dash before podSelector: every Pod of a Namespace is let in." },
        { n: 10, text: "A plugin without policy support: stored, never enforced." },
        "A rule on the Service's port instead of the Pod's port: timeout.",
      ] },
      { label: "Fix and check", wrap: 44, lines: [
        { n: 5, text: "default-deny + one allow rule per real path." },
        { n: 7, text: "Egress: always allow port 53 to CoreDNS." },
        { n: 9, text: "namespaceSelector and podSelector in ONE item." },
        { n: 11, text: "Prove enforcement: default-deny, then a wget that times out." },
        "kubectl describe networkpolicy: one From block per peer",
      ] },
      { label: "The verdict for one connection", wrap: 42, lines: [
        "from the Pod's own node: always allowed (probes)",
        "source isolated for egress: an egress rule must match",
        "destination isolated for ingress: an ingress rule must match",
        "not isolated = allows everything · replies are free",
        "dropped = the client sees a timeout",
      ] },
    ] },
  ] },
  links: [
    { from: "web", to: "api", label: "8080" },
    { from: "api", to: "db", label: "5432" },
    { from: "np", to: "cni", label: "watched", dashed: true, narrow: false },
  ],
  flow: [
    "<b>Open.</b> No policy: every Pod may reach every Pod.",
    { tag: "problem", html: "<b>Lateral.</b> A compromised Pod in another Namespace reaches the database." },
    "<b>Deny all.</b> podSelector {} with no rules isolates every Pod of the Namespace.",
    "<b>Allow db.</b> db accepts app=api on port 5432.",
    { tag: "fix", html: "<b>Allow api.</b> api accepts app=web; the attacker times out." },
    { tag: "problem", html: "<b>No DNS.</b> Default-deny egress drops the lookup to CoreDNS." },
    { tag: "fix", html: "<b>Allow DNS.</b> Egress rule for UDP and TCP 53 to kube-system, plus the real traffic." },
    { tag: "problem", html: "<b>The dash.</b> Two from items = OR: a whole Namespace gets in." },
    { tag: "fix", html: "<b>One item.</b> Both selectors in one item = AND." },
    { tag: "problem", html: "<b>No enforcer.</b> A CNI plugin without policy support ignores it all." },
    { tag: "fix", html: "<b>Enforced.</b> A capable plugin, and a timeout that proves it." },
  ],
});
