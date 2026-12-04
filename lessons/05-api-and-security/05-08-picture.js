/* 05-08 Pod security: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (in lesson 05-10) can load it too.
   The numbers are the steps of the scene "escape" in 05-08-pod-security.html. */
K8sLab.onePicture.define("05-08", {
  title: "Keeping a container in its box",
  label: "An attacker who may create Pods; the API server with Pod Security Admission reading Namespace labels; the three Pod Security Standards; a worker node with the shared kernel, the node filesystem and a Pod whose container carries the four securityContext protections",
  page: "05-08-pod-security.html", scene: "escape",
  legend: { workload: "your workload: the Pod", spec: "desired state: securityContext, Namespace labels", actual: "actual state: what the process may do",
    plumbing: "plumbing: API server, admission, kernel, node files, attacker", fail: "failure: an escape that works" },
  root: { gap: 18, items: [
    { plain: true, gap: 56, narrow: { cols: 1, gap: 30 }, items: [
      { id: "atk", label: "Attacker", sub: "may create Pods in a Namespace", kind: "plumbing", icon: "user", n: [2, 4, 7], wrap: 30, narrow: { wrap: 26 } },
      { id: "ns", label: "Namespace labels", sub: "pod-security.kubernetes.io/ enforce | warn | audit = privileged | baseline | restricted. No label = a gap", kind: "spec", icon: "doc", n: [3, 8], wrap: 36, narrow: { wrap: 26 } },
    ] },
    { id: "cluster", label: "Cluster", gap: 52, narrow: { cols: 1, gap: 30 }, items: [
      { id: "cp", label: "Control plane", cols: 1, items: [
        { id: "api", label: "API server", sub: "authN → RBAC → admission", kind: "plumbing", icon: "apiserver", wrap: 34, narrow: { wrap: 26 } },
        { id: "psa", label: "Pod Security Admission", sub: "built in, validating only. Checks NEW Pods against the level; never changes Pods, never stops running ones", kind: "plumbing", icon: "shield", n: [3, 5, 9], wrap: 34, narrow: { wrap: 24 } },
        { id: "pss", label: "Pod Security Standards", sub: "fixed lists, not editable", cols: 1, items: [
          { label: "privileged", sub: "allow all (kube-system)", wrap: 30, narrow: { wrap: 22 } },
          { label: "baseline", sub: "no privileged, host namespaces, hostPath, hostPort, extra capabilities. Root still allowed", kind: "spec", wrap: 30, narrow: { wrap: 22 } },
          { label: "restricted", sub: "baseline + must set the four protections", kind: "spec", wrap: 30, narrow: { wrap: 22 } },
        ] },
      ] },
      { id: "node", label: "Worker node", sub: "one kernel for all Pods", n: 1, cols: 1, items: [
        { id: "pod", label: "Pod", sub: "hostUsers: false = own user namespace: root inside ≠ root on the node (stable 1.36)", kind: "workload", n: 6, items: [
          { id: "ctr", label: "Container securityContext", kind: "workload", icon: "container", n: 5, wrap: 32, narrow: { wrap: 22 },
            sub: ["runAsNonRoot: true · runAsUser (container overrides Pod)", "capabilities: drop [\"ALL\"]", "seccompProfile: RuntimeDefault", "allowPrivilegeEscalation: false"] },
        ] },
        { id: "kernel", label: "Host kernel + node filesystem", sub: "what privileged: true, hostPath, hostNetwork, hostPID hand over", kind: "plumbing", icon: "node", n: [2, 4], wrap: 34, narrow: { wrap: 24 } },
      ] },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { label: "What breaks", tone: "fail", wrap: 46, lines: [
        { n: 2, text: "privileged: true with no policy: root on the node, everyone's Secrets." },
        { n: 4, text: "Not privileged but root, default capabilities, no seccomp: one kernel bug from out." },
        { n: 7, text: "A Namespace without labels: nothing is checked." },
        "A violating Deployment is accepted; its ReplicaSet gets FailedCreate.",
        "runAsNonRoot + a root image: CreateContainerConfigError.",
      ] },
      { label: "Controls", wrap: 46, lines: [
        { n: 3, text: "enforce=baseline: Forbidden, violates PodSecurity." },
        { n: 5, text: "The four protections; enforce=restricted." },
        { n: 6, text: "User namespaces for software that needs UID 0." },
        { n: 8, text: "Label every Namespace + a cluster default." },
      ] },
      { label: "Remember", wrap: 40, lines: [
        { n: 9, text: "PSA acts at create and update only." },
        "Roll out: warn/audit → enforce baseline → restricted.",
        "More rules: ValidatingAdmissionPolicy, Kyverno, Gatekeeper, Kubewarden.",
      ] },
    ] },
  ] },
  links: [
    { from: "api", to: "psa", label: "every Pod" },
    { from: "psa", to: "pss", label: "level" },
    { from: "pod", to: "kernel", label: "syscalls" },
    { from: "cp", to: "node", label: "admitted Pods", narrow: { label: "" } },
  ],
  flow: [
    "<b>Map.</b> A container is a process on the node's kernel.",
    { tag: "problem", html: "<b>Privileged.</b> One line makes a Pod root on the node." },
    { tag: "fix", html: "<b>Baseline.</b> The Namespace label makes admission reject it." },
    { tag: "problem", html: "<b>Root.</b> Not privileged, still root with no filters." },
    { tag: "fix", html: "<b>Restricted.</b> Non-root, no capabilities, no escalation, seccomp." },
    "<b>User ns.</b> Root inside is an unprivileged user outside.",
    { tag: "problem", html: "<b>Gap.</b> An unlabeled Namespace checks nothing." },
    { tag: "fix", html: "<b>Label all.</b> Every Namespace, plus a cluster default." },
    "<b>Running.</b> PSA never touches Pods that already run.",
  ],
});
