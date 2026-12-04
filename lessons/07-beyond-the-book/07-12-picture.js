/* 07-12 GitOps: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (in lesson 07-13) can load it too.
   The numbers are the steps of the scene "gitops" in 07-12-gitops.html. */
K8sLab.onePicture.define("07-12", {
  title: "GitOps: Git is the desired state; a controller in the cluster pulls it, diffs it and keeps the cluster equal to it",
  label: "You commit to a Git repository; a GitOps controller inside the cluster pulls the repository, compares it with the live objects through the API server and applies the difference to the app's Namespaces; changes made by hand with kubectl are drift",
  page: "07-12-gitops.html", scene: "gitops",
  legend: { spec: "desired state: the Git repository", controller: "the GitOps controller: a reconcile loop", workload: "your workload: the app's objects",
    plumbing: "plumbing: API server, people", actual: "Synced, Healthy", fail: "failure" },
  root: { gap: 18, items: [
    { plain: true, gap: 50, narrow: { cols: 1, gap: 26 }, items: [
      { id: "you", label: "You", sub: "change = commit + review + merge · rollback = git revert", kind: "plumbing", icon: "user", n: [1, 8], wrap: 30 },
      { id: "git", label: "Git repository", kind: "spec", icon: "doc", n: [1, 9, 10], wrap: 40, lines: [
        "apps/shop/base + overlays/dev, overlays/prod",
        "plain YAML, Kustomize or a Helm chart + values",
        "never a plain Secret: SealedSecret, SOPS, ExternalSecret",
      ] },
    ] },
    { id: "cluster", label: "Cluster", gap: 44, narrow: { cols: 1, gap: 26 }, items: [
      { id: "api", label: "API server", sub: "the live state · kubectl edit / scale by hand = drift", kind: "plumbing", icon: "apiserver", n: [3, 5], wrap: 26 },
      { id: "nsc", label: "Namespace argocd / flux-system", items: [
        { id: "ctl", label: "GitOps controller", kind: "controller", icon: "loop", n: [2, 3, 4, 6], wrap: 38, lines: [
          "pull: fetch the commit, render the path",
          "diff: Git vs live → Synced / OutOfSync",
          "sync: automated · selfHeal · prune",
          "Argo CD: Application · Flux: GitRepository + Kustomization",
        ] },
      ] },
      { plain: true, dir: "col", gap: 16, items: [
        { id: "nsd", label: "Namespace shop-dev", items: [
          { id: "dev", label: "shop (dev)", sub: "overlays/dev · CI commits new tags here", kind: "workload", icon: "deployment", n: 11, wrap: 26 },
        ] },
        { id: "nsp", label: "Namespace shop", items: [
          { id: "app", label: "shop (prod)", sub: "overlays/prod · changed by a reviewed pull request", kind: "workload", icon: "deployment", n: [4, 7], wrap: 26 },
        ] },
      ] },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { label: "What breaks", tone: "fail", wrap: 46, lines: [
        { n: 5, text: "Drift: a manual change that is in no repository." },
        { n: 7, text: "A bad commit is applied faithfully: Synced, Degraded." },
        { n: 9, text: "A Secret in Git: base64 is not encryption, and history keeps it." },
        "prune on + a wrong path: objects deleted.",
        "An HPA and Git both set replicas: OutOfSync forever.",
      ] },
      { label: "Fix and check", wrap: 44, lines: [
        { n: 6, text: "selfHeal: true (Flux: every interval) reverts drift." },
        { n: 8, text: "git revert: the rollback is a commit." },
        { n: 10, text: "Only ciphertext or a vault reference in Git; rotate what leaked." },
        "kubectl -n argocd get applications: SYNC STATUS, HEALTH STATUS",
        "flux get kustomizations",
      ] },
      { label: "The four principles", wrap: 40, lines: [
        "declarative: state as data, not commands",
        "versioned and immutable: Git",
        { n: 2, text: "pulled automatically by an agent in the cluster" },
        { n: 3, text: "continuously reconciled (the loop of 01-03)" },
        { n: 11, text: "promotion = a pull request on the next overlay" },
      ] },
    ] },
  ] },
  links: [
    { from: "you", to: "git", label: "commit" },
    { from: "git", to: "cluster", label: "pulled", narrow: { label: "" } },
    { from: "api", to: "ctl", both: true, label: "diff", narrow: { label: "" } },
  ],
  flow: [
    "<b>Commit.</b> A change is a reviewed commit in Git.",
    "<b>Pull.</b> The controller in the cluster fetches and renders it.",
    "<b>Diff.</b> Git ≠ live: OutOfSync.",
    "<b>Sync.</b> The difference is applied: Synced, Healthy.",
    { tag: "problem", html: "<b>Drift.</b> A change by hand makes the cluster differ from Git." },
    { tag: "fix", html: "<b>Self-heal.</b> The controller puts Git's version back." },
    { tag: "problem", html: "<b>Bad commit.</b> Synced and Degraded: Git was wrong." },
    { tag: "fix", html: "<b>Revert.</b> git revert; the controller follows." },
    { tag: "problem", html: "<b>Secret.</b> A clear-text Secret is committed." },
    { tag: "fix", html: "<b>Sealed.</b> Ciphertext or a reference in Git; rotate the secret." },
    "<b>Promote.</b> Dev overlay first, prod by pull request.",
  ],
});
