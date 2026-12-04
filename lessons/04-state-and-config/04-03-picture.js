/* 04-03 ConfigMaps: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (in lesson 04-06) can load it too.
   The numbers are the steps of the scene "config" in 04-03-configmaps.html. */
K8sLab.onePicture.define("04-03", {
  title: "One ConfigMap, three ways in",
  label: "One image and a ConfigMap; the ConfigMap reaches a container as environment variables, as start-command arguments, or as files in a volume; after an edit only the volume's files change",
  page: "04-03-configmaps.html", scene: "config",
  legend: { spec: "desired configuration: the ConfigMap, the Pod spec", workload: "your workload: Pods and containers", actual: "actual state: what the container sees",
    plumbing: "plumbing: kubectl, kubelet", fail: "failure" },
  root: { gap: 18, items: [
    { plain: true, gap: 56, narrow: { cols: 1, gap: 30 }, items: [
      { id: "img", label: "One image, no config inside", sub: "the same in dev, test and prod: one build, one repository", kind: "workload", icon: "image", wrap: 34 },
      { id: "kubectl", label: "kubectl", sub: "create cm --from-literal / --from-file · apply -f · edit cm", kind: "plumbing", icon: "kubectl", n: [1, 5], wrap: 30 },
      { id: "cm", label: "ConfigMap multimap", sub: "v1 · core API · data: key: value · values are strings · ≤ 1 MiB · one Namespace · NOT for secrets", kind: "spec", icon: "configmap", n: [1, 5], wrap: 40 },
    ] },
    { id: "node", label: "Worker node", sub: "the kubelet reads the ConfigMap for its Pods", cols: 3, mid: { cols: 2 }, narrow: { cols: 1 }, items: [
      { id: "env", label: "1 · Environment variables", sub: "env[].valueFrom.configMapKeyRef, or envFrom. Read ONCE, when the container starts", kind: "workload", icon: "container", n: [2, 7, 8], wrap: 30 },
      { id: "cmd", label: "2 · Start command", sub: "command: … $(FIRSTNAME): filled in by Kubernetes from the container's env, before start", kind: "workload", icon: "container", n: 3, wrap: 30 },
      { id: "vol", label: "3 · Files in a volume", sub: "volumes[].configMap + volumeMounts: one file per key. Kept in sync through the ..data symlink", kind: "actual", icon: "volume", n: [4, 6], wrap: 30 },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { label: "After an edit", wrap: 44, lines: [
        { n: 6, text: "Volume files: updated within about a minute, all at once. The app must re-read them." },
        { n: 7, text: "Env and command: never, in a running container." },
        { n: 8, tag: "fix", text: "A new container reads again: replace the Pod, or kubectl rollout restart." },
        { n: 10, tag: "fix", text: "Better: a new ConfigMap name per version, so a change is a rollout." },
      ] },
      { label: "What breaks", tone: "fail", wrap: 46, lines: [
        { n: 9, text: "A key or map that is gone when a container starts: CreateContainerConfigError (env), stuck in ContainerCreating (volume)." },
        { n: 11, text: "A subPath mount never gets updates." },
        "immutable: true: every edit is refused.",
        "Bare numbers or booleans as values: rejected. Quote them.",
      ] },
      { label: "Remember", wrap: 44, lines: [
        "env beats envFrom; the last envFrom source wins; both beat the image's ENV.",
        "key: | = one multi-line value. --from-file: key = the file's name.",
        { n: 12, text: "Mount the folder, not a single file, if it must follow edits." },
        "optional: true starts without the map. A 4th way: the app reads the API (lock-in).",
      ] },
    ] },
  ] },
  links: [
    { from: "kubectl", to: "cm", label: "writes" },
    { from: "cm", to: "node", label: "named by Pods", narrow: { label: "" } },
  ],
  flow: [
    "<b>Create.</b> The ConfigMap is stored: given, family.",
    "<b>Env.</b> Read once at container start: FIRSTNAME=Nigel.",
    "<b>Command.</b> <code>$(FIRSTNAME)</code> is filled in before start.",
    "<b>Volume.</b> One file per key under /etc/name.",
    "<b>Edit.</b> The map now holds City, Country.",
    "<b>Sync.</b> The kubelet swaps the files in one move.",
    { tag: "problem", html: "<b>Stale env.</b> The variables never change." },
    { tag: "fix", html: "<b>Restart.</b> A new container reads the map again." },
    { tag: "problem", html: "<b>Missing key.</b> CreateContainerConfigError." },
    { tag: "fix", html: "<b>Versions.</b> A new ConfigMap name per version." },
    { tag: "problem", html: "<b>subPath.</b> A single-file mount is frozen." },
    { tag: "fix", html: "<b>Folder.</b> Mount the whole volume." },
  ],
});
