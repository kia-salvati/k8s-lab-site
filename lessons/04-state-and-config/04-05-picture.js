/* 04-05 StatefulSets: sticky identity: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (in lesson 04-06) can load it too.
   The numbers are the steps of the scene "sticky" in 04-05-statefulset-theory.html. */
K8sLab.onePicture.define("04-05", {
  title: "A StatefulSet: one sticky identity per Pod",
  label: "The StatefulSet controller creates Pods in order; each identity is a Pod name, a DNS hostname from a headless Service, and its own volume; the identity survives Pod failure and scaling",
  page: "04-05-statefulset-theory.html", scene: "sticky",
  legend: { spec: "desired state: the StatefulSet", controller: "control loop: the StatefulSet controller", workload: "your workload: Pods", actual: "actual state: volumes with data",
    svcnet: "the headless Service and its DNS names", fail: "failure" },
  root: { gap: 18, items: [
    { plain: true, narrow: { cols: 1 }, items: [
      { id: "yaml", label: "StatefulSet tkb-sts", sub: "apps/v1 · replicas: 3 · serviceName (the governing Service) · template · volumeClaimTemplates", kind: "spec", icon: "doc", n: 1, wrap: 40 },
      { id: "svc", label: "Headless Service", sub: "clusterIP: None → DNS: <pod>.<service>.<namespace>.svc.cluster.local, A + SRV records", kind: "svcnet", icon: "dns", n: 3, wrap: 40 },
      { id: "ctl", label: "StatefulSet controller", sub: "creates Pods itself (no ReplicaSet), in order: k only when 0 … k−1 are Running and Ready. Deletes highest first", kind: "controller", icon: "controller", n: [1, 2, 6], wrap: 44 },
    ] },
    { id: "sts", label: "The sticky ID: name + DNS hostname + volume", sub: "kept across failures, scaling and rescheduling", cols: 3, narrow: { cols: 1 }, items: [
      { id: "id0", label: "tkb-sts-0", sub: "created first, deleted last", n: [1, 8, 9], items: [
        { id: "p0", label: "Pod tkb-sts-0", sub: "tkb-sts-0.tkb-sts", kind: "workload", icon: "pod" },
        { id: "v0", label: "Volume", sub: "claim <template>-tkb-sts-0", kind: "actual", icon: "volume" } ] },
      { id: "id1", label: "tkb-sts-1", sub: "replaced: same name, same DNS name, same volume, new IP", n: [4, 5], items: [
        { id: "p1", label: "Pod tkb-sts-1", sub: "tkb-sts-1.tkb-sts", kind: "workload", icon: "pod" },
        { id: "v1", label: "Volume", sub: "claim <template>-tkb-sts-1", kind: "actual", icon: "volume" } ] },
      { id: "id2", label: "tkb-sts-2", sub: "scale down: the Pod goes, the volume stays; scale up: reused", n: [6, 7], items: [
        { id: "p2", label: "Pod tkb-sts-2", sub: "tkb-sts-2.tkb-sts", kind: "workload", icon: "pod", optional: true },
        { id: "v2", label: "Volume", sub: "claim <template>-tkb-sts-2", kind: "actual", icon: "volume" } ] },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { label: "What breaks", tone: "fail", wrap: 46, lines: [
        { n: 8, text: "A lost node: the Pod hangs in Terminating and is NOT replaced (never two Pods with one identity)." },
        { n: 10, text: "kubectl delete sts at full size: all Pods stop at once, no order." },
        "A Pod that never becomes Ready blocks every Pod after it.",
        "No governing Service: the per-Pod DNS names do not resolve.",
      ] },
      { label: "Remember", wrap: 46, lines: [
        { n: 9, tag: "fix", text: "Node verified off → taint node.kubernetes.io/out-of-service." },
        { n: 11, tag: "fix", text: "Scale to 0 first, then delete. terminationGracePeriodSeconds ≥ 10." },
        { n: 12, text: "The claims outlive the StatefulSet: data kept, cleanup yours." },
        "Stateful = creates and saves valuable data.",
        "Only a framework: replication and failover are the app's job.",
      ] },
    ] },
  ] },
  links: [
    { from: "ctl", to: "sts", label: "creates in order", narrow: { label: "" } },
  ],
  flow: [
    "<b>Apply.</b> Only ordinal 0 is created.",
    "<b>In order.</b> 1 after 0 is Ready, 2 after 1.",
    "<b>Identity.</b> Name, DNS hostname, volume.",
    "<b>Pod fails.</b> The volume is untouched.",
    "<b>Replaced.</b> Same name, same DNS name, same volume.",
    "<b>Scale down.</b> Highest ordinal goes; its volume stays.",
    "<b>Scale up.</b> The new Pod reuses the old volume.",
    { tag: "problem", html: "<b>Node lost.</b> Terminating forever, no replacement." },
    { tag: "fix", html: "<b>Confirm.</b> Verified off: the out-of-service taint." },
    { tag: "problem", html: "<b>Deleted.</b> All Pods stop at once." },
    { tag: "fix", html: "<b>Scale to 0.</b> 2, 1, 0, then delete." },
    "<b>Volumes stay.</b> The claims outlive the StatefulSet.",
  ],
});
