/* 01-04 kind cluster: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (in 01-06) can load it too.
   The numbers are the steps of the scene "create" in 01-04-cluster-kind.html. */
K8sLab.onePicture.define("01-04", {
  title: "A kind cluster: three containers on your machine that are three Kubernetes nodes",
  label: "On your machine, the kind command reads a config file and asks podman to start three containers from one node image; each container is a Kubernetes node; kind writes a kubeconfig context that kubectl uses to reach the API server",
  page: "01-04-cluster-kind.html", scene: "create",
  legend: { spec: "what you ask for: cluster.yaml", plumbing: "plumbing: kind, podman, kubeconfig, node parts", controller: "control plane loops", actual: "running, Ready",
    workload: "your Pods", fail: "failure" },
  root: { gap: 18, items: [
    { id: "registry", label: "Registry", sub: "kindest/node: one image with systemd, containerd, kubelet and kubeadm inside. Pulled once (about 1 GiB), then cached", kind: "plumbing", icon: "registry", n: 3, wrap: 90 },
    { id: "machine", label: "Your machine", sub: "Linux with podman (rootless) or Docker. The book: Docker Desktop", dir: "col", gap: 26, items: [
      { plain: true, cols: 3, narrow: { cols: 1 }, items: [
        { id: "cfg", label: "cluster.yaml", sub: "name: k8s-lab. nodes: control-plane, worker, worker. networking: Pod and Service ranges", kind: "spec", icon: "doc", n: 1 },
        { id: "kind", label: "kind create cluster", sub: "--config cluster.yaml. Forgot it? A 1-node cluster named \"kind\"", kind: "plumbing", icon: "tool", n: [1, 10, 11] },
        { id: "podman", label: "podman", sub: "the provider: pulls the image, runs each node as a container", kind: "plumbing", icon: "runtime", n: [2, 4] },
      ] },
      { id: "cluster", label: "Cluster k8s-lab", sub: "a real kubeadm cluster. Every node reports the machine's full CPU count", cols: 3, narrow: { cols: 1 }, items: [
        { id: "cp", label: "k8s-lab-control-plane", sub: "a container", kind: "plumbing", dir: "col", gap: 8, items: [
          { label: "kubeadm init", sub: "API server, etcd, scheduler, controller manager as static Pods", kind: "controller", n: 5 },
          { label: "add-ons", sub: "kindnet (CNI), StorageClass standard, CoreDNS, kube-proxy", kind: "plumbing", n: 6 },
        ] },
        { id: "w1", label: "k8s-lab-worker", sub: "a container", dir: "col", gap: 8, items: [
          { label: "kubeadm join", sub: "kubelet + containerd", kind: "plumbing", n: 7 },
          { label: "your Pods", kind: "workload", icon: "pod" },
        ] },
        { id: "w2", label: "k8s-lab-worker2", sub: "a container", dir: "col", gap: 8, items: [
          { label: "kubeadm join", sub: "kubelet + containerd", kind: "plumbing" },
          { label: "your Pods", kind: "workload", icon: "pod" },
        ] },
      ] },
      { plain: true, cols: 2, narrow: { cols: 1 }, items: [
        { id: "kubeconfig", label: "~/.kube/config", sub: "kind adds cluster + user + context kind-k8s-lab and makes it current", kind: "plumbing", icon: "doc", n: 8 },
        { id: "kubectl", label: "kubectl get nodes", sub: "3 nodes Ready. Always check: kubectl config current-context", kind: "plumbing", icon: "kubectl", n: 9 },
      ] },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { label: "What breaks", tone: "fail", wrap: 46, lines: [
        { n: 10, text: "No --config: one node, cluster \"kind\", context kind-kind. Labs that need workers fail." },
        { n: 11, text: "Fix: kind delete cluster, then create again with --config." },
        "kind picks the wrong engine (docker CLI without a daemon): set KIND_EXPERIMENTAL_PROVIDER=podman.",
        "\"node(s) already exist\": a cluster with that name is there. Delete it first.",
        "Context gone: kind export kubeconfig --name k8s-lab.",
      ] },
      { label: "Remember", wrap: 46, lines: [
        "kind = Kubernetes IN Docker: a node is a container, not a VM.",
        "For learning and testing. Not for production.",
        { n: 12, text: "kind delete cluster --name k8s-lab removes the containers and the context. The image stays cached." },
        "No cloud: LoadBalancer Services need cloud-provider-kind.",
      ] },
    ] },
  ] },
  links: [
    { from: "cfg", to: "kind" },
    { from: "kind", to: "podman" },
    { from: "registry", to: "podman", enter: "right", narrow: false },
  ],
  flow: [
    "<b>Command.</b> <code>kind create cluster --config cluster.yaml</code>: kind reads the name and the 3 nodes.",
    "<b>Provider.</b> kind drives podman (or Docker). No daemon, no root.",
    "<b>Image.</b> podman pulls <code>kindest/node</code> once.",
    "<b>Containers.</b> 3 containers start: these are the nodes.",
    "<b>Init.</b> <code>kubeadm init</code> builds the control plane as static Pods.",
    "<b>Add-ons.</b> kindnet (CNI) and the default StorageClass are installed.",
    "<b>Join.</b> The two workers join with <code>kubeadm join</code>.",
    "<b>Kubeconfig.</b> kind writes the context <code>kind-k8s-lab</code> and makes it current.",
    "<b>Ready.</b> <code>kubectl get nodes</code>: 3 nodes Ready.",
    { tag: "problem", html: "<b>No <code>--config</code>.</b> You get one node, named <code>kind</code>." },
    { tag: "fix", html: "<b>Delete and recreate</b> with the config file." },
    "<b>Delete.</b> <code>kind delete cluster --name k8s-lab</code>: all gone but the cached image.",
  ],
});
