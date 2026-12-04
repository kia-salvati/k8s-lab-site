/* 02-04 Pod lifecycle, restart policies, exec and immutability: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (the last lesson of module 02) can load it too.
   The numbers are the steps of the scene "life" in 02-04-pod-lifecycle-exec.html. */
K8sLab.onePicture.define("02-04", {
  title: "A Pod's life: containers are restarted, Pods are replaced",
  label: "The phases of a Pod (Pending, Running, Succeeded, Failed, Unknown); the kubelet on the Pod's node restarts its containers according to the restart policy; a controller replaces a lost Pod with a new one on another node",
  page: "02-04-pod-lifecycle-exec.html", scene: "life",
  legend: { plumbing: "plumbing: API server, kubelet", controller: "control loops: controllers", workload: "your workload: Pods, containers",
    actual: "observed state: the phase", spec: "desired state: the spec", fail: "failure" },
  root: { gap: 18, items: [
    { id: "phases", label: "Pod phase  (status.phase)", sub: "one word for where the Pod is in its life. Not the same as kubectl's STATUS column", dir: "row", cols: 5, mid: { cols: 3 }, narrow: { cols: 1 }, items: [
      { id: "pending", label: "Pending", sub: "accepted; being scheduled, images pulled", kind: "actual", n: 1 },
      { id: "running", label: "Running", sub: "on a node, at least one container running or restarting", kind: "actual", n: 2 },
      { id: "succeeded", label: "Succeeded", sub: "all containers exited 0, none will restart", kind: "actual", n: 6 },
      { id: "failed", label: "Failed", sub: "all ended, at least one in failure, none will restart", kind: "actual", n: 7 },
      { id: "unknown", label: "Unknown", sub: "the node cannot be reached", kind: "actual", n: 8 },
    ] },
    { plain: true, cols: 2, narrow: { cols: 1 }, items: [
      { id: "api", label: "API server", sub: "the Pod object: uid, spec (hardly changeable), status", kind: "plumbing", icon: "apiserver" },
      { id: "ctl", label: "A controller", sub: "Deployment, Job… replaces lost Pods. A bare Pod has none", kind: "controller", icon: "controller", n: 9 },
    ] },
    { plain: true, items: [
      { id: "w1", label: "Worker node 1", dir: "col", gap: 22, flex: 3, items: [
        { id: "kubelet", label: "kubelet", sub: "restarts CONTAINERS of its Pods, on this node only. Waits 10 s, 20 s, 40 s … at most 5 min between tries", kind: "plumbing", icon: "kubelet", n: [3, 4, 5], wrap: 70 },
        { id: "pod", label: "Pod", sub: "same Pod, same UID, same IP across container restarts. RESTARTS counts them", kind: "workload", cols: 2, narrow: { cols: 1 }, items: [
          { id: "ctr", label: "container", sub: "exits with a code: 0 = success, anything else = failure", kind: "workload", icon: "container", n: 3 },
          { id: "policy", label: "spec.restartPolicy", sub: ["Always (default): restart after any exit", "OnFailure: only after a non-zero exit", "Never: do not restart"], kind: "spec", icon: "doc" },
        ] },
      ] },
      { id: "w2", label: "Worker node 2", dir: "col", gap: 22, items: [
        { id: "kubelet2", label: "kubelet", sub: "+ containerd", kind: "plumbing", icon: "kubelet" },
        { id: "pod2", label: "new Pod", sub: "new UID, new IP, no state", kind: "workload", icon: "pod", optional: true, n: 9 },
      ] },
    ] },
    { plain: true, cols: 2, narrow: { cols: 1 }, items: [
      { label: "What breaks", tone: "fail", wrap: 46, lines: [
        { n: 4, text: "CrashLoopBackOff: the container starts, fails, is restarted, fails… The phase stays Running." },
        { n: 5, text: "Fix the cause (kubectl logs --previous). After 10 minutes of clean running the wait starts at 10 s again." },
        "restartPolicy Always on a task that finishes: it is restarted forever. Use OnFailure or Never.",
        { n: 8, text: "The node is lost: its kubelet cannot help. A bare Pod is gone for good." },
        { n: 9, text: "Fix: a controller creates a replacement on another node." },
      ] },
      { label: "Remember", wrap: 46, lines: [
        "Kubernetes never restarts a Pod. \"Restart\" and \"update\" always mean: a new Pod.",
        "kubectl exec <pod> -- <command>: run one command in a container. -it … -- sh: a shell session.",
        "The Pod's name is the hostname of all its containers.",
        "Immutable: kubectl edit rejects changes to name, containers, ports.",
        "The book: resources too. Today: CPU and memory can be resized in place (--subresource resize, stable in 1.35).",
      ] },
    ] },
  ] },
  links: [
    { from: "pending", to: "running", mid: false, narrow: false },
    { from: "running", to: "succeeded", mid: false, narrow: false },
    { from: "kubelet", to: "pod", label: "restarts containers" },
  ],
  flow: [
    "<b>Pending.</b> Accepted by the cluster; waiting for a node, then for images.",
    "<b>Running.</b> Bound to a node, containers created. A web server stays here.",
    "<b>Restart.</b> A container exits; the kubelet restarts it. Same Pod.",
    { tag: "problem", html: "<b>CrashLoopBackOff.</b> It fails again and again; the waits double up to 5 minutes." },
    { tag: "fix", html: "<b>Fix the cause.</b> Read the previous run's log, correct the Pod." },
    "<b>Succeeded.</b> A task's containers all exit 0 (policy OnFailure or Never).",
    "<b>Failed.</b> A container fails and the policy forbids a restart.",
    { tag: "problem", html: "<b>Node lost.</b> The Pod cannot be reached; a bare Pod is not recreated." },
    { tag: "fix", html: "<b>Replaced.</b> A controller makes a new Pod on another node." },
  ],
});
