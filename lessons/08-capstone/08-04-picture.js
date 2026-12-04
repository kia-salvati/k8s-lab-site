/* 08-04 Ship it to a managed cloud cluster: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (in lesson 08-05) can load it too.
   The numbers are the steps of the scene "ship" in 08-04-capstone-cloud.html. */
K8sLab.onePicture.define("08-04", {
  title: "Cloud: the same manifests, two cloud lines, four billed things, and a teardown in the right order",
  label: "You with a budget alert outside. A cloud project holds a GKE cluster with a managed control plane, two node VMs and the app, and next to the cluster the load balancer made by the Gateway and the persistent disk made by the claim",
  page: "08-04-capstone-cloud.html", scene: "ship",
  legend: { spec: "desired state: your files, your budget", plumbing: "plumbing: control plane, VMs, disk", workload: "your workload: the app",
    extnet: "external traffic: the cloud load balancer", fail: "failure: unhealthy, or still billed" },
  root: { gap: 18, items: [
    { plain: true, gap: 44, narrow: { cols: 1, gap: 26 }, items: [
      { id: "you", label: "You", sub: "gcloud + kubectl · a Google account → IAM → RBAC", kind: "plumbing", icon: "kubectl", n: [2, 8], wrap: 28 },
      { id: "bill", label: "Budget alert + estimate", sub: "an alarm, not a brake · cost = per hour × hours it exists", kind: "spec", icon: "table", n: 1, wrap: 30 },
    ] },
    { id: "cloud", label: "Your cloud project (a blank one)", gap: 40, cols: 1, items: [
      { id: "cluster", label: "GKE cluster · zonal, Standard", sub: "--enable-dataplane-v2 · --gateway-api=standard · --workload-pool", gap: 44, narrow: { cols: 1, gap: 26 }, items: [
        { id: "cp", label: "Control plane", sub: "managed · billed per hour", kind: "plumbing", icon: "apiserver", n: 2, wrap: 22 },
        { id: "vm", label: "2 node VMs", sub: "billed per second · node service account", kind: "plumbing", icon: "node", n: [2, 6], wrap: 24 },
        { id: "app", label: "Short links", sub: "08-03's files + gatewayClassName + HealthCheckPolicy · Pods need no cloud identity", kind: "workload", icon: "pod", n: [3, 6], wrap: 30 },
      ] },
      { plain: true, gap: 44, narrow: { cols: 1, gap: 26 }, items: [
        { id: "lb", label: "Cloud load balancer", sub: "owned by the Gateway · its own health check: GET / unless told", kind: "extnet", icon: "lb", n: [4, 5], wrap: 30 },
        { id: "disk", label: "Persistent disk", sub: "owned by PVC data-db-0 · standard-rwo · reclaim Delete", kind: "plumbing", icon: "volume", n: 3, wrap: 28 },
      ] },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { label: "What breaks", tone: "fail", wrap: 46, lines: [
        { n: 4, text: "Pods Ready, load balancer 503: its health check asks GET /, the API answers 404." },
        { n: 7, text: "Cluster deleted first: the load balancer and the disk stay, and bill." },
        "No Dataplane V2: NetworkPolicies stored, not enforced.",
        "A regional cluster: --num-nodes is per zone.",
        "A StorageClass with Retain: the disk outlives the claim.",
      ] },
      { label: "Teardown, in this order", wrap: 44, lines: [
        { n: 8, text: "1 kubectl delete -k . → Gateway, PVC and PV lists empty" },
        { n: 8, text: "2 delete the cluster (or the whole blank project)" },
        { n: 8, text: "3 clusters, VMs, disks, forwarding rules, addresses: all empty" },
        { n: 8, text: "4 context back to kind · receipt: 0 0 0 0 0" },
        "tomorrow: the billing page",
      ] },
      { label: "Fix and check", wrap: 42, lines: [
        { n: 5, text: "HealthCheckPolicy: requestPath /rest/health → 200." },
        { n: 6, text: "Pod → cloud API: Workload Identity, no key file." },
        "nc from web to db times out: the policies are enforced.",
        "LKE: default class retains volumes. EKS: EBS CSI add-on, NAT gateway.",
      ] },
    ] },
  ] },
  links: [
    { from: "you", to: "cloud", label: "create · apply -k · delete", narrow: false },
    { from: "app", to: "disk", label: "PVC", narrow: false },
  ],
  flow: [
    "<b>Budget.</b> An alert and an estimate, before anything exists.",
    "<b>Create.</b> A zonal GKE cluster: managed control plane, two VMs, three flags.",
    "<b>Ship.</b> The same files; the claim becomes a cloud disk.",
    { tag: "problem", html: "<b>503.</b> The load balancer's own health check fails on GET /." },
    { tag: "fix", html: "<b>Health.</b> A HealthCheckPolicy points it at /rest/health." },
    "<b>Identity.</b> You through IAM and RBAC, nodes by service account, Pods by Workload Identity.",
    { tag: "problem", html: "<b>Leftover.</b> Cluster deleted first: load balancer and disk keep billing." },
    { tag: "fix", html: "<b>Teardown.</b> App, then cluster, then every list empty, then the receipt." },
  ],
});
