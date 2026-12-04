/* 02-05 Namespaces: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (02-08) can load it too.
   The numbers are the steps of the scene "ns" in 02-05-namespaces.html. */
K8sLab.onePicture.define("02-05", {
  title: "One cluster, several virtual clusters",
  label: "A cluster with an API server, cluster-scoped objects and the Namespaces kube-system, kube-public, kube-node-lease, default and shield; shield holds a ServiceAccount, a Service and a Pod; kubectl and a load balancer are outside",
  page: "02-05-namespaces.html", scene: "ns",
  legend: { plumbing: "plumbing and settings: API server, kubeconfig, ServiceAccount", spec: "desired state: your YAML", workload: "your workload: Pods",
    svcnet: "a Service", extnet: "external traffic", fail: "failure" },
  root: { gap: 18, items: [
    { plain: true, narrow: { cols: 1 }, items: [
      { id: "yaml", label: "shield-ns.yml · app.yml", sub: "kind: Namespace · three objects with namespace: shield", kind: "spec", icon: "doc", n: [2, 3] },
      { id: "kubectl", label: "kubectl", sub: "Namespace = -n flag, else the file, else your context, else default", kind: "plumbing", icon: "kubectl", n: [5, 6, 11, 12], flex: 2, wrap: 60 },
    ] },
    { id: "cluster", label: "Cluster", sub: "one control plane and one set of nodes, shared by every Namespace", dir: "col", gap: 22, items: [
      { plain: true, narrow: { cols: 1 }, items: [
        { id: "api", label: "API server", sub: "the Namespace is part of the path: /api/v1/namespaces/shield/pods/triskelion", kind: "plumbing", icon: "apiserver", n: 4, flex: 2, wrap: 60 },
        { id: "scoped", label: "Cluster-scoped objects", sub: "in no Namespace: Nodes, PersistentVolumes, StorageClasses, Namespaces", kind: "plumbing", icon: "node", wrap: 40 },
      ] },
      { plain: true, cols: 4, mid: { cols: 2 }, narrow: { cols: 1 }, items: [
        { id: "nsys", label: "Namespace kube-system", sub: "the cluster's own parts", n: 1, items: [
          { label: "CoreDNS, kube-proxy", sub: "system Pods", kind: "plumbing", icon: "dns" } ] },
        { id: "ndef", label: "Namespace default", sub: "used when you name none", items: [
          { id: "jump", label: "Pod jump", sub: "another team's", kind: "workload", icon: "pod", n: 8 } ] },
        { id: "npub", label: "Namespace kube-public", sub: "readable by anyone", items: [
          { label: "cluster-info", sub: "a ConfigMap", kind: "plumbing", icon: "configmap" } ] },
        { id: "nlease", label: "Namespace kube-node-lease", sub: "node heartbeats", items: [
          { label: "Leases", sub: "one per node, renewed every 10 s", kind: "plumbing", icon: "clock" } ] },
      ] },
      { id: "nsh", label: "Namespace shield", sub: "a virtual cluster: its own names; a place for RBAC rules, quotas and policies. Delete it and everything in it goes", n: [2, 10], items: [
        { id: "svc", label: "Service the-bus", sub: "type LoadBalancer, selector env: marvel. Sees only Pods of shield", kind: "svcnet", icon: "service", n: 7 },
        { id: "pod", label: "Pod triskelion", sub: "label env: marvel", kind: "workload", icon: "pod", n: 3, items: [
          { label: "container bus-ctr", sub: "port 8080", kind: "workload", icon: "container" } ] },
        { id: "sa", label: "ServiceAccount default", sub: "in every Namespace, made by Kubernetes", kind: "plumbing", icon: "shield" },
      ] },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { id: "lb", label: "Load balancer", sub: "outside the cluster. On kind: started by cloud-provider-kind", kind: "extnet", icon: "lb", n: 7, wrap: 34 },
      { label: "What breaks", tone: "fail", wrap: 46, lines: [
        { n: 5, text: "kubectl looks in default; the app is in shield: \"No resources found\"." },
        { n: 8, text: "A Pod in another Namespace can call into shield: soft isolation only." },
        { n: 11, text: "The Namespace is deleted; your context still points at it." },
        "One object without namespace: shield lands in default: the Service finds no Pod.",
      ] },
      { label: "Remember", wrap: 46, lines: [
        "Namespace (capital N) is not a kernel namespace.",
        { n: 9, text: "Walls are added per Namespace: NetworkPolicy, RBAC, ResourceQuota, LimitRange." },
        "Hostile tenants: separate clusters, separate hardware.",
        "Names are unique per Namespace. Namespaces cannot be nested.",
      ] },
    ] },
  ] },
  links: [
    { from: "yaml", to: "kubectl" },
    { from: "kubectl", to: "api", label: "HTTPS" },
    { from: "lb", to: "svc", label: "8080", mid: { enter: "left" }, narrow: { enter: "left" } },
    { from: "svc", to: "pod" },
    { from: "jump", to: "pod", dashed: true, kind: "fail", label: "allowed by default", mid: false, narrow: false },
  ],
  flow: [
    "<b>Four.</b> Every cluster starts with default, kube-system, kube-public, kube-node-lease.",
    "<b>Create.</b> <code>kubectl apply -f shield-ns.yml</code>: a Namespace is one small object.",
    "<b>Deploy.</b> <code>app.yml</code>: three objects, each with <code>namespace: shield</code>.",
    "<b>Names</b> are unique per Namespace: two ServiceAccounts called default.",
    { tag: "problem", html: "<b>Lost.</b> <code>kubectl get pods</code> looks in default, not in shield." },
    { tag: "fix", html: "<b>Find.</b> <code>-n shield</code>, or <code>set-context --current --namespace shield</code>, or <code>-A</code>." },
    "<b>Traffic.</b> user → load balancer → Service → Pod. The Namespace is not in the way.",
    { tag: "problem", html: "<b>Leak.</b> A Pod in default calls <code>the-bus.shield</code> and gets an answer." },
    { tag: "fix", html: "<b>Walls.</b> NetworkPolicy, RBAC, quotas per Namespace. Hostile tenants: own clusters." },
    "<b>Delete.</b> <code>kubectl delete ns shield</code> removes everything inside it.",
    { tag: "problem", html: "<b>Ghost.</b> Your context still says <code>namespace: shield</code>." },
    { tag: "fix", html: "<b>Reset.</b> <code>kubectl config set-context --current --namespace default</code>." },
  ],
});
