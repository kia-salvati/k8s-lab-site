/* 01-01 Primer: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (in 01-06) can load it too.
   The numbers are the steps of the scene "orchestrate" in 01-01-primer.html. */
K8sLab.onePicture.define("01-01", {
  title: "What Kubernetes is: an orchestrator between your apps and any infrastructure",
  label: "You hand a description of your app to Kubernetes; it deploys, scales, heals, updates and rolls back the app's Pods on worker nodes, on top of any cloud or your own data center",
  page: "01-01-primer.html", scene: "orchestrate",
  legend: { spec: "what you ask for", controller: "Kubernetes deciding and fixing", workload: "your app: containers in Pods",
    plumbing: "infrastructure: nodes, clouds, runtime", extnet: "your users' traffic", fail: "failure" },
  root: { gap: 18, items: [
    { plain: true, narrow: { cols: 1 }, items: [
      { id: "users", label: "Users", sub: "reach the Pods. They never notice a failure, an update or a move", kind: "extnet", icon: "user" },
      { id: "you", label: "You", sub: "describe the app once: which image, how many copies. Then step back", kind: "spec", icon: "doc", n: 1 },
    ] },
    { id: "k8s", label: "Kubernetes = a cluster + an orchestrator", sub: "deploys and manages apps that are packaged as containers and can scale, self-heal and be updated", dir: "col", gap: 22, items: [
      { id: "brain", label: "The orchestrator (control plane)", sub: "responds to changes without you", kind: "controller", icon: "controller", cols: 5, mid: { cols: 2 }, narrow: { cols: 1 }, items: [
        { label: "Deploy", sub: "picks nodes, starts the app", kind: "controller", n: 2 },
        { label: "Scale", sub: "up and down with demand", kind: "controller", n: [3, 4] },
        { label: "Self-heal", sub: "replaces what breaks", kind: "controller", n: 6 },
        { label: "Update", sub: "rolling, zero downtime", kind: "controller", n: 7 },
        { label: "Roll back", sub: "to the last good version", kind: "controller", n: 9 },
      ] },
      { plain: true, cols: 3, narrow: { cols: 1 }, items: [
        { id: "n1", label: "Worker node", items: [{ label: "Pods", sub: "your containers", kind: "workload", icon: "pod" }] },
        { id: "n2", label: "Worker node", items: [{ label: "Pods", sub: "one microservice each", kind: "workload", icon: "pod" }] },
        { id: "n3", label: "Worker node", sub: "containerd runs the containers (CRI)", items: [{ label: "Pods", sub: "replaced when the node dies", kind: "workload", icon: "pod", n: 5 }] },
      ] },
    ] },
    { id: "infra", label: "Any infrastructure", sub: "Kubernetes hides the differences: \"the operating system of the cloud\"", kind: "plumbing", cols: 4, mid: { cols: 2 }, narrow: { cols: 1 }, n: 10, items: [
      { label: "AWS", kind: "plumbing", icon: "cloud" },
      { label: "Azure", kind: "plumbing", icon: "cloud" },
      { label: "Google Cloud", kind: "plumbing", icon: "cloud" },
      { label: "Your data center", kind: "plumbing", icon: "server" },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { label: "What breaks", tone: "fail", wrap: 46, lines: [
        { n: 5, text: "A node dies: its Pods are gone. Kubernetes starts replacements on other nodes." },
        { n: 8, text: "A bad new version: the update stops by itself; the old Pods keep serving." },
        { n: 9, text: "Fix: one rollback command." },
        "Not for: one small app on one server. The cluster itself costs time, RAM and money.",
      ] },
      { label: "Remember", wrap: 46, lines: [
        "Born at Google (lessons of Borg and Omega), open source since 2014, v1.0 and CNCF in 2015.",
        "Kubernetes = Greek for helmsman. K8s = K + 8 letters + s, said \"kates\".",
        "No Docker inside since 1.24: the kubelet speaks CRI to containerd. Docker-built images still run (OCI).",
        "About 3 releases a year; only the newest 3 are maintained. The book: 1.29. Today: 1.37.",
      ] },
    ] },
  ] },
  links: [
    { from: "you", to: "brain" },
  ],
  flow: [
    "<b>Declare.</b> You describe the app once: 3 copies of <code>web:1.0</code>.",
    "<b>Deploy.</b> Kubernetes picks nodes and starts the Pods.",
    "<b>Scale up.</b> Demand rises: 3 → 6 Pods.",
    "<b>Scale down.</b> Demand falls: back to 3.",
    { tag: "problem", html: "<b>A node dies</b> and takes a Pod with it." },
    { tag: "fix", html: "<b>Self-heal.</b> A replacement starts on another node. Nobody was paged." },
    "<b>Rolling update.</b> 1.0 → 2.0, one Pod at a time, users never cut off.",
    { tag: "problem", html: "<b>A bad version.</b> 3.0 cannot start: the rollout stops; 2.0 keeps serving." },
    { tag: "fix", html: "<b>Rollback.</b> One command returns to 2.0." },
    "<b>Any cloud.</b> The same file works on another cloud or on your own servers.",
  ],
});
