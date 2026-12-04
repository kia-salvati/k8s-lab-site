/* 05-06 STRIDE (spoofing, tampering, repudiation): the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (in lesson 05-10) can load it too.
   The numbers are the steps of the scene "stride" in 05-06-stride-spoofing-tampering.html. */
K8sLab.onePicture.define("05-06", {
  title: "STRIDE: six questions, and the first three answered",
  label: "The six STRIDE letters with the property each attacks; an attacker outside a cluster; the API server and etcd; a worker node with kubelet, audit agent and a Pod; a secure log store; and the controls against spoofing, tampering and repudiation",
  page: "05-06-stride-spoofing-tampering.html", scene: "stride",
  legend: { workload: "your workload: the Pod", spec: "desired state: a security setting", actual: "actual state: a record that exists",
    plumbing: "plumbing: API server, etcd, kubelet, agent, store, attacker", fail: "failure: an attack that works" },
  root: { gap: 18, items: [
    { label: "STRIDE: ask all six of every box and arrow", n: 1, cols: 3, narrow: { cols: 2 }, items: [
      { label: "S · Spoofing", sub: "pretend to be someone · authenticity", kind: "spec", wrap: 30, narrow: { wrap: 15 } },
      { label: "T · Tampering", sub: "change something · integrity", kind: "spec", wrap: 30, narrow: { wrap: 15 } },
      { label: "R · Repudiation", sub: "deny it · accountability", kind: "spec", wrap: 30, narrow: { wrap: 15 } },
      { label: "I · Disclosure", sub: "information disclosure: read it · confidentiality · 05-07", wrap: 30, narrow: { wrap: 15 } },
      { label: "D · Denial", sub: "denial of service: make it unavailable · 05-07", wrap: 30, narrow: { wrap: 15 } },
      { label: "E · Elevation", sub: "elevation of privilege: more rights than given · 05-08", wrap: 30, narrow: { wrap: 15 } },
    ] },
    { plain: true, gap: 56, narrow: { cols: 1, gap: 30 }, items: [
      { id: "atk", label: "Attacker", sub: "a stolen token, a writable container, root on a node", kind: "plumbing", icon: "user", n: [2, 4, 6], wrap: 30 },
      { id: "store", label: "Secure log store", sub: "central, not editable by cluster admins: else the logs can be repudiated", kind: "actual", icon: "db", n: [7, 9], wrap: 34, narrow: { wrap: 26 } },
    ] },
    { id: "cluster", label: "Cluster", sub: "every component proves its identity with a certificate from the cluster CA (mTLS): protect the CA key, approve CSRs carefully", gap: 52, narrow: { cols: 1, gap: 30 }, items: [
      { id: "cp", label: "Control plane", cols: 1, items: [
        { id: "api", label: "API server", sub: "audit policy on: one event per request (what, when, who, where). Off by default", kind: "plumbing", icon: "apiserver", n: [8, 9], wrap: 34, narrow: { wrap: 26 } },
        { id: "etcd", label: "etcd", sub: "tamper target no. 1: only the API server may reach it", kind: "plumbing", icon: "etcd", wrap: 34, narrow: { wrap: 26 } },
      ] },
      { id: "node", label: "Worker node", sub: "binaries + config files: tamper targets at rest", cols: 1, items: [
        { id: "agent", label: "Audit agent (DaemonSet)", sub: "auditctl -w PATH -p wxa -k KEY: makes changes evident, ships logs", kind: "plumbing", icon: "search", n: 7, wrap: 34, narrow: { wrap: 26 } },
        { id: "pod", label: "Pod", sub: "automountServiceAccountToken: false · or a token with expirationSeconds + audience", kind: "workload", n: 3, items: [
          { id: "ctr", label: "Container", sub: "readOnlyRootFilesystem: true in the container's securityContext + emptyDir for write paths", kind: "workload", icon: "container", n: 5, wrap: 34, narrow: { wrap: 20 } },
        ] },
      ] },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { label: "What breaks", tone: "fail", wrap: 46, lines: [
        { n: 2, text: "Spoofing: the default token is read from the container and used from outside." },
        { n: 4, text: "Tampering: a web shell is written into the running container." },
        { n: 6, text: "Tampering at rest: a config file or binary on the node is changed, unseen." },
        { n: 8, text: "Repudiation: no audit log, a shared admin file: nobody can be named." },
        "The book's readonly-test YAML: unknown fields, rejected. Read-only root without emptyDir: CrashLoopBackOff.",
      ] },
      { label: "Controls", wrap: 46, lines: [
        { n: 3, text: "No token, or short-lived + audience-bound; tokens are bound to the Pod." },
        { n: 5, text: "Read-only root filesystem per container." },
        { n: 7, text: "File audit on nodes, checksums, few people with node access." },
        { n: 9, text: "API audit events + personal identities + a store you trust." },
      ] },
      { label: "Remember", wrap: 40, lines: [
        "Threats chain: S → T → E. Break any link.",
        "Prevent where you can; make evident where you cannot.",
        "No model covers every threat.",
      ] },
    ] },
  ] },
  links: [
    { from: "api", to: "etcd", label: "mTLS" },
    { from: "cp", to: "node", label: "mTLS", narrow: { label: "" } },
    { from: "agent", to: "pod", arrow: false, dashed: true },
  ],
  flow: [
    "<b>Map.</b> Draw components, identities and connections.",
    { tag: "problem", html: "<b>Spoof.</b> A stolen ServiceAccount token works from anywhere." },
    { tag: "fix", html: "<b>No token.</b> Do not mount it; or short-lived with an audience." },
    { tag: "problem", html: "<b>Tamper.</b> The running app's files are rewritten." },
    { tag: "fix", html: "<b>Read-only.</b> A read-only root filesystem refuses the write." },
    { tag: "problem", html: "<b>Node.</b> A file on the node is changed and nobody sees it." },
    { tag: "fix", html: "<b>Evident.</b> A file audit daemon records and ships every change." },
    { tag: "problem", html: "<b>Deny.</b> No audit log: \"it wasn't me\"." },
    { tag: "fix", html: "<b>Record.</b> Audit events with personal identities, in a secure store." },
  ],
});
