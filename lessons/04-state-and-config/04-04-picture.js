/* 04-04 Secrets: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (in lesson 04-06) can load it too.
   The numbers are the steps of the scene "secret" in 04-04-secrets.html. */
K8sLab.onePicture.define("04-04", {
  title: "A Secret's value, stop by stop",
  label: "A Secret's value in the YAML file as base64, in etcd unencrypted by default, sent over TLS to one node, held in a tmpfs, and read as plain text by the container; with the two leaks: Git and an etcd backup",
  page: "04-04-secrets.html", scene: "secret",
  legend: { spec: "desired configuration: the Secret object", actual: "actual state: what the app reads", workload: "your workload: the Pod",
    plumbing: "plumbing: kubectl, API server, etcd, kubelet, Git", fail: "failure: a leak" },
  root: { gap: 18, items: [
    { plain: true, gap: 56, narrow: { cols: 1, gap: 30 }, items: [
      { id: "yaml", label: "tkb-secret.yml", sub: "data: password: UGFzc3dvcmQxMjM= · base64 = an encoding, NO key · stringData = plain text in, base64 stored", kind: "spec", icon: "secret", n: 1, wrap: 40 },
      { id: "git", label: "Git", sub: "keeps every version forever. Holds a reference or an encrypted form, never the value", kind: "plumbing", icon: "doc", optional: true, n: [7, 8], wrap: 32 },
    ] },
    { id: "cluster", label: "Cluster", sub: "every connection is TLS; the object itself is not encrypted", gap: 52, narrow: { cols: 1, gap: 30 }, items: [
      { id: "cp", label: "Control plane", cols: 1, items: [
        { id: "api", label: "API server", sub: "RBAC: get / list / watch secrets = read the values. Creating Pods in the Namespace = the same", kind: "plumbing", icon: "apiserver", n: [1, 4], wrap: 34 },
        { id: "etcd", label: "etcd", sub: "default: NOT encrypted. EncryptionConfiguration (KMS v2) encrypts before writing", kind: "plumbing", icon: "etcd", n: [2, 10], wrap: 34 },
      ] },
      { id: "node", label: "Worker node 1", sub: "the only node that gets the Secret", n: [3, 4], cols: 1, items: [
        { id: "vol", label: "tmpfs volume", sub: "in memory, never on disk · decoded · mounted read-only · gone with the Pod", kind: "actual", icon: "memory", n: [5, 11], wrap: 32 },
        { id: "ctr", label: "Container secret-ctr", sub: "/etc/tkb/password = Password123: plain text, always", kind: "workload", icon: "container", n: 6, wrap: 32 },
      ] },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { label: "What breaks", tone: "fail", wrap: 46, lines: [
        { n: 7, text: "The manifest in Git: base64 -d gives the password to anyone, forever." },
        { n: 9, text: "An etcd backup, or a wide RBAC rule: every Secret readable." },
        "echo without -n: a trailing newline, 12 bytes, a failed login.",
        "Plain text under data: illegal base64. A missing Secret: ContainerCreating.",
      ] },
      { label: "Make it safe", wrap: 46, lines: [
        { n: 8, text: "Leaked? Rotate first. Then keep values out of Git: External Secrets, Sealed Secrets, SOPS." },
        { n: 10, text: "Encryption at rest + least-privilege RBAC." },
        "Mount only into the containers that need it; prefer files to env.",
        "An external store (Vault, a cloud secret manager) for rotation and audit.",
      ] },
      { label: "Remember", wrap: 40, lines: [
        "Secret = ConfigMap for sensitive data; same env / command / volume.",
        "Types: Opaque · kubernetes.io/tls · dockerconfigjson …",
        "describe shows sizes; get -o yaml shows values.",
      ] },
    ] },
  ] },
  links: [
    { from: "yaml", to: "git", label: "git push", dashed: true },
    { from: "api", to: "etcd", label: "stores" },
    { from: "vol", to: "ctr", label: "/etc/tkb" },
    { from: "cp", to: "node", label: "TLS", narrow: { label: "" } },
  ],
  flow: [
    "<b>Create.</b> The Secret is applied: base64 values, over HTTPS.",
    "<b>Stored.</b> In etcd, not encrypted by default.",
    "<b>Schedule.</b> A Pod that names the Secret gets a node.",
    "<b>Send.</b> Only that node's kubelet receives it, over TLS.",
    "<b>Mount.</b> Decoded into a tmpfs, mounted read-only.",
    "<b>Read.</b> The app reads plain text.",
    { tag: "problem", html: "<b>In Git.</b> The manifest is pushed: readable forever." },
    { tag: "fix", html: "<b>Rotate.</b> New password; Git holds a reference only." },
    { tag: "problem", html: "<b>At rest.</b> A backup or a wide RBAC rule exposes all." },
    { tag: "fix", html: "<b>Encrypt.</b> Encryption at rest, least-privilege RBAC." },
    "<b>Pod gone.</b> The node's copy is removed; the Secret stays.",
  ],
});
