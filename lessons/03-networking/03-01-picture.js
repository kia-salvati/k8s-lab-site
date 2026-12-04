/* 03-01 Services: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (in 03-07) can load it too.
   The numbers are the steps of the scene "path" in 03-01-service-theory.html. */
K8sLab.onePicture.define("03-01", {
  title: "A Service: one stable door in front of changing Pods",
  label: "Clients outside and a load balancer; a cluster with the Service object, the EndpointSlice controller and the EndpointSlice; two worker nodes with kube-proxy rules and Pods on the Pod network",
  page: "03-01-service-theory.html", scene: "path",
  legend: { extnet: "from outside: NodePort, load balancer", svcnet: "the Service: name, ClusterIP, EndpointSlice", podnet: "Pod IPs, the Pod network",
    workload: "your workload: Pods", controller: "control loop: EndpointSlice controller", plumbing: "plumbing: kube-proxy", fail: "failure" },
  root: { gap: 18, items: [
    { plain: true, narrow: { cols: 1 }, items: [
      { id: "client", label: "Client outside", sub: "knows a node IP, or the load balancer's address", kind: "extnet", icon: "client", n: [7, 8] },
      { id: "lb", label: "Load balancer", sub: "type: LoadBalancer. A cloud LB on a normal port, in front of the NodePorts", kind: "extnet", icon: "lb", n: 8, optional: true, flex: 2 },
    ] },
    { id: "cluster", label: "Cluster", dir: "col", gap: 26, items: [
      { id: "api", label: "API objects", sub: "what you post, and what the controller writes", kind: "plumbing", cols: 3, narrow: { cols: 1 }, items: [
        { id: "svc", label: "Service tkb", sub: "front: name tkb · ClusterIP 10.96.11.23 · port 8080. back: selector project=tkb, zone=prod", kind: "svcnet", icon: "service", n: 3, wrap: 34 },
        { id: "epc", label: "EndpointSlice controller", sub: "watches Pods: all labels match + Ready → on the list", kind: "controller", icon: "controller", n: 4, wrap: 30 },
        { id: "eps", label: "EndpointSlice", sub: "Pod IPs : targetPort 9000, ready true/false. Up to 100 per slice", kind: "svcnet", icon: "table", n: [4, 9], wrap: 30 },
      ] },
      { plain: true, narrow: { cols: 1 }, items: [
        { id: "w1", label: "Worker node 1", dir: "col", gap: 22, items: [
          { id: "kp1", label: "kube-proxy rules", sub: "in the kernel: ClusterIP:8080 or :30050 → pick a Pod → rewrite to Pod IP:9000", kind: "plumbing", icon: "proxy", n: [5, 6, 7], wrap: 36 },
          { plain: true, cols: 2, narrow: { cols: 1 }, items: [
            { id: "web", label: "Pod web", sub: "the caller: tkb:8080", kind: "workload", icon: "pod", n: 6 },
            { id: "p1", label: "Pod tkb-a", sub: "10.244.1.9", kind: "workload", icon: "pod" },
          ] },
        ] },
        { id: "w2", label: "Worker node 2", dir: "col", gap: 22, items: [
          { id: "kp2", label: "kube-proxy rules", sub: "the same rules on every node. iptables (default) · nftables · IPVS (deprecated)", kind: "plumbing", icon: "proxy", n: 5, wrap: 36 },
          { plain: true, cols: 2, narrow: { cols: 1 }, items: [
            { id: "p2", label: "Pod tkb-b → tkb-d", sub: "10.244.2.7 → 10.244.2.31", kind: "workload", icon: "pod", n: [1, 2] },
            { id: "p3", label: "Pod tkb-c", sub: "10.244.2.8", kind: "workload", icon: "pod", n: 9 },
          ] },
        ] },
      ] },
      { id: "podnet", label: "Pod network", sub: "flat: every Pod has an IP and reaches every other Pod, across nodes, without NAT. Built by a CNI plugin (kind: kindnet)", kind: "podnet", n: 1, wrap: 110 },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { label: "What breaks", tone: "fail", wrap: 46, lines: [
        { n: 2, text: "A Pod is replaced: its IP is gone. Anything that called the Pod IP times out." },
        { n: 10, text: "Selector matches no Pod: empty EndpointSlice, connection refused. kubectl get svc looks normal." },
        "targetPort is not the app's port: full slice, connection refused.",
        "nodePort outside 30000–32767: the API server rejects the Service.",
        "ClusterIP from outside the cluster: not routable.",
      ] },
      { label: "Remember", wrap: 46, lines: [
        "ClusterIP ⊂ NodePort ⊂ LoadBalancer: each type contains the one before.",
        "port = the Service's · targetPort = the app's (default: = port) · nodePort = every node's.",
        { n: 5, text: "A ClusterIP is virtual: it exists only in kernel rules. Random pick per connection." },
        { n: 9, text: "Healthy = Ready. A not-Ready Pod leaves the rules, and returns by itself." },
        "Endpoints API: deprecated since 1.33. Read EndpointSlices.",
      ] },
    ] },
  ] },
  links: [
    { from: "client", to: "lb", label: ":8080" },
    { from: "svc", to: "epc", arrow: false, dashed: true },
    { from: "epc", to: "eps" },
    { from: "web", to: "kp1" },
  ],
  flow: [
    "<b>Pod net.</b> Pod to Pod by IP, across nodes.",
    { tag: "problem", html: "<b>Churn.</b> The Pod is replaced; its IP is dead." },
    { tag: "fix", html: "<b>Service.</b> A stable name, ClusterIP and port; a selector." },
    "<b>Slice.</b> The controller lists the Ready matching Pods.",
    "<b>Rules.</b> kube-proxy writes kernel rules on every node.",
    "<b>ClusterIP.</b> From a Pod: name → ClusterIP → a Pod IP.",
    "<b>NodePort.</b> From outside: any node, port 30050.",
    "<b>LB.</b> A load balancer in front of the NodePorts.",
    "<b>Not Ready.</b> ready: false → no traffic.",
    { tag: "problem", html: "<b>No match.</b> Wrong selector: empty slice, refused." },
    { tag: "fix", html: "<b>Relabel.</b> Selector and labels agree again." },
  ],
});
