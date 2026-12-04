/* 03-02 Services hands-on: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (in 03-07) can load it too.
   The numbers are the steps of the scene "expose" in 03-02-services-hands-on.html. */
K8sLab.onePicture.define("03-02", {
  title: "A LoadBalancer Service, made twice, read line by line",
  label: "kubectl expose and lb.yml create a Service; a cloud controller provides the external address; a request goes load balancer, NodePort, ClusterIP, Pod; the EndpointSlice lists the ten Pods",
  page: "03-02-services-hands-on.html", scene: "expose",
  legend: { spec: "desired state: the command, lb.yml", extnet: "from outside: load balancer, NodePort", svcnet: "the Service, its EndpointSlice", podnet: "Pod IPs",
    workload: "your workload: Pods", controller: "control loop: the cloud controller", plumbing: "plumbing: kubectl, kube-proxy", fail: "failure" },
  root: { gap: 18, items: [
    { plain: true, narrow: { cols: 1 }, items: [
      { id: "imp", label: "kubectl expose", sub: "expose deployment svc-test --type=LoadBalancer. Copies selector and port from the Deployment. Quick; leaves no file", kind: "spec", icon: "kubectl", n: [2, 8], wrap: 44 },
      { id: "decl", label: "lb.yml", sub: "name cloud-lb · type LoadBalancer · port 9000 → targetPort 8080 · selector chapter: services. kubectl apply -f", kind: "spec", icon: "doc", n: [9, 11], wrap: 44 },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { id: "cloud", label: "Cloud controller", sub: "the book: GKE's load balancer, or localhost. Here: cloud-provider-kind on your machine, one Envoy container per Service", kind: "controller", icon: "cloud", n: 5, wrap: 40 },
      { id: "svc", label: "Service (type LoadBalancer)", kind: "svcnet", icon: "service", n: [2, 7], flex: 2, wrap: 56, lines: [
        "CLUSTER-IP 10.96.19.33 · inside only",
        { n: 5, text: "EXTERNAL-IP: <pending> until a controller writes status.loadBalancer" },
        "PORT(S) 8080:31755/TCP = port : NodePort (random, 30000–32767)",
        "Session Affinity: None | ClientIP · External Traffic Policy: Cluster | Local",
      ] },
    ] },
    { id: "pathrow", label: "One request", sub: "three Service types stacked", cols: 4, mid: { cols: 2 }, narrow: { cols: 1 }, items: [
      { id: "lb", label: "Load balancer", sub: "port 8080 (kind: localhost:42381 in front)", kind: "extnet", icon: "lb", n: 6 },
      { id: "np", label: "NodePort", sub: ":31755 on every node", kind: "extnet", icon: "node", n: [3, 6] },
      { id: "cip", label: "ClusterIP rules", sub: "kube-proxy: pick one endpoint", kind: "plumbing", icon: "proxy", n: 3 },
      { id: "pods", label: "10 Pods", sub: "chapter=services · listen on 8080", kind: "workload", icon: "pod", n: [1, 6] },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { id: "eps", label: "EndpointSlice", sub: "kubectl get endpointslices -l kubernetes.io/service-name=<svc>. PORTS = targetPort · ENDPOINTS = Ready Pod IPs · >100 Pods = more slices · deleted with the Service", kind: "svcnet", icon: "table", n: 3, wrap: 50 },
      { id: "pf", label: "kubectl port-forward svc/cloud-lb 9000:9000", sub: "a tunnel through the API server to ONE Pod. For debugging", kind: "plumbing", icon: "kubectl", n: 12, wrap: 44 },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { label: "What breaks", tone: "fail", wrap: 46, lines: [
        { n: 4, text: "No cloud controller: EXTERNAL-IP stays <pending>. Not an error; it waits forever." },
        { n: 10, text: "targetPort is not the app's port: 10 Ready endpoints, every request refused." },
        "Selector typo: Endpoints <none>.",
        "On a cloud: a load balancer left behind keeps costing money. Delete the Service first.",
      ] },
      { label: "Remember", wrap: 46, lines: [
        "LoadBalancer = NodePort + ClusterIP underneath; you get all three.",
        "Service kubernetes (10.96.0.1:443) = the API server, inside every cluster.",
        "Cluster: all nodes' Pods, source IP hidden. Local: this node's Pods, source IP kept.",
        "ClientIP stickiness is an anti-pattern: keep state out of Pods.",
        "apiVersion: v1 = the core group.",
      ] },
    ] },
  ] },
  links: [
    { from: "cloud", to: "svc" },
    { from: "lb", to: "np" }, { from: "np", to: "cip" }, { from: "cip", to: "pods" },
  ],
  flow: [
    "<b>Deploy.</b> Ten Pods on 8080, label chapter=services.",
    "<b>Expose.</b> One command: Service, ClusterIP, NodePort.",
    "<b>Slice.</b> EndpointSlice with 10 Pod IPs; rules on every node.",
    { tag: "problem", html: "<b>Pending.</b> No cloud: no external IP." },
    { tag: "fix", html: "<b>Cloud.</b> cloud-provider-kind provides a load balancer." },
    "<b>Curl.</b> LB 8080 → NodePort 31755 → ClusterIP → Pod 8080.",
    "<b>Describe.</b> Port, TargetPort, NodePort, Endpoints, policies.",
    "<b>Delete.</b> The Service goes; the Pods stay.",
    "<b>lb.yml.</b> The same, declared: 9000 → 8080.",
    { tag: "problem", html: "<b>8081.</b> Wrong targetPort: refused." },
    { tag: "fix", html: "<b>8080.</b> targetPort = the app's port." },
    "<b>Forward.</b> <code>kubectl port-forward</code>: a debug tunnel.",
  ],
});
