/* 02-01 Pod theory: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (the last lesson of module 02) can load it too.
   The numbers are the steps of the scene "pod" in 02-01-pod-theory.html. */
K8sLab.onePicture.define("02-01", {
  title: "A Pod: one shared environment, scheduled, started and replaced as one",
  label: "A worker node with a kubelet and containerd, and a Pod on it: a pause container that holds the shared network, IPC and hostname namespaces, an app container, a helper container and a volume. A second worker node holds the replacement Pod",
  page: "02-01-pod-theory.html", scene: "pod",
  legend: { workload: "your workload: Pods, containers", plumbing: "plumbing: API server, kubelet, runtime, pause", controller: "control loops: controllers",
    podnet: "the Pod's IP", fail: "failure" },
  root: { gap: 18, items: [
    { plain: true, cols: 2, narrow: { cols: 1 }, items: [
      { id: "api", label: "API server", sub: "the Pod object: one spec, one node name, one status", kind: "plumbing", icon: "apiserver", n: 1 },
      { id: "ctl", label: "A controller", sub: "Deployment, StatefulSet, Job… replaces dead Pods. A bare Pod has none", kind: "controller", icon: "controller", n: 10 },
    ] },
    { plain: true, items: [
      { id: "w1", label: "Worker node 1", sub: "the whole Pod runs here", dir: "col", gap: 22, flex: 3, items: [
        { plain: true, cols: 2, gap: 44, narrow: { cols: 1, gap: 22 }, items: [
          { id: "kubelet", label: "kubelet", sub: "sees the Pod bound to its node, reports its status", kind: "plumbing", icon: "kubelet", n: 1 },
          { id: "runtime", label: "containerd", sub: "builds the sandbox, then starts each container in it", kind: "plumbing", icon: "runtime", n: 2 },
        ] },
        { id: "pod", label: "Pod", sub: "the unit of scheduling, scaling and replacement. Ready only when every container is", kind: "workload", dir: "col", gap: 16, n: 6, items: [
          { id: "pause", label: "pause container (the sandbox)", sub: "holds what the containers share: network (1 IP, 1 localhost, 1 port space), IPC, hostname", kind: "plumbing", icon: "container", n: 2, wrap: 80 },
          { plain: true, cols: 2, gap: 44, narrow: { cols: 1, gap: 16 }, items: [
            { id: "app", label: "app container  :8080", sub: "own filesystem, own process tree", kind: "workload", icon: "container", n: 4 },
            { id: "helper", label: "helper container  :5005", sub: "reaches the app on localhost:8080", kind: "workload", icon: "container", n: 5 },
          ] },
          { id: "vol", label: "volume", sub: "mounted by both. An emptyDir dies with the Pod", kind: "plumbing", icon: "volume", n: 3, wrap: 80 },
        ] },
      ] },
      { id: "w2", label: "Worker node 2", sub: "where the replacement lands", dir: "col", gap: 22, items: [
        { id: "kubelet2", label: "kubelet", sub: "+ containerd", kind: "plumbing", icon: "kubelet" },
        { id: "pod2", label: "new Pod", sub: "same spec. New UID, new IP, empty volume", kind: "workload", icon: "pod", optional: true, n: 10 },
      ] },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { label: "What breaks", tone: "fail", wrap: 46, lines: [
        { n: 7, text: "Two containers of one Pod listen on the same port: the second one crashes (address already in use). READY 1/2." },
        { n: 8, text: "Fix: one port per container. A new Pod: you cannot edit ports on a live one." },
        { n: 9, text: "The node dies: the Pod, its IP and its emptyDir go with it. Nothing brings a bare Pod back." },
        { n: 10, text: "Fix: let a controller own the Pod. It makes a new one on another node." },
      ] },
      { label: "Remember", wrap: 46, lines: [
        "Shared by the containers of a Pod: IP and ports, localhost, IPC, hostname, volumes.",
        "Not shared: the filesystem (each has its image's) and, by default, the process tree.",
        "Scale = more Pods, never more containers in a Pod.",
        "Mortal and immutable: never repaired, never moved. Replaced.",
        "Pod = wrapper for any workload: containers, Wasm; with add-ons serverless (Knative) and VMs (KubeVirt).",
      ] },
    ] },
  ] },
  links: [
    { from: "api", to: "kubelet", both: true, label: "watch, report", at: 0.8, narrow: false },
    { from: "kubelet", to: "runtime", label: "CRI" },
    { from: "app", to: "helper", both: true, label: "localhost", kind: "podnet", narrow: false },
  ],
  flow: [
    "<b>Bound.</b> The scheduler gave the whole Pod one node. That node's kubelet sees it.",
    "<b>Sandbox.</b> containerd starts the pause container: the Pod's network, IPC and hostname. The CNI plugin gives it the Pod IP.",
    "<b>Volume.</b> The kubelet prepares the Pod's volumes before any app container.",
    "<b>App.</b> The app container starts inside the sandbox: it gets the Pod's IP, not its own.",
    "<b>Helper.</b> Same IP, same localhost, same volume. Its own filesystem and processes.",
    "<b>Ready.</b> 2/2 containers ready = the Pod is Ready. 1/2 is not.",
    { tag: "problem", html: "<b>Port clash.</b> Both containers want :8080 in the one shared network: the second crashes." },
    { tag: "fix", html: "<b>Own ports.</b> A new Pod with :8080 and :5005." },
    { tag: "problem", html: "<b>The node dies.</b> The Pod is gone, with its IP and its emptyDir." },
    { tag: "fix", html: "<b>Replaced.</b> A controller creates a new Pod elsewhere: new UID, new IP." },
  ],
});
