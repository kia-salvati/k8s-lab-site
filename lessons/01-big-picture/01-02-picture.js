/* 01-02 Architecture: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (the last lesson of module 01) can load it too.
   The numbers are the steps of the scene "apply" in 01-02-architecture.html. */
K8sLab.onePicture.define("01-02", {
  title: "A cluster, and one <code>kubectl apply</code> through it",
  label: "A Kubernetes cluster: kubectl outside; a control plane node with etcd, controller manager, scheduler, cloud controller manager and the API server; worker nodes with kubelet, containerd, kube-proxy and Pods that hold containers",
  page: "01-02-architecture.html", scene: "apply",
  legend: { spec: "desired state: your YAML", plumbing: "plumbing: API server, etcd, kubelet, runtime", controller: "control loops: controllers, scheduler",
    workload: "your workload: Pods, containers", fail: "failure" },
  root: { gap: 18, items: [
    { plain: true, narrow: { cols: 1 }, items: [
      { id: "yaml", label: "deploy.yml", sub: "desired state: 10 replicas of one container", kind: "spec", icon: "doc" },
      { id: "kubectl", label: "kubectl", sub: "you, outside the cluster. HTTPS to port 6443", kind: "plumbing", icon: "kubectl", n: 1, flex: 2 },
    ] },
    { id: "cluster", label: "Cluster", sub: "nodes (machines) + the software that runs your apps on them", dir: "col", gap: 24, items: [
      { id: "cp", label: "Control plane node", sub: "decides. Linux only. 1 in a lab, 3 or 5 in production", kind: "plumbing", dir: "col", gap: 26, items: [
        { plain: true, cols: 4, mid: { cols: 2 }, narrow: { cols: 1 }, items: [
          { id: "etcd", label: "etcd", sub: "cluster store: the only place state is kept", kind: "plumbing", icon: "etcd", n: 3 },
          { id: "cm", label: "Controller manager", sub: "control loops: make actual match desired", kind: "controller", icon: "controller", n: [4, 5] },
          { id: "sched", label: "Scheduler", sub: "picks a node for each new Pod", kind: "controller", icon: "scheduler", n: 6 },
          { id: "ccm", label: "Cloud controller manager", sub: "optional: cloud clusters only. Load balancers, routes", kind: "controller", icon: "cloud", optional: true },
        ] },
        { id: "api", label: "API server", sub: "the only front door: authentication → authorization → admission. Every other part watches it", kind: "plumbing", icon: "apiserver", n: 2, wrap: 100 },
      ] },
      { plain: true, items: [
        { id: "w1", label: "Worker node 1", sub: "runs your apps", dir: "col", gap: 22, flex: 3, items: [
          { plain: true, cols: 2, gap: 44, narrow: { cols: 1, gap: 22 }, items: [
            { id: "kubelet", label: "kubelet", sub: "node agent: watches for its Pods, reports their status", kind: "plumbing", icon: "kubelet", n: [7, 9] },
            { id: "runtime", label: "containerd", sub: "container runtime: pulls images, starts containers", kind: "plumbing", icon: "runtime", n: 8 },
          ] },
          { plain: true, cols: 2, narrow: { cols: 1 }, items: [
            { id: "podA", label: "Pod", sub: "own IP address", kind: "workload", items: [
              { label: "container", sub: "your app, from an image", kind: "workload", icon: "container" } ] },
            { id: "podB", label: "Pod", sub: "1 or more containers", kind: "workload", items: [
              { label: "container", sub: "your app, from an image", kind: "workload", icon: "container" } ] },
          ] },
          { id: "proxy", label: "kube-proxy", sub: "makes Service addresses reach the Pods", kind: "plumbing", icon: "proxy", wrap: 60 },
        ] },
        { id: "w2", label: "Worker node 2", sub: "same parts. Linux or Windows", dir: "col", gap: 22, items: [
          { id: "kubelet2", label: "kubelet", sub: "+ containerd + kube-proxy", kind: "plumbing", icon: "kubelet" },
          { label: "Pods", sub: "the other half of the app", kind: "workload", icon: "pod" },
        ] },
      ] },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { label: "What breaks", tone: "fail", wrap: 46, lines: [
        "etcd without quorum (2 of 3 replicas down): no change can be stored. Running apps keep running.",
        "A kubelet goes silent: its node is NotReady after 50 s. 5 minutes later its Pods are replaced on other nodes.",
        { n: 10, text: "More Pods than the nodes have CPU for: the rest stay Pending (Insufficient cpu)." },
        { n: 11, text: "Fix: add a worker node." },
        { n: 12, text: "Fix: request less CPU per Pod, if that is honest." },
      ] },
      { label: "Remember", wrap: 46, lines: [
        "Hub and spokes: every part talks only to the API server.",
        "Nobody gives orders. Each part watches, does its job, writes the result back.",
        "A control plane node is a node too: it also runs kubelet, containerd and kube-proxy.",
        "No Docker needed on a node: the kubelet speaks CRI to containerd (or CRI-O).",
      ] },
    ] },
  ] },
  links: [
    { from: "yaml", to: "kubectl" },
    { from: "kubectl", to: "api", enter: "right", at: 0.3 },
    { from: "etcd", to: "api", both: true, mid: { enter: "left" }, narrow: { enter: "left" } },
    { from: "cm", to: "api", both: true, mid: { enter: "right", at: 0.7 }, narrow: { enter: "left" } },
    { from: "sched", to: "api", both: true, narrow: { enter: "left" } },
    { from: "ccm", to: "api", both: true, dashed: true, narrow: { enter: "left" } },
    { from: "kubelet", to: "api", both: true, label: "watch, report", labelAt: 0.3 },
    { from: "kubelet2", to: "api", both: true, mid: false, narrow: false },
    { from: "kubelet", to: "runtime", label: "CRI" },
    { from: "runtime", to: "podB", narrow: { to: "podA" } },
  ],
  flow: [
    "<b>Apply.</b> kubectl sends <code>deploy.yml</code> to the API server.",
    "<b>Check.</b> Authentication, authorization, admission. Fail one: nothing is stored.",
    "<b>Store.</b> The Deployment is written to etcd. \"created\" = on record. Nothing runs yet.",
    "<b>Deployment controller</b> sees it and creates a ReplicaSet.",
    "<b>ReplicaSet controller</b> wants 10 Pods, sees 0, creates 10 Pod objects.",
    "<b>Scheduler</b>: filter → score → bind. Each Pod gets a node name.",
    "<b>kubelet</b> on each node sees the Pods bound to its node.",
    "<b>containerd</b> pulls the image and starts the containers.",
    "<b>Running.</b> The kubelets report status. Actual = desired. The loops keep watching.",
    { tag: "problem", html: "<b>Break it.</b> 25 replicas need more CPU than 2 workers offer: 5 Pods stay Pending." },
    { tag: "fix", html: "<b>Fix 1.</b> Add a worker node." },
    { tag: "fix", html: "<b>Fix 2.</b> Lower the CPU request per Pod." },
  ],
});
