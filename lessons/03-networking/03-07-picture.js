/* 03-07 DNS across Namespaces and troubleshooting: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (in this same lesson) can load it too.
   The numbers are the steps of the scene "lookup" in 03-07-dns-troubleshooting.html. */
K8sLab.onePicture.define("03-07", {
  title: "One name, two Namespaces; and where a call can break",
  label: "The cluster DNS in kube-system; Namespace dev with the Pod jump, Service ent and its Pods; Namespace prod with its own Service ent; a troubleshooting Pod; the order of checks",
  page: "03-07-dns-troubleshooting.html", scene: "lookup",
  legend: { svcnet: "Services: names and ClusterIPs", workload: "your workload: Pods", plumbing: "plumbing: the cluster DNS", spec: "desired state: sd-example.yml", fail: "failure" },
  root: { gap: 18, items: [
    { plain: true, narrow: { cols: 1 }, items: [
      { id: "name", label: "<service>.<namespace>.svc.cluster.local", sub: "the FQDN. cluster.local = the cluster domain. Names are unique within a Namespace, not across", kind: "svcnet", icon: "text", n: 2, wrap: 50, flex: 2 },
      { id: "dns", label: "Cluster DNS (ns kube-system)", sub: "Deployment coredns · Service kube-dns :53 TCP/UDP · EndpointSlice kube-dns-… · label k8s-app=kube-dns", kind: "plumbing", icon: "dns", n: [7, 9, 10], wrap: 40 },
    ] },
    { id: "cluster", label: "sd-example.yml", sub: "the same Deployment and Service names in two Namespaces", cols: 2, narrow: { cols: 1 }, n: 1, items: [
      { id: "dev", label: "Namespace dev", dir: "col", gap: 16, items: [
        { id: "jump", label: "Pod jump", sub: "resolv.conf: search dev.svc.cluster.local svc.cluster.local cluster.local", kind: "workload", icon: "pod", n: [3, 4], wrap: 36 },
        { id: "entD", label: "Service ent", sub: "ent.dev.svc.cluster.local · curl ent:8080 → \"Hello from the DEV Namespace!\"", kind: "svcnet", icon: "service", n: 4, wrap: 36 },
      ] },
      { id: "prod", label: "Namespace prod", dir: "col", gap: 16, items: [
        { id: "entP", label: "Service ent", sub: "ent.prod.svc.cluster.local · curl ent.prod.svc.cluster.local:8080 (or ent.prod) → PROD", kind: "svcnet", icon: "service", n: 6, wrap: 36 },
        { id: "dbg", label: "Pod dnsutils (any Namespace)", sub: "kubectl run -it dnsutils --image …/jessie-dnsutils:1.7 · nslookup kubernetes · dig", kind: "workload", icon: "tool", n: 8, wrap: 36, optional: true },
      ] },
    ] },
    { id: "order", label: "Where does it break? Check in this order", kind: "plumbing", icon: "search", wrap: 110, lines: [
      { n: 9, text: "1 · DNS answers? nslookup kubernetes.default → fails for every name: the DNS Pods, their Service, their slice" },
      { n: 5, text: "2 · this name resolves? NXDOMAIN / Could not resolve host: add the Namespace, check the spelling" },
      { n: 11, text: "3 · endpoints? kubectl get endpointslices -l kubernetes.io/service-name=<svc> → empty: selector ≠ labels, or no Ready Pod (Connection refused)" },
      { n: 12, text: "4 · port? slice PORTS = the app's port; you call the Service's port (Connection refused)" },
      { n: 13, text: "5 · NetworkPolicy? it hangs and times out (lesson 07-07)" },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { label: "What breaks", tone: "fail", wrap: 46, lines: [
        { n: 5, text: "A short name from dev always means dev's Service: the wrong environment, or NXDOMAIN." },
        { n: 9, text: "nslookup: can't resolve 'kubernetes': the cluster DNS itself is down." },
        { n: 11, text: "The name resolves and the connection is refused: no endpoints, or a wrong targetPort. Not a DNS problem." },
        "nameserver in resolv.conf ≠ the kube-dns ClusterIP.",
      ] },
      { label: "Remember", wrap: 46, lines: [
        "Short name = the caller's own Namespace. Across Namespaces: name.namespace.",
        { n: 10, text: "DNS stuck: kubectl delete pod -n kube-system -l k8s-app=kube-dns (the Deployment recreates them)." },
        "Refused = something said no. Timeout = nothing answered.",
        "kubectl get all is not all: no ConfigMaps, Secrets, Ingresses, EndpointSlices.",
        "tty + stdin keep the jump Pod's shell alive.",
      ] },
    ] },
  ] },
  links: [
    { from: "jump", to: "entD" },
    { from: "jump", to: "entP", label: "FQDN", narrow: false, mid: false },
  ],
  flow: [
    "<b>Two ns.</b> dev and prod, each with <code>ent</code>.",
    "<b>FQDN.</b> The Namespace is part of the name.",
    "<b>resolv.</b> jump's search list starts with dev.",
    "<b>Local.</b> <code>curl ent:8080</code> → DEV.",
    { tag: "problem", html: "<b>Short.</b> A short name cannot leave its Namespace." },
    { tag: "fix", html: "<b>Remote.</b> <code>ent.prod.svc.cluster.local</code> → PROD." },
    "<b>Checklist.</b> coredns Pods, kube-dns Service, its slice.",
    "<b>dnsutils.</b> <code>nslookup kubernetes</code> from a debug Pod.",
    { tag: "problem", html: "<b>No DNS.</b> can't resolve 'kubernetes'." },
    { tag: "fix", html: "<b>Restart.</b> Delete the DNS Pods." },
    { tag: "problem", html: "<b>Refused.</b> Resolves, no endpoints." },
    { tag: "fix", html: "<b>Endpoints.</b> Selector, then targetPort." },
    "<b>Policy.</b> A hang = dropped packets (07-07).",
  ],
});
