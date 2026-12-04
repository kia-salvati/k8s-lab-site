/* 05-07 Information disclosure and denial of service: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (in lesson 05-10) can load it too.
   The numbers are the steps of the scene "leak" in 05-07-stride-disclosure-dos.html. */
K8sLab.onePicture.define("05-07", {
  title: "Who can read it, who can use it up",
  label: "An attacker and a key service outside a cluster; etcd and the API server with encryption at rest and API fairness; a worker node with limits, a PID cap and a quota; Pods fenced by NetworkPolicy; and the controls against information disclosure and denial of service",
  page: "05-07-stride-disclosure-dos.html", scene: "leak",
  legend: { workload: "your workload: Pods", spec: "desired state: a limit, a quota, a policy", actual: "actual state: what holds",
    plumbing: "plumbing: API server, etcd, node, key service, attacker", fail: "failure: an attack that works" },
  root: { gap: 18, items: [
    { plain: true, gap: 56, narrow: { cols: 1, gap: 30 }, items: [
      { id: "kms", label: "Key service (KMS / HSM)", sub: "holds the KEK, which wraps the DEK. Never in the cluster", kind: "plumbing", icon: "secret", n: 3, wrap: 32, narrow: { wrap: 26 } },
      { id: "atk", label: "Attacker", sub: "node access · a compromised Pod · a stolen token", kind: "plumbing", icon: "user", n: [2, 4, 6, 8], wrap: 30, narrow: { wrap: 26 } },
    ] },
    { id: "cluster", label: "Cluster", sub: "replicas of everything across availability zones", n: 1, gap: 52, narrow: { cols: 1, gap: 30 }, items: [
      { id: "cp", label: "Control plane", sub: "limit + audit who can log in here", cols: 1, items: [
        { id: "api", label: "API server", sub: "encrypts Secrets before writing (KMS v2) · Priority and Fairness: one flow cannot starve the rest · authorization: Node,RBAC", kind: "plumbing", icon: "apiserver", n: [3, 9], wrap: 34, narrow: { wrap: 26 } },
        { id: "etcd", label: "etcd", sub: "holds everything. Unencrypted by default · 3 or 5 members, isolated, monitored, fast disks", kind: "plumbing", icon: "etcd", n: [2, 10], wrap: 34, narrow: { wrap: 26 } },
      ] },
      { id: "node", label: "Worker node", sub: "kubelet: podPidsLimit (per Pod, node-wide)", n: 7, cols: 1, items: [
        { id: "ns", label: "Namespace", sub: "ResourceQuota: spec.hard pods \"100\", count/…, sums of CPU + memory · LimitRange: defaults + max", kind: "spec", n: 7, wrap: 34, narrow: { wrap: 26 } },
        { id: "pods", label: "Pods", sub: "resources.limits · NetworkPolicy: default deny, then allow web → db · least-privilege RBAC", kind: "workload", icon: "pod", n: 5, wrap: 34, narrow: { wrap: 26 } },
      ] },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { label: "What breaks", tone: "fail", wrap: 46, lines: [
        { n: 2, text: "etcd read from its node: every Secret, no API request." },
        { n: 4, text: "A flat Pod network + list secrets: one Pod in, data out." },
        { n: 6, text: "A fork bomb without limits: the node has no PIDs left." },
        { n: 8, text: "An API flood: heartbeats and leases time out." },
        "A Deployment over quota: 2/3, FailedCreate, no loud error.",
      ] },
      { label: "Controls", wrap: 46, lines: [
        { n: 3, text: "Encryption at rest, KEK outside the cluster." },
        { n: 5, text: "NetworkPolicy + least-privilege RBAC." },
        { n: 7, text: "Limits, podPidsLimit, ResourceQuota, LimitRange." },
        { n: 9, text: "API Priority and Fairness, HA, not on the internet." },
        { n: 10, text: "etcd: 3 or 5 members, isolated, monitored." },
      ] },
      { label: "Remember", wrap: 40, lines: [
        "I = someone reads it. D = someone makes it unavailable.",
        "Quota rule: used + requested ≤ hard, at admission only.",
        "Apps: NetworkPolicy → authentication → authorization, and limits.",
        "E starts at the API: RBAC, Webhook, Node authorizers.",
      ] },
    ] },
  ] },
  links: [
    { from: "api", to: "etcd", label: "ciphertext" },
    { from: "cp", to: "node", label: "TLS", narrow: { label: "" } },
  ],
  flow: [
    "<b>Map.</b> etcd holds everything; nodes and the API server are shared.",
    { tag: "problem", html: "<b>Read etcd.</b> Node access bypasses every API gate." },
    { tag: "fix", html: "<b>Encrypt.</b> At rest, with the key in an external key service." },
    { tag: "problem", html: "<b>Lateral.</b> A compromised Pod reaches the database and lists Secrets." },
    { tag: "fix", html: "<b>Fence.</b> NetworkPolicy and least-privilege RBAC." },
    { tag: "problem", html: "<b>Starve.</b> One Pod uses up the node." },
    { tag: "fix", html: "<b>Limits.</b> Limits, a PID cap and a quota." },
    { tag: "problem", html: "<b>Flood.</b> The API server drowns in one client's requests." },
    { tag: "fix", html: "<b>Fairness.</b> API Priority and Fairness serves everyone else." },
    "<b>etcd HA.</b> 3 or 5 members, isolated and monitored.",
  ],
});
