/* 04-06 StatefulSets hands-on: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (in this same lesson) can load it too.
   The numbers are the steps of the scene "sts" in 04-06-statefulsets-hands-on.html. */
K8sLab.onePicture.define("04-06", {
  title: "Three objects make a working StatefulSet",
  label: "A StorageClass, a headless Service and a StatefulSet with a claim template; the Pods and claims it creates; the DNS records; scaling, rollout and clean-up",
  page: "04-06-statefulsets-hands-on.html", scene: "sts",
  legend: { spec: "desired state: sts.yml and its settings", plumbing: "plumbing: StorageClass, kubectl", svcnet: "the headless Service and its DNS records",
    controller: "control loop: the StatefulSet controller", workload: "your workload: Pods", actual: "actual state: Bound claims", fail: "failure" },
  root: { gap: 18, items: [
    { plain: true, narrow: { cols: 1 }, items: [
      { id: "sc", label: "1 · StorageClass flash", sub: "the book: pd.csi.storage.gke.io, pd-ssd. Here: rancher.io/local-path. WaitForFirstConsumer", kind: "plumbing", icon: "knobs", n: 1, wrap: 34 },
      { id: "svc", label: "2 · Service dullahan", sub: "clusterIP: None · port named web · selector app: web. The governing Service", kind: "svcnet", icon: "service", n: 2, wrap: 34 },
      { id: "yaml", label: "3 · StatefulSet tkb-sts", sub: "replicas: 3 · serviceName: dullahan · template (nginx) · volumeClaimTemplates: webroot, 10Gi, class flash", kind: "spec", icon: "doc", n: 3, wrap: 40 },
    ] },
    { id: "sts", label: "What the controller creates", sub: "one Pod and one claim per ordinal, in order: 0/3 → 1/3 → 2/3 → 3/3", cols: 3, narrow: { cols: 1 }, n: 4, items: [
      { id: "id0", label: "tkb-sts-0", sub: "deleted → same name, same claim", n: 8, items: [
        { id: "p0", label: "Pod tkb-sts-0", sub: "updated last", kind: "workload", icon: "pod" },
        { id: "v0", label: "PVC webroot-tkb-sts-0", sub: "<template>-<pod>", kind: "actual", icon: "volume" } ] },
      { id: "id1", label: "tkb-sts-1", items: [
        { id: "p1", label: "Pod tkb-sts-1", sub: "updated second", kind: "workload", icon: "pod" },
        { id: "v1", label: "PVC webroot-tkb-sts-1", sub: "10Gi · RWO · flash", kind: "actual", icon: "volume" } ] },
      { id: "id2", label: "tkb-sts-2", sub: "scale down: Pod gone, claim kept; scale up: reused", n: [6, 7], items: [
        { id: "p2", label: "Pod tkb-sts-2", sub: "updated first", kind: "workload", icon: "pod", optional: true },
        { id: "v2", label: "PVC webroot-tkb-sts-2", sub: "Used By: <none>", kind: "actual", icon: "volume" } ] },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { id: "dns", label: "Peer discovery", kind: "svcnet", icon: "dns", n: 5, wrap: 46, lines: [
        "DNS name = pod . service . namespace . svc . cluster.local",
        "dig SRV on the Service's full name, from a Pod",
        "ANSWER: one SRV per Pod → its DNS name. ADDITIONAL: A records → Pod IPs",
      ] },
      { label: "Rollout and settings", wrap: 46, lines: [
        { n: 9, text: "A new image: highest ordinal first, one at a time (2, 1, 0)." },
        "partition: N → only ordinals ≥ N. OnDelete → only when you delete a Pod.",
        "podManagementPolicy: Parallel → no order when scaling; names stay.",
        "PVC retention policy: whenScaled / whenDeleted (default Retain).",
      ] },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { label: "What breaks", tone: "fail", wrap: 46, lines: [
        { n: 10, text: "A rollout to a broken image stops at tkb-sts-2, and rollout undo alone does not unstick it." },
        "No class flash: claim Pending → tkb-sts-0 Pending → no tkb-sts-1.",
        "Deleting the StatefulSet at full size: no order.",
        "Forgotten claims: on a cloud, disks that keep costing money.",
      ] },
      { label: "Remember", wrap: 46, lines: [
        { n: 11, tag: "fix", text: "Good template back, THEN delete the stuck Pod." },
        { n: 12, text: "Scale to 0, then delete the StatefulSet. The DNS records go too." },
        { n: 13, text: "Then: jump Pod, Service, the three PVCs, the class last." },
        "On kind: node-local folders, size not enforced, no expansion.",
      ] },
    ] },
  ] },
  links: [
    { from: "yaml", to: "sts", label: "stamps", narrow: { label: "" } },
  ],
  flow: [
    "<b>Class.</b> StorageClass <code>flash</code>.",
    "<b>Service.</b> Headless Service <code>dullahan</code>.",
    "<b>Apply.</b> One claim and one Pod to begin with.",
    "<b>3/3.</b> One by one; three claims.",
    "<b>dig.</b> SRV and A records list the members.",
    "<b>Scale down.</b> The Pod goes, the claim stays.",
    "<b>Scale up.</b> The new Pod reuses the claim.",
    "<b>Pod deleted.</b> Same name, same claim.",
    "<b>Rollout.</b> New image: 2, then 1, then 0.",
    { tag: "problem", html: "<b>Stuck.</b> A broken image stops the rollout; undo is not enough." },
    { tag: "fix", html: "<b>Unstick.</b> Good template, then delete the stuck Pod." },
    "<b>Delete.</b> Scale to 0, then delete.",
    "<b>Clean up.</b> Claims, Service, class.",
  ],
});
