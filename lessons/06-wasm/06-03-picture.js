/* 06-03 Wasm hands-on: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (in this lesson) can load it too.
   The numbers are the steps of the scene "ship" in 06-03-wasm-hands-on.html. */
K8sLab.onePicture.define("06-03", {
  title: "From source to curl: a Spin app on Kubernetes",
  label: "On your machine: source, spin build, a Wasm binary, an OCI image; a registry; in the cluster: a Deployment that names a RuntimeClass, a labeled worker with the Spin shim and three Pods, a Service and an Ingress; a client",
  page: "06-03-wasm-hands-on.html", scene: "ship",
  legend: { workload: "your app: source, binary, image, Pods", spec: "desired state: Deployment, RuntimeClass", plumbing: "plumbing: build tools, registry, shim",
    svcnet: "Service (ClusterIP)", extnet: "traffic from outside: client, Ingress", fail: "failure" },
  root: { gap: 18, items: [
    { id: "dev", label: "Your machine", sub: "spin new → edit → spin build → build an image → push", cols: 4, mid: { cols: 2 }, narrow: { cols: 1 }, items: [
      { id: "src", label: "Source", sub: ["src/lib.rs · spin.toml", "spin new tkb-wasm -t http-rust"], kind: "workload", icon: "doc", n: 1 },
      { id: "build", label: "spin build", sub: ["runs cargo build --target …", "book: wasm32-wasi · today: wasip1 / wasip2"], kind: "plumbing", icon: "tool", n: [2, 3, 4] },
      { id: "wasm", label: "tkb_wasm.wasm", sub: "target/<target>/release/", kind: "workload", icon: "image", n: 2 },
      { id: "img", label: "OCI image", sub: ["FROM scratch + .wasm + spin.toml", "platform wasi/wasm · 620 kB"], kind: "workload", icon: "image", n: 5 },
    ] },
    { plain: true, cols: 2, narrow: { cols: 1 }, items: [
      { id: "reg", label: "Registry", sub: "docker push · nigelpoulton/k8sbook:wasm-0.1", kind: "plumbing", icon: "registry", n: 6, wrap: 40 },
      { id: "client", label: "Client", sub: "curl http://localhost:<port>/tkb", kind: "extnet", icon: "client", n: 12, wrap: 40 },
    ] },
    { id: "cluster", label: "Cluster with Wasm shims", sub: "the book: k3d + a deislabs node image · here: kind + SpinKube's node image", gap: 16, items: [
      { plain: true, cols: 2, narrow: { cols: 1 }, items: [
        { id: "dep", label: "Deployment wasm-spin", sub: ["3 replicas · labels app=wasm", "runtimeClassName: rc-spin · command: [\"/\"]"], kind: "spec", icon: "deployment", n: 9 },
        { id: "rc", label: "RuntimeClass rc-spin", sub: ["handler: spin", "scheduling.nodeSelector: wasm=yes"], kind: "spec", icon: "doc", n: 8 },
      ] },
      { id: "node", label: "Worker · label wasm=yes", cols: 2, narrow: { cols: 1 }, items: [
        { id: "shim", label: "containerd + Spin shim", sub: ["containerd-shim-spin-v2 in /usr/local/bin", "config: runtimes.spin → io.containerd.spin.v2"], kind: "plumbing", icon: "runtime", n: 7 },
        { id: "pods", label: "3 Pods", sub: "the Wasm app, all on this node, port 80", kind: "workload", icon: "pod", n: [9, 12] },
      ] },
      { plain: true, cols: 2, narrow: { cols: 1 }, items: [
        { id: "ing", label: "Ingress ing-wasm", sub: ["/ (Prefix) → svc-wasm:80", "class: book traefik · here cloud-provider-kind"], kind: "extnet", icon: "ingress", n: [10, 11] },
        { id: "svc", label: "Service svc-wasm", sub: "ClusterIP :80 → Pods app=wasm :80", kind: "svcnet", icon: "service", n: 12 },
      ] },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { label: "What breaks", tone: "fail", wrap: 46, lines: [
        { n: 3, text: "The book's target wasm32-wasi no longer exists in Rust (removed in 1.84)." },
        { n: 10, text: "The book's ingressClassName: traefik on a cluster without Traefik: no ADDRESS, curl fails." },
        "spin.toml source path does not match where the Dockerfile copied the .wasm.",
        "handler typo, node not labeled, runtimeClassName missing: lesson 06-02.",
        "Normal kind/k3d node image: no shim, so no handler spin.",
      ] },
      { label: "Remember", wrap: 46, lines: [
        "Two prerequisites on a node: containerd running, and a Wasm shim installed AND registered.",
        "kubectl label nodes <node> wasm=yes · kubectl get runtimeclass.",
        "command: [\"/\"]: the image has no command of its own; the shim ignores the value.",
        "Today: spin registry push replaces steps 5–6, a SpinApp (SpinKube) writes step 9.",
        "Clean up: delete the app, the RuntimeClass, the label; or the whole Wasm cluster.",
      ] },
    ] },
  ] },
  links: [
    { from: "dep", to: "rc", narrow: false },
    { from: "shim", to: "pods", narrow: false },
    { from: "ing", to: "svc", narrow: false },
  ],
  flow: [
    "<b>Scaffold.</b> <code>spin new</code>: a Rust HTTP app.",
    "<b>Build.</b> <code>spin build</code> → one <code>.wasm</code>.",
    { tag: "problem", html: "<b>Old target.</b> <code>wasm32-wasi</code> is gone." },
    { tag: "fix", html: "<b>New names.</b> <code>wasip1</code>, <code>wasip2</code>; fix the paths." },
    "<b>Package.</b> <code>FROM scratch</code> image, platform wasi/wasm.",
    "<b>Push.</b> To an OCI registry.",
    "<b>Cluster.</b> Nodes with the Spin shim registered.",
    "<b>Class.</b> Label a node; RuntimeClass <code>rc-spin</code>.",
    "<b>Deploy.</b> 3 replicas, all on the labeled node.",
    { tag: "problem", html: "<b>traefik.</b> An Ingress class nobody implements." },
    { tag: "fix", html: "<b>Class.</b> <code>ingressClassName: cloud-provider-kind</code>." },
    "<b>Request.</b> <code>curl …/tkb</code> → the app answers.",
  ],
});
