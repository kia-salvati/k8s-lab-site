/* 08-05 The course's own PWA as a workload: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (in this same lesson) can load it too.
   The numbers are the steps of the scene "pwa" in 08-05-capstone-pwa.html. */
K8sLab.onePicture.define("08-05", {
  title: "The site as a workload: a hardened static image, and Git as the place where deployments happen",
  label: "You build an image from the built site and push manifests to Git. In the cluster Argo CD pulls from Git and keeps Namespace k8s-lab-site equal to it: a Gateway and route in front of two non-root, read-only nginx Pods that start from the image on the nodes. A browser installs the site as an app",
  page: "08-05-capstone-pwa.html", scene: "pwa",
  legend: { spec: "desired state: the manifests in Git", controller: "controller: Argo CD", workload: "your workload: image and Pods",
    extnet: "external traffic: Gateway, browser", plumbing: "plumbing: build tools", fail: "failure" },
  root: { gap: 18, items: [
    { plain: true, gap: 44, narrow: { cols: 1, gap: 26 }, items: [
      { id: "git", label: "Git repository", sub: "deploy/: kustomization + site.yaml · deploy = commit · roll back = git revert", kind: "spec", icon: "doc", n: [3, 9], wrap: 32 },
      { id: "you", label: "You", sub: "podman build · kind load (real cluster: push to a registry) · git push", kind: "plumbing", icon: "tool", n: [1, 2], wrap: 30 },
      { id: "browser", label: "Browser", sub: "service worker: HTTPS or localhost · installs, works offline", kind: "extnet", icon: "client", n: 5, wrap: 28 },
    ] },
    { id: "cluster", label: "Cluster", gap: 40, cols: 1, items: [
      { plain: true, gap: 44, narrow: { cols: 1, gap: 26 }, items: [
        { id: "argo", label: "Argo CD · Application", sub: "pull → compare → apply · selfHeal: revert changes by hand · prune: delete what Git dropped · finalizer: delete = tear down", kind: "controller", icon: "loop", n: [4, 9, 10], wrap: 34 },
        { id: "ns", label: "Namespace k8s-lab-site", sub: "Pod Security: restricted", gap: 30, cols: 1, items: [
          { id: "gw", label: "Gateway + HTTPRoute", sub: "learn.links.test → Service site:80", kind: "extnet", icon: "lb", n: 5, wrap: 30 },
          { id: "site", label: "Deployment site · 2 Pods", sub: "non-root · no capabilities · no token · readOnlyRootFilesystem + emptyDir /tmp", kind: "workload", icon: "pod", n: [4, 7], wrap: 34 },
        ] },
        { id: "img", label: "Image k8s-lab-site:1.0", sub: "nginx-unprivileged + site/ · USER 101 · :8080 · sw.js and pages: no-cache", kind: "workload", icon: "image", n: [1, 2], wrap: 30 },
      ] },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { label: "What breaks", tone: "fail", wrap: 46, lines: [
        { n: 6, text: "Read-only root, no writable /tmp: nginx cannot write its pid file. Synced, but Degraded." },
        { n: 8, text: "kubectl scale by hand with selfHeal off: OutOfSync, and a surprise at the next commit." },
        "A tag in Git that is on no node: ImagePullBackOff.",
        "A cached sw.js: installed apps never see the new build.",
      ] },
      { label: "Fix and check", wrap: 44, lines: [
        { n: 7, text: "git revert; one emptyDir per path that must be writable." },
        { n: 9, text: "selfHeal: true; real changes are commits." },
        { n: 10, text: "Teardown: delete the Application, then Argo CD, then the cluster." },
        "Synced = the cluster is what Git says. Healthy = it works.",
      ] },
      { label: "The loop, one level up", wrap: 40, lines: [
        "desired state: Git",
        "observed state: the cluster",
        "the controller closes the gap",
        "same idea as a Deployment and its Pods",
      ] },
    ] },
  ] },
  links: [
    { from: "you", to: "git", label: "push" },
    { from: "git", to: "cluster", label: "pulled by Argo CD", narrow: false },
    { from: "gw", to: "site", narrow: false },
  ],
  flow: [
    "<b>Build.</b> The built site on top of nginx-unprivileged: a non-root image.",
    "<b>Load.</b> The image goes onto the nodes (real cluster: a registry).",
    "<b>Declare.</b> Manifests in Git; an Application points at the folder.",
    "<b>Pull.</b> Argo CD compares and applies: Synced, Healthy.",
    "<b>Visit.</b> The browser installs the site; it works offline.",
    { tag: "problem", html: "<b>Read-only.</b> No writable /tmp: the new Pod crash-loops." },
    { tag: "fix", html: "<b>tmp.</b> Revert the commit; the emptyDir is back." },
    { tag: "problem", html: "<b>Drift.</b> A change by hand: the cluster no longer matches Git." },
    { tag: "fix", html: "<b>Self-heal.</b> The controller reverts it; real changes are commits." },
    "<b>Teardown.</b> Delete the Application, Argo CD, the cluster. Git still has everything.",
  ],
});
