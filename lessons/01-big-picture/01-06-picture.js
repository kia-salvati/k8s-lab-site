/* 01-06 kubectl and kubeconfig: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (in this lesson) can load it too.
   The numbers are the steps of the scene "ctx" in 01-06-kubectl-kubeconfig.html. */
K8sLab.onePicture.define("01-06", {
  title: "From a kubectl command to the right cluster",
  label: "kubectl finds its kubeconfig files, merges them, picks a context, and from the context takes a cluster entry, a user entry and a namespace; then it sends an HTTPS request to that cluster's API server",
  page: "01-06-kubectl-kubeconfig.html", scene: "ctx",
  legend: { plumbing: "plumbing and settings: kubectl, kubeconfig, API servers", spec: "what you ask for: the command", actual: "the answer", fail: "failure" },
  root: { gap: 18, items: [
    { id: "machine", label: "Your machine", dir: "col", gap: 24, items: [
      { id: "files", label: "Which kubeconfig file?", sub: "first hit wins", kind: "plumbing", cols: 3, narrow: { cols: 1 }, n: 2, items: [
        { label: "1. --kubeconfig FILE", sub: "only that file, no merging", kind: "plumbing" },
        { label: "2. $KUBECONFIG", sub: "a list (file1:file2), merged", kind: "plumbing" },
        { label: "3. ~/.kube/config", sub: "the default file", kind: "plumbing", icon: "doc" },
      ] },
      { id: "merged", label: "The kubeconfig", sub: "several files are merged in memory: the first file to set a value or a name wins. kind: Config, apiVersion: v1", kind: "plumbing", dir: "col", gap: 20, n: 3, items: [
        { plain: true, cols: 3, gap: 34, mid: { gap: 64 }, narrow: { cols: 1, gap: 20 }, items: [
          { id: "cl", label: "clusters[]", sub: "name · server: the API server's URL · certificate-authority-data", kind: "plumbing", icon: "server", n: 5 },
          { id: "ctx", label: "contexts[]", sub: "name · cluster · user · namespace. A context is a named pair (+ a default namespace)", kind: "plumbing", icon: "target", n: [4, 7] },
          { id: "usr", label: "users[]", sub: "name · client certificate + key, or a token, or an exec plugin", kind: "plumbing", icon: "user", n: 6 },
        ] },
        { id: "cur", label: "current-context", sub: "the context used when you give no --context. kubectl config use-context NAME rewrites it", kind: "plumbing", n: [4, 10], wrap: 90 },
      ] },
      { id: "kubectl", label: "kubectl get pods", sub: "turns the command into an HTTPS REST request. Keep it within 1 minor version of the cluster", kind: "spec", icon: "kubectl", n: [1, 8, 9], wrap: 90 },
    ] },
    { plain: true, cols: 2, gap: 30, narrow: { cols: 1 }, items: [
      { id: "lab", label: "Cluster: kind-k8s-lab", items: [{ id: "api1", label: "API server", sub: "GET /api/v1/namespaces/default/pods", kind: "plumbing", icon: "apiserver" }] },
      { id: "prod", label: "Cluster: prod", sub: "another context away", items: [{ id: "api2", label: "API server", sub: "same command, other cluster", kind: "plumbing", icon: "apiserver", n: 11 }] },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { label: "What breaks", tone: "fail", wrap: 46, lines: [
        { n: 11, text: "Wrong current context: your delete or apply lands in the other cluster. kubectl does not ask." },
        { n: 12, text: "Fix: kubectl config current-context before you change anything; --context NAME on risky commands." },
        "A context that names a missing cluster or user fails only when you use it: \"… was not found for context …\".",
        "kubectl more than 1 minor version from the cluster: outside the supported skew.",
        "A kubeconfig from a stranger can run programs on your machine (exec). Read it first.",
      ] },
      { label: "Remember", wrap: 46, lines: [
        "kubectl config view (secrets redacted) · get-contexts · current-context · use-context.",
        "Flags beat the file: --context, --cluster, --user, -n / --namespace.",
        "Default namespace for a context: kubectl config set-context --current --namespace=NAME.",
        "kuberc (~/.kube/kuberc): your kubectl aliases and default flags, separate from credentials.",
      ] },
    ] },
  ] },
  links: [
    { from: "files", to: "merged" },
    { from: "ctx", to: "cl", label: "cluster:" },
    { from: "ctx", to: "usr", label: "user:" },
    { from: "merged", to: "kubectl" },
    { from: "kubectl", to: "api1", both: true, label: "HTTPS", narrow: { to: "lab" } },
    { from: "kubectl", to: "api2", both: true, dashed: true, narrow: false },
  ],
  flow: [
    "<b>Command.</b> You type <code>kubectl get pods</code>. Which cluster? As whom? Which namespace?",
    "<b>Files.</b> <code>--kubeconfig</code>, else <code>$KUBECONFIG</code>, else <code>~/.kube/config</code>.",
    "<b>Merge.</b> Several files become one view; the first file to set something wins.",
    "<b>Context.</b> <code>--context</code>, else <code>current-context</code>.",
    "<b>Cluster.</b> The context names a cluster entry: server URL + CA certificate.",
    "<b>User.</b> The context names a user entry: the credentials.",
    "<b>Namespace.</b> <code>-n</code>, else the context's namespace, else <code>default</code>.",
    "<b>Request.</b> One HTTPS REST call to that API server.",
    "<b>Answer.</b> JSON comes back; kubectl prints a table.",
    "<b>Switch.</b> <code>kubectl config use-context prod</code> rewrites <code>current-context</code>.",
    { tag: "problem", html: "<b>Wrong cluster.</b> You forgot the switch: <code>kubectl delete</code> hits prod." },
    { tag: "fix", html: "<b>Check, then act.</b> <code>kubectl config current-context</code>; <code>--context</code> on risky commands." },
  ],
});
