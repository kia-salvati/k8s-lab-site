/* 07-02 Requests, limits and QoS classes: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (in lesson 07-13) can load it too.
   The numbers are the steps of the scene "res" in 07-02-resources-qos.html. */
K8sLab.onePicture.define("07-02", {
  title: "Requests place the Pod. Limits cap the container. Both decide the QoS class",
  label: "A Pod spec with requests and limits; the scheduler uses the requests to pick a node; the kubelet and the runtime write the limits into the container's cgroup, where the Linux kernel throttles CPU and kills on memory; under node pressure the kubelet evicts Pods by QoS class",
  page: "07-02-resources-qos.html", scene: "res",
  legend: { spec: "desired state: requests and limits", plumbing: "plumbing: scheduler, kubelet, kernel cgroups", workload: "your workload: containers, Pods",
    actual: "actual state: what is really used", fail: "failure: throttled, OOMKilled, evicted" },
  root: { gap: 18, items: [
    { id: "spec", label: "resources: in each container", sub: "requests: cpu 0.5 · memory 256Mi   limits: cpu 1.0 · memory 512Mi   (500m = 0.5 CPU · Mi = 1024², M = 1000²)", kind: "spec", icon: "doc", n: 1, wrap: 70 },
    { id: "cluster", label: "Cluster", gap: 44, narrow: { cols: 1, gap: 26 }, items: [
      { id: "sched", label: "Scheduler", sub: "sum of REQUESTS of all containers ≤ node allocatable − already requested. Never looks at usage or limits", kind: "plumbing", icon: "scheduler", n: 2, wrap: 30 },
      { id: "node", label: "Worker node", gap: 36, cols: 1, items: [
        { plain: true, gap: 44, narrow: { cols: 1, gap: 24 }, items: [
          { id: "kubelet", label: "kubelet + runtime", sub: "write the cgroup files · evict under node pressure", kind: "plumbing", icon: "kubelet", n: [3, 9], wrap: 30 },
          { id: "kernel", label: "Linux kernel: cgroup v2", sub: "cpu.weight ← CPU request · cpu.max ← CPU limit · memory.max ← memory limit", kind: "plumbing", icon: "knobs", n: [3, 5, 7], wrap: 36 },
        ] },
        { plain: true, gap: 20, narrow: { cols: 1 }, items: [
          { id: "db", label: "Pod db · Guaranteed", sub: "requests = limits, CPU and memory. Evicted last", kind: "workload", icon: "pod", n: 10, wrap: 26 },
          { id: "web", label: "Pod web · Burstable", sub: "some request or limit. May burst up to its limit", kind: "workload", icon: "pod", n: [4, 6, 8], wrap: 26 },
          { id: "cache", label: "Pod cache · BestEffort", sub: "nothing set. Evicted first", kind: "workload", icon: "pod", n: 9, wrap: 26 },
        ] },
      ] },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { label: "What breaks", tone: "fail", wrap: 46, lines: [
        { n: 5, text: "Over the CPU limit: throttled. Slow, never killed." },
        { n: 7, text: "Over the memory limit: OOMKilled, exit code 137, restart." },
        { n: 9, text: "Node short of memory: the kubelet evicts. BestEffort and Pods over their requests go first." },
        "No node has room for the requests: Pending, \"Insufficient cpu\".",
        "Memory written as 512m: that is half a byte.",
      ] },
      { label: "Fix and check", wrap: 44, lines: [
        { n: 6, text: "Raise or drop the CPU limit (in place: --subresource resize)." },
        { n: 8, text: "Memory limit from measurement: kubectl top pod." },
        { n: 10, text: "Requests on every container; LimitRange for defaults." },
        "kubectl describe node: Allocated resources",
        "kubectl get pod -o jsonpath='{.status.qosClass}'",
      ] },
      { label: "Per Namespace", wrap: 40, lines: [
        "LimitRange: default, defaultRequest, min, max per container. Applied at admission.",
        "ResourceQuota: totals for the Namespace: requests.cpu, limits.memory, pods.",
        "Limits only = requests copied from the limits.",
        "kind nodes all report the host's CPUs and memory.",
      ] },
    ] },
  ] },
  links: [
    { from: "spec", to: "sched", label: "requests" },
    { from: "sched", to: "kubelet", label: "bind", narrow: { label: "" } },
    { from: "kubelet", to: "kernel", label: "limits" },
  ],
  flow: [
    "<b>Spec.</b> Each container states requests and limits.",
    "<b>Schedule.</b> The scheduler fits the sum of requests into a node.",
    "<b>cgroup.</b> Kubelet and runtime write the limits into cgroup files.",
    "<b>Burst.</b> Above the request, below the limit: allowed while the node has spare.",
    { tag: "problem", html: "<b>Throttle.</b> At the CPU limit the kernel makes the container wait." },
    { tag: "fix", html: "<b>Resize.</b> Raise the CPU limit in place, or drop it." },
    { tag: "problem", html: "<b>OOMKill.</b> Over the memory limit: killed, 137, restarted." },
    { tag: "fix", html: "<b>Right-size.</b> Measure, then set the limit above the real peak." },
    { tag: "problem", html: "<b>Pressure.</b> The node runs out: BestEffort is evicted first." },
    { tag: "fix", html: "<b>Requests.</b> Honest requests everywhere; Guaranteed for what must stay." },
  ],
});
