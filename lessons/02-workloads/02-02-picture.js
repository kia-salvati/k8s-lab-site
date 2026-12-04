/* 02-02 Multi-container Pods: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (the last lesson of module 02) can load it too.
   The numbers are the steps of the scene "init" in 02-02-multi-container-pods.html (the book's initpod.yml + initsvc.yml). */
K8sLab.onePicture.define("02-02", {
  title: "Multi-container Pods: init containers run first, sidecars run alongside",
  label: "The Pod initpod with an init container that waits for the Service k8sbook in cluster DNS before the app container may start; next to it the Pod git-sync with a sidecar that keeps a shared volume in sync for the web container",
  page: "02-02-multi-container-pods.html", scene: "init",
  legend: { spec: "desired state: your YAML", plumbing: "plumbing: API server, kubelet, DNS, volumes", workload: "your workload: Pods, containers",
    svcnet: "a Service and its name", fail: "failure" },
  root: { gap: 18, items: [
    { plain: true, cols: 4, mid: { cols: 2 }, narrow: { cols: 1 }, items: [
      { id: "yaml", label: "initpod.yml · initsvc.yml", sub: "kubectl apply -f …", kind: "spec", icon: "doc", n: [1, 5] },
      { id: "api", label: "API server", sub: "stores the Pod, later the Service", kind: "plumbing", icon: "apiserver", n: 1 },
      { id: "dns", label: "CoreDNS", sub: "cluster DNS: knows a name only once its Service exists", kind: "plumbing", icon: "dns", n: 3 },
      { id: "svc", label: "Service k8sbook", sub: "created in step 5: the name the init container waits for", kind: "svcnet", icon: "service", optional: true, n: 5 },
    ] },
    { plain: true, stretch: true, items: [
      { id: "w1", label: "Worker node", sub: "the kubelet starts the containers of a Pod in a fixed order", dir: "col", gap: 20, flex: 3, items: [
        { id: "kubelet", label: "kubelet", sub: "init containers one by one → then all app containers", kind: "plumbing", icon: "kubelet", n: 2, wrap: 70 },
        { id: "initpod", label: "Pod initpod", sub: "STATUS Init:0/1 → PodInitializing → Running", kind: "workload", cols: 2, gap: 46, narrow: { cols: 1, gap: 16 }, items: [
          { id: "init", label: "init-ctr  (initContainers)", sub: "busybox: until nslookup k8sbook … Runs first, must exit 0", kind: "workload", icon: "container", n: [2, 6] },
          { id: "web", label: "web-ctr  (containers)", sub: "the app. Not even created until every init container has completed", kind: "workload", icon: "container", n: [7, 8] },
        ] },
        { id: "sidepod", label: "Pod git-sync  (the sidecar pattern)", sub: "both run for the Pod's whole life and share one volume", kind: "workload", cols: 3, narrow: { cols: 1 }, mid: { cols: 1 }, items: [
          { id: "sync", label: "ctr-sync", sub: "sidecar: pulls a Git repo into the volume, again and again", kind: "workload", icon: "container" },
          { id: "html", label: "volume html", sub: "emptyDir", kind: "plumbing", icon: "volume" },
          { id: "nginx", label: "ctr-web", sub: "main app: nginx serves what is in the volume", kind: "workload", icon: "container" },
        ] },
      ] },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { label: "What breaks", tone: "fail", wrap: 46, lines: [
        { n: 4, text: "The init container never finishes: the Pod stays Pending at Init:0/1 and the app never starts. No error is shown." },
        { n: 5, text: "Fix: give it what it waits for (here: the Service). Read its log: kubectl logs initpod -c init-ctr." },
        "An init container that exits non-zero is restarted: Init:Error, then Init:CrashLoopBackOff.",
        "A sidecar written as a regular container has no start order: the app can be up before the first sync.",
      ] },
      { label: "Remember", wrap: 46, lines: [
        "One job per container. Same Pod only when they must share network, volumes or memory.",
        "Init container: before the app, runs to completion. May run again: idempotent.",
        "Sidecar: next to the app, for the Pod's whole life.",
        "The book: sidecars are regular containers. Today (GA in 1.33): an init container with restartPolicy: Always starts first and stops last.",
      ] },
    ] },
  ] },
  links: [
    { from: "yaml", to: "api", mid: false, narrow: false },
    { from: "init", to: "web", label: "then", narrow: false },
    { from: "sync", to: "html", narrow: false, mid: false },
    { from: "html", to: "nginx", narrow: false, mid: false },
  ],
  flow: [
    "<b>Apply.</b> <code>initpod.yml</code> goes to the API server; the Pod is scheduled.",
    "<b>Init first.</b> The kubelet starts only <code>init-ctr</code>. STATUS <code>Init:0/1</code>.",
    "<b>Lookup.</b> It asks cluster DNS for <code>k8sbook</code> once a second. No such name yet.",
    { tag: "problem", html: "<b>Stuck.</b> The Pod stays Pending. The app container does not exist." },
    { tag: "fix", html: "<b>Service.</b> <code>kubectl apply -f initsvc.yml</code> creates the Service <code>k8sbook</code>." },
    "<b>Found.</b> The lookup succeeds; <code>init-ctr</code> exits with code 0: Completed.",
    "<b>App starts.</b> STATUS <code>PodInitializing</code>: the kubelet creates <code>web-ctr</code>.",
    "<b>Running.</b> 1/1. The init container is not run again.",
  ],
});
