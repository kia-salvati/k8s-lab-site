/* 02-07 Create, inspect and scale a Deployment: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (02-08) can load it too.
   The numbers are the steps of the scene "scale" in 02-07-deployments-scale.html. */
K8sLab.onePicture.define("02-07", {
  title: "<code>deploy.yml</code> + <code>lb.yml</code>: ten Pods and a way in",
  label: "kubectl applies deploy.yml and lb.yml; the Deployment hello-deploy owns a ReplicaSet that owns ten Pods on two worker nodes; the Service lb-svc selects the same label; a load balancer outside the cluster brings a browser's request in",
  page: "02-07-deployments-scale.html", scene: "scale",
  legend: { spec: "desired state: the files, Deployment, ReplicaSet", controller: "control loops", workload: "your workload: Pods",
    plumbing: "plumbing: kubectl, API server", svcnet: "the Service", extnet: "external traffic", fail: "failure" },
  root: { gap: 18, items: [
    { plain: true, cols: 3, narrow: { cols: 1 }, items: [
      { id: "dy", label: "deploy.yml", sub: "replicas: 10 · selector app: hello-world · template: image k8sbook:1.0, port 8080", kind: "spec", icon: "doc", n: 1 },
      { id: "kubectl", label: "kubectl", sub: "apply -f (declarative) · scale --replicas (imperative) · get, describe, diff", kind: "plumbing", icon: "kubectl", n: [8, 10] },
      { id: "ly", label: "lb.yml", sub: "Service, type LoadBalancer, port 8080, selector app: hello-world", kind: "spec", icon: "doc", n: 5 },
    ] },
    { id: "cluster", label: "Cluster", sub: "apply = a record of intent in the cluster store; the controllers make it true and keep it true", dir: "col", gap: 22, items: [
      { plain: true, narrow: { cols: 1 }, items: [
        { id: "api", label: "API server", sub: "stores the objects; kubectl sends your kubeconfig credentials with every request", kind: "plumbing", icon: "apiserver", wrap: 50 },
        { id: "cm", label: "Deployment + ReplicaSet controllers", sub: "wants 10, sees fewer: create. Sees more: delete. Almost instant", kind: "controller", icon: "controller", n: 2, wrap: 50 },
      ] },
      { id: "dep", label: "Deployment hello-deploy", sub: "get deploy: READY 10/10 · UP-TO-DATE 10 · AVAILABLE 10. Annotation revision: 1", kind: "spec", n: 3, items: [
        { id: "rs", label: "ReplicaSet hello-deploy-54f5d46964", sub: "name = Deployment name + hash of the Pod template. Selector adds pod-template-hash. Controlled By: Deployment/hello-deploy", kind: "spec", cols: 2, narrow: { cols: 1 }, items: [
          { id: "w1", label: "5 Pods on worker 1", sub: "label app=hello-world. Each has its own IP", kind: "workload", icon: "pod", n: 4 },
          { id: "w2", label: "5 Pods on worker 2", sub: "identical. Names end in 5 random characters", kind: "workload", icon: "pod" },
        ] },
      ] },
      { id: "svc", label: "Service lb-svc", sub: "one stable name and address. Its endpoints = the Ready Pods with label app=hello-world: 10, or 5 after scaling", kind: "svcnet", icon: "service", n: [5, 12], wrap: 90 },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { id: "lb", label: "Load balancer", sub: "the book: localhost (Docker Desktop) or a cloud address. kind: cloud-provider-kind", kind: "extnet", icon: "lb", n: 7, wrap: 34, items: [
        { id: "user", label: "Browser", sub: "sees \"Kubernetes rocks!\"", kind: "extnet", icon: "client" } ] },
      { label: "What breaks", tone: "fail", wrap: 46, lines: [
        { n: 4, text: "Pods without a Service: ten changing IPs, none reachable from outside." },
        { n: 6, text: "EXTERNAL-IP <pending>: nobody hands out load balancers (kind without cloud-provider-kind)." },
        { n: 9, text: "Drift: scaled to 5 by command, the file says 10. The next apply brings 10 back." },
        { n: 11, text: "A typo in the Service's selector: 0 endpoints, no error anywhere." },
      ] },
      { label: "Remember", wrap: 46, lines: [
        { n: 10, text: "Every change in the YAML, then apply. kubectl diff shows it first." },
        "Only spec.template changes the hash. replicas does not: same ReplicaSet.",
        "revisionHistoryLimit default 10 · progressDeadlineSeconds default 600 · minReadySeconds default 0.",
        "Scaling is near-instant. A rolling update is not.",
      ] },
    ] },
  ] },
  links: [
    { from: "dy", to: "kubectl" },
    { from: "ly", to: "kubectl" },
    { from: "kubectl", to: "api", label: "HTTPS", mid: false, narrow: false },
    { from: "api", to: "cm", both: true, label: "watch", narrow: false },
    { from: "svc", to: "dep", label: "selects Pods by label", narrow: false },
    { from: "lb", to: "svc", label: "8080", mid: false, narrow: false },
  ],
  flow: [
    "<b>Apply</b> <code>deploy.yml</code>: the Deployment is stored.",
    "<b>Ten Pods.</b> Deployment controller → ReplicaSet → 10 Pods, 5 + 5.",
    "<b>Inspect.</b> <code>get deploy</code>, <code>describe deploy</code>, <code>get rs</code>, <code>describe rs</code>.",
    { tag: "problem", html: "<b>No way in.</b> Ten Pod IPs, nothing reachable." },
    { tag: "fix", html: "<b>Service.</b> <code>lb.yml</code> selects <code>app: hello-world</code>: 10 endpoints." },
    { tag: "problem", html: "<b>Pending.</b> No load balancer on a bare kind cluster." },
    { tag: "fix", html: "<b>Reach it.</b> cloud-provider-kind (or a port-forward)." },
    "<b>Scale.</b> <code>kubectl scale … --replicas 5</code>: 5/5 almost at once.",
    { tag: "problem", html: "<b>Drift.</b> Live 5, file 10." },
    { tag: "fix", html: "<b>Sync.</b> Change the YAML, apply the YAML: 10/10." },
    { tag: "problem", html: "<b>Typo.</b> The Service selects nothing." },
    { tag: "fix", html: "<b>Match.</b> Selector = the Pods' label." },
  ],
});
