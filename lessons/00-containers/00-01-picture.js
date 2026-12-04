/* 00-01 Apps, VMs and containers: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (lesson 00-05) can load it too.
   The numbers are the steps of the scene "ship" in 00-01-why-containers.html. */
K8sLab.onePicture.define("00-01", {
  title: "One server, three ways to run apps on it",
  label: "One server with one Linux kernel. Left: two apps sharing one set of libraries. Middle: two virtual machines, each with a guest OS, on a hypervisor. Right: two containers, each with its own libraries, straight on the shared kernel",
  page: "00-01-why-containers.html", scene: "ship",
  legend: { workload: "your workload: apps, containers", plumbing: "plumbing: kernel, hypervisor, guest OS, libraries", fail: "failure" },
  root: { gap: 18, items: [
    { id: "server", label: "One server · 16 GiB RAM", sub: "round numbers: host OS 1 GiB, each app 1 GiB", dir: "col", gap: 40, items: [
      { plain: true, cols: 3, gap: 16, mid: { cols: 1 }, narrow: { cols: 1 }, items: [
        { id: "bare", label: "A. Bare", sub: "apps on the OS", dir: "col", gap: 22, n: 1, items: [
          { plain: true, cols: 2, items: [
            { label: "App A", sub: "OpenSSL 1.1", wrap: 12, kind: "workload", icon: "container" },
            { label: "App B", sub: "OpenSSL 3", wrap: 12, kind: "workload", icon: "container" } ] },
          { id: "libs", label: "Shared libraries", sub: "one copy for all: the clash", wrap: 18, kind: "plumbing", icon: "doc", n: 2 },
        ] },
        { id: "vms", label: "B. Virtual machines", sub: "an OS per app", dir: "col", gap: 22, n: 3, items: [
          { plain: true, cols: 2, items: [
            { id: "vm1", label: "VM 1", kind: "plumbing", dir: "col", gap: 8, items: [
              { label: "App A", sub: "+ own libs", wrap: 10, kind: "workload" },
              { label: "Guest OS", sub: "own kernel", wrap: 10, kind: "plumbing" } ] },
            { id: "vm2", label: "VM 2", kind: "plumbing", dir: "col", gap: 8, items: [
              { label: "App B", sub: "+ own libs", wrap: 10, kind: "workload" },
              { label: "Guest OS", sub: "own kernel", wrap: 10, kind: "plumbing" } ] } ] },
          { id: "hyp", label: "Hypervisor", sub: "fake hardware. Full at 7 VMs", wrap: 18, kind: "plumbing", icon: "knobs", n: 4 },
        ] },
        { id: "cts", label: "C. Containers", sub: "own files. 14 fit", dir: "col", gap: 22, n: 6, items: [
          { id: "c1", label: "Container 1", kind: "workload", n: 5, items: [
            { label: "App A", sub: "+ OpenSSL 1.1", wrap: 14, kind: "workload", icon: "container" } ] },
          { id: "c2", label: "Container 2", kind: "workload", items: [
            { label: "App B", sub: "+ OpenSSL 3", wrap: 14, kind: "workload", icon: "container" } ] },
        ] },
      ] },
      { id: "kernel", label: "Linux kernel (host OS)", sub: "one, under A, B and C alike. Containers call it directly: no emulation, nothing boots. Walls = namespaces + cgroups", kind: "plumbing", icon: "node", n: 7, wrap: 110 },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { label: "What breaks", tone: "fail", wrap: 46, lines: [
        { n: 2, text: "Dependency hell: upgrade the shared OpenSSL for App B and App A stops starting." },
        { n: 4, text: "VM sprawl: 1 GiB of guest OS per app. The server is full at 7; you patch 8 kernels." },
        { n: 7, text: "Shared kernel: one kernel bug exposes every container. Wrong OS or CPU: Exec format error." },
        "A container forgets: files written inside die with it. Images and volumes keep things.",
      ] },
      { label: "Remember", wrap: 46, lines: [
        "A container is a process on the host: it has a host PID and shows in ps.",
        "Image = the package (app + libraries). Container = a running instance of it.",
        "Fit = ⌊(RAM − host OS) ÷ (app + overhead)⌋. VM overhead: a guest OS. Container: ~10 MiB.",
        { n: 8, text: "Side by side: VMs draw the strong lines, containers pack every other app (2 VMs + 10 containers here)." },
      ] },
    ] },
  ] },
  links: [
    { from: "libs", to: "kernel", mid: false, narrow: false },
    { from: "hyp", to: "kernel", mid: false, narrow: false },
    { from: "c2", to: "kernel", label: "system calls", mid: { label: "" }, narrow: { label: "" } },
  ],
  flow: [
    "<b>Bare.</b> Two apps share one kernel, one filesystem, one copy of every library.",
    { tag: "problem", html: "<b>Clash.</b> App B needs a newer OpenSSL; upgrading it breaks App A." },
    { tag: "fix", html: "<b>VMs.</b> A hypervisor gives each app its own guest OS: own kernel, own libraries." },
    { tag: "problem", html: "<b>Sprawl.</b> A guest OS per app: the server is full at 7 VMs." },
    { tag: "fix", html: "<b>Containers.</b> Each app ships its own libraries and runs as a process on the host kernel." },
    "<b>Density.</b> 14 containers fit where 7 VMs did. Start time: under a second.",
    { tag: "problem", html: "<b>One kernel.</b> The wall is the kernel: a kernel bug, another OS or another CPU are not covered." },
    { tag: "fix", html: "<b>Both.</b> VMs for strong isolation and other OSes; containers for every other app (in a cloud the node itself is a VM)." },
  ],
});
