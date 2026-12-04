/* 05-09 Supply chain: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (in lesson 05-10) can load it too.
   The numbers are the steps of the scene "chain" in 05-09-supply-chain.html. */
K8sLab.onePicture.define("05-09", {
  title: "An image's way to production, gate by gate",
  label: "A developer, a CI pipeline that builds on approved base images, scans and signs, a private registry with dev and prod repositories, and a cluster whose admission verifies registry, digest and signature before a node pulls by digest; with the three ways bad code gets in",
  page: "05-09-supply-chain.html", scene: "chain",
  legend: { workload: "your workload: the image", spec: "desired state: a policy, a required signature", actual: "actual state: checked, verified",
    plumbing: "plumbing: developer, CI, registry, API server, node", fail: "failure: bad code gets through" },
  root: { gap: 18, items: [
    { plain: true, gap: 40, narrow: { cols: 1, gap: 30 }, items: [
      { id: "dev", label: "Developer", sub: "source + Containerfile. Never builds or pushes production images by hand", kind: "plumbing", icon: "user", n: 1, wrap: 30, narrow: { wrap: 26 } },
      { id: "pub", label: "Public registry", sub: "protect what you push, do not trust what you pull. Official ≠ community images", kind: "plumbing", icon: "cloud", optional: true, n: 2, wrap: 34, narrow: { wrap: 26 } },
    ] },
    { id: "ci", label: "CI pipeline", sub: "the only identity that may push to production repositories", cols: 3, gap: 40, narrow: { cols: 1, gap: 30 }, items: [
      { id: "build", label: "Build", sub: "FROM an approved, hardened base image in your own registry", kind: "plumbing", icon: "tool", n: [1, 3], wrap: 24, narrow: { wrap: 26 } },
      { id: "scan", label: "Scan", sub: "packages vs CVE databases · critical → build fails, image quarantined · also Containerfile + YAML", kind: "plumbing", icon: "search", n: 5, wrap: 24, narrow: { wrap: 26 } },
      { id: "sign", label: "Sign", sub: "cosign signs the digest · SBOM attached as an attestation", kind: "spec", icon: "secret", n: 6, wrap: 24, narrow: { wrap: 26 } },
    ] },
    { plain: true, gap: 52, narrow: { cols: 1, gap: 30 }, items: [
      { id: "reg", label: "Private registry", sub: "push and pull by role; nodes reach only this", cols: 1, items: [
        { id: "devrepo", label: "dev repository", sub: "developers push and pull", kind: "workload", icon: "registry", n: 6, wrap: 30, narrow: { wrap: 24 } },
        { id: "prod", label: "prod repository", sub: "promotion = copy the same digest · image + signature + SBOM", kind: "workload", icon: "registry", n: 7, wrap: 30, narrow: { wrap: 24 } },
      ] },
      { id: "cluster", label: "Cluster", cols: 1, items: [
        { id: "admit", label: "Admission policy", sub: "allowed registry AND @sha256 digest AND signature by OUR identity. Else: denied", kind: "spec", icon: "shield", n: 9, wrap: 32, narrow: { wrap: 24 } },
        { id: "node", label: "Node", sub: "pulls by digest; the runtime re-computes and compares it", kind: "plumbing", icon: "node", n: 10, wrap: 32, narrow: { wrap: 24 } },
      ] },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { label: "What breaks", tone: "fail", wrap: 46, lines: [
        { n: 2, text: "A community base image with a look-alike name: a backdoor in every build." },
        { n: 4, text: "No scan gate: a known critical CVE is promoted." },
        { n: 8, text: "A tag is overwritten in the registry: the cluster runs the swap." },
        "A Deployment by tag under a digest policy: accepted, zero Pods.",
        "Verify without an identity: the attacker's own signature passes.",
      ] },
      { label: "Gates", wrap: 46, lines: [
        { n: 3, text: "Approved bases; builders reach only your registry." },
        { n: 5, text: "Scan, fail, quarantine; reviewed false positives." },
        { n: 9, text: "Verify at admission; pin digests." },
      ] },
      { label: "Remember", wrap: 40, lines: [
        "A tag can move. A digest cannot. A signature says who vouches.",
        "Signed ≠ safe: signing proves origin, scanning finds known flaws.",
        "Kubernetes: signed releases since 1.26, an official CVE feed.",
      ] },
    ] },
  ] },
  links: [
    { from: "build", to: "scan" },
    { from: "scan", to: "sign" },
    { from: "devrepo", to: "prod", label: "promote" },
    { from: "admit", to: "node", label: "admitted" },
    { from: "reg", to: "cluster", label: "pull", narrow: { label: "" } },
  ],
  flow: [
    "<b>Build.</b> CI builds the image from source and a base image.",
    { tag: "problem", html: "<b>Bad base.</b> A stranger's base image brings a backdoor." },
    { tag: "fix", html: "<b>Approved.</b> Approved bases from your own registry only." },
    { tag: "problem", html: "<b>CVE.</b> A known critical vulnerability ships." },
    { tag: "fix", html: "<b>Gate.</b> The scan fails the build." },
    "<b>Sign.</b> The digest is signed; the SBOM is attached.",
    "<b>Promote.</b> The same digest is copied from dev to prod.",
    { tag: "problem", html: "<b>Swap.</b> A tag is moved to the attacker's image." },
    { tag: "fix", html: "<b>Verify.</b> Admission demands registry, digest and our signature." },
    "<b>Run.</b> The node runs exactly the verified digest.",
  ],
});
