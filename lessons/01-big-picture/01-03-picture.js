/* 01-03 Declarative model: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (in 01-06) can load it too.
   The numbers are the steps of the scene "reconcile" in 01-03-declarative-model.html. */
K8sLab.onePicture.define("01-03", {
  title: "Desired state, observed state, and the loop between them",
  label: "A YAML file is posted with kubectl to the API server and stored in etcd as desired state; a controller compares it with the observed state reported from the worker nodes and creates or deletes Pods until both match",
  page: "01-03-declarative-model.html", scene: "reconcile",
  legend: { spec: "desired state: what you want (spec)", actual: "observed state: what is there (status)", controller: "reconciliation: the controller's loop",
    plumbing: "plumbing: kubectl, API server, etcd", workload: "your workload: Pods", fail: "failure" },
  root: { gap: 18, items: [
    { plain: true, narrow: { cols: 1 }, items: [
      { id: "yaml", label: "deploy.yml", sub: "desired state: which image, how many replicas, which ports. Kept in Git", kind: "spec", icon: "doc", n: [1, 9] },
      { id: "kubectl", label: "kubectl apply -f", sub: "posts the file. The usual way to hand YAML to Kubernetes", kind: "plumbing", icon: "kubectl", n: [2, 11] },
    ] },
    { id: "cluster", label: "Cluster", sub: "you say what, Kubernetes works out how", dir: "col", gap: 26, items: [
      { id: "cp", label: "Control plane", kind: "plumbing", dir: "col", gap: 26, items: [
        { id: "api", label: "API server", sub: "checks who you are and what you may do, then stores the object", kind: "plumbing", icon: "apiserver", wrap: 90 },
        { plain: true, cols: 2, gap: 40, narrow: { cols: 1, gap: 22 }, items: [
          { id: "etcd", label: "etcd: every object has two halves", kind: "plumbing", icon: "etcd", dir: "col", gap: 8, items: [
            { id: "spec", label: "spec", sub: "desired: replicas 10. The record of intent", kind: "spec", n: 3 },
            { id: "status", label: "status", sub: "observed: readyReplicas 8. Written by the cluster", kind: "actual", n: 6 },
          ] },
          { id: "ctl", label: "Controller", sub: ["a loop that never ends:", "difference = desired − observed", "more than 0: create Pods", "less than 0: delete Pods", "0: do nothing, keep watching"], kind: "controller", icon: "loop", n: [4, 5, 8] },
        ] },
      ] },
      { plain: true, cols: 3, narrow: { cols: 1 }, items: [
        { id: "w1", label: "Worker 1", items: [{ label: "Pods", sub: "wrap the containers", kind: "workload", icon: "pod" }] },
        { id: "w2", label: "Worker 2", items: [{ label: "Pods", sub: "replacements land here", kind: "workload", icon: "pod" }] },
        { id: "w3", label: "Worker 3", sub: "any node can die", optional: true, items: [{ label: "Pods", sub: "lost with the node", kind: "workload", icon: "pod", n: 7 }] },
      ] },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { label: "What breaks", tone: "fail", wrap: 46, lines: [
        { n: 7, text: "A node dies: observed drops below desired. The controller replaces the lost Pods (after the node's 5-minute eviction wait)." },
        { n: 10, text: "A change made by hand (kubectl scale, edit): the cluster's desired state no longer matches your file. The controller obeys the cluster, not the file." },
        { n: 11, text: "Fix: kubectl diff -f, then kubectl apply -f again. GitOps tools do that in a loop." },
        "A bare Pod (no controller) is not replaced: nobody holds a desired count for it.",
      ] },
      { label: "Remember", wrap: 46, lines: [
        "Observed = actual = current state. Three names, one thing.",
        "Declarative: describe the end state. Imperative: list the steps.",
        "App → container → Pod → Deployment. Each wrapper adds something.",
        "The same loop gives self-healing, scaling, rollouts and rollbacks.",
      ] },
    ] },
  ] },
  links: [
    { from: "yaml", to: "kubectl" },
    { from: "kubectl", to: "api", enter: "right", at: 0.3 },
    { from: "api", to: "etcd", both: true, narrow: { enter: "left" } },
    { from: "api", to: "ctl", both: true, label: "watch", narrow: { enter: "left" } },
  ],
  flow: [
    "<b>Describe.</b> You write the desired state in a YAML file: 10 replicas of one image.",
    "<b>Post.</b> <code>kubectl apply</code> sends it to the API server, which checks who you are and what you may do.",
    "<b>Record.</b> It is stored in etcd as a record of intent. Nothing runs yet.",
    "<b>Notice.</b> A controller sees: desired 10, observed 0.",
    "<b>Reconcile.</b> It creates 10 Pods; they are scheduled, images pulled, containers started.",
    "<b>Keep watching.</b> Observed = desired. The loop does not stop.",
    { tag: "problem", html: "<b>A node dies</b> with 2 Pods: observed 8, desired 10." },
    { tag: "fix", html: "<b>Self-healing.</b> The controller creates 2 new Pods on the other nodes. Nobody typed a command." },
    "<b>Update.</b> Change one line (the image) and apply: old Pods are replaced by new ones.",
    { tag: "problem", html: "<b>By hand.</b> <code>kubectl scale --replicas=3</code>: the cluster now wants 3, your file says 10." },
    { tag: "fix", html: "<b>Re-apply the file.</b> The file is the source of truth again: 10." },
  ],
});
