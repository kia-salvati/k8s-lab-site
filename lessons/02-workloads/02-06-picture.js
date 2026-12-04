/* 02-06 Deployments and ReplicaSets: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (02-08) can load it too.
   The numbers are the steps of the scene "heal" in 02-06-deployment-theory.html. */
K8sLab.onePicture.define("02-06", {
  title: "Deployment ⊃ ReplicaSet ⊃ Pods, and the two loops that keep them true",
  label: "kubectl posts a Deployment; on the control plane the Deployment controller and the ReplicaSet controller watch the API server; the Deployment owns a current ReplicaSet with Pods that hold containers, and an old ReplicaSet with zero Pods",
  page: "02-06-deployment-theory.html", scene: "heal",
  legend: { spec: "desired state: Deployment, ReplicaSet", controller: "control loops: the two controllers", workload: "your workload: Pods, containers",
    plumbing: "plumbing: API server", fail: "failure" },
  root: { gap: 18, items: [
    { plain: true, narrow: { cols: 1 }, items: [
      { id: "yaml", label: "web.yml", sub: "replicas · selector · Pod template · rolling-update settings. Kept in version control", kind: "spec", icon: "doc", wrap: 50 },
      { id: "kubectl", label: "kubectl apply", sub: "every change goes through the Deployment", kind: "plumbing", icon: "kubectl", n: [1, 11] },
    ] },
    { id: "cp", label: "Control plane", sub: "a resource defines an object; a controller watches it and reconciles observed state with desired state", kind: "plumbing", cols: 3, mid: { cols: 1, gap: 30 }, narrow: { cols: 1 }, items: [
      { id: "rsc", label: "ReplicaSet controller", sub: "counts Pods by label selector. Too few: create. Too many: delete", kind: "controller", icon: "loop", n: [3, 6, 9] },
      { id: "api", label: "API server", sub: "apps/v1: Deployment, ReplicaSet", kind: "plumbing", icon: "apiserver" },
      { id: "dc", label: "Deployment controller", sub: "one ReplicaSet per Pod template. Sets their sizes: rollouts, rollbacks", kind: "controller", icon: "controller", n: [2, 12, 13] },
    ] },
    { id: "dep", label: "Deployment web", sub: "you manage this object only. replicas: 4 → 6 = two more identical Pods", kind: "spec", n: [4, 7], dir: "col", gap: 16, items: [
      { plain: true, narrow: { cols: 1 }, items: [
        { id: "rs1", label: "ReplicaSet web-6b7f9c5d48", sub: "self-healing and scaling. selector: app=web, pod-template-hash=6b7f9c5d48", kind: "spec", flex: 3, cols: 2, narrow: { cols: 1 }, items: [
          { id: "podA", label: "Pod …-4x9wz", sub: "labels app=web, pod-template-hash. Own IP", kind: "workload", n: 5, items: [
            { label: "container", sub: "from the template's image", kind: "workload", icon: "container" } ] },
          { id: "podB", label: "Pod …-c8v5d", sub: "identical. On another node", kind: "workload", n: 8, items: [
            { label: "container", sub: "same image", kind: "workload", icon: "container" } ] },
        ] },
        { id: "rs2", label: "ReplicaSet web-79d4c6b8f5", sub: "another version of the template. 0 Pods, configuration kept: the undo history", kind: "spec", optional: true, n: [12, 13], items: [
          { label: "0 Pods", sub: "winds up on an update or a rollback", kind: "workload", icon: "pod", optional: true } ] },
      ] },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { label: "What breaks", tone: "fail", wrap: 46, lines: [
        { n: 5, text: "A Pod dies: wants 4, sees 3." },
        { n: 8, text: "A node dies: NotReady after 50 s, its Pods are deleted 5 minutes later." },
        { n: 10, text: "You scale the ReplicaSet by hand: the Deployment controller sets it back." },
        "A Pod relabeled out of the selector: replaced, and left running as an orphan.",
        "Selector ≠ template labels: rejected. Changing the selector later: immutable.",
      ] },
      { label: "Remember", wrap: 46, lines: [
        { n: 6, text: "Healing = a new Pod, new name, new IP. Never a repair." },
        { n: 7, text: "Scaling and healing are the same loop: replicas − selected Pods." },
        { n: 12, text: "A change under spec.template = a new ReplicaSet. Anything else is not a rollout." },
        "Stateless apps only. One Deployment per microservice.",
        "Zero downtime needs loosely coupled, backward and forward compatible apps.",
      ] },
    ] },
  ] },
  links: [
    { from: "yaml", to: "kubectl" },
    { from: "kubectl", to: "api", mid: { to: "cp" }, narrow: false },
    { from: "dc", to: "api", both: true, label: "watch", narrow: false },
    { from: "rsc", to: "api", both: true, label: "watch", narrow: false },
    { from: "dc", to: "dep", label: "creates ReplicaSets", mid: false, narrow: false },
    { from: "rsc", to: "rs1", label: "creates Pods", mid: false, narrow: false },
  ],
  flow: [
    "<b>Apply.</b> The Deployment is stored: desired state.",
    "<b>Deployment controller</b> creates a ReplicaSet named after the template's hash.",
    "<b>ReplicaSet controller</b> wants 4, sees 0, creates 4 Pods.",
    "<b>Steady.</b> Deployment → ReplicaSet → Pods, a chain of owners.",
    { tag: "problem", html: "<b>A Pod dies.</b> Wants 4, sees 3." },
    { tag: "fix", html: "<b>Heal.</b> One new Pod, by itself." },
    "<b>Scale.</b> replicas 4 → 6: the same loop adds 2.",
    { tag: "problem", html: "<b>A node dies</b> with three Pods on it." },
    { tag: "fix", html: "<b>Replace.</b> Three new Pods on the node that is left." },
    { tag: "problem", html: "<b>Hands off.</b> A hand-scaled ReplicaSet is set back." },
    { tag: "fix", html: "<b>Owner.</b> Change the Deployment, never what it owns." },
    "<b>Update.</b> New template → new ReplicaSet up, old one down to 0, kept.",
    "<b>Roll back.</b> The old ReplicaSet winds up again.",
  ],
});
