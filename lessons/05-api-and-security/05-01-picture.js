/* 05-01 Following an API request: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (in lesson 05-10) can load it too.
   The numbers are the steps of the scene "request" in 05-01-api-request-authn.html. */
K8sLab.onePicture.define("05-01", {
  title: "One API request, gate by gate",
  label: "A request from kubectl passes TLS, authentication, authorization, mutating admission, schema validation and validating admission inside the API server before it is written to etcd; with the credentials that prove identity and the three refusals 401, 403 and a failed webhook",
  page: "05-01-api-request-authn.html", scene: "request",
  legend: { spec: "desired state: the request", actual: "actual state: accepted and stored", workload: "your workload: Pods",
    controller: "changes the object: mutating admission", plumbing: "plumbing: kubectl, the API server's gates, etcd", fail: "failure: a gate says no" },
  root: { gap: 18, items: [
    { plain: true, gap: 40, narrow: { cols: 1, gap: 24 }, items: [
      { id: "who", label: "Who can be a user", sub: "people: certificate CN / O, or OIDC claims · Pods: ServiceAccount token (refreshed hourly, bound to the Pod) · nothing sent: system:anonymous", icon: "user", wrap: 44 },
      { id: "kubectl", label: "kubectl + kubeconfig", sub: "cluster: server URL + CA · user: client certificate, token or exec plugin · context = cluster + user", kind: "plumbing", icon: "kubectl", n: 1, wrap: 44 },
      { id: "req", label: "The request", sub: "POST /apis/apps/v1/namespaces/terran/deployments + credentials", kind: "spec", icon: "doc", n: 1, wrap: 38 },
    ] },
    { id: "cluster", label: "Cluster", sub: "every client passes the same gates in the same order", gap: 44, narrow: { cols: 1, gap: 26 }, items: [
      { id: "api", label: "API server (kube-apiserver)", sub: "writes pass all six; reads stop after authorization", kind: "plumbing", cols: 3, gap: 30, mid: { cols: 2 }, narrow: { cols: 1, gap: 22 }, flex: 3, items: [
        { id: "tls", label: "TLS", sub: "server verified with the CA; traffic encrypted", kind: "plumbing", icon: "shield", n: 2, wrap: 24 },
        { id: "authn", label: "Authentication", sub: "who are you? first authenticator that accepts · else 401", kind: "plumbing", icon: "user", n: [3, 9, 10], wrap: 26 },
        { id: "authz", label: "Authorization", sub: "may you? RBAC allow rules · else 403", kind: "plumbing", icon: "table", n: [4, 11, 12], wrap: 24 },
        { id: "mut", label: "Mutating admission", sub: "may change the object: defaults, labels, sidecars", kind: "controller", icon: "knobs", n: 5, wrap: 26 },
        { id: "schema", label: "Schema validation", sub: "a valid object of its kind?", kind: "plumbing", icon: "doc", n: 6, wrap: 24 },
        { id: "val", label: "Validating admission", sub: "policy: all must approve", kind: "plumbing", icon: "search", n: [7, 13, 14], wrap: 24 },
      ] },
      { plain: true, cols: 1, gap: 30, items: [
        { id: "etcd", label: "etcd", sub: "written last: 201 Created", kind: "actual", icon: "etcd", n: 8, wrap: 22 },
        { id: "hook", label: "Policy webhook", sub: "a Pod; down + failurePolicy Fail = writes blocked", kind: "workload", icon: "pod", optional: true, n: [13, 14], wrap: 24 },
      ] },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { label: "What breaks", tone: "fail", wrap: 46, lines: [
        { n: 9, text: "Expired or unknown certificate, bad token: 401 Unauthorized." },
        { n: 11, text: "Known user, no RBAC rule: 403 Forbidden." },
        { n: 13, text: "Admission webhook down, failurePolicy Fail: every matching write fails." },
        "Wrong CA in the kubeconfig: x509 unknown authority, no HTTP code.",
      ] },
      { label: "Fix", wrap: 44, lines: [
        { n: 10, text: "Renew the credential: kubeadm certs renew, kind export kubeconfig, log in again." },
        { n: 12, text: "Role + RoleBinding; test with kubectl auth can-i." },
        { n: 14, text: "Restore the webhook; replicas, short timeout, namespaceSelector; or an in-process policy." },
      ] },
      { label: "Remember", wrap: 42, lines: [
        "No user objects: identity = a string in a trusted credential.",
        "kubeadm / kind admin: CN kubernetes-admin, O kubeadm:cluster-admins.",
        "system:masters bypasses authorization: break-glass only.",
        "kubectl auth whoami = who the cluster thinks you are.",
      ] },
    ] },
  ] },
  links: [
    { from: "kubectl", to: "req", label: "builds" },
    { from: "req", to: "api", label: "HTTPS" },
    { from: "tls", to: "authn" },
    { from: "authn", to: "authz" },
    { from: "mut", to: "schema" },
    { from: "schema", to: "val" },
    { from: "api", to: "etcd", label: "write", narrow: { label: "" } },
  ],
  flow: [
    "<b>Send.</b> kubectl builds one HTTP request from the YAML and the kubeconfig.",
    "<b>TLS.</b> The server is verified; the connection is encrypted.",
    "<b>AuthN.</b> The certificate names the user and groups.",
    "<b>AuthZ.</b> RBAC finds a rule that allows it.",
    "<b>Mutate.</b> Mutating admission may change the object.",
    "<b>Schema.</b> The object is checked against its schema.",
    "<b>Validate.</b> Validating admission approves or rejects.",
    "<b>Stored.</b> Written to etcd; 201 Created.",
    { tag: "problem", html: "<b>401.</b> An expired certificate: not authenticated." },
    { tag: "fix", html: "<b>Renew.</b> A valid credential." },
    { tag: "problem", html: "<b>403.</b> Authenticated, but no rule allows it." },
    { tag: "fix", html: "<b>Grant.</b> A Role and a RoleBinding." },
    { tag: "problem", html: "<b>Webhook.</b> A policy webhook is down: writes fail." },
    { tag: "fix", html: "<b>Restore.</b> Bring it back; limit what it can block." },
  ],
});
