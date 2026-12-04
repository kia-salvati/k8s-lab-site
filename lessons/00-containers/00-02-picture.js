/* 00-02 Images, layers and registries: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (lesson 00-05) can load it too.
   The numbers are the steps of the scene "pull" in 00-02-images-registries.html. */
K8sLab.onePicture.define("00-02", {
  title: "From an image name to a running container",
  label: "A registry holds a repository with tags, an image index, a manifest and blobs. podman resolves a name to a digest, downloads the layers into the local store as a read-only stack, and a container adds a writable layer on top",
  page: "00-02-images-registries.html", scene: "pull",
  legend: { spec: "what you ask for: name, tag, digest; a container's own writes", plumbing: "plumbing: registry, index, manifest", workload: "your workload: image layers", fail: "failure" },
  root: { gap: 22, items: [
    { plain: true, cols: 2, narrow: { cols: 1 }, items: [
      { id: "cli", label: "podman pull / run", sub: "containerd does the same on a node", kind: "plumbing", icon: "tool" },
      { id: "ref", label: "docker.io/library/nginx:latest", sub: "[registry/]repository[:tag][@digest]. No tag = latest", kind: "spec", icon: "doc", n: 1, flex: 2 },
    ] },
    { id: "reg", label: "Registry · docker.io", sub: "an HTTPS server: manifests by tag or digest, blobs by digest", kind: "plumbing", items: [
      { id: "repo", label: "Repository · library/nginx", sub: "all versions of one image", cols: 4, gap: 30, mid: { cols: 2 }, narrow: { cols: 1, gap: 22 }, items: [
        { id: "tag", label: "Tag: latest", sub: "a movable pointer to a digest", kind: "spec", icon: "target", n: 2 },
        { id: "index", label: "Image index", sub: "one manifest per OS + CPU", kind: "plumbing", icon: "table", n: 3 },
        { id: "man", label: "Manifest", sub: "config + layers, by digest and size", kind: "plumbing", icon: "doc", n: 4 },
        { id: "blobs", label: "Blobs", sub: "config JSON, layer archives", kind: "plumbing", icon: "db", n: 5 },
      ] },
    ] },
    { id: "store", label: "Your machine · local image store", sub: "every download is checked against its sha256", dir: "col", gap: 26, items: [
      { id: "ctr", label: "Container", sub: "one writable layer each; 3 containers share one image", kind: "workload", items: [
        { id: "rw", label: "Writable layer", sub: "copy-on-write: a changed file is copied up first. Deleted with the container", kind: "spec", icon: "doc", n: [7, 8], wrap: 70, narrow: { wrap: 24 } } ] },
      { id: "img", label: "Image · read-only layers", sub: "a path comes from the topmost layer that has it", kind: "workload", dir: "col", gap: 6, n: 6, items: [
        { label: "Layer 3: your app", sub: "only the files this step added or changed", kind: "workload", icon: "image", wrap: 70, narrow: { wrap: 24 } },
        { label: "Layer 2: libraries and dependencies", sub: "shared with other images built on the same layers", kind: "workload", icon: "image", wrap: 70, narrow: { wrap: 24, label: "Layer 2: libraries" } },
        { label: "Layer 1: base OS userland", sub: "no kernel: the host's kernel is used", kind: "workload", icon: "image", wrap: 70, narrow: { wrap: 24 } },
      ] },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { label: "What breaks", tone: "fail", wrap: 46, lines: [
        { n: 9, text: "latest drift: the publisher moves the tag. Two machines, one name, two different images." },
        "A tag that does not exist: manifest unknown (Kubernetes: ImagePullBackOff).",
        "No entry for your CPU in the index: the pull fails.",
        "A file deleted in a later layer still ships in the lower one: size and secrets stay.",
      ] },
      { label: "Remember", wrap: 46, lines: [
        { n: 10, text: "Pin a digest (name@sha256:…): immutable, the same bytes everywhere. A digest beats a tag." },
        "Digest = sha256 of the manifest. Image ID = sha256 of the config.",
        "OCI standards: one image format for Docker, podman, containerd, Kubernetes.",
        "Kubernetes: latest or no tag = imagePullPolicy Always; else IfNotPresent.",
      ] },
    ] },
  ] },
  links: [
    { from: "ref", to: "cli" },
    { from: "cli", to: "tag", enter: "left", label: "by tag", narrow: { from: "ref", label: "" } },
    { from: "tag", to: "index" },
    { from: "index", to: "man", mid: false },
    { from: "man", to: "blobs" },
    { from: "blobs", to: "img", enter: "right", narrow: false },
    { from: "rw", to: "img" },
  ],
  flow: [
    "<b>Name.</b> registry / repository : tag. podman asks the registry for that tag.",
    "<b>Tag.</b> The tag points at a digest: the hash of an index or a manifest.",
    "<b>Platform.</b> The index lists one manifest per OS and CPU; podman picks yours.",
    "<b>Manifest.</b> The packing list: one config, N layers, each by digest and size.",
    "<b>Layers.</b> Each blob is downloaded and its hash verified. Layers you have are skipped.",
    "<b>Stack.</b> The image on disk: read-only layers, base at the bottom.",
    "<b>Run.</b> A container adds one thin writable layer: copy-on-write.",
    "<b>Share.</b> Three containers: three writable layers, one image.",
    { tag: "problem", html: "<b>Drift.</b> latest is moved in the registry; your copy and a colleague's now differ." },
    { tag: "fix", html: "<b>Pin.</b> Refer to the image by digest: it cannot move." },
  ],
});
