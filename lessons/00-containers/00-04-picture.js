/* 00-04 Run and build containers with podman: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (lesson 00-05) can load it too.
   The numbers are the steps of the scene "build" in 00-04-run-and-build.html. */
K8sLab.onePicture.define("00-04", {
  title: "Containerfile → image → container, and its doors to the outside",
  label: "On your machine a Containerfile is built by podman into an image of layers; podman run starts a container from it with a published port, environment variables and a volume; a registry holds the base image and receives the push",
  page: "00-04-run-and-build.html", scene: "build",
  legend: { spec: "what you ask for: Containerfile, flags", workload: "your workload: layers, container, data", plumbing: "plumbing: podman, registry", extnet: "traffic from outside the container", fail: "failure" },
  root: { gap: 22, items: [
    { id: "reg", label: "Registry", sub: "docker.io: the base image comes from here · quay.io/<you>/lab-web:1.0: your push goes there. The name is the destination", kind: "plumbing", icon: "registry", n: [2, 12], wrap: 110 },
    { id: "host", label: "Your machine", dir: "col", gap: 30, items: [
      { plain: true, cols: 3, gap: 34, mid: { cols: 1, gap: 24 }, narrow: { cols: 1, gap: 22 }, items: [
        { id: "file", label: "Containerfile + app.py", sub: "FROM · RUN · WORKDIR · COPY · ENV · EXPOSE · USER · ENTRYPOINT · CMD", kind: "spec", icon: "doc", n: 1 },
        { id: "podman", label: "podman build -t … .", sub: "one step per instruction; reused from the cache if nothing above it changed", kind: "plumbing", icon: "tool" },
        { id: "img", label: "Image · localhost/lab-web:1.0", sub: "read-only layers + config", kind: "workload", dir: "col", gap: 6, n: 4, items: [
          { id: "lapp", label: "COPY app.py", sub: "changes often: last", kind: "workload", icon: "image", n: 11 },
          { id: "ldeps", label: "RUN apk add …", sub: "slow, changes rarely: first", kind: "workload", icon: "image", n: 3 },
          { id: "lbase", label: "FROM python:3.13-alpine", sub: "base layers, shared", kind: "workload", icon: "image" },
        ] },
      ] },
      { plain: true, cols: 3, gap: 34, mid: { cols: 1, gap: 24 }, narrow: { cols: 1, gap: 22 }, items: [
        { id: "port", label: "-p 8080:8000", sub: "host port 8080 → container port 8000. One listener per host port. EXPOSE opens nothing", kind: "extnet", icon: "proxy", n: [6, 9] },
        { id: "ctr", label: "Container · lab-web", sub: "podman run -d --name lab-web …", kind: "workload", n: 5, items: [
          { id: "proc", label: "python3 app.py --port 8000", sub: "PID 1 = ENTRYPOINT + CMD, as USER 10001. -e GREETING=… sets its environment", kind: "workload", icon: "container", n: 7 } ] },
        { id: "vol", label: "-v lab-data:/data", sub: "a named volume: outlives the container. The writable layer does not", kind: "workload", icon: "volume", n: 7 },
      ] },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { label: "What breaks", tone: "fail", wrap: 46, lines: [
        { n: 8, text: "Port already in use: a second -p 8080:… cannot bind. The container stays Created." },
        { n: 10, text: "COPY above RUN: every code edit busts the cache and reinstalls the packages." },
        "-p host:wrong-port: podman starts, the request is refused. The right side must be the app's port.",
        "Bind mount on an SELinux host without :Z: Permission denied.",
      ] },
      { label: "Remember", wrap: 46, lines: [
        "run flags → Pod fields: image, -e = env, -v = volumes, ENTRYPOINT = command, CMD = args.",
        "logs = the process's stdout and stderr. exec = one more process inside. stop = SIGTERM, 10 s, SIGKILL.",
        "Exit codes: the app's own; 125 podman failed, 126 not executable, 127 not found; 137 killed.",
        "podman = Docker's command line, no daemon, rootless.",
      ] },
    ] },
  ] },
  links: [
    { from: "file", to: "podman" },
    { from: "podman", to: "img", label: "build", mid: { label: "" }, narrow: { label: "" } },
    { from: "podman", to: "reg", both: true, label: "pull · push", mid: false, narrow: false },
    { from: "port", to: "ctr", both: true },
    { from: "ctr", to: "vol", both: true },
  ],
  flow: [
    "<b>File.</b> A Containerfile and its build context.",
    "<b>FROM.</b> The base image is pulled; its layers are the bottom of yours.",
    "<b>RUN.</b> A command runs in a temporary container; its file changes become a layer.",
    "<b>COPY + config.</b> Your code is the top layer; USER, ENTRYPOINT, CMD go into the config. Tagged.",
    "<b>Run.</b> A container starts: PID 1 = ENTRYPOINT + CMD. Its port is inside only.",
    "<b>Port.</b> -p 8080:8000 forwards a host port to the container port.",
    "<b>Env + volume.</b> -e changes settings; -v keeps data outside the container.",
    { tag: "problem", html: "<b>Port busy.</b> A second container asks for the same host port: bind fails." },
    { tag: "fix", html: "<b>Other port.</b> -p 8081:8000: another host port, the same container port." },
    { tag: "problem", html: "<b>Cache.</b> COPY before RUN: one edited line rebuilds the slow step." },
    { tag: "fix", html: "<b>Order.</b> Stable steps first, your code last: only the last layer is rebuilt." },
    "<b>Push.</b> Tag with the registry's name and push: any machine can pull it.",
  ],
});
