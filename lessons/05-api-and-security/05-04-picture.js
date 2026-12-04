/* 05-04 The API server: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (in lesson 05-10) can load it too.
   The numbers are the steps of the scene "rest" in 05-04-api-server-rest.html. */
K8sLab.onePicture.define("05-04", {
  title: "The API server: a verb, a path, JSON",
  label: "kubectl and curl through kubectl proxy send HTTP requests, a method and a path with JSON, to the API server, which stores objects in etcd and streams changes to watchers such as the namespace controller",
  page: "05-04-api-server-rest.html", scene: "rest",
  legend: { spec: "desired state: a request body", actual: "actual state: stored and answered", controller: "controllers: they watch and act",
    plumbing: "plumbing: kubectl, curl, the proxy, the API server, etcd", fail: "failure: a refused request" },
  root: { gap: 18, items: [
    { plain: true, gap: 40, narrow: { cols: 1, gap: 24 }, items: [
      { id: "kubectl", label: "kubectl", sub: "a command = a verb + a path. -v=6 prints them; get --raw PATH sends one", kind: "plumbing", icon: "kubectl", n: [1, 2, 8], wrap: 34 },
      { id: "curl", label: "curl → kubectl proxy", sub: "kubectl proxy --port 9000 &: the API on localhost, your credentials added. curl -X POST -H \"Content-Type: application/json\" --data-binary @ns.json", kind: "plumbing", icon: "proxy", n: [3, 4, 5], wrap: 50 },
    ] },
    { id: "cluster", label: "Cluster", sub: "all communication goes through the API server", gap: 48, narrow: { cols: 1, gap: 26 }, items: [
      { id: "api", label: "API server (kube-apiserver)", sub: "RESTful HTTPS, port 443 / 6443 · TLS, authN, authZ, admission for everyone · JSON on the wire (Content-Type = the body, Accept = the answer)", kind: "plumbing", icon: "apiserver", n: [2, 5, 7, 10], wrap: 36 },
      { id: "etcd", label: "etcd", sub: "objects serialized · each write = a new resourceVersion", kind: "actual", icon: "etcd", n: [5, 9], wrap: 24 },
      { id: "ctl", label: "Watchers", sub: "kubelets, controllers, kubectl get -w: GET …?watch=1&resourceVersion=N → ADDED · MODIFIED · DELETED. Finalizers hold a deleted object until its controller has cleaned up", kind: "controller", icon: "loop", n: [6, 9], wrap: 34 },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { label: "Paths and verbs", wrap: 50, lines: [
        "/api/v1/namespaces/NS/pods        core group",
        "/apis/apps/v1/namespaces/NS/deployments",
        "/apis/storage.k8s.io/v1/storageclasses   (cluster-scoped)",
        "create POST · get list watch GET · update PUT · patch PATCH · delete DELETE",
        "collection: list, create · …/NAME: one object · …/NAME/status: a subresource",
      ] },
      { label: "What breaks", tone: "fail", wrap: 44, lines: [
        { n: 7, text: "POST twice: 409 AlreadyExists." },
        { n: 10, text: "PUT with an old resourceVersion: 409 Conflict." },
        "No Content-Type on a POST: 415. Proxy not running: connection refused.",
        "A watch from a version that is too old: 410 Gone.",
      ] },
      { label: "Fix", wrap: 40, lines: [
        { n: 8, text: "apply = create or update; repeatable." },
        { n: 11, text: "Read again and retry, or patch / apply." },
        "Server-side apply: managedFields records who owns each field; conflicts are reported, not overwritten.",
      ] },
    ] },
  ] },
  links: [
    { from: "kubectl", to: "api", mid: false, narrow: false },
    { from: "curl", to: "cluster", label: "HTTPS", narrow: { label: "" } },
    { from: "api", to: "etcd", both: true, label: "read / write", narrow: { label: "" } },
  ],
  flow: [
    "<b>Command.</b> kubectl get pods = GET /api/v1/namespaces/shield/pods.",
    "<b>JSON.</b> 200 OK and a serialized list.",
    "<b>Proxy.</b> kubectl proxy serves the API on localhost.",
    "<b>curl.</b> The same GET by hand; -v shows the headers.",
    "<b>POST.</b> ns.json to the collection: 201 Created, stored.",
    "<b>Watch.</b> Watchers get an ADDED event.",
    { tag: "problem", html: "<b>Twice.</b> The same POST again: 409 AlreadyExists." },
    { tag: "fix", html: "<b>Apply.</b> Create or update, repeatable." },
    "<b>DELETE.</b> Marked Terminating; gone when the finalizer is lifted.",
    { tag: "problem", html: "<b>Stale.</b> A PUT with an old resourceVersion: 409." },
    { tag: "fix", html: "<b>Retry.</b> Read again, or patch only your change." },
  ],
});
