/* 05-02 Authorization with RBAC: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (in lesson 05-10) can load it too.
   The numbers are the steps of the scene "rbac" in 05-02-rbac.html. */
K8sLab.onePicture.define("05-02", {
  title: "RBAC: subject → binding → role → rules",
  label: "A user reaches resources through a RoleBinding and a Role in one Namespace, or through a ClusterRoleBinding and a ClusterRole in the whole cluster; a rule matches on verb, API group and resource; there are only allow rules",
  page: "05-02-rbac.html", scene: "rbac",
  legend: { spec: "desired configuration: roles and bindings", actual: "actual state: allowed", workload: "your workload: the resources a rule opens",
    plumbing: "plumbing: kubectl, the authorizer", fail: "failure: refused, or too wide" },
  root: { gap: 18, items: [
    { plain: true, gap: 44, narrow: { cols: 1, gap: 24 }, items: [
      { id: "subject", label: "Subject", sub: "User or Group: strings from authentication (certificate CN / O, OIDC claims) · ServiceAccount: system:serviceaccount:<ns>:<name>", kind: "plumbing", icon: "user", n: 1, wrap: 46 },
      { id: "authz", label: "API server: authorizer", sub: "asked for every request: user, verb, apiGroup, resource, Namespace · modes: Node, RBAC (Webhook) · no rule matches = 403", kind: "plumbing", icon: "apiserver", n: [1, 2, 4], wrap: 46 },
    ] },
    { id: "cluster", label: "Cluster", sub: "allow rules only: permissions add up, nothing subtracts", gap: 40, cols: 1, items: [
      { id: "ns", label: "Namespace shield", sub: "grants only here", gap: 48, narrow: { cols: 1, gap: 26 }, items: [
        { id: "rb", label: "RoleBinding", sub: "subjects: sky · roleRef: a Role, or a ClusterRole (immutable)", kind: "spec", icon: "doc", n: [2, 5, 6], wrap: 30 },
        { id: "role", label: "Role", sub: "rules: verbs [get watch list] · apiGroups [apps] · resources [deployments]", kind: "spec", icon: "table", n: 3, wrap: 32 },
        { id: "dep", label: "Deployments in shield", sub: "GET /apis/apps/v1/namespaces/shield/deployments = 200", kind: "workload", icon: "deployment", n: [3, 4], wrap: 30 },
      ] },
      { id: "wide", label: "Cluster-wide (no Namespace)", sub: "the binding decides the reach, not the role", gap: 48, narrow: { cols: 1, gap: 26 }, items: [
        { id: "crb", label: "ClusterRoleBinding", sub: "kubeadm:cluster-admins → group kubeadm:cluster-admins. Grants in ALL Namespaces", kind: "spec", icon: "doc", n: [8, 9], wrap: 34 },
        { id: "crole", label: "ClusterRole", sub: "read-deployments: define once, bind per Namespace · cluster-admin: *.* [*] · admin, edit, view · aggregated by label", kind: "spec", icon: "table", n: [7, 8], wrap: 40 },
      ] },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { label: "What breaks", tone: "fail", wrap: 46, lines: [
        { n: 5, text: "Subject \"Sky\" for the user sky: exact strings, so 403." },
        { n: 9, text: "cluster-admin bound \"to make it work\": every Secret, every Namespace." },
        "apiGroups [\"\"] for a Deployment, a singular resource name, a missing subresource: the rule matches nothing, silently.",
        "Changing roleRef: refused. Delete the binding, create a new one.",
      ] },
      { label: "Fix and check", wrap: 44, lines: [
        { n: 6, text: "The subject = the authenticated name, exactly." },
        { n: 10, text: "Delete the wide binding; grant what the 403 named." },
        "kubectl auth can-i VERB RESOURCE -n NS --as USER",
        "kubectl auth can-i --list --as USER",
      ] },
      { label: "Remember", wrap: 42, lines: [
        "verbs: get list watch create update patch delete = GET, POST, PUT, PATCH, DELETE.",
        "\"\" = the core API group.",
        "list secrets, create pods, pods/exec, impersonate, * = far more power than they look.",
        "system:masters bypasses RBAC.",
      ] },
    ] },
  ] },
  links: [
    { from: "subject", to: "authz", label: "asks" },
    { from: "rb", to: "role", label: "roleRef" },
    { from: "role", to: "dep", label: "allows" },
    { from: "crb", to: "crole", label: "roleRef" },
  ],
  flow: [
    "<b>Ask.</b> An authenticated request: user, verb, group, resource, Namespace.",
    "<b>Bindings.</b> RBAC finds the bindings that name the user or his groups.",
    "<b>Rules.</b> One rule of the bound role must match completely.",
    "<b>Allowed.</b> 200 OK. Anything without a rule: 403.",
    { tag: "problem", html: "<b>Typo.</b> The subject does not match the name exactly: 403." },
    { tag: "fix", html: "<b>Rename.</b> The exact authenticated name." },
    "<b>Reuse.</b> One ClusterRole, a RoleBinding per Namespace.",
    "<b>Admin.</b> Certificate group → ClusterRoleBinding → cluster-admin.",
    { tag: "problem", html: "<b>Too wide.</b> cluster-admin handed out to end a 403." },
    { tag: "fix", html: "<b>Narrow.</b> Delete it; grant the one rule needed." },
  ],
});
