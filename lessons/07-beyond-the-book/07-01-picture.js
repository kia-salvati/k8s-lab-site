/* 07-01 Health probes and graceful shutdown: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (in lesson 07-13) can load it too.
   The numbers are the steps of the scene "probe" in 07-01-probes-lifecycle.html. */
K8sLab.onePicture.define("07-01", {
  title: "Probes decide: traffic, restart, or wait. Shutdown: preStop → SIGTERM → grace → SIGKILL",
  label: "Clients reach Pods through a Service that only uses ready endpoints; the kubelet on the node runs startup, readiness and liveness probes against each container and stops containers with a preStop hook, SIGTERM and, after the grace period, SIGKILL",
  page: "07-01-probes-lifecycle.html", scene: "probe",
  legend: { workload: "your workload: containers, Pods", plumbing: "plumbing: the kubelet, its probes, hooks and signals", svcnet: "Service and its EndpointSlice",
    extnet: "client traffic", actual: "actual state: Ready", spec: "desired state: the fields you write", fail: "failure" },
  root: { gap: 18, items: [
    { id: "clients", label: "Clients", sub: "requests to the Service's name", kind: "extnet", icon: "client", n: [2, 10] },
    { id: "cluster", label: "Cluster", gap: 40, cols: 1, items: [
      { plain: true, gap: 44, narrow: { cols: 1, gap: 24 }, items: [
        { id: "svc", label: "Service web", sub: "sends only to endpoints with ready: true", kind: "svcnet", icon: "service", n: [2, 3], wrap: 34 },
        { id: "eps", label: "EndpointSlice", sub: "per Pod IP: ready · serving · terminating. Not ready = still listed, ready: false", kind: "svcnet", icon: "table", n: [1, 3, 9], wrap: 40 },
      ] },
      { id: "node", label: "Worker node", gap: 44, narrow: { cols: 1, gap: 26 }, items: [
        { id: "kubelet", label: "kubelet", sub: "runs every probe, from the node · restarts containers · preStop, SIGTERM, SIGKILL", kind: "plumbing", icon: "kubelet", n: [1, 5, 9], wrap: 34 },
        { id: "pod", label: "Pod web-1", kind: "workload", gap: 14, cols: 1, items: [
          { id: "app", label: "app container", sub: "/healthz for liveness · /ready for readiness · handles SIGTERM", kind: "workload", icon: "container", n: [2, 6, 11], wrap: 34 },
          { id: "fields", label: "The fields", kind: "spec", wrap: 40, lines: [
            { n: 8, text: "startupProbe: failureThreshold × periodSeconds = time to start" },
            "readinessProbe: fail = no traffic, no restart",
            "livenessProbe: fail = restart the container",
            "initialDelaySeconds 0 · periodSeconds 10 · timeoutSeconds 1 · failureThreshold 3",
            { n: 11, text: "lifecycle.preStop + terminationGracePeriodSeconds (30)" },
          ] },
        ] },
      ] },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { label: "What breaks", tone: "fail", wrap: 46, lines: [
        { n: 3, text: "Readiness fails: the Pod leaves the Service. All Pods fail: no endpoints at all." },
        { n: 5, text: "The app hangs: without a liveness probe it stays \"Running\" forever." },
        { n: 7, text: "Liveness kills an app that only starts slowly: CrashLoopBackOff." },
        { n: 10, text: "The app exits on SIGTERM while proxies still send: refused connections." },
        "A liveness probe that checks the database: one outage restarts every Pod.",
      ] },
      { label: "Fix and check", wrap: 44, lines: [
        { n: 4, text: "Readiness passes again: back in, by itself." },
        { n: 6, text: "Liveness restarts the container (RESTARTS + 1)." },
        { n: 8, text: "startupProbe holds the other probes back." },
        { n: 11, text: "preStop sleep, then drain on SIGTERM, inside the grace period." },
        "kubectl describe pod: Events \"Unhealthy\", \"Killing\"",
        "kubectl get endpointslices -l kubernetes.io/service-name=web -o yaml",
      ] },
      { label: "Shutdown order", wrap: 40, lines: [
        { n: 9, text: "Delete: endpoint → terminating, and the grace clock starts, at the same time." },
        "preStop hook (counts against the grace period)",
        "SIGTERM to PID 1 of every container",
        "grace period over: SIGKILL (exit code 137)",
        "native sidecars stop last, in reverse order",
      ] },
    ] },
  ] },
  links: [
    { from: "clients", to: "svc", label: "requests" },
    { from: "eps", to: "svc", label: "ready list", dashed: true },
    { from: "kubelet", to: "app", label: "probes, signals", narrow: { label: "" } },
  ],
  flow: [
    "<b>Start.</b> A new Pod is listed with ready: false: no traffic yet.",
    "<b>Ready.</b> The readiness probe passes: the Service sends to it.",
    { tag: "problem", html: "<b>Not ready.</b> Readiness fails 3 times: out of the Service, not restarted." },
    { tag: "fix", html: "<b>Back in.</b> One success: ready again." },
    { tag: "problem", html: "<b>Deadlock.</b> The process is up but answers nothing." },
    { tag: "fix", html: "<b>Restart.</b> Liveness fails 3 times: the kubelet restarts the container." },
    { tag: "problem", html: "<b>Slow start.</b> Liveness kills an app that needs 60 s to start." },
    { tag: "fix", html: "<b>Startup probe.</b> Up to 300 s to start; liveness waits." },
    "<b>Delete.</b> Endpoint → terminating and preStop/SIGTERM start in parallel.",
    { tag: "problem", html: "<b>Race.</b> The app exits at once; late requests fail." },
    { tag: "fix", html: "<b>Drain.</b> preStop sleep, finish requests, exit before SIGKILL." },
  ],
});
