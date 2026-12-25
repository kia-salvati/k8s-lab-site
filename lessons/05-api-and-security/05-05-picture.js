/* 05-05 API groups, versions, deprecation and CRDs: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (in lesson 05-10) can load it too.
   The numbers are the steps of the scene "crd" in 05-05-api-groups-crds.html. */
K8sLab.onePicture.define("05-05", {
  title: "The API: groups, versions, and your own resources",
  label: "The Kubernetes API is divided into the core group under /api/v1 and named groups under /apis; versions move from alpha through beta to GA and old ones are removed; a CustomResourceDefinition adds a new group and resource that a custom controller acts on",
  page: "05-05-api-groups-crds.html", scene: "crd",
  legend: { spec: "desired state: manifests you apply", actual: "actual state: served and stored", controller: "controllers",
    plumbing: "plumbing: kubectl, the API server, etcd", fail: "failure: the API refuses" },
  root: { gap: 18, items: [
    { id: "kubectl", label: "kubectl", sub: "api-resources · api-versions · explain · apply -f crd.yml · get bk. Discovery (/api, /apis, /apis/GROUP/VERSION) tells it every path", kind: "plumbing", icon: "kubectl", n: [1, 2, 4], wrap: 96, narrow: { wrap: 40 } },
    { id: "cluster", label: "Cluster", sub: "the API server serves all of this; etcd stores each object in one storage version", gap: 40, cols: 1, items: [
      { id: "api", label: "The API (kube-apiserver)", sub: "GVR: /apis/GROUP/VERSION/RESOURCE · namespaced adds /namespaces/NS", kind: "plumbing", gap: 30, cols: 3, mid: { cols: 1 }, narrow: { cols: 1, gap: 22 }, items: [
        { id: "core", label: "Core group", sub: "/api/v1 · apiVersion: v1 · \"\" in RBAC · Pods, Services, Nodes, Secrets, Namespaces · no new resources", kind: "plumbing", icon: "table", wrap: 30 },
        { id: "named", label: "Named groups", sub: "/apis/apps/v1 · /apis/networking.k8s.io/v1 · /apis/batch/v1 · /apis/storage.k8s.io/v1 · all new resources. Old versions get removed", kind: "plumbing", icon: "table", n: [9, 10], wrap: 32 },
        { id: "custom", label: "Your group", sub: "/apis/nigelpoulton.com/v1/books · kind Book · short name bk · validated against the CRD's schema", kind: "actual", icon: "table", n: [3, 4, 5, 6], wrap: 30 },
      ] },
      { plain: true, gap: 44, narrow: { cols: 1, gap: 24 }, items: [
        { id: "crd", label: "CustomResourceDefinition", sub: "apiextensions.k8s.io/v1 · name = plural.group · scope Cluster | Namespaced · names · versions[]: served, storage, schema, subresources.status · additionalPrinterColumns", kind: "spec", icon: "doc", n: [2, 11], wrap: 44 },
        { id: "etcd", label: "etcd", sub: "the CRD and every Book. Delete the CRD = delete all Books", kind: "plumbing", icon: "etcd", n: [4, 7, 11], wrap: 28 },
        { id: "ctl", label: "Custom controller", sub: "watches books, acts, writes books/status: the operator pattern. Without it a Book is only a record", kind: "controller", icon: "loop", optional: true, n: [7, 8], wrap: 30 },
      ] },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { label: "Versions", wrap: 46, lines: [
        "alpha v1alpha1: off by default, may vanish in any release.",
        "beta v1beta1: deprecated within 3 releases, gone 3 releases later. New beta APIs are off by default (since 1.24).",
        "GA v1, v2: production; not removed within Kubernetes 1.x.",
      ] },
      { label: "What breaks", tone: "fail", wrap: 44, lines: [
        { n: 1, text: "A kind the API does not have: no matches for kind." },
        { n: 5, text: "A value against the schema: 422, … is invalid." },
        { n: 9, text: "A removed version (extensions/v1beta1 Ingress, gone since 1.22)." },
        "kubectl delete crd: every object of that kind is deleted.",
      ] },
      { label: "Fix and check", wrap: 42, lines: [
        { n: 6, text: "Match the schema, or change the schema in the CRD." },
        { n: 10, text: "kubectl api-resources | grep KIND; change apiVersion; check fields with kubectl explain." },
        "Before an upgrade: the Deprecated API Migration Guide.",
      ] },
    ] },
  ] },
  links: [
    { from: "kubectl", to: "cluster", label: "HTTPS" },
    { from: "crd", to: "etcd", label: "stored" },
  ],
  flow: [
    "<b>Unknown.</b> The API has no resource called books.",
    "<b>CRD.</b> Apply the CustomResourceDefinition.",
    "<b>New path.</b> /apis/nigelpoulton.com/v1/books is served.",
    "<b>Object.</b> A Book is validated and stored.",
    { tag: "problem", html: "<b>Invalid.</b> A value of the wrong type: 422." },
    { tag: "fix", html: "<b>Valid.</b> Match the schema." },
    "<b>Nothing.</b> Stored, and nothing happens.",
    "<b>Controller.</b> A custom controller watches and acts.",
    { tag: "problem", html: "<b>Removed.</b> A manifest with extensions/v1beta1." },
    { tag: "fix", html: "<b>Migrate.</b> networking.k8s.io/v1." },
    "<b>Clean up.</b> Deleting the CRD deletes its objects.",
  ],
});
