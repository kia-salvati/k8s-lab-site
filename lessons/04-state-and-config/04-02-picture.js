/* 04-02 Dynamic provisioning hands-on: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (in lesson 04-06) can load it too.
   The numbers are the steps of the scene "claim" in 04-02-storage-hands-on.html. */
K8sLab.onePicture.define("04-02", {
  title: "WaitForFirstConsumer, and the two endings",
  label: "A claim waits for its first Pod; the scheduler picks a node; the provisioner makes the volume there; the data outlives the Pod; deleting the claim runs the reclaim policy: Delete or Retain",
  page: "04-02-storage-hands-on.html", scene: "claim",
  legend: { workload: "your workload: Pods", spec: "desired state: the claim (PVC)", actual: "actual state: the PV and the data",
    plumbing: "plumbing and settings: StorageClass, provisioner, scheduler", fail: "failure" },
  root: { gap: 18, items: [
    { plain: true, gap: 56, narrow: { cols: 1, gap: 30 }, items: [
      { id: "pvc", label: "PVC pvc-prem", sub: "10Gi · RWO · class standard (the book: premium-rwo). Pending until a Pod uses it", kind: "spec", icon: "doc", n: [1, 4], wrap: 38 },
      { id: "sc", label: "StorageClass", sub: "kubectl get sc: provisioner · RECLAIMPOLICY · VOLUMEBINDINGMODE WaitForFirstConsumer · ALLOWVOLUMEEXPANSION", kind: "plumbing", icon: "knobs", n: [1, 10], wrap: 40 },
    ] },
    { id: "cluster", label: "Cluster", sub: "the order of events", cols: 3, mid: { cols: 2 }, narrow: { cols: 1 }, items: [
      { id: "sched", label: "Scheduler", sub: "picks the Pod's node first, writes it on the claim: selected-node", kind: "plumbing", icon: "scheduler", n: [2, 6], wrap: 28 },
      { id: "prov", label: "Provisioner", sub: "makes the volume on that node (cloud: in that zone), then the PV", kind: "plumbing", icon: "tool", n: [3, 9], wrap: 28 },
      { id: "node", label: "Worker node 1", sub: "the volume lives here", n: 4, items: [
        { id: "pod", label: "Pod volpod", sub: "volumes → claimName · volumeMounts → /data", kind: "workload", icon: "pod", n: [2, 5, 6], wrap: 26 },
        { id: "dir", label: "The data", sub: "kind: a folder on this node. GKE: a persistent disk", kind: "actual", icon: "db", n: [3, 5], wrap: 26 } ] },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { id: "pv", label: "PV pvc-…", sub: "10Gi · RWO · policy copied from the class · nodeAffinity: only this node", kind: "actual", icon: "volume", n: [3, 4], wrap: 36 },
      { label: "Delete the claim", wrap: 44, lines: [
        { n: 9, text: "Policy Delete: PV and storage are removed. kubectl get pv → No resources found." },
        { n: 10, text: "Policy Retain (sc-fast-repl): the PV stays, Released; the storage stays." },
        { n: 12, tag: "fix", text: "Retain cleanup: the claim, the PV, the storage itself, then the class." },
      ] },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { label: "What breaks", tone: "fail", wrap: 46, lines: [
        { n: 7, text: "A second Pod pinned to another node: Pending, volume node affinity conflict. On a cloud: Multi-Attach error." },
        { n: 11, text: "A Released PV is not reused: a new claim gets a new, empty volume. On a cloud the old disk keeps costing money." },
        "Growing a claim on a class without allowVolumeExpansion: Forbidden.",
        "spec.nodeName on the Pod: the scheduler is bypassed, the claim stays Pending.",
      ] },
      { label: "Remember", wrap: 46, lines: [
        { n: 5, text: "Deleting a Pod never deletes data. The claim has its own life." },
        { n: 8, text: "RWO = one node: several Pods on that node may share it." },
        "Grow: edit the claim's size. Only up. Gi = 1024³, G = 1000³.",
        "kind's local-path: one node, size not enforced, no expansion.",
        "emptyDir dies with the Pod. hostPath / local = one node.",
      ] },
    ] },
  ] },
  links: [
    { from: "pvc", to: "sc", label: "class" },
    { from: "pod", to: "dir", label: "/data", narrow: { label: "" } },
  ],
  flow: [
    "<b>Claim.</b> Applied alone: Pending, waiting for the first consumer.",
    "<b>Pod.</b> The scheduler picks its node and marks the claim.",
    "<b>Provision.</b> The volume is made on that node; a PV is written.",
    "<b>Bound.</b> Claim and PV bound; mounted at /data; Running.",
    "<b>Pod gone.</b> The file stays with the claim.",
    "<b>Again.</b> A new Pod on the claim reads the old file.",
    { tag: "problem", html: "<b>Wrong node.</b> A Pod pinned away from its volume: Pending." },
    { tag: "fix", html: "<b>Same node.</b> Unpin it: RWO allows both Pods on one node." },
    "<b>Delete.</b> Policy Delete: claim, PV and data are gone.",
    "<b>Retain.</b> A new class with Retain; <code>vol-app.yml</code>.",
    { tag: "problem", html: "<b>Leftover.</b> Released PV; a new claim gets an empty volume." },
    { tag: "fix", html: "<b>Clean up.</b> Claim, PV, storage, class." },
  ],
});
