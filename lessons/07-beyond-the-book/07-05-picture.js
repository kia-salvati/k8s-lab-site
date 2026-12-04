/* 07-05 DaemonSets: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (in lesson 07-13) can load it too.
   The numbers are the steps of the scene "ds" in 07-05-daemonsets.html. */
K8sLab.onePicture.define("07-05", {
  title: "A DaemonSet runs one Pod on every node that matches, and follows the nodes",
  label: "A DaemonSet has no replica count; its controller creates one Pod for every node that matches the node selector and whose taints the Pod tolerates; a new node gets a Pod by itself; updates go node by node",
  page: "07-05-daemonsets.html", scene: "ds",
  legend: { spec: "desired state: the DaemonSet", controller: "controller: the DaemonSet controller", workload: "your workload: one agent Pod per node",
    plumbing: "plumbing: nodes, taints", actual: "actual state: Ready", fail: "failure" },
  root: { gap: 18, items: [
    { id: "ds", label: "DaemonSet node-agent", sub: "no replicas field · template + selector · tolerations · nodeSelector · updateStrategy RollingUpdate, maxUnavailable 1, maxSurge 0", kind: "spec", icon: "doc", n: [1, 4, 6, 9], wrap: 70 },
    { id: "cluster", label: "Cluster", gap: 40, cols: 1, items: [
      { plain: true, gap: 30, narrow: { cols: 1, gap: 24 }, items: [
        { id: "cp", label: "Control-plane node", sub: "taint node-role.kubernetes.io/control-plane:NoSchedule", gap: 12, cols: 1, items: [
          { id: "ctl", label: "DaemonSet controller", sub: "one Pod per eligible node, pinned to it by node affinity", kind: "controller", icon: "loop", n: [2, 5], wrap: 30 },
          { id: "a0", label: "agent Pod", sub: "only with a toleration", kind: "workload", icon: "pod", optional: true, n: [3, 4], wrap: 24 },
        ] },
        { id: "w1", label: "Worker 1", gap: 12, cols: 1, items: [
          { id: "a1", label: "agent Pod", sub: "reads this node's logs, metrics, network", kind: "workload", icon: "pod", n: [2, 6, 7], wrap: 24 },
        ] },
        { id: "w2", label: "Worker 2", gap: 12, cols: 1, items: [
          { id: "a2", label: "agent Pod", sub: "same Pod, other node", kind: "workload", icon: "pod", n: 2, wrap: 24 },
        ] },
        { id: "w3", label: "A new node", optional: true, gap: 12, cols: 1, items: [
          { id: "a3", label: "agent Pod", sub: "created by itself", kind: "workload", icon: "pod", optional: true, n: 5, wrap: 24 },
        ] },
      ] },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { label: "What breaks", tone: "fail", wrap: 46, lines: [
        { n: 3, text: "No toleration: tainted nodes (the control plane) get no agent. DESIRED is smaller than the node count." },
        { n: 7, text: "A bad image in an update: the first node loses its agent and the rollout stops there." },
        "Requests too big: the agent is Pending on full nodes.",
        "A node label removed: the agent on that node is deleted at once.",
      ] },
      { label: "Fix and check", wrap: 44, lines: [
        { n: 4, text: "tolerations: the control-plane key, or operator: Exists for everything." },
        { n: 8, text: "kubectl rollout undo daemonset/node-agent" },
        "kubectl get ds -A: DESIRED CURRENT READY UP-TO-DATE",
        "kubectl get pods -o wide -l app=node-agent",
        "kubectl rollout status ds/node-agent",
      ] },
      { label: "Remember", wrap: 40, lines: [
        { n: 9, text: "nodeSelector: only nodes with that label." },
        "kube-proxy and the CNI (kindnet on kind) are DaemonSets.",
        "Daemon Pods tolerate not-ready, unreachable, pressure and unschedulable by themselves: a cordon does not stop them.",
        "maxSurge 1: new Pod first, then the old one goes.",
      ] },
    ] },
  ] },
  links: [
    { from: "ds", to: "cluster", label: "apply" },
  ],
  flow: [
    "<b>Apply.</b> A DaemonSet: a Pod template, no replica count.",
    "<b>One each.</b> One Pod per eligible node.",
    { tag: "problem", html: "<b>Gap.</b> The tainted control-plane node gets none." },
    { tag: "fix", html: "<b>Tolerate.</b> A toleration: now every node has one." },
    "<b>New node.</b> A node joins: its Pod appears by itself.",
    "<b>Update.</b> Node by node: old Pod out, new Pod in.",
    { tag: "problem", html: "<b>Bad image.</b> The first node is left without an agent; the rollout is stuck." },
    { tag: "fix", html: "<b>Undo.</b> Roll back to the last revision." },
    "<b>Subset.</b> nodeSelector: only labeled nodes.",
  ],
});
