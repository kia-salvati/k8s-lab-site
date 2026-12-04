/* 00-03 Namespaces and cgroups: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (lesson 00-05) can load it too.
   The numbers are the steps of the scene "isolate" in 00-03-namespaces-cgroups.html. */
K8sLab.onePicture.define("00-03", {
  title: "A container = a process + new namespaces + a cgroup",
  label: "A host with one Linux kernel. Host namespaces hold your shell, podman and crun. New namespaces hold the container's process with its own root filesystem and network. A cgroup holds its memory, CPU and PID limits",
  page: "00-03-namespaces-cgroups.html", scene: "isolate",
  legend: { plumbing: "plumbing: kernel, podman, runtime, host processes", workload: "your workload: the container's process and files", spec: "desired state: the limits you set",
    podnet: "the container's own network", fail: "failure" },
  root: { gap: 18, items: [
    { id: "host", label: "Host · one Linux machine", dir: "col", items: [
      { id: "kernel", label: "One Linux kernel, shared", sub: "namespaces = what a process can SEE · cgroups = what it may USE", kind: "plumbing", dir: "col", gap: 34, items: [
        { id: "hostns", label: "Host namespaces", sub: "the set every process starts in: sees all processes, the real network, the real /", n: 1, cols: 3, gap: 30, mid: { cols: 2, gap: 24 }, narrow: { cols: 1, gap: 20 }, items: [
          { id: "you", label: "Your shell", sub: "podman run --memory 64m --cpus 0.5 …", kind: "plumbing", icon: "user" },
          { id: "podman", label: "podman", sub: "root filesystem from the image + config.json", kind: "plumbing", icon: "tool", n: 2 },
          { id: "crun", label: "crun (OCI runtime)", sub: "clone / unshare, mounts, cgroup files", kind: "plumbing", icon: "runtime" },
        ] },
        { plain: true, cols: 2, gap: 16, mid: { cols: 1 }, narrow: { cols: 1 }, items: [
          { id: "ctrns", label: "New namespaces = the container", sub: "pid · mnt · net · uts · ipc · user · cgroup. See them: /proc/<pid>/ns, lsns", kind: "workload", flex: 3, cols: 3, mid: { cols: 2 }, narrow: { cols: 1 }, items: [
            { id: "app", label: "app", sub: "pid: PID 1 inside, a normal PID outside. user: uid 0 inside = you outside", kind: "workload", icon: "container", n: [3, 6] },
            { id: "rootfs", label: "Own /", sub: "mnt: the image's layers + a writable layer", kind: "workload", icon: "image", n: 4 },
            { id: "eth", label: "Own eth0", sub: "net: own IP and ports. uts: own hostname. ipc: own shared memory", kind: "podnet", icon: "proxy", n: 5 },
          ] },
          { id: "pod2", label: "Container 2", sub: "joins net only", kind: "workload", optional: true, items: [
            { id: "side", label: "sidecar", sub: "same IP, same localhost: the idea of a Pod", kind: "workload", icon: "container", n: 12 } ] },
        ] },
        { id: "cg", label: "cgroup of the container", sub: "/sys/fs/cgroup/…/libpod-<id>.scope · counts every page and every µs of CPU", n: 7, cols: 3, mid: { cols: 2 }, narrow: { cols: 1 }, items: [
          { id: "memc", label: "memory.max", sub: "64 MiB = 67108864 bytes. Over it: OOM kill", kind: "spec", icon: "memory", n: [8, 9] },
          { id: "cpuc", label: "cpu.max", sub: "\"50000 100000\" = quota ÷ period = 0.5 CPU. Over it: throttled", kind: "spec", icon: "clock", n: [10, 11] },
          { label: "pids.max", sub: "2048 by default in podman. Over it: fork fails", kind: "spec", icon: "knobs" },
        ] },
      ] },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { label: "What breaks", tone: "fail", wrap: 46, lines: [
        { n: 8, text: "Over memory.max: the OOM killer sends SIGKILL. Exit code 137, OOMKilled: true, no log line from the app." },
        { n: 10, text: "Over cpu.max: throttled. Nothing is killed; the app is just slow. cpu.stat: nr_throttled grows." },
        "PID 1 exits: every process in the container is ended.",
        "Shared kernel: what no namespace covers (clock, kernel version) is not isolated.",
      ] },
      { label: "Remember", wrap: 46, lines: [
        { n: 9, text: "Fix OOM: a limit above the real peak, or an app that needs less." },
        { n: 11, text: "CPU is compressible (slow), memory is not (dead)." },
        "Same number in /proc/<pid>/ns/net = same namespace. unshare makes one, setns (exec) joins one.",
        "Root in a container holds only a short list of capabilities; rootless adds a user namespace.",
      ] },
    ] },
  ] },
  links: [
    { from: "you", to: "podman" },
    { from: "podman", to: "crun" },
    { from: "crun", to: "ctrns", label: "clone()", enter: "right", at: 0.2, mid: false, narrow: false },
    { from: "side", to: "eth", label: "joins", mid: false, narrow: false },
    { from: "app", to: "memc", label: "charged", mid: false, narrow: false },
  ],
  flow: [
    "<b>Host.</b> One kernel; every process starts in the same namespaces and sees everything.",
    "<b>Run.</b> podman prepares the root filesystem and a config; crun makes the kernel calls.",
    "<b>pid.</b> New pid namespace: the app is PID 1 inside, an ordinary PID on the host.",
    "<b>mnt.</b> New mount namespace: its / is the image.",
    "<b>net, uts, ipc.</b> Own interfaces and ports, own hostname, own shared memory.",
    "<b>user.</b> Root inside is your uid outside; root holds only a few capabilities.",
    "<b>cgroup.</b> The budget: memory.max, cpu.max, pids.max, enforced by the kernel.",
    { tag: "problem", html: "<b>OOM.</b> The app touches more than memory.max: SIGKILL, exit code 137." },
    { tag: "fix", html: "<b>More RAM.</b> Set the limit above the measured peak, or shrink the app's need." },
    { tag: "problem", html: "<b>Throttle.</b> The app wants more CPU than cpu.max: frozen part of every period." },
    { tag: "fix", html: "<b>More CPU.</b> Raise the quota. CPU shortage slows; memory shortage kills." },
    "<b>Pod.</b> A second container joins the first one's net namespace: one IP for both.",
  ],
});
