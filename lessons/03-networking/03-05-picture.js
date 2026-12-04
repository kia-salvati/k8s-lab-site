/* 03-05 Gateway API: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (in 03-07) can load it too.
   The numbers are the steps of the scene "gateway" in 03-05-gateway-api.html. */
K8sLab.onePicture.define("03-05", {
  title: "Gateway API: three kinds, three roles",
  label: "A GatewayClass, a Gateway with a listener, and HTTPRoutes that attach to it and point at Services; the controller that programs a proxy; a client's request",
  page: "03-05-gateway-api.html", scene: "gateway",
  legend: { spec: "desired state: GatewayClass, Gateway, HTTPRoute", controller: "control loop: the Gateway controller", extnet: "from outside: client, the proxy",
    svcnet: "Services (ClusterIP)", fail: "failure" },
  root: { gap: 18, items: [
    { plain: true, cols: 3, narrow: { cols: 1 }, mid: { cols: 1 }, items: [
      { id: "gc", label: "GatewayClass", sub: "role: infrastructure provider. Cluster-wide. spec.controllerName = who implements it. Status: Accepted", kind: "spec", icon: "doc", n: 1, wrap: 34 },
      { id: "gw", label: "Gateway mcu-gw", kind: "spec", icon: "doc", n: [2, 3, 10], wrap: 36, lines: [
        "role: cluster operator",
        "gatewayClassName: cloud-provider-kind",
        "listeners: name http · protocol HTTP · port 80 · hostname (optional)",
        { n: 10, text: "allowedRoutes.namespaces.from: Same (default) | All | Selector" },
        "Status: Programmed + an address",
      ] },
      { id: "rt", label: "HTTPRoute", kind: "spec", icon: "doc", n: [4, 6, 7, 8], wrap: 36, lines: [
        "role: application developer",
        "parentRefs: [mcu-gw] · hostnames: [shield.mcu.com]",
        { n: 7, text: "rules: matches (PathPrefix | Exact, headers, method) · filters (URLRewrite, RequestRedirect …)" },
        { n: 8, text: "backendRefs: Service + port + weight (90 / 10 = canary)" },
        "Status per parent: Accepted · ResolvedRefs",
      ] },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { id: "ctrl", label: "Gateway controller", sub: "an implementation you install (CRDs + controller). Here: cloud-provider-kind. Watches all three kinds, programs the proxy, writes status", kind: "controller", icon: "controller", n: 3, wrap: 44 },
      { id: "client", label: "Client", sub: "Host: shield.mcu.com", kind: "extnet", icon: "client", n: 5 },
    ] },
    { id: "path", label: "The request", sub: "listener → route by hostname → rule by path / headers → filters → backend", cols: 3, narrow: { cols: 1 }, items: [
      { id: "proxy", label: "Gateway proxy", sub: "the Gateway's address, port 80", kind: "extnet", icon: "lb", n: 5 },
      { id: "svcS", label: "svc-shield", sub: "→ Pod shield :8080", kind: "svcnet", icon: "service", n: [5, 7] },
      { id: "svcH", label: "svc-hydra", sub: "→ Pod hydra :8080", kind: "svcnet", icon: "service", n: 6 },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { label: "What breaks", tone: "fail", wrap: 46, lines: [
        { n: 9, text: "A route from a Namespace the listener does not allow: Accepted=False, NotAllowedByListeners." },
        { n: 11, text: "A backendRef to a missing Service: ResolvedRefs=False, BackendNotFound; requests get 500." },
        "A gatewayClassName nobody implements: never Programmed, no address.",
        "No CRDs installed: no matches for kind \"Gateway\".",
        "Route hostname outside the listener's hostname: NoMatchingListenerHostname.",
      ] },
      { label: "Remember", wrap: 46, lines: [
        "Recommended over Ingress today; the Ingress API is frozen. Not in the book.",
        "Routes attach (parentRefs); Gateways allow (allowedRoutes). Both must agree.",
        "Features are fields, not annotations. Core = everywhere; Extended = check your implementation.",
        "Backend in another Namespace: a ReferenceGrant there.",
        "IngressClass → GatewayClass · controller's LB → Gateway · Ingress rules → HTTPRoute. Tool: ingress2gateway.",
      ] },
    ] },
  ] },
  links: [
    { from: "gw", to: "gc", mid: false, narrow: false },
    { from: "rt", to: "gw", mid: false, narrow: false },
    { from: "client", to: "path", narrow: false, mid: false },
    { from: "proxy", to: "svcS" },
  ],
  flow: [
    "<b>Class.</b> GatewayClass: which controller.",
    "<b>Gateway.</b> The entry point: listener http :80.",
    "<b>Program.</b> The controller builds a proxy; status has the address.",
    "<b>Route.</b> HTTPRoute attaches with <code>parentRefs</code>.",
    "<b>Request.</b> Host → route → rule → backend Service.",
    "<b>hydra.</b> A second route on the same Gateway.",
    "<b>Paths.</b> PathPrefix rules + URLRewrite filter.",
    "<b>Split.</b> Weights 90 / 10.",
    { tag: "problem", html: "<b>Other ns.</b> NotAllowedByListeners." },
    { tag: "fix", html: "<b>Allow.</b> <code>allowedRoutes</code>: Selector or All." },
    { tag: "problem", html: "<b>No backend.</b> ResolvedRefs=False; 500." },
    { tag: "fix", html: "<b>Resolve.</b> Name a Service that exists." },
  ],
});
