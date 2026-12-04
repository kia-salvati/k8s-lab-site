/* 01-05 Managed cloud clusters: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (in 01-06) can load it too.
   The numbers are the steps of the scene "cloud" in 01-05-cluster-cloud.html. */
K8sLab.onePicture.define("01-05", {
  title: "A managed cluster: the provider runs the control plane, you rent the nodes, the meter runs",
  label: "You use a cloud CLI and kubectl; in your cloud account the provider runs a hidden control plane and you rent worker VMs in three zones of a region; load balancers and disks are extra billed resources that can outlive the cluster",
  page: "01-05-cluster-cloud.html", scene: "cloud",
  legend: { spec: "what you ask for", plumbing: "plumbing: CLIs, kubeconfig, control plane, node VMs", actual: "running, Ready", extnet: "external traffic: the cloud load balancer",
    workload: "your Pods", fail: "failure: money leaking" },
  root: { gap: 18, items: [
    { plain: true, cols: 2, narrow: { cols: 1 }, items: [
      { id: "you", label: "You: cloud CLI + kubectl", sub: "account with billing, an empty project, gcloud / linode-cli / eksctl. Optional: only if you accept the cost", kind: "spec", icon: "kubectl", n: [1, 2] },
      { id: "kc", label: "kubeconfig", sub: "the CLI adds a context. Credentials come from a helper program (exec plugin), not a certificate", kind: "plumbing", icon: "doc", n: [5, 6] },
    ] },
    { id: "cloud", label: "Your cloud account", sub: "everything in here is billed by the hour, used or not", dir: "col", gap: 24, items: [
      { id: "cp", label: "Managed control plane", sub: "API server, etcd, scheduler, controllers: built, patched, upgraded and kept highly available by the provider. You never see these machines (ROLES <none>)", kind: "plumbing", icon: "apiserver", n: 3, wrap: 96 },
      { id: "region", label: "Region", sub: "the book: a regional cluster. Node pool: 1 node per zone", cols: 3, narrow: { cols: 1 }, n: 4, items: [
        { label: "Zone a", items: [{ label: "worker VM", sub: "kubelet, your Pods", kind: "plumbing", icon: "node" }] },
        { label: "Zone b", items: [{ id: "n2", label: "worker VM", sub: "kubelet, your Pods", kind: "plumbing", icon: "node" }] },
        { label: "Zone c", items: [{ label: "worker VM", sub: "kubelet, your Pods", kind: "plumbing", icon: "node" }] },
      ] },
      { plain: true, cols: 2, narrow: { cols: 1 }, items: [
        { id: "lb", label: "Cloud load balancer", sub: "made for a Service of type LoadBalancer", kind: "extnet", icon: "lb", optional: true, n: 7 },
        { id: "disk", label: "Cloud disk", sub: "made for a PersistentVolumeClaim. Can outlive the cluster", kind: "plumbing", icon: "volume", optional: true, n: [7, 10] },
      ] },
    ] },
    { plain: true, cols: 3, mid: { cols: 1 }, narrow: { cols: 1 }, items: [
      { label: "GKE (the book's)", sub: ["Standard, regional, gke-tkb, Rapid", "gcloud container clusters create / get-credentials / delete", "needs gke-gcloud-auth-plugin"], kind: "plumbing", icon: "cloud" },
      { label: "LKE (course addition)", sub: ["linode-cli lke cluster-create / kubeconfig-view / cluster-delete", "no control plane fee; NodeBalancers and volumes stay behind"], kind: "plumbing", icon: "cloud" },
      { label: "EKS (course addition)", sub: ["eksctl create cluster -f / delete cluster", "control plane fee per hour + a NAT gateway; access through IAM"], kind: "plumbing", icon: "cloud" },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { label: "What breaks", tone: "fail", wrap: 46, lines: [
        { n: 8, text: "You forget the cluster: it bills day and night, used or not." },
        { n: 9, text: "Fix: delete Services of type LoadBalancer and PVCs, then the cluster. Every session." },
        { n: 10, text: "A disk or load balancer survives the cluster and keeps billing." },
        { n: 11, text: "Fix: list clusters, disks, load balancers, addresses. All empty = nothing billable left." },
        "kubectl says \"gke-gcloud-auth-plugin not found\": install the plugin (kubectl 1.26 and later).",
      ] },
      { label: "Remember", wrap: 46, lines: [
        "Hosted = the provider builds the cluster and manages HA, performance and updates.",
        "The book: GKE Standard (not Autopilot), regional, 1 node per zone = 3 nodes.",
        "The author deletes his cluster every night. Deleting it deletes everything on it.",
        "Same kubectl, same YAML as on kind. Only the context changes.",
      ] },
    ] },
  ] },
  links: [
    { from: "you", to: "kc" },
    { from: "kc", to: "cp", enter: "right", at: 0.3, narrow: { enter: "left" } },
    { from: "cp", to: "region", both: true },
  ],
  flow: [
    "<b>Before.</b> An account with billing, an empty project, the cloud's CLI, a budget alert.",
    "<b>Create.</b> You ask for a cluster: Standard, regional, <code>gke-tkb</code>, 1 node per zone.",
    "<b>Control plane.</b> The provider builds and runs it. You never see its machines.",
    "<b>Nodes.</b> 3 worker VMs, one per zone. The meter starts.",
    "<b>Credentials.</b> The CLI writes a context into your kubeconfig.",
    "<b>Test.</b> <code>kubectl get nodes</code>: 3 nodes, ROLES <code>&lt;none&gt;</code>.",
    "<b>Use.</b> A LoadBalancer Service and a volume claim create a cloud load balancer and a cloud disk.",
    { tag: "problem", html: "<b>Forgotten.</b> It all bills around the clock." },
    { tag: "fix", html: "<b>Teardown.</b> Delete the cloud-backed objects, then the cluster." },
    { tag: "problem", html: "<b>A leftover.</b> A disk survived the cluster." },
    { tag: "fix", html: "<b>Nothing billable left.</b> List everything; delete leftovers; switch back to kind." },
  ],
});
