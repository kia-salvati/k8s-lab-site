/* 07-08 Helm: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (in lesson 07-13) can load it too.
   The numbers are the steps of the scene "helm" in 07-08-helm.html. */
K8sLab.onePicture.define("07-08", {
  title: "Helm: chart + values → rendered YAML → a release with numbered revisions",
  label: "An OCI registry holds chart packages; on your machine the helm CLI renders a chart's templates with values and applies the result through the API server; in the release's Namespace live the release Secrets, one per revision, and the objects the release created",
  page: "07-08-helm.html", scene: "helm",
  legend: { spec: "desired state: chart, values, release record", workload: "your workload: the release's objects", plumbing: "plumbing: helm CLI, API server, registry",
    actual: "deployed, Ready", fail: "failure" },
  root: { gap: 18, items: [
    { id: "reg", label: "OCI registry", sub: "oci://host/charts/web · --version 0.3.0 or @sha256:… · helm push / pull", kind: "plumbing", icon: "registry", n: 2, wrap: 60 },
    { plain: true, gap: 50, narrow: { cols: 1, gap: 30 }, items: [
      { id: "machine", label: "Your machine or a CI job", gap: 36, cols: 1, items: [
        { id: "chart", label: "Chart", kind: "spec", icon: "doc", n: 1, wrap: 36, lines: [
          "Chart.yaml: name · version (chart) · appVersion (app)",
          "templates/: YAML with {{ .Values.x }} gaps",
          "values.yaml: the defaults",
          "your values: -f files (last wins), then --set",
        ] },
        { id: "cli", label: "helm", sub: "renders locally (helm template) · install · upgrade · rollback · history", kind: "plumbing", icon: "tool", n: [3, 6, 8], wrap: 34 },
      ] },
      { id: "cluster", label: "Cluster", gap: 36, cols: 1, items: [
        { id: "api", label: "API server", sub: "server-side apply, field manager \"helm\"", kind: "plumbing", icon: "apiserver", n: 4, wrap: 34 },
        { id: "ns", label: "Namespace shop", gap: 24, narrow: { cols: 1 }, items: [
          { id: "rel", label: "Release Secrets", sub: "sh.helm.release.v1.web.v1 … · one per revision · last 10 kept · status deployed / superseded / failed", kind: "spec", icon: "secret", n: [5, 8], wrap: 30 },
          { id: "objs", label: "Release objects", sub: "Deployment, Service, ConfigMap · label app.kubernetes.io/managed-by: Helm", kind: "workload", icon: "deployment", n: [4, 11], wrap: 30 },
        ] },
      ] },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { label: "What breaks", tone: "fail", wrap: 46, lines: [
        { n: 7, text: "No --wait: the release is \"deployed\" while the Pods are in ImagePullBackOff." },
        { n: 9, text: "kubectl edit / scale behind Helm's back: drift that Helm never reports." },
        "A misspelled value name is accepted and ignored.",
        "Secrets passed as values are readable in the release Secret.",
        "CRDs in crds/ are never upgraded.",
      ] },
      { label: "Fix and check", wrap: 44, lines: [
        { n: 8, text: "helm rollback web 2 = a new revision with the old manifest." },
        { n: 10, text: "helm template … | kubectl diff -f - , then upgrade with the same values." },
        "helm upgrade --install … --wait --rollback-on-failure",
        "helm history web · helm get values web",
        "kubectl get secrets -l owner=helm",
      ] },
      { label: "Helm 4 vs Helm 3", wrap: 40, lines: [
        "server-side apply for new installs",
        "--atomic → --rollback-on-failure",
        "--force → --force-replace · new --force-conflicts",
        "--wait: watcher / hookOnly (default) / legacy",
        "post-renderers are plugins · charts stay apiVersion v2",
      ] },
    ] },
  ] },
  links: [
    { from: "reg", to: "machine", label: "pull" },
    { from: "chart", to: "cli", label: "render" },
    { from: "cli", to: "api", label: "apply", narrow: { label: "" } },
    { from: "api", to: "ns", label: "store" },
  ],
  flow: [
    "<b>Chart.</b> Templates with gaps, default values, Chart.yaml.",
    "<b>Pull.</b> Charts are shared as OCI artifacts, by version or digest.",
    "<b>Render.</b> Templates + values = plain YAML, on your machine.",
    "<b>Install.</b> The manifest is applied through the API server.",
    "<b>Release.</b> Revision 1 is recorded as a Secret in the Namespace.",
    "<b>Upgrade.</b> Render again, apply the difference: revision 2.",
    { tag: "problem", html: "<b>Bad tag.</b> Without --wait Helm reports success while Pods cannot start." },
    { tag: "fix", html: "<b>Rollback.</b> The old manifest again, as a new revision." },
    { tag: "problem", html: "<b>Drift.</b> A manual change that Helm does not see." },
    { tag: "fix", html: "<b>Re-apply.</b> Diff, then upgrade with the same values." },
    "<b>Uninstall.</b> Objects and release Secrets are removed together.",
  ],
});
