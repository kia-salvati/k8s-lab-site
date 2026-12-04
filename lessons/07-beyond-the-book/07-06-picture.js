/* 07-06 Scheduling: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (in lesson 07-13) can load it too.
   The numbers are the steps of the scene "place" in 07-06-scheduling.html. */
K8sLab.onePicture.define("07-06", {
  title: "The scheduler filters, scores and binds. Your rules change what passes the filter and what scores high",
  label: "A new Pod without a node; the scheduler filters the nodes by resources, taints, node selector and affinity, scores the ones left, and binds the Pod to the best; node selector, affinity, taints, topology spread and priority are the rules you can add",
  page: "07-06-scheduling.html", scene: "place",
  legend: { workload: "your workload: Pods", spec: "desired state: the rules in the Pod spec", plumbing: "plumbing: scheduler, nodes, labels, taints",
    actual: "actual state: bound, Running", controller: "the scheduler acting", fail: "failure" },
  root: { gap: 18, items: [
    { plain: true, gap: 44, narrow: { cols: 1, gap: 24 }, items: [
      { id: "pod", label: "New Pod", sub: "spec.nodeName empty = Pending · carries the rules: nodeSelector, affinity, tolerations, topologySpreadConstraints, priorityClassName", kind: "workload", icon: "pod", n: [1, 5, 8], wrap: 44 },
      { id: "sched", label: "Scheduler", sub: "1 filter: which nodes CAN run it · 2 score: which is BEST · 3 bind: write nodeName · one Pod at a time, highest priority first", kind: "plumbing", icon: "scheduler", n: [2, 3, 4, 11], wrap: 44 },
    ] },
    { id: "cluster", label: "Cluster", gap: 30, narrow: { cols: 1, gap: 24 }, items: [
      { id: "cp", label: "Control-plane node", sub: "taint …/control-plane:NoSchedule", gap: 12, cols: 1, items: [
        { id: "t", label: "Taints repel", sub: "NoSchedule · PreferNoSchedule · NoExecute (evicts) · a toleration lets a Pod in", kind: "plumbing", icon: "shield", n: [2, 9], wrap: 26 },
      ] },
      { id: "za", label: "Zone a", gap: 12, cols: 1, items: [
        { id: "w1", label: "worker 1", sub: "labels: disktype=ssd, zone=a · Pods of web: 2", kind: "plumbing", icon: "node", n: [5, 8], wrap: 26 },
      ] },
      { id: "zb", label: "Zone b", gap: 12, cols: 1, items: [
        { id: "w2", label: "worker 2", sub: "zone=b · Pods of web: 1 · most free CPU", kind: "plumbing", icon: "node", n: [3, 4], wrap: 26 },
        { id: "w3", label: "worker 3", sub: "zone=b · tainted for maintenance", kind: "plumbing", icon: "node", n: 9, wrap: 26 },
      ] },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { label: "What breaks", tone: "fail", wrap: 46, lines: [
        { n: 6, text: "A nodeSelector or required affinity no node matches: Pending forever. A typo is enough." },
        { n: 10, text: "Every node full: even the important Pod is Pending." },
        "A toleration without a selector: the Pod may go to the tainted node, and anywhere else.",
        "Required anti-affinity per node with more replicas than nodes: the extra ones are Pending.",
        "DoNotSchedule spread with one zone full: Pending.",
      ] },
      { label: "Fix and check", wrap: 44, lines: [
        { n: 7, text: "Label the node, fix the typo, or make the rule preferred." },
        { n: 11, text: "A PriorityClass: the scheduler preempts lower-priority Pods." },
        "kubectl describe pod: Events, FailedScheduling counts the nodes per reason",
        "kubectl get nodes --show-labels",
        "kubectl get nodes -o custom-columns=NAME:.metadata.name,TAINTS:.spec.taints",
      ] },
      { label: "Which rule when", wrap: 42, lines: [
        "nodeSelector: must have these labels. Simple.",
        "nodeAffinity: required or preferred, In / NotIn / Exists.",
        "podAffinity / podAntiAffinity: near or away from other Pods, per topologyKey.",
        { n: 8, text: "topologySpreadConstraints: at most maxSkew apart between zones." },
        "Taints + tolerations: the node says who may come.",
        "PriorityClass: who goes first, who gives way.",
      ] },
    ] },
  ] },
  links: [
    { from: "pod", to: "sched", label: "watch" },
    { from: "sched", to: "cluster", label: "bind" },
  ],
  flow: [
    "<b>Pending.</b> A new Pod has no node yet.",
    "<b>Filter.</b> Nodes that cannot run it drop out: the tainted control plane.",
    "<b>Score.</b> The rest get points; worker 2 has the most.",
    "<b>Bind.</b> The scheduler writes nodeName; the kubelet starts the Pod.",
    "<b>nodeSelector.</b> Only nodes with disktype=ssd pass.",
    { tag: "problem", html: "<b>No match.</b> No node has the label: Pending." },
    { tag: "fix", html: "<b>Label.</b> Fix the label or soften the rule." },
    "<b>Spread.</b> maxSkew 1: the next Pod must go to zone b.",
    "<b>Taint.</b> NoExecute on worker 3: its Pods are evicted.",
    { tag: "problem", html: "<b>Full.</b> No node has room for an important Pod." },
    { tag: "fix", html: "<b>Preempt.</b> Higher priority: a lower-priority Pod gives way." },
  ],
});
