/* 02-08 Rolling updates and rollbacks: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (in this same lesson) can load it too.
   The numbers are the steps of the scene "rollout" in 02-08-rolling-updates.html. */
K8sLab.onePicture.define("02-08", {
  title: "One Deployment, one ReplicaSet per revision",
  label: "deploy.yml with a new image and the rollout settings; kubectl rollout commands; the Deployment controller; the Deployment hello-deploy with three ReplicaSets (image 1.0, image 2.0, a broken image); the Service and users",
  page: "02-08-rolling-updates.html", scene: "rollout",
  legend: { spec: "desired state: deploy.yml, its settings", controller: "control loop: the Deployment controller", workload: "your workload: Pods",
    plumbing: "plumbing: kubectl", svcnet: "the Service", extnet: "users' traffic", fail: "failure" },
  root: { gap: 18, items: [
    { plain: true, narrow: { cols: 1 }, items: [
      { id: "yaml", label: "deploy.yml", sub: "image: k8sbook:1.0 → 2.0. Any change under spec.template = a rollout. The file must say what runs", kind: "spec", icon: "doc", n: [2, 13], wrap: 46 },
      { id: "kubectl", label: "kubectl rollout", sub: "status · pause · resume · history · undo [--to-revision=N] · restart", kind: "plumbing", icon: "kubectl", n: [5, 6, 7, 8, 9, 11], wrap: 46 },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { id: "set", label: "The rollout settings", kind: "spec", icon: "knobs", wrap: 50, flex: 2, lines: [
        { n: 3, text: "maxSurge: 1 → at most 10 + 1 = 11 Pods (a percent rounds UP)" },
        { n: 3, text: "maxUnavailable: 1 → at least 10 − 1 = 9 available (a percent rounds DOWN)" },
        { n: 4, text: "minReadySeconds: 10 → Ready for 10 s = available" },
        "progressDeadlineSeconds: 300 → report a stall. revisionHistoryLimit: 5 → old ReplicaSets kept",
      ] },
      { id: "dc", label: "Deployment controller", sub: "new ReplicaSet up while total < 11 · old one down while available > 9 · wait · repeat: 2 Pods per wave", kind: "controller", icon: "controller", n: [2, 3], wrap: 40 },
    ] },
    { id: "dep", label: "Deployment hello-deploy", sub: "selector app=hello-world (immutable). Every update is a replacement: old Pods deleted, new Pods created", cols: 3, mid: { cols: 2 }, narrow: { cols: 1 }, items: [
      { id: "ga", label: "ReplicaSet …54f5d46964", sub: "revision 1 → 3 → 5. Selector adds pod-template-hash", n: [1, 9, 11], items: [
        { id: "pa", label: "Pods · image 1.0", sub: "\"Kubernetes rocks!\"", kind: "workload", icon: "pod" } ] },
      { id: "gb", label: "ReplicaSet …5f84c5b7b7", sub: "revision 2. At 0 Pods it is kept, template and all", n: [2, 7], items: [
        { id: "pb", label: "Pods · image 2.0", sub: "\"WebAssembly is coming!\"", kind: "workload", icon: "pod" } ] },
      { id: "gc", label: "ReplicaSet …7c6f8d9c9d", sub: "revision 4: a tag that does not exist", optional: true, n: 10, items: [
        { id: "pc", label: "2 Pods · ImagePullBackOff", sub: "never available", kind: "workload", icon: "pod", optional: true } ] },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { id: "svc", label: "Service lb-svc", sub: "sends users to every Ready Pod with app=hello-world: old and new versions at the same time", kind: "svcnet", icon: "service", n: 4, wrap: 34, items: [
        { id: "users", label: "Users", sub: "no downtime", kind: "extnet", icon: "client" } ] },
      { label: "What breaks", tone: "fail", wrap: 46, lines: [
        { n: 10, text: "A broken image: the rollout stops at 11 Pods, 9 available. ProgressDeadlineExceeded is reported; nothing is rolled back for you." },
        { n: 12, text: "After an undo the cluster runs 1.0 and the file says 2.0: the next apply releases 2.0 again." },
        "maxSurge 0 and maxUnavailable 0 together: rejected.",
        "Undo on a paused Deployment: refused. Resume first.",
      ] },
      { label: "Remember", wrap: 46, lines: [
        "rollout = release = zero-downtime update = rolling update.",
        { n: 9, text: "A rollback is a rollout to an older template: same rules, same pace." },
        { n: 6, text: "Pause freezes it halfway; both versions keep serving." },
        "Defaults: 25% / 25%. Recreate = all old Pods first: downtime.",
        "Do not edit pod-template-hash. Template labels may change, but must match the selector.",
      ] },
    ] },
  ] },
  links: [
    { from: "yaml", to: "kubectl", label: "apply" },
    { from: "set", to: "dc" },
    { from: "dc", to: "dep", label: "sets each ReplicaSet's size", narrow: false },
    { from: "svc", to: "dep", label: "8080", mid: false, narrow: false },
  ],
  flow: [
    "<b>v1.</b> Ten Pods on 1.0, one ReplicaSet (revision 1).",
    "<b>Edit.</b> Image 2.0, apply: new hash, new ReplicaSet (revision 2).",
    "<b>Wave 1.</b> Two in, one out: 11 Pods, 9 available.",
    "<b>Wait.</b> Ready + 10 s = available. Then two out, two in.",
    "<b>Halfway.</b> <code>get deploy</code>: 9/10 · 6 · 9.",
    "<b>Pause.</b> Frozen at 5 old + 6 new; both serve.",
    "<b>Resume.</b> 10 new; the old ReplicaSet stays at 0.",
    "<b>History.</b> Each kept ReplicaSet is a revision.",
    "<b>Roll back.</b> <code>undo --to-revision=1</code>: revision 1 becomes 3.",
    { tag: "problem", html: "<b>Bad image.</b> Stuck at 9 old + 2 broken; deadline exceeded." },
    { tag: "fix", html: "<b>Undo.</b> <code>kubectl rollout undo</code>: back to the last good template." },
    { tag: "problem", html: "<b>Drift.</b> Live 1.0, file 2.0." },
    { tag: "fix", html: "<b>File.</b> Make the YAML say what runs." },
  ],
});
