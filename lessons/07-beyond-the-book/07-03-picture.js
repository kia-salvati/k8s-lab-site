/* 07-03 Autoscaling: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (in lesson 07-13) can load it too.
   The numbers are the steps of the scene "scale" in 07-03-autoscaling.html. */
K8sLab.onePicture.define("07-03", {
  title: "Three autoscalers: more Pods (HPA), bigger Pods (VPA), more nodes (Cluster Autoscaler / Karpenter)",
  label: "Load reaches the Pods of a Deployment; metrics-server collects their CPU use from the kubelets; the HPA controller compares it with the target and changes the Deployment's replicas; Pods that do not fit stay Pending until a node autoscaler adds a node",
  page: "07-03-autoscaling.html", scene: "scale",
  legend: { extnet: "load from clients", controller: "controllers: HPA, VPA, node autoscaler", plumbing: "plumbing: metrics-server, kubelet", spec: "desired state: replicas, targets",
    workload: "your workload: Pods", actual: "actual state: measured use, Ready Pods", fail: "failure" },
  root: { gap: 18, items: [
    { id: "load", label: "Load", sub: "requests per second go up and down", kind: "extnet", icon: "client", n: [2, 7, 10] },
    { id: "cluster", label: "Cluster", gap: 40, cols: 1, items: [
      { plain: true, gap: 44, narrow: { cols: 1, gap: 24 }, items: [
        { id: "hpa", label: "HPA controller", sub: "every 15 s: desired = ceil(current × metric ÷ target) · ±10 % = do nothing · min ≤ desired ≤ max · scale-down waits 300 s", kind: "controller", icon: "loop", n: [3, 4, 10], wrap: 40 },
        { id: "ms", label: "metrics-server", sub: "add-on, not built in · reads every kubelet each 15 s · serves metrics.k8s.io · kubectl top", kind: "plumbing", icon: "search", n: [1, 5, 6], wrap: 34 },
      ] },
      { plain: true, gap: 44, narrow: { cols: 1, gap: 24 }, items: [
        { id: "deploy", label: "Deployment web", sub: "spec.replicas is written by the HPA (leave it out of your YAML) · containers need a CPU request", kind: "spec", icon: "deployment", n: 4, wrap: 34 },
        { id: "nodes", label: "Worker nodes", gap: 14, cols: 1, items: [
          { id: "pods", label: "Pods web", sub: "CPU use as % of the request, averaged", kind: "workload", icon: "pod", n: [1, 2, 8], wrap: 30 },
        ] },
        { id: "newnode", label: "New node", optional: true, gap: 14, cols: 1, items: [
          { id: "pods2", label: "the Pending Pods", sub: "placed once the node is Ready", kind: "workload", icon: "pod", n: 9, wrap: 24 },
        ] },
      ] },
      { plain: true, gap: 20, narrow: { cols: 1 }, items: [
        { id: "ca", label: "Cluster Autoscaler / Karpenter", sub: "cloud only · Pending Pod = add a node · underused node = drain and remove · looks at requests, not at use", kind: "controller", icon: "cloud", n: [9, 10], optional: true, wrap: 50 },
        { id: "vpa", label: "VPA (add-on)", sub: "recommends or sets requests · modes Off, Initial, Recreate, InPlaceOrRecreate · not with an HPA on the same metric", kind: "controller", icon: "knobs", optional: true, wrap: 50 },
      ] },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { label: "What breaks", tone: "fail", wrap: 46, lines: [
        { n: 5, text: "No metrics-server (kind's default): TARGETS <unknown>, nothing scales." },
        { n: 8, text: "Nodes full (imagined small nodes; a kind node reports the whole machine): new Pods Pending. Without a node autoscaler, forever." },
        "No CPU request on a container: the HPA cannot compute a percentage.",
        "replicas: in the manifest: every apply resets what the HPA chose.",
        "HPA and VPA both on CPU: they fight.",
      ] },
      { label: "Fix and check", wrap: 44, lines: [
        { n: 6, text: "Install metrics-server; on kind add --kubelet-insecure-tls." },
        { n: 9, text: "A node autoscaler adds a node (cloud). No autoscaler: lower max or the requests." },
        "kubectl get hpa · kubectl describe hpa web",
        "kubectl top pods · kubectl top nodes",
      ] },
      { label: "Remember", wrap: 40, lines: [
        "Scale up at once: at most double, or +4 Pods, per 15 s.",
        "Scale down: the highest wish of the last 300 s wins.",
        "Several metrics: the largest desired count wins.",
        "HPA = how many. VPA = how big. Node autoscaler = where.",
      ] },
    ] },
  ] },
  links: [
    { from: "load", to: "cluster", label: "requests" },
    { from: "ms", to: "hpa", label: "CPU use" },
    { from: "deploy", to: "nodes", label: "Pods" },
  ],
  flow: [
    "<b>Steady.</b> metrics-server reads the kubelets; use is under the target.",
    "<b>Load.</b> Average CPU climbs to 90 % of the request.",
    "<b>Compute.</b> ceil(2 × 90 ÷ 50) = 4.",
    "<b>Scale out.</b> The HPA sets replicas to 4; use falls to the target.",
    { tag: "problem", html: "<b>No metrics.</b> Without metrics-server the HPA is blind." },
    { tag: "fix", html: "<b>Install.</b> metrics-server, with the kind flag." },
    "<b>More load.</b> The HPA asks for 6.",
    { tag: "problem", html: "<b>Pending.</b> Two Pods fit on no node." },
    { tag: "fix", html: "<b>Add node.</b> A node autoscaler adds one; the scheduler places them." },
    "<b>Scale in.</b> Load drops: wait 300 s, fewer Pods, then fewer nodes.",
  ],
});
