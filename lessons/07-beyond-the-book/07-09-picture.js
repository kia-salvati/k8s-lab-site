/* 07-09 Kustomize: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (in lesson 07-13) can load it too.
   The numbers are the steps of the scene "kust" in 07-09-kustomize.html. */
K8sLab.onePicture.define("07-09", {
  title: "Kustomize: one base of plain YAML + one small overlay per environment, built by kubectl",
  label: "A repository with a base folder and the overlays dev and prod; kubectl builds base plus overlay into final YAML and applies it through the API server into the Namespaces dev and prod",
  page: "07-09-kustomize.html", scene: "kust",
  legend: { spec: "desired state: base, overlays, patches", workload: "your workload: the objects in the cluster", plumbing: "plumbing: kubectl, API server",
    actual: "applied, rolled out", fail: "failure" },
  root: { gap: 18, items: [
    { plain: true, gap: 50, narrow: { cols: 1, gap: 30 }, mid: { cols: 1, gap: 34 }, items: [
      { id: "repo", label: "Your repository", gap: 16, cols: 1, items: [
        { id: "base", label: "base/", kind: "spec", icon: "doc", n: [1, 6], wrap: 38, lines: [
          "deployment.yaml, service.yaml: plain YAML",
          "kustomization.yaml: resources: [ … ]",
          "configMapGenerator: name + content hash",
        ] },
        { id: "ovd", label: "overlays/dev", sub: "resources: ../../base · namespace · namePrefix · labels", kind: "spec", icon: "doc", n: 2, wrap: 38 },
        { id: "ovp", label: "overlays/prod", sub: "+ replicas · images (newTag) · patches (strategic merge / JSON 6902)", kind: "spec", icon: "doc", n: [5, 10], wrap: 38 },
      ] },
      { id: "kc", label: "kubectl", sub: "kubectl kustomize DIR = build and print · diff -k · apply -k · delete -k", kind: "plumbing", icon: "tool", n: [3, 4], wrap: 26 },
      { id: "cluster", label: "Cluster", gap: 16, cols: 1, items: [
        { id: "api", label: "API server", sub: "gets ordinary objects, never a kustomization", kind: "plumbing", icon: "apiserver", n: 4, wrap: 30 },
        { id: "nsd", label: "Namespace dev", items: [
          { id: "dev", label: "dev-web", sub: "1 replica · dev-web-config-<hash>", kind: "workload", icon: "deployment", n: 4, wrap: 30 },
        ] },
        { id: "nsp", label: "Namespace prod", items: [
          { id: "prod", label: "prod-web", sub: "5 replicas · pinned tag · prod-web-config-<hash>", kind: "workload", icon: "deployment", n: [5, 8], wrap: 30 },
        ] },
      ] },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { label: "What breaks", tone: "fail", wrap: 46, lines: [
        { n: 7, text: "A fixed ConfigMap name: config changes, Pods keep the old values." },
        { n: 9, text: "A patch that names the prefixed object: \"no matches for Id\"." },
        "A file not listed in resources is silently left out.",
        "Selector labels added to a running Deployment: the selector is immutable.",
        "An unquoted tag 1.30 becomes the number 1.3.",
      ] },
      { label: "Fix and check", wrap: 44, lines: [
        { n: 8, text: "Generator: new content → new name → rolling update." },
        { n: 10, text: "Patches use the base's names. Then diff -k, then apply -k." },
        "kubectl kustomize overlays/prod | less",
        "old hashed ConfigMaps stay: prune them (GitOps) or delete by label",
      ] },
      { label: "Not Helm", wrap: 40, lines: [
        "no templates: the base is valid YAML",
        "no release, no history: Git is the history",
        "no controller: it runs when kubectl runs",
        "inside kubectl since 1.14",
      ] },
    ] },
  ] },
  links: [
    { from: "repo", to: "kc", label: "build", mid: { label: "" }, narrow: { label: "" } },
    { from: "kc", to: "cluster", label: "apply", mid: { label: "" }, narrow: { label: "" } },
  ],
  flow: [
    "<b>Base.</b> Plain manifests and a kustomization.yaml that lists them.",
    "<b>Overlay.</b> Points to the base and states what differs.",
    "<b>Build.</b> kubectl kustomize prints the final YAML; nothing is sent.",
    "<b>Apply dev.</b> kubectl apply -k builds and applies.",
    "<b>Prod.</b> A second overlay: replicas, image tag, a patch.",
    "<b>Generator.</b> A ConfigMap named after a hash of its content.",
    { tag: "problem", html: "<b>Stale.</b> A fixed name: the Deployment is unchanged, Pods keep old config." },
    { tag: "fix", html: "<b>Rollout.</b> New content, new name, new Pod template." },
    { tag: "problem", html: "<b>Bad patch.</b> It names the object after the prefix: the build fails." },
    { tag: "fix", html: "<b>Diff.</b> The base's name; diff -k, then apply -k." },
  ],
});
