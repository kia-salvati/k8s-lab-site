/* 05-03 Admission control: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (in lesson 05-10) can load it too.
   The numbers are the steps of the scene "admit" in 05-03-admission-control.html. */
K8sLab.onePicture.define("05-03", {
  title: "Admission: mutate, check, validate, store",
  label: "A write request that passed authentication and authorization goes through built-in mutating plugins, mutating policies and webhooks, schema validation and validating admission before it is stored in etcd; reads skip admission; a webhook Pod that does not answer blocks writes",
  page: "05-03-admission-control.html", scene: "admit",
  legend: { spec: "desired state: the object you send", controller: "changes the object: mutating admission", actual: "actual state: accepted and stored",
    workload: "your workload: a webhook Pod", plumbing: "plumbing: the other gates, etcd", fail: "failure: refused, or no answer" },
  root: { gap: 18, items: [
    { plain: true, gap: 40, narrow: { cols: 1, gap: 24 }, items: [
      { id: "read", label: "A read: get, list, watch", sub: "stops after authorization. Admission never sees it", kind: "plumbing", icon: "search", wrap: 34 },
      { id: "req", label: "A write: create, update, delete", sub: "the object as you sent it: Deployment hive, no env label", kind: "spec", icon: "doc", n: 1, wrap: 34 },
    ] },
    { id: "cluster", label: "Cluster", sub: "any rejection ends the request: all must approve", gap: 44, narrow: { cols: 1, gap: 26 }, items: [
      { id: "api", label: "API server (kube-apiserver)", sub: "after authentication and authorization", kind: "plumbing", cols: 2, gap: 34, narrow: { cols: 1, gap: 22 }, flex: 3, items: [
        { id: "mutb", label: "Mutating: built-in plugins", sub: "ServiceAccount, LimitRanger, DefaultStorageClass, DefaultTolerationSeconds … (AlwaysPullImages: off by default)", kind: "controller", icon: "knobs", n: 2, wrap: 36 },
        { id: "mutp", label: "Mutating: yours", sub: "MutatingAdmissionPolicy (CEL, stable 1.36) · mutating webhooks. May change the object: + env=prod", kind: "controller", icon: "knobs", n: 3, wrap: 36 },
        { id: "schema", label: "Schema validation", sub: "the mutated object must be valid for its kind", kind: "plumbing", icon: "doc", n: 4, wrap: 36 },
        { id: "val", label: "Validating", sub: "ResourceQuota, PodSecurity, NodeRestriction · ValidatingAdmissionPolicy (CEL, stable 1.30) · validating webhooks. Accept or reject only", kind: "plumbing", icon: "search", n: [5, 7, 8], wrap: 38 },
      ] },
      { plain: true, cols: 1, gap: 30, items: [
        { id: "etcd", label: "etcd", sub: "what is stored may differ from what you sent", kind: "actual", icon: "etcd", n: 6, wrap: 24 },
        { id: "hook", label: "Webhook Pod", sub: "your service, called over HTTPS. failurePolicy default: Fail · timeout default 10 s", kind: "workload", icon: "pod", optional: true, n: [9, 10], wrap: 26 },
      ] },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { label: "What breaks", tone: "fail", wrap: 46, lines: [
        { n: 7, text: "No mutation, only validation: the request is denied; the message names the policy." },
        { n: 9, text: "A webhook that matches its own Pods, failurePolicy Fail: it cannot restart, and no Pod in the cluster can be created." },
        "Pods refused at admission show up as FailedCreate events on the ReplicaSet, not in your terminal.",
      ] },
      { label: "Fix and check", wrap: 44, lines: [
        { n: 8, text: "Comply with the policy; test with kubectl apply --dry-run=server." },
        { n: 10, text: "Delete the webhook configuration; re-add it with a namespaceSelector and a short timeout, or use a policy." },
        "kubectl describe pod kube-apiserver-<node> -n kube-system | grep admission",
      ] },
      { label: "Remember", wrap: 42, lines: [
        "Mutating first, validating last; schema check in between.",
        "A policy needs a binding. validationActions: Deny, Warn, Audit.",
        "A new policy does not touch objects that already exist.",
        "Pod Security Admission = a built-in validating plugin (lesson 05-08).",
      ] },
    ] },
  ] },
  links: [
    { from: "req", to: "api", label: "after authZ" },
    { from: "mutb", to: "mutp" },
    { from: "schema", to: "val" },
    { from: "api", to: "etcd", label: "write", narrow: { label: "" } },
  ],
  flow: [
    "<b>Arrive.</b> A write that was authenticated and authorized.",
    "<b>Built-in.</b> The built-in mutating plugins fill in defaults.",
    "<b>Policy.</b> Your mutating policy adds env=prod.",
    "<b>Schema.</b> The mutated object is checked against its schema.",
    "<b>Validate.</b> Every validating controller must approve.",
    "<b>Stored.</b> Written to etcd, label included.",
    { tag: "problem", html: "<b>Refused.</b> Only the validating policy exists: denied." },
    { tag: "fix", html: "<b>Comply.</b> Add the label; test with a server dry run." },
    { tag: "problem", html: "<b>Deadlock.</b> A webhook blocks its own Pod, and all others." },
    { tag: "fix", html: "<b>Unlock.</b> Delete the configuration; scope it." },
  ],
});
