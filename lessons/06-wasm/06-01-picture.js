/* 06-01 Wasm primer: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (in 06-03) can load it too.
   The numbers are the steps of the scene "waves" in 06-01-wasm-primer.html. */
K8sLab.onePicture.define("06-01", {
  title: "Wasm: one build, any host, deny by default",
  label: "One source compiled to two Linux images or to one Wasm module; an x86-64 server and an ARM edge device, each with containers and a Wasm runtime; the sandbox and WASI",
  page: "06-01-wasm-primer.html", scene: "waves",
  legend: { workload: "your app: source, images, the Wasm module", plumbing: "plumbing: compiler, Wasm runtime", extnet: "the outside world an app may want to reach",
    actual: "it runs", fail: "failure" },
  root: { gap: 18, items: [
    { plain: true, cols: 2, narrow: { cols: 1 }, items: [
      { id: "src", label: "Source code", sub: "Rust, Go, C, JavaScript, Python …", kind: "workload", icon: "doc", n: 1 },
      { id: "comp", label: "Compiler", sub: "target = what the output is built for", kind: "plumbing", icon: "tool", n: 1 },
    ] },
    { plain: true, cols: 2, narrow: { cols: 1 }, mid: { cols: 1 }, items: [
      { id: "linux", label: "Wave 2: Linux containers", sub: "one image per OS + CPU architecture", cols: 2, narrow: { cols: 1 }, items: [
        { id: "imgA", label: "Image linux/amd64", sub: "machine code for x86-64", kind: "workload", icon: "image", n: 2 },
        { id: "imgB", label: "Image linux/arm64", sub: "a second build to keep in step", kind: "workload", icon: "image", n: 4 },
      ] },
      { id: "w3", label: "Wave 3: WebAssembly", sub: "one binary for every host", items: [
        { id: "wasm", label: "app.wasm", sub: "bytecode for a virtual CPU. Platform wasi/wasm. The book's image: 620 kB", kind: "workload", icon: "image", n: 5, wrap: 40 },
      ] },
    ] },
    { plain: true, cols: 2, narrow: { cols: 1 }, mid: { cols: 1 }, items: [
      { id: "x86", label: "x86-64 server", cols: 2, narrow: { cols: 1 }, items: [
        { id: "cA", label: "Container", sub: "shares the host kernel; starts open", kind: "workload", icon: "container", n: 2 },
        { id: "rtA", label: "Wasm runtime", sub: "translates bytecode; owns the sandbox", kind: "plumbing", icon: "runtime", n: [6, 8, 9] },
      ] },
      { id: "arm", label: "ARM edge device", cols: 2, narrow: { cols: 1 }, items: [
        { id: "rtB", label: "Wasm runtime", sub: "same app.wasm, unchanged", kind: "plumbing", icon: "runtime", n: 7 },
        { id: "cB", label: "Container", sub: "needs the arm64 image", kind: "workload", icon: "container", n: [3, 4] },
      ] },
    ] },
    { plain: true, cols: 2, narrow: { cols: 1 }, items: [
      { id: "wasi", label: "WASI: the door in the sandbox", kind: "plumbing", icon: "shield", n: [8, 9], wrap: 44, lines: [
        "Deny by default: no files, no network, no env until the runtime grants it",
        "Capability = one named permission (this host, this folder)",
        "WASI 0.2 (2024): components + WIT interfaces · WASI 0.3 (2026): native async",
        { n: 10, text: "A new instance per request in about 10 ms or less (the book): scale to zero" },
      ] },
      { id: "res", label: "Outside world", sub: "another API, a key-value store, a file", kind: "extnet", icon: "cloud", n: 9 },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { label: "What breaks", tone: "fail", wrap: 46, lines: [
        { n: 3, text: "An amd64 image on an ARM host: exec format error. Containers are built per OS and architecture." },
        { n: 8, text: "A Wasm app calls out and nothing was granted: denied by the sandbox." },
        "Needs threads, GPUs, raw sockets, a full POSIX system: not there (yet).",
        "No Wasm runtime on the host: the module is just a file.",
      ] },
      { label: "Remember", wrap: 46, lines: [
        "VMs → containers → Wasm: each wave smaller, faster, more portable (the book).",
        "It is Wasm, not WASM: short for WebAssembly, not an acronym.",
        "Good for: event handlers, serverless, edge, IoT, plugins.",
        "Not for: long-running, I/O-heavy, stateful services. Containers stay.",
        "Kubernetes runs Wasm through containerd shims: lesson 06-02.",
      ] },
    ] },
  ] },
  links: [
    { from: "src", to: "comp", narrow: false },
    { from: "imgA", to: "cA", mid: false, narrow: false },
    { from: "wasm", to: "rtB", mid: false, narrow: false },
    { from: "wasi", to: "res", label: "granted only", mid: { label: "" }, narrow: false },
  ],
  flow: [
    "<b>Source.</b> One app; the compiler target decides where it runs.",
    "<b>Image.</b> A Linux image for amd64 runs on the x86 server.",
    { tag: "problem", html: "<b>ARM host.</b> Same image: exec format error." },
    { tag: "fix", html: "<b>2nd image.</b> Build again for arm64: two images." },
    "<b>Wasm.</b> Compile once to bytecode.",
    "<b>Run x86.</b> A Wasm runtime executes it.",
    "<b>Run ARM.</b> The same file, unchanged.",
    { tag: "problem", html: "<b>Denied.</b> An outbound call without a grant." },
    { tag: "fix", html: "<b>Grant.</b> One capability, named in the manifest." },
    "<b>Cold start.</b> An instance per request; nothing idle.",
  ],
});
