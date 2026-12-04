/* 06-02 How Kubernetes runs Wasm: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (in 06-03) can load it too.
   The numbers are the steps of the scene "shim" in 06-02-wasm-runtimes.html. */
K8sLab.onePicture.define("06-02", {
  title: "Wasm on Kubernetes: Pod → RuntimeClass → containerd → shim",
  label: "A Pod names a RuntimeClass; the RuntimeClass names a handler and a node selector; on the labeled node the kubelet passes the handler to containerd, which starts the Spin shim that runs the Wasm app, next to the runc shim and a Linux container",
  page: "06-02-wasm-runtimes.html", scene: "shim",
  legend: { spec: "desired state: Pod spec, RuntimeClass", plumbing: "plumbing: kubelet, containerd, shims", workload: "your workload: Wasm app, Linux container",
    extnet: "traffic from outside", svcnet: "Service (ClusterIP)", fail: "failure" },
  root: { gap: 18, items: [
    { plain: true, cols: 3, narrow: { cols: 1 }, mid: { cols: 1 }, items: [
      { id: "pod", label: "Pod spec", kind: "spec", icon: "pod", n: [5, 10, 11], wrap: 34, lines: [
        "runtimeClassName: rc-spin",
        "image: an OCI image that holds a .wasm",
        { n: 10, text: "no runtimeClassName = the default handler: runc" },
      ] },
      { id: "rc", label: "RuntimeClass rc-spin", kind: "spec", icon: "doc", n: [4, 7], wrap: 36, lines: [
        "node.k8s.io/v1 · cluster-wide",
        "handler: spin = a name in containerd's config",
        { n: 7, text: "scheduling.nodeSelector: wasm=yes = only nodes with the shim" },
        "overhead · scheduling.tolerations (optional)",
      ] },
      { id: "path", label: "The request", sub: "unchanged: same Ingress, Service, Pod IP", kind: "extnet", icon: "ingress", n: 9, wrap: 34 },
    ] },
    { plain: true, cols: 2, narrow: { cols: 1 }, mid: { cols: 1 }, items: [
      { id: "w2", label: "Worker 2 · label wasm=yes", flex: 3, items: [
        { id: "kubelet", label: "kubelet", sub: "CRI: RunPodSandbox(runtime_handler: spin)", kind: "plumbing", icon: "kubelet", n: 8, wrap: 44 },
        { id: "ctrd", label: "containerd, its shims, what they run", sub: "one containerd, unchanged. config: runtimes.<handler>.runtime_type", cols: 2, narrow: { cols: 1 }, items: [
          { id: "ss", label: "Spin shim", sub: ["containerd-shim-spin-v2", "one binary = runwasi + the Spin runtime"], kind: "plumbing", icon: "runtime", n: [2, 3, 8] },
          { id: "sr", label: "runc shim", sub: ["containerd-shim-runc-v2", "runc creates the container and exits; the shim stays"], kind: "plumbing", icon: "runtime", n: 1 },
          { id: "wasm", label: "Wasm app", sub: "inside the shim's runtime, in the Pod's namespaces + cgroup", kind: "workload", icon: "image", n: [8, 9] },
          { id: "lc", label: "Linux container", sub: "a process on the node's kernel", kind: "workload", icon: "container", n: 1 },
        ] },
      ] },
      { id: "w1", label: "Worker 1 · no label", items: [
        { id: "plain", label: "kubelet + containerd", sub: "runc shim only: no handler named spin", kind: "plumbing", icon: "node", n: 6 },
      ] },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { label: "What breaks", tone: "fail", wrap: 46, lines: [
        { n: 6, text: "Pod lands on a node without the handler: stuck ContainerCreating, FailedCreatePodSandBox, no runtime for \"spin\" is configured." },
        { n: 10, text: "Wasm image without runtimeClassName: runc tries to execute it as a Linux program and fails." },
        "runtimeClassName names no RuntimeClass: the Pod is refused.",
        "nodeSelector label on no node: Pending, FailedScheduling.",
        "Shim binary missing or not registered in containerd's config: same as 6.",
      ] },
      { label: "Remember", wrap: 46, lines: [
        "Everything below containerd is hidden from Kubernetes: swap the shim, keep the rest.",
        "Shim name: containerd-shim-<runtime>-<version>. runtime_type io.containerd.spin.v2 → containerd-shim-spin-v2.",
        "The book: Spin and Slight shims v1 (deislabs, archived). Today: spinframework/containerd-shim-spin, v2.",
        "SpinKube (today): SpinApp → spin-operator → Deployment + Service; runtime-class-manager installs the shim.",
        "Workflow: compile → OCI image → shim on a node → RuntimeClass → Pod names it.",
      ] },
    ] },
  ] },
  links: [
    { from: "pod", to: "rc", mid: false, narrow: false },
    { from: "kubelet", to: "ctrd", label: "CRI", narrow: { label: "" } },
    { from: "ss", to: "wasm", narrow: false },
    { from: "sr", to: "lc", narrow: false },
  ],
  flow: [
    "<b>Today.</b> kubelet → containerd → runc shim → Linux container.",
    "<b>Swap.</b> Add a Wasm shim under the same containerd.",
    "<b>Shim.</b> One binary: runwasi + a Wasm runtime.",
    "<b>Class.</b> RuntimeClass: a name for a handler.",
    "<b>Pod.</b> <code>runtimeClassName: rc-spin</code>.",
    { tag: "problem", html: "<b>No shim.</b> Wrong node: stuck ContainerCreating." },
    { tag: "fix", html: "<b>Label.</b> Node label + <code>scheduling.nodeSelector</code>." },
    "<b>Start.</b> kubelet passes the handler; containerd starts the shim.",
    "<b>Request.</b> Ingress → Service → Pod IP, as always.",
    { tag: "problem", html: "<b>No class.</b> runc cannot run a .wasm." },
    { tag: "fix", html: "<b>Name it.</b> Add <code>runtimeClassName</code>." },
  ],
});
