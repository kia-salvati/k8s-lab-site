/* 07-10 Observability: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (in lesson 07-13) can load it too.
   The numbers are the steps of the scene "obs" in 07-10-observability.html. */
K8sLab.onePicture.define("07-10", {
  title: "Three signals, three lifetimes: logs (the Pod's life), events (1 hour), metrics (now) · and what keeps them",
  label: "You read logs, events and metrics with kubectl through the API server; on the worker node the app writes to stdout, the runtime writes log files, the kubelet serves logs and resource metrics, and a log agent ships the files away; metrics-server, Prometheus and a log store keep or serve the signals",
  page: "07-10-observability.html", scene: "obs",
  legend: { workload: "your workload: the app", actual: "observed: logs, events, samples", plumbing: "plumbing: kubelet, API server, agents, stores",
    controller: "Prometheus: scrapes in a loop", fail: "failure" },
  root: { gap: 18, items: [
    { id: "you", label: "You", sub: "kubectl logs · kubectl events · kubectl top · Grafana", kind: "plumbing", icon: "user", n: [2, 5, 8], wrap: 60 },
    { id: "cluster", label: "Cluster", gap: 44, narrow: { cols: 1, gap: 26 }, mid: { cols: 1, gap: 30 }, items: [
      { plain: true, dir: "col", gap: 40, items: [
        { id: "api", label: "API server", sub: "forwards log requests to the kubelet · stores Events for 1 hour (--event-ttl)", kind: "plumbing", icon: "apiserver", n: [2, 5, 6], wrap: 36 },
        { id: "node", label: "Worker node", gap: 20, cols: 2, narrow: { cols: 1 }, items: [
          { id: "pod", label: "Pod web-1", kind: "workload", items: [
            { id: "app", label: "app", sub: "stdout / stderr · one JSON line per event", kind: "workload", icon: "container", n: [1, 11], wrap: 22 },
          ] },
          { id: "kubelet", label: "kubelet", sub: "reads log files · writes events · cAdvisor: CPU, memory", kind: "plumbing", icon: "kubelet", n: [2, 8], wrap: 24 },
          { id: "logf", label: "Log files", sub: "/var/log/pods/… · rotate at 10Mi, keep 5 · deleted with the Pod", kind: "actual", icon: "text", n: [1, 3], wrap: 24 },
          { id: "agent", label: "Log agent", sub: "DaemonSet · tails the files · ships logs and events", kind: "plumbing", icon: "search", n: [4, 7], wrap: 24 },
        ] },
      ] },
      { id: "mon", label: "Namespace monitoring", gap: 16, cols: 1, items: [
        { id: "ms", label: "metrics-server", sub: "CPU + memory, latest sample · Metrics API for kubectl top and HPA", kind: "plumbing", icon: "table", n: [8, 9], wrap: 32 },
        { id: "prom", label: "Prometheus", sub: "scrapes /metrics: kubelet, kube-state-metrics, node-exporter, apps · history, PromQL, alerts", kind: "controller", icon: "loop", n: 10, wrap: 32 },
        { id: "store", label: "Log store", sub: "logs + events (+ traces), your retention", kind: "plumbing", icon: "db", n: [4, 7, 11], wrap: 32 },
      ] },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { label: "What breaks", tone: "fail", wrap: 46, lines: [
        { n: 3, text: "Pod deleted, evicted or replaced: its logs are gone." },
        { n: 6, text: "Events expire after 1 hour." },
        { n: 9, text: "metrics-server has no history and only CPU and memory." },
        "The app logs to a file: kubectl logs shows nothing.",
        "A NotReady node: its Pods' logs cannot be read.",
      ] },
      { label: "Fix and check", wrap: 44, lines: [
        { n: 4, text: "A log agent DaemonSet ships every line to a store." },
        { n: 7, text: "An exporter writes events to the same store." },
        { n: 10, text: "Prometheus + kube-state-metrics + node-exporter; Alertmanager." },
        "kubectl logs POD --previous -c app --tail=50",
        "kubectl events --for pod/POD --types=Warning",
      ] },
      { label: "Which signal?", wrap: 40, lines: [
        "what did the app say: logs",
        "what did the cluster do: events",
        "how much, since when: metrics",
        { n: 11, text: "where did the time go: traces (OpenTelemetry)" },
        "who did it: the audit log (05-10)",
      ] },
    ] },
  ] },
  links: [
    { from: "you", to: "cluster", label: "kubectl" },
    { from: "api", to: "node", both: true, label: "logs, events", narrow: { label: "" } },
  ],
  flow: [
    "<b>Stdout.</b> The runtime writes the app's stdout to a file on the node.",
    "<b>kubectl logs.</b> API server → kubelet → the newest log file.",
    { tag: "problem", html: "<b>Gone.</b> The Pod is replaced: its log files are deleted." },
    { tag: "fix", html: "<b>Ship.</b> A log agent on every node sends lines to a store." },
    "<b>Events.</b> Scheduler, kubelet and controllers write Event objects.",
    { tag: "problem", html: "<b>Expired.</b> Events are deleted after one hour." },
    { tag: "fix", html: "<b>Export.</b> Events go to the same store as the logs." },
    "<b>Top.</b> kubelet → metrics-server → kubectl top: the latest sample.",
    { tag: "problem", html: "<b>No history.</b> \"What was it at 03:00?\" cannot be answered." },
    { tag: "fix", html: "<b>Prometheus.</b> Scrapes everything, keeps it, alerts on it." },
    "<b>Traces.</b> One request across services: spans over OTLP to a Collector.",
  ],
});
