/* 07-13 Node maintenance, disruptions and upgrades: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (in this lesson) can load it too.
   The numbers are the steps of the scene "drain" in 07-13-node-maintenance.html. */
K8sLab.onePicture.define("07-13", {
  title: "Maintenance: cordon → drain (evictions ask the PodDisruptionBudget) → work → uncordon. Upgrades: control plane first",
  label: "You drain a worker node with kubectl; the API server's Eviction API checks the PodDisruptionBudget before each Pod is removed; replacements start on the other worker; below, the upgrade order and what happens when a node goes down",
  page: "07-13-node-maintenance.html", scene: "drain",
  legend: { workload: "your workload: Pods", spec: "desired state: the PodDisruptionBudget", plumbing: "plumbing: kubectl, API server, nodes",
    actual: "healthy, allowed", fail: "failure" },
  root: { gap: 18, items: [
    { id: "you", label: "You", sub: "kubectl cordon NODE · kubectl drain NODE --ignore-daemonsets --delete-emptydir-data --timeout=5m · kubectl uncordon NODE", kind: "plumbing", icon: "kubectl", n: [2, 3, 7], wrap: 70 },
    { id: "cluster", label: "Cluster", gap: 40, cols: 1, items: [
      { plain: true, gap: 50, narrow: { cols: 1, gap: 26 }, items: [
        { id: "api", label: "API server · Eviction API", sub: "POST …/pods/POD/eviction: 200 = go · 429 = not now, drain retries every 5 s · 500 = two PDBs on one Pod", kind: "plumbing", icon: "apiserver", n: [3, 4], wrap: 40 },
        { id: "pdb", label: "PodDisruptionBudget", kind: "spec", icon: "shield", n: [1, 9], wrap: 42, lines: [
          "selector + minAvailable OR maxUnavailable",
          "disruptionsAllowed = currentHealthy − desiredHealthy",
          "percentages round up · healthy = Ready",
          "unhealthyPodEvictionPolicy: AlwaysAllow",
        ] },
      ] },
      { plain: true, gap: 40, narrow: { cols: 1, gap: 22 }, items: [
        { id: "w1", label: "Worker 1 · cordoned, then drained", items: [
          { id: "old", label: "web-1, web-2", sub: "evicted one at a time · DaemonSet and static Pods stay · bare Pods need --force", kind: "workload", icon: "pod", n: [3, 4, 6], wrap: 34 },
        ] },
        { id: "w2", label: "Worker 2", items: [
          { id: "new", label: "web-3 + replacements", sub: "the ReplicaSet recreates each evicted Pod here · Ready → the budget opens again · nothing moves back after uncordon", kind: "workload", icon: "pod", n: [5, 7], wrap: 36 },
        ] },
      ] },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { label: "What breaks", tone: "fail", wrap: 46, lines: [
        { n: 8, text: "A budget with 0 allowed (minAvailable = replicas, or 1 replica): the drain never ends." },
        { n: 10, text: "kubectl delete, --disable-eviction, a crash: the PDB is not asked." },
        "A forgotten uncordon: the node stays empty.",
        "A node that dies: NotReady after 50 s, Pods deleted 300 s later; StatefulSet Pods hang until the out-of-service taint.",
        "No etcd snapshot: HA is not a backup.",
      ] },
      { label: "Fix and check", wrap: 44, lines: [
        { n: 9, text: "maxUnavailable: 1: always room for one." },
        { n: 11, text: "Evict, do not delete; spread replicas over nodes (07-06)." },
        "kubectl get pdb -A: ALLOWED DISRUPTIONS before every drain",
        "kubectl get nodes: no SchedulingDisabled left",
        "etcdctl snapshot save · etcdutl snapshot restore",
      ] },
      { label: "Upgrade order", wrap: 42, lines: [
        "1. kube-apiserver  2. controller manager, scheduler",
        "3. kubelets, node by node, after a drain  4. kube-proxy",
        "kubelet: up to 3 minors older than the API server, never newer",
        "kubectl: 1 minor either way · one minor per upgrade",
        "kubeadm upgrade plan / apply / node · kind: recreate",
      ] },
    ] },
  ] },
  links: [
    { from: "you", to: "cluster", label: "kubectl" },
    { from: "api", to: "pdb", both: true, label: "allowed?", narrow: { label: "" } },
    { from: "old", to: "new", label: "replaced", dashed: true, narrow: { label: "" } },
  ],
  flow: [
    "<b>Normal.</b> 3 healthy Pods, minAvailable 2: 1 disruption allowed.",
    "<b>Cordon.</b> No new Pods on the node; running ones stay.",
    "<b>Evict.</b> The eviction of web-1 is allowed (200): allowed 1 → 0.",
    "<b>Wait.</b> The eviction of web-2 gets 429; drain retries every 5 s.",
    "<b>Replace.</b> A replacement is Ready elsewhere: allowed again, web-2 goes.",
    "<b>Drained.</b> Only DaemonSet Pods are left: do the maintenance.",
    "<b>Uncordon.</b> Schedulable again; Pods do not move back.",
    { tag: "problem", html: "<b>Blocked.</b> minAvailable 3 of 3: 0 allowed, the drain hangs." },
    { tag: "fix", html: "<b>Budget.</b> maxUnavailable 1: the drain proceeds." },
    { tag: "problem", html: "<b>Delete.</b> kubectl delete does not ask the PDB: 2 Pods gone at once." },
    { tag: "fix", html: "<b>Spread.</b> Evict instead of delete; spread replicas over nodes." },
  ],
});
