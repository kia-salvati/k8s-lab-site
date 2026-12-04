/* 04-01 Storage: PV, PVC, StorageClass and CSI: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (in lesson 04-06) can load it too.
   The numbers are the steps of the scene "provision" in 04-01-storage-theory.html. */
K8sLab.onePicture.define("04-01", {
  title: "A claim becomes a mounted disk",
  label: "The Pod names a claim; the claim names a StorageClass; the class names a CSI driver; the driver creates a disk; a PersistentVolume stands for the disk and is bound to the claim; the disk is attached to the node and mounted into the Pod",
  page: "04-01-storage-theory.html", scene: "provision",
  legend: { workload: "your workload: the Pod", spec: "desired state: the claim (PVC)", actual: "actual state: the PV, the real disk",
    controller: "control loops: PV controller, attach/detach controller", plumbing: "plumbing and settings: StorageClass, CSI driver, kubelet", fail: "failure" },
  root: { gap: 18, items: [
    { plain: true, gap: 52, narrow: { cols: 1, gap: 30 }, items: [
      { id: "pod", label: "Pod mypod", sub: "volumes: persistentVolumeClaim.claimName: mypvc · volumeMounts: /data", kind: "workload", icon: "pod", n: [1, 8], wrap: 40 },
      { id: "pvc", label: "PVC mypvc", sub: "the request and the ticket: 50Gi · ReadWriteOnce · storageClassName: fast. Namespaced", kind: "spec", icon: "doc", n: [1, 5], wrap: 40 },
      { id: "sc", label: "StorageClass fast", sub: "the recipe: provisioner pd.csi.storage.gke.io · parameters type: pd-ssd · reclaimPolicy · volumeBindingMode", kind: "plumbing", icon: "knobs", n: 2, wrap: 40 },
    ] },
    { id: "cluster", label: "Cluster", sub: "who does the work", cols: 3, mid: { cols: 2 }, narrow: { cols: 1 }, items: [
      { id: "pvctl", label: "PV controller", sub: "reads the claim's class; binds claim ↔ PV, one to one", kind: "controller", icon: "controller", n: [2, 5], wrap: 30 },
      { id: "csic", label: "CSI controller plugin", sub: "one per cluster. provisioner: CreateVolume · attacher: attach the disk to the Pod's node", kind: "plumbing", icon: "tool", n: [3, 4, 7], wrap: 30 },
      { id: "node", label: "Worker node", sub: "chosen by the scheduler where the disk can be used", n: 6, items: [
        { id: "csin", label: "kubelet + CSI node plugin", sub: "on every node: format, mount into the Pod", kind: "plumbing", icon: "kubelet", n: 8, wrap: 28 } ] },
    ] },
    { plain: true, gap: 64, narrow: { cols: 1, gap: 30 }, items: [
      { id: "pv", label: "PV pvc-7f3c2a1e", sub: "one real volume as an object: 50Gi · RWO · Delete · volumeHandle · claimRef. Cluster-wide", kind: "actual", icon: "volume", n: [4, 5], wrap: 40 },
      { id: "disk", label: "Cloud disk · 50 GiB pd-ssd", sub: "outside the cluster, in one zone. Attached to one node at a time", kind: "actual", icon: "db", n: [3, 7], wrap: 40 },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { label: "What breaks", tone: "fail", wrap: 46, lines: [
        { n: 9, text: "A class name that does not exist (or no name and no default class): PVC Pending, Pod Pending. describe pvc shows why." },
        { n: 11, text: "reclaimPolicy Delete (the default): deleting the claim deletes the PV and the disk." },
        "RWO disk, second Pod on another node: Multi-Attach error.",
        "Immediate binding: the disk's zone is picked before the Pod's node.",
      ] },
      { label: "Remember", wrap: 46, lines: [
        "RWO one node · RWOP one Pod · ROX read-only many · RWX read-write many (file storage).",
        { n: 10, text: "A claim's spec is immutable: delete and re-create it." },
        { n: 12, text: "Retain keeps PV (Released) and disk; cleanup is manual." },
        "No storageClassName = the default class. \"\" = no class at all.",
        "CSI = out-of-tree drivers, run as Pods. One volume : one PV : one claim.",
      ] },
    ] },
  ] },
  links: [
    { from: "pod", to: "pvc", label: "claims" },
    { from: "pvc", to: "sc", label: "class" },
    { from: "pv", to: "disk", label: "stands for" },
  ],
  flow: [
    "<b>Apply.</b> Pod, claim and class are stored; claim and Pod are Pending.",
    "<b>Class.</b> The PV controller reads the class: which driver?",
    "<b>Create.</b> The driver's provisioner creates the real disk.",
    "<b>PV.</b> A PersistentVolume object describes that disk.",
    "<b>Bind.</b> Claim and PV are bound, one to one.",
    "<b>Schedule.</b> The Pod goes to a node that can reach the disk.",
    "<b>Attach.</b> The disk is attached to that node.",
    "<b>Mount.</b> kubelet and the node plugin mount it; the container starts.",
    { tag: "problem", html: "<b>Pending.</b> The class name matches nothing." },
    { tag: "fix", html: "<b>Rename.</b> Delete the claim, correct the class, apply." },
    { tag: "problem", html: "<b>Deleted.</b> Policy Delete: the disk goes with the claim." },
    { tag: "fix", html: "<b>Retain.</b> The PV is Released, the disk stays." },
  ],
});
