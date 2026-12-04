/* 05-10 Isolation, IAM and auditing: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Loaded by this lesson and by its own module cheat sheet.
   The numbers are the steps of the scene "audit" in 05-10-isolation-iam-audit.html. */
K8sLab.onePicture.define("05-10", {
  title: "Who gets in, what is recorded, how far apart",
  label: "An identity provider and a user outside a cluster; the API server with an audit policy writing an audit log that is shipped to a log store; a worker node where two teams' Pods share one kernel, with a sandboxed runtime as a stronger wall; and the isolation options from Namespaces to separate clusters",
  page: "05-10-isolation-iam-audit.html", scene: "audit",
  legend: { workload: "your workload: Pods of two teams", spec: "desired state: a policy, a RuntimeClass", actual: "actual state: a record, a boundary that holds",
    plumbing: "plumbing: identity provider, API server, kernel, log store", fail: "failure: no record, a broken boundary" },
  root: { gap: 18, items: [
    { plain: true, gap: 56, narrow: { cols: 1, gap: 30 }, items: [
      { id: "store", label: "Log store", sub: "central, secure · alerts: privileged Pod or exec by a human, access from the internet", kind: "actual", icon: "db", n: 5, wrap: 34, narrow: { wrap: 26 } },
      { id: "idp", label: "Identity provider (IAM)", sub: "who + groups · MFA · leaving the directory ends access. RBAC binds groups", kind: "plumbing", icon: "shield", n: 2, wrap: 34, narrow: { wrap: 26 } },
    ] },
    { id: "cluster", label: "Cluster", sub: "hostile tenants need their own clusters (hard multi-tenancy)", n: 10, gap: 52, narrow: { cols: 1, gap: 30 }, items: [
      { id: "cp", label: "Control plane", sub: "SSH only for break-glass", cols: 1, items: [
        { id: "api", label: "API server", sub: "--audit-policy-file + --audit-log-path. Off by default. First matching rule sets the level", kind: "plumbing", icon: "apiserver", n: [3, 4], wrap: 34, narrow: { wrap: 26 } },
        { id: "alog", label: "Audit log", sub: "None ⊂ Metadata ⊂ Request ⊂ RequestResponse · Secrets at Metadata, always", kind: "actual", icon: "doc", n: [4, 7], wrap: 34, narrow: { wrap: 26 } },
      ] },
      { id: "node", label: "Worker node", sub: "Namespaces = soft multi-tenancy: grouping, quotas, RBAC. Not a security boundary", n: 1, cols: 1, items: [
        { plain: true, cols: 2, narrow: { cols: 1 }, items: [
          { id: "ta", label: "Pod · team-a", kind: "workload", icon: "pod", wrap: 16 },
          { id: "tb", label: "Pod · team-b", sub: "runtimeClassName", kind: "workload", icon: "pod", n: 9, wrap: 16 },
        ] },
        { id: "sbx", label: "Sandbox (RuntimeClass)", sub: "gVisor: a user-space kernel · Kata: a small VM per Pod", kind: "spec", icon: "shield", optional: true, n: 9, wrap: 34, narrow: { wrap: 26 } },
        { id: "kernel", label: "Host kernel", sub: "one for every Pod on the node · or ring-fence nodes with labels + taints", kind: "plumbing", icon: "node", n: 8, wrap: 34, narrow: { wrap: 26 } },
      ] },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { label: "What breaks", tone: "fail", wrap: 46, lines: [
        { n: 3, text: "No audit policy: a Secret was read and nobody can say by whom." },
        { n: 6, text: "RequestResponse for everything: Secret values in the log." },
        { n: 8, text: "A hostile tenant + a kernel bug: Namespaces do not help." },
        "The catch-all rule first: no later rule is reached.",
        "A leaver with a client certificate: it cannot be revoked.",
      ] },
      { label: "Controls", wrap: 46, lines: [
        { n: 4, text: "An audit policy and a log path." },
        { n: 5, text: "Ship events off the node; alert." },
        { n: 7, text: "The right level per rule; noise at None." },
        { n: 9, text: "A sandboxed RuntimeClass or dedicated nodes." },
        { n: 10, text: "Separate clusters for real hostility." },
      ] },
      { label: "Remember", wrap: 40, lines: [
        "Assume a breach: notice it, and build a timeline nobody can deny.",
        "CIS benchmark + kube-bench; keep logs of dead Pods; log SSH.",
        "Overlay hides Pod IPs from firewalls; BGP does not.",
        "Migrate: crawl, walk, run. CVE-2019-5736: scan, non-root, SELinux.",
      ] },
    ] },
  ] },
  links: [
    { from: "api", to: "alog", label: "one line per request" },
    { from: "tb", to: "sbx", label: "syscalls", narrow: { label: "" } },
    { from: "sbx", to: "kernel", label: "few" },
    { from: "cp", to: "node", narrow: false },
  ],
  flow: [
    "<b>Map.</b> Two teams' Pods share one node and one kernel.",
    "<b>Identity.</b> The identity provider says who; RBAC binds groups.",
    { tag: "problem", html: "<b>No record.</b> Without an audit policy nothing is logged." },
    { tag: "fix", html: "<b>Policy.</b> A policy file and a log path: one line per request." },
    "<b>Ship.</b> Events leave the node; alerts fire.",
    { tag: "problem", html: "<b>Too much.</b> RequestResponse writes Secrets into the log." },
    { tag: "fix", html: "<b>Levels.</b> Metadata for Secrets, bodies only where needed." },
    { tag: "problem", html: "<b>Escape.</b> A hostile tenant breaks out through the shared kernel." },
    { tag: "fix", html: "<b>Sandbox.</b> A RuntimeClass with its own kernel, or dedicated nodes." },
    "<b>Hard.</b> Truly hostile tenants get separate clusters.",
  ],
});
