/* 02-03 Pod manifests: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (the last lesson of module 02) can load it too.
   The numbers are the steps of the scene "deploy" in 02-03-pod-manifests.html (the book's 9 deploy steps + two break-it / fix-it pairs). */
K8sLab.onePicture.define("02-03", {
  title: "From <code>pod.yml</code> to a running Pod, and how to look at it",
  label: "The file pod.yml goes through kubectl to the API server, is stored in etcd, gets a node from the scheduler, and is started by the kubelet and containerd on a worker node, which pull the image from a registry",
  page: "02-03-pod-manifests.html", scene: "deploy",
  legend: { spec: "desired state: your YAML, the spec", actual: "observed state: status", plumbing: "plumbing: API server, etcd, kubelet, runtime, registry",
    controller: "control loops: the scheduler", workload: "your workload: Pods, containers", fail: "failure" },
  root: { gap: 18, items: [
    { plain: true, cols: 2, narrow: { cols: 1 }, items: [
      { id: "yaml", label: "pod.yml  (a manifest)", sub: "4 top-level fields: apiVersion · kind · metadata · spec", kind: "spec", icon: "doc", n: 1 },
      { id: "kubectl", label: "kubectl apply -f pod.yml", sub: "sends the file, with your kubeconfig credentials", kind: "plumbing", icon: "kubectl", n: 2 },
    ] },
    { id: "cp", label: "Control plane node", kind: "plumbing", dir: "col", gap: 26, items: [
      { plain: true, cols: 2, narrow: { cols: 1 }, items: [
        { id: "etcd", label: "etcd", sub: "the Pod object: your spec + defaults, later + status", kind: "plumbing", icon: "etcd", n: 4 },
        { id: "sched", label: "Scheduler", sub: "filters the nodes, assigns one. No fit = Pending", kind: "controller", icon: "scheduler", n: [5, 6] },
      ] },
      { id: "api", label: "API server", sub: "authenticates, authorizes, validates the spec, fills in defaults", kind: "plumbing", icon: "apiserver", n: [2, 3, 4], wrap: 100 },
    ] },
    { plain: true, items: [
      { id: "w1", label: "Worker node", dir: "col", gap: 22, flex: 2, items: [
        { plain: true, cols: 2, gap: 44, narrow: { cols: 1, gap: 22 }, items: [
          { id: "kubelet", label: "kubelet", sub: "notices the Pod, then watches it and reports status", kind: "plumbing", icon: "kubelet", n: [7, 9] },
          { id: "runtime", label: "containerd", sub: "pulls the image, creates and starts the container", kind: "plumbing", icon: "runtime", n: 8 },
        ] },
        { id: "pod", label: "Pod hello-pod", sub: "labels zone=prod, version=v1 · READY 1/1 · Running", kind: "workload", items: [
          { id: "ctr", label: "hello-ctr", sub: "image nigelpoulton/k8sbook:1.0 · port 8080 · limits 256Mi, 0.5 CPU", kind: "workload", icon: "container", wrap: 60 } ] },
      ] },
      { id: "reg", label: "Registry", sub: "Docker Hub unless the image name starts with another registry's address", kind: "plumbing", icon: "registry", n: 8 },
    ] },
    { plain: true, cols: 2, narrow: { cols: 1 }, items: [
      { label: "What breaks", tone: "fail", wrap: 46, lines: [
        { n: 10, text: "A misspelled field: the API server rejects the file (unknown field). Nothing is stored." },
        { n: 11, text: "Fix the file, apply again." },
        { n: 12, text: "A wrong image name or tag: stored and scheduled, but the pull fails. ErrImagePull, then ImagePullBackOff, READY 0/1." },
        { n: 13, text: "Fix the tag in the file and apply again: the image is one of the few fields you may change on a live Pod." },
        "No node passes the filter: the Pod stays Pending. kubectl describe pod shows why under Events.",
      ] },
      { label: "Look at it", wrap: 46, lines: [
        "kubectl get pods: one line. -o wide adds IP and NODE. -o yaml: everything.",
        "In -o yaml: spec = desired state (yours + defaults), status = observed state.",
        "kubectl describe pod: a readable summary + Events (Scheduled, Pulling, Pulled, Created, Started).",
        "kubectl logs <pod> [-c container]: what the app printed.",
        "kubectl explain pod.spec…: the manual for every field.",
        "kubectl delete pod <name>, or delete -f <file>.",
      ] },
    ] },
  ] },
  links: [
    { from: "yaml", to: "kubectl" },
    { from: "kubectl", to: "api", enter: "right", at: 0.3 },
    { from: "etcd", to: "api", both: true, narrow: { enter: "left" } },
    { from: "sched", to: "api", both: true, narrow: { enter: "left" } },
    { from: "kubelet", to: "api", both: true, label: "watch, report", labelAt: 0.3 },
    { from: "kubelet", to: "runtime", label: "CRI" },
    { from: "runtime", to: "reg", label: "pull", narrow: false, mid: false },
  ],
  flow: [
    "<b>Write.</b> Define the Pod in a YAML manifest.",
    "<b>Post.</b> <code>kubectl apply</code> sends it to the API server.",
    "<b>Who.</b> The request is authenticated and authorized.",
    "<b>Valid.</b> The spec is validated, defaults are filled in, the object is stored. \"created\".",
    "<b>Filter.</b> The scheduler drops every node that cannot run the Pod.",
    "<b>Assign.</b> The Pod is assigned to a healthy node that meets all requirements.",
    "<b>Notice.</b> That node's kubelet sees the assignment.",
    "<b>Start.</b> The kubelet asks the runtime to pull the image and start the container.",
    "<b>Report.</b> The kubelet watches the Pod and reports its status: Running, 1/1.",
    { tag: "problem", html: "<b>Break it.</b> A misspelled field: rejected, nothing stored." },
    { tag: "fix", html: "<b>Fix.</b> Correct the file, apply again." },
    { tag: "problem", html: "<b>Break it.</b> A wrong image tag: ImagePullBackOff." },
    { tag: "fix", html: "<b>Fix.</b> Correct the tag, apply again: the same Pod pulls the right image." },
  ],
});
