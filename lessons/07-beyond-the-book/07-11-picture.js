/* 07-11 Debugging playbook: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (in lesson 07-13) can load it too.
   The numbers are the steps of the scene "debug" in 07-11-debugging-playbook.html. */
K8sLab.onePicture.define("07-11", {
  title: "Debugging: walk the Pod's pipeline in order and stop at the first station that refuses",
  label: "You ask the API server with kubectl; a Pod passes the scheduler, the kubelet with its image pull from a registry, the container's start, the readiness probe and the Service's selector, and can get stuck at each of them",
  page: "07-11-debugging-playbook.html", scene: "debug",
  legend: { workload: "your workload: Pod, container", plumbing: "plumbing: kubectl, API server, scheduler, kubelet, registry", svcnet: "the Service",
    actual: "Running, Ready", spec: "desired state: the fields you fix", fail: "failure" },
  root: { gap: 18, items: [
    { id: "you", label: "You", sub: "kubectl get pods → describe pod (Events, Last State) → logs --previous → exec / port-forward / debug", kind: "plumbing", icon: "kubectl", n: [1, 14], wrap: 70 },
    { plain: true, gap: 50, narrow: { cols: 1, gap: 28 }, items: [
      { id: "cluster", label: "Cluster", gap: 36, cols: 1, flex: 3, items: [
        { id: "cp", label: "Control plane", kind: "plumbing", gap: 40, narrow: { cols: 1, gap: 22 }, items: [
          { id: "api", label: "API server", sub: "the Pod object, its status, the events (1 hour)", kind: "plumbing", icon: "apiserver", n: 1, wrap: 28 },
          { id: "sched", label: "Scheduler", sub: "Pending: FailedScheduling · requests, taints, affinity, unbound PVC", kind: "plumbing", icon: "scheduler", n: [2, 3], wrap: 30 },
        ] },
        { id: "node", label: "Worker node", gap: 40, narrow: { cols: 1, gap: 22 }, items: [
          { id: "kubelet", label: "kubelet", sub: "pulls the image · starts, restarts (back-off) · probes · OOM kill by the kernel", kind: "plumbing", icon: "kubelet", n: [4, 10], wrap: 28 },
          { id: "pod", label: "Pod shop-…", kind: "workload", items: [
            { id: "app", label: "container", sub: "CrashLoopBackOff: exit 1 · OOMKilled: exit 137 · Running 0/1: probe fails", kind: "workload", icon: "container", n: [6, 8, 10], wrap: 30 },
          ] },
        ] },
        { id: "svc", label: "Service shop", sub: "selector must match the Pod's labels · targetPort must be the container's port · EndpointSlice lists ready Pods", kind: "svcnet", icon: "service", n: [12, 13], wrap: 64 },
      ] },
      { id: "reg", label: "Registry", sub: "not found · unauthorized · no such host · toomanyrequests", kind: "plumbing", icon: "registry", n: [4, 5], wrap: 22 },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { label: "What breaks (in this order)", tone: "fail", wrap: 46, lines: [
        { n: 2, text: "Pending: no node fits." },
        { n: 4, text: "ImagePullBackOff: the image cannot be pulled." },
        { n: 6, text: "CrashLoopBackOff: the container exits. logs --previous." },
        { n: 8, text: "OOMKilled: over the memory limit, exit code 137, no log line." },
        { n: 10, text: "Running 0/1: the readiness probe fails." },
        { n: 12, text: "Service without endpoints: selector ≠ labels." },
        "then: DNS (03-07), NetworkPolicy (07-07), node NotReady (07-13)",
      ] },
      { label: "Fix", wrap: 40, lines: [
        { n: 3, text: "requests that fit a node" },
        { n: 5, text: "the right image name and tag" },
        { n: 7, text: "the env variable / config the app needs" },
        { n: 9, text: "a memory limit above real use" },
        { n: 11, text: "a probe path and port that exist" },
        { n: 13, text: "selector = the Pod template's labels" },
      ] },
      { label: "Going inside", wrap: 44, lines: [
        "kubectl exec -it POD -- sh: needs a running container and a shell",
        "kubectl port-forward pod/POD 8080:80: the app, without the Service",
        { n: 14, text: "kubectl debug -it POD --image=busybox --target=app" },
        "kubectl debug POD -it --copy-to=POD-debug --container=app -- sh",
        "kubectl debug node/NODE -it --image=busybox (node at /host)",
      ] },
    ] },
  ] },
  links: [
    { from: "you", to: "cluster", label: "kubectl" },
    { from: "reg", to: "node", label: "image", narrow: false },
  ],
  flow: [
    "<b>Apply.</b> The rollout hangs: ask where the Pod is stuck.",
    { tag: "problem", html: "<b>Pending.</b> FailedScheduling: no node has 64 CPUs." },
    { tag: "fix", html: "<b>Requests.</b> 64m: the Pod is scheduled." },
    { tag: "problem", html: "<b>Pull.</b> ImagePullBackOff: the tag does not exist." },
    { tag: "fix", html: "<b>Tag.</b> The image is pulled, the container starts." },
    { tag: "problem", html: "<b>Crash.</b> CrashLoopBackOff: logs --previous names a missing variable." },
    { tag: "fix", html: "<b>Env.</b> The variable is set from a ConfigMap." },
    { tag: "problem", html: "<b>OOM.</b> OOMKilled, exit code 137: the limit is 8Mi." },
    { tag: "fix", html: "<b>Limit.</b> 128Mi: no more restarts." },
    { tag: "problem", html: "<b>Not Ready.</b> The readiness probe gets a 404." },
    { tag: "fix", html: "<b>Probe.</b> A path that exists: 1/1, the rollout finishes." },
    { tag: "problem", html: "<b>No endpoints.</b> The Service's selector matches no Pod." },
    { tag: "fix", html: "<b>Selector.</b> Selector = labels: traffic flows." },
    "<b>Debug.</b> An ephemeral container with tools, to look inside.",
  ],
});
