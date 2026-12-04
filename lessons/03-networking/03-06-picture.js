/* 03-06 Service registration and discovery: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (in 03-07) can load it too.
   The numbers are the steps of the scene "discover" in 03-06-service-discovery.html. */
K8sLab.onePicture.define("03-06", {
  title: "A name is registered, then found",
  label: "Registration: a Service is posted, gets a ClusterIP, the cluster DNS records it, kube-proxy writes rules. Discovery: a container asks the cluster DNS, gets the ClusterIP, and the node's kernel rewrites the packet to a Pod IP",
  page: "03-06-service-discovery.html", scene: "discover",
  legend: { spec: "desired state: the Service you post", svcnet: "the Service: name, ClusterIP, DNS record", plumbing: "plumbing: API server, cluster DNS, kubelet, kernel rules",
    workload: "your workload: Pods", podnet: "Pod IPs", fail: "failure" },
  root: { gap: 18, items: [
    { id: "reg", label: "Registration (automatic)", sub: "the developer picks the name; Kubernetes does the rest", cols: 4, mid: { cols: 2 }, narrow: { cols: 1 }, items: [
      { id: "post", label: "Service cer", sub: "kubectl apply: a name, a selector, a named port", kind: "spec", icon: "doc", n: 1 },
      { id: "api", label: "API server", sub: "authn, authz · allocates ClusterIP 10.96.200.217 · stores it", kind: "plumbing", icon: "apiserver", n: 2 },
      { id: "dns", label: "Cluster DNS", sub: "coredns Pods + Deployment, Service kube-dns 10.96.0.10, ns kube-system. Watches Services: A + SRV records", kind: "plumbing", icon: "dns", n: [3, 10, 11] },
      { id: "kp", label: "EndpointSlices + kube-proxy", sub: "Pod IPs of the Service → kernel rules on every node", kind: "plumbing", icon: "proxy", n: 4 },
    ] },
    { id: "disc", label: "Discovery (automatic)", sub: "the app only knows the name", cols: 4, mid: { cols: 2 }, narrow: { cols: 1 }, items: [
      { id: "app", label: "Pod enterprise", kind: "workload", icon: "pod", n: [5, 6], wrap: 30, lines: [
        "/etc/resolv.conf, written by the kubelet:",
        "nameserver 10.96.0.10",
        "search default.svc.cluster.local svc.cluster.local cluster.local",
        "options ndots:5",
      ] },
      { id: "q", label: "DNS query", sub: "\"cer\" + search domain = cer.default.svc.cluster.local → answer: the ClusterIP", kind: "svcnet", icon: "dns", n: [6, 7] },
      { id: "kern", label: "Node kernel", sub: "no route to the service network → default gateway → node. kube-proxy's rule rewrites ClusterIP → Pod IP", kind: "plumbing", icon: "proxy", n: [8, 9] },
      { id: "cer", label: "Pods cerritos", sub: "10.244.2.9 · 10.244.2.10, on another node", kind: "workload", icon: "pod", n: 9 },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { label: "What breaks", tone: "fail", wrap: 46, lines: [
        { n: 10, text: "No Ready cluster DNS Pods: every name lookup times out, for every Pod. Services still work by IP." },
        "dnsPolicy: Default, or hostNetwork without ClusterFirstWithHostNet: the Pod asks the node's DNS; Service names are unknown.",
        "nameserver in resolv.conf ≠ the kube-dns ClusterIP: queries go nowhere.",
        "A short name for a Service in another Namespace: NXDOMAIN (lesson 03-07).",
      ] },
      { label: "Remember", wrap: 46, lines: [
        "Service registry = the cluster DNS. The Service is always called kube-dns; label k8s-app=kube-dns.",
        "A record: name → ClusterIP (headless: → Pod IPs). SRV: _port._proto.name → port.",
        "Fewer than 5 dots: search list first, then the name as written. A trailing dot: as written only.",
        "A ClusterIP is virtual: it exists only in kernel rules.",
        "External names are forwarded upstream by CoreDNS.",
      ] },
    ] },
  ] },
  links: [
    { from: "post", to: "api" }, { from: "api", to: "dns" }, { from: "dns", to: "kp", dashed: true },
    { from: "app", to: "q" }, { from: "q", to: "kern", dashed: true }, { from: "kern", to: "cer" },
  ],
  flow: [
    "<b>Name.</b> You post a Service named <code>cer</code>.",
    "<b>IP.</b> The API server assigns a ClusterIP.",
    "<b>Register.</b> The cluster DNS adds A and SRV records.",
    "<b>Slices.</b> EndpointSlices; kube-proxy's rules.",
    "<b>resolv.</b> The kubelet writes <code>/etc/resolv.conf</code>.",
    "<b>Query.</b> <code>cer</code> + search domain → the cluster DNS.",
    "<b>Answer.</b> The ClusterIP.",
    "<b>No route.</b> To the default gateway: the node.",
    "<b>Rewrite.</b> Kernel rule: ClusterIP → a Pod IP.",
    { tag: "problem", html: "<b>DNS down.</b> No DNS Pods: no names." },
    { tag: "fix", html: "<b>DNS back.</b> The Deployment restores them." },
  ],
});
