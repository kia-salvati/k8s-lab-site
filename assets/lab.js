/* K8s Lab — reusable teaching widgets. No libraries, no build step. Ported from ai-ml-lab's lab.js (same scene / explain engine).
 *
 * Start a lesson script with what you need:
 *   const { $, setText, setHtml, esc, pressOne } = K8sLab;
 *
 * Colors: a "kind" anywhere below is the NAME of a concept color (a CSS variable in style.css; STUDY.md has the meaning):
 *   workload (blue) · spec (orange) · actual (green) · fail (red) · controller (purple) · plumbing (gray)
 *   podnet (teal) · svcnet (amber) · extnet (pink)
 *
 * Widgets (need a browser):
 *   K8sLab.quiz(container, questions)  the self-test: choice and "think, then reveal" questions; every option explains itself (see QUIZ below)
 *   K8sLab.scene(container, spec)        a stepped system scene: fixed nodes + wires, packets, step rail, numbers strip, step card
 *                                       (see STEPPED SYSTEM SCENES below). Use it whenever something moves through a system.
 *   K8sLab.onePicture(container, spec | id)   the lesson as ONE dense numbered picture, directly before the Recap (see ONE PICTURE below)
 *   K8sLab.onePicture.sheet(container, sheet) a module's cheat sheet: several lessons' pictures in a grid
 *   K8sLab.explain(el, spec)             the "👁 See it" panel under a formula or a rule (see EXPLAINERS below)
 *   K8sLab.stepper(el, steps, onEnter)   Back / Next / Replay / Play-all player for a step-by-step story
 *                                       steps: [{ title, html }]   onEnter(step, index) runs your animation
 *   K8sLab.slider(el, options)           labelled range slider with a live value readout
 *                                       options: { label, symbol, kind, min, max, step, value, format, onInput }
 *                                       returns { value, set(v), reset(), input }
 *   K8sLab.arrowhead(options)            adds one <marker> to the page (once per id) and returns "url(#id)" for marker-end
 *                                       options: { id = "arrowhead", size = 6, refX = 8, fill, orient }
 *                                       no fill = the arrowhead takes the color of its line
 *   K8sLab.player(button, idleLabel, tick, delay)
 *                                       Run / Pause loop on one button. tick() returns false when it is over.
 *                                       delay = ms, or delay(k) = ms before tick k. The button shows "❚❚ Pause" while running.
 *                                       returns { start(), stop(), running }
 *   K8sLab.ticker(fn, ms)                start/stop loop: fn() is called every ms until it returns false
 *                                       returns { start(), stop(), running }
 *   K8sLab.tween(ms, onFrame, onDone, options)
 *                                       calls onFrame(t) with t = 0 → 1 over ms, then onDone(). Returns cancel().
 *                                       options: { ease: K8sLab.smoothstep, always: true }
 *                                       "reduce motion" on: jumps straight to onFrame(1), unless always is set
 *   K8sLab.pressOne(container, attr, value)
 *                                       button group: aria-pressed = true on the button whose [attr] equals value
 *                                       CSS: .pick button[aria-pressed] in style.css
 *   K8sLab.wireAnimations(root)          makes every [data-anim] block play when scrolled into view,
 *                                       and replay when its [data-replay] button is clicked
 *   K8sLab.replay(el)                    restart the CSS animations inside one [data-anim] block
 *   K8sLab.markCurrentNav()              highlight the current page in the top bar (and scroll it into view on phones)
 *
 * EXPLAINERS — every key concept with moving parts gets one (a formula, or a rule with numbers: quorum, maxSurge / maxUnavailable,
 * QoS classes, resource units m / Mi, DNS search paths). You write DATA (the spec), not drawing code.
 *   K8sLab.explain(formulaEl, spec)      adds a "👁 See it" button under a .formula; it opens a panel with these layers (each is optional):
 *                                         says → readAloud → symbols / fields → parts → buildSteps → figure + steps → whatIf → why → again
 *                                       returns { open(), close(), refresh(), go(stepIndex, animate), whatIf(k), showBuild(lines), index, el, figure }
 *                                       refresh() = "the page's live numbers changed": call it from the page's own render function.
 *   In the formula's HTML, mark each symbol:  <span class="s-spec" data-sym="n">n</span>
 *     The same key may be used on several symbols; a group may wrap smaller symbols.
 *     Every layer below can name a key: hovering / tapping it lights up the symbol, its rows in the panel and its part of the figure.
 *   spec = {
 *     says: "html",                     1 sentence: what the rule says, in plain words
 *     readAloud: [ { say: "quorum", key: "q" }, "equals", … ]
 *                                       the formula as a spoken sentence, chunk by chunk (a plain string = a chunk with no symbol).
 *                                       Two equations: an array of two such arrays.
 *     symbols: [ { symbol: "⌊ ⌋", name: "floor", say: "floor of", means: "round down", example: "⌊2.5⌋ = 2", key: "floor" } ],
 *     symbolsTitle: "Symbols and fields",   the section's title (for YAML: "Fields")
 *     symbolsRule: "html",              the general reading rule, shown under the dictionary
 *                                       A long symbol (a flag, a field name: more than 5 characters here, more than 8 in parts) is written
 *                                       smaller and wraps inside its column; on a phone a long read-aloud chunk wraps inside its own box.
 *                                       No page CSS needed for either.
 *     parts: [ { key: "q", symbol: "html (default: copied from the formula)", means: "html, 1 line", depends: "html", fig: "q" } ],
 *                                       fig = which layer(s) of the figure light up, space-separated (default: the key)
 *     buildSteps: [ { math: "html", caption: "html, plain English", step: 2, key: "q" } ],
 *                                       the derivation, one small line at a time. step = index into steps: adds a "▶ see it" button
 *     buildTitle: "How it is built",
 *     figure: { kind: "ladder", … }     the animated picture: a kind from K8sLab.explain.figures (below), or your own function
 *     steps: [ { title: "html", html: "html", stage: "q", hold: 1500 } ],
 *                                       Play / Step / Back / Replay / Reset. stage is read by the figure kind.
 *     whatIf: [ { label: "4 members instead of 3", set: { n: 4 }, html: "html", step: 3 } ],
 *                                       set is read by the figure kind; step = which step to show (default: stay).
 *                                       RULE: every what-if must visibly show the effect its text claims.
 *     why: [ "html", … ],               1–3 bullets: why it is built this way
 *     again: [ { href: "../02-workloads/02-05-rolling-updates.html", label: "02-05 Rolling updates", note: "html" } ],
 *     button: "👁 See it", open: false, whatIfReset: "Back to the real numbers", whatIfHint: "html", figureTitle: "Watch it compute"
 *   }
 *   {tokens}: step titles, step html and what-if html may contain live numbers: {n} {q} {q.before} …
 *     {name|3} = 3 digits · {name|s} = negatives in brackets · {name|+} = with a plus sign. The figure kind lists its names.
 *   Figure kind "ladder": a recipe. A short list of named quantities, each computed from the page's numbers and from the rows above it.
 *     (etcd quorum: members → majority → failures tolerated · rolling update: replicas → maxSurge → maxUnavailable → most Pods / fewest Ready ·
 *      resource units: 250m → cores, 128Mi → bytes · node allocatable = capacity − reserved − eviction threshold · HPA desired replicas …)
 *     Picture: one row per quantity: its name · a bar (it can point left for a negative value) · its value. Rows appear one per step.
 *     figure: { kind: "ladder", data: () => ({ n: 3 }),                                 LIVE numbers (any names)
 *               rows: [ { key: "q", label: "quorum", kind: "controller", unit: "members", digits: 0, total: false,
 *                         calc: (d, v) => Math.floor(d.n / 2) + 1,                       d = data, v = the rows above, by key
 *                         how: (d, v, t) => `⌊${t(d.n)} ÷ 2⌋ + 1`,                       optional html: how this row was computed. t(number) formats it
 *                         full: (d, v) => d.n,                                          optional: the value that fills the whole bar track
 *                         format: (value, d, v) => "2 of 3" } ],                        optional: your own text for the value (d = data, v = all rows)
 *               results: [{ token: "q", label: "quorum", kind: "controller", digits: 0 }], digits: 2 }      default result: the last row
 *                                       A result is shown with its row's format ("supported? = yes"; before: too). On a result:
 *                                       format: false = the plain number · format: (value, d, v) => "text" = its own words.
 *                                       token may also name a data field; a data field that is a string is shown as it is.
 *       label: plain text, at most ~14 characters (drawn in the SVG). kind: a color name. total: true = a rule above the row.
 *       unit: rows with the same unit share one bar scale (default: every row has its own scale, so every bar is readable).
 *     step.stage:  "start" (no row yet) → the key of a row (every row down to that one is shown) → "all"
 *     whatIf.set:  any data field: { n: 5 } · { add: { n: 1 } } · { scale: { n: 2 } } · { fn: (d) => ({ … }) }
 *                  (so do not name a data field add, scale or fn: a console warning tells you. Data tokens use the figure-level digits.)
 *     group: true  on the figure (or on one row, or on a result): thousands separators, 1048576 → 1,048,576 (values, how-lines, tokens)
 *     tokens: every number in data ({n} …) and every row ({q} …), each also as {name.before}. A string in data is a token too.
 *             A row with format also gives its words: {name.text}, and before the what-if {name.before.text} (= {name.text.before}).
 *             {name} and {name.before} stay plain numbers, so {name|1} still works.
 *     figure layers: one per row key
 *   Figure kind "chain": a precedence chain / decision list. Several places are asked in a fixed order and the FIRST one that says
 *     something wins (the Namespace kubectl uses: -n flag → file → context → default · which kubeconfig file · which context · later:
 *     which StorageClass, which imagePullPolicy). Use it when the answer is a word, not a number. It is HTML, so it wraps on a phone.
 *     Picture: an optional command line, then one row per place (number · name · what it says); the winner turns green, the places after
 *     it are grayed ("not looked at"), and a result box names the answer and why. Rows appear one per step.
 *     figure: { kind: "chain", label: "plain text", data: () => ({ flag: "", file: "", ctx: "dev" }),       LIVE values (strings or numbers)
 *               command: (d) => "kubectl apply -f pod.yml",                               optional: plain text, shown as "$ …"
 *               rows: [ { key: "flag", label: "html: the -n flag", kind: "spec",
 *                         value: (d) => d.flag,                  what this place says. "" / null / undefined / false = nothing: go on
 *                         show: (d) => `-n ${d.flag}`,           optional: the text in the row when it says something (default: the value)
 *                         none: "not given",                     the text when it says nothing (default "not set"; also a function of d)
 *                         tone: "bad",                           a DIAGNOSIS chain (a playbook: the first check that fails names the fault):
 *                                                                when this row wins, it and the result box are red, not green. Give it to
 *                                                                every fault row; the last "all fine" row has none and stays green
 *                         min: "9em",                            the least width of the row's name (default 6.5em; also on the figure)
 *                         fig: "extra layer names" } ],          a last row with value: () => "default" is the fallback
 *               after: "not asked",                             the rows behind the winner show this text instead of their own value
 *                                                              (true = "not asked"). Default: they keep their value, grayed
 *               result: { key: "ns", label: "Namespace used", kind: "actual", none: "nothing",
 *                         value: (d, row, said) => "text", why: (d, row) => "text",        both optional (default: what the winner said · "<label> wins")
 *                         tone: "bad" · "act" · "plain" or (d, row) => one of them },      the result box (default: the winning row's tone, else green)
 *               check: (d) => null or { rows: ["flag", "file"], text: "none: kubectl refuses", why: "the flag and the file disagree" },
 *                                                              a clash: those rows and the result turn red
 *               note: "html" }                                 the line under the picture
 *       Two chains in one figure (which file? which context?): chains: [ { title: "Which file?", rows, result, check }, { … } ] instead of rows.
 *     step.stage:  "start" → the key of a row (every row down to that one is shown; the result appears once the winner is reached) → "all"
 *     whatIf.set:  as for the ladder ({ flag: "prod" } · { fn: (d) => ({ … }) })
 *     tokens: {<row key>} = the row's text · {<result key>} = the answer, {<result key>.why}, {<result key>.winner} (the winning row's label) ·
 *             every data field. Each also as {….before}. The result line under the steps shows every chain's answer (red on a clash).
 *     figure layers: one per row key, and the result key (default "result"; with several chains "result1", "result2")
 *   Figure kind "html": your own picture made of HTML rows and cards (a label selector and the Pods it matches, a rollout wave by wave).
 *     You write render(); steps, what-ifs, tokens, results, the highlight and the phone layout are done for you.
 *     figure: { kind: "html", label: "plain text", data: () => ({ app: "web", want: 3 }),      LIVE values; whatIf.set as for the ladder
 *               stages: ["selector", "pods", "verdict"],        step.stage = one of these → shown = its place (1 …); "start" = 0; "all" / none = all
 *               render: (S, shown, h) => "html",                 S = the data (with the what-if), shown = how many stages are in the picture
 *               calc: (S, shown) => "html", item: (S, shown) => "html",      the two lines under the picture (optional)
 *               values: (S, base) => ({ hits: 2, verdict: "create 1" }),     more {tokens} (the data fields are tokens already; base = no what-if)
 *               results: (S, base) => [{ label: "selected", kind: "actual", value: 2 or "text", before: … }],   base = null without a what-if
 *               digits: 0 }                                      decimals of number tokens and results
 *       h = K8sLab.explain.htmlParts, small builders that return HTML strings (escape your own texts with h.esc):
 *         h.row({ fig, at, n, label, value, state, kind, min })  number · name · value.  state: "off" (not reached) · "skip" · "win" · "bad"
 *                                                               min: "9em" = the name's least width (default 6.5em): a long value wraps first
 *         h.cards([ h.card({ fig, at, title, lines: ["app=web"], note, state, kind }), … ])   state: "in" · "out" · "new" · "bad" · "off"
 *         h.out({ fig, at, html, note, tone })                  the result box.  tone: none (green) · "bad" · "act" (purple) · "plain"
 *         h.cmd("kubectl get pods")   h.title("html")
 *       fig = the part's layer name(s): data-fig. parts[].fig lights it up (.ex-glow) and dims the rest (.ex-dim), as in an SVG figure.
 *       at = the stage number that adds the part: it pops in when a step reaches it. Your own HTML works too: data-fig / data-at attributes.
 *   For a new kind: K8sLab.explain.stagedFigure({ root, order, time, stages, pick, scenario, draw }) does the step tweens, the what-if tween,
 *     refresh and highlight for you (see ladderFigure: it is the template). Rules: never read sizes from the DOM (the panel starts hidden),
 *     never write NaN into an attribute, and bump SVG text on phones (.ex-cap / .ex-num do it).
 *   Your own figure: K8sLab.explain.figures.myKind = (stageEl, figureSpec, ui) => ({
 *       go(step, animate, fromStep) → Promise<finished>,  stop(),  refresh(),  highlight(layerNames),  apply(set, animate),
 *       values() → { token: number | string },  results() → [{ label, kind, value, before, digits }] })
 *     ui.calc and ui.item are two text lines under the picture. Only go, stop and refresh are required.
 *   K8sLab.fillTokens(html, values)      the {token} filler on its own
 *   An explainer in a narrow place (a .formula inside a card of a .grid, or in one half of .pair / .two-col): while its panel is open the
 *     card takes the whole row, and a panel narrower than 640px puts the steps under the figure. No page CSS needed.
 *   CSS: FORMULA EXPLAINER in style.css (everything is .ex-…).
 *
 * STEPPED SYSTEM SCENES — one fixed picture of a system, told in steps. You write DATA (the spec), not drawing code.
 *   K8sLab.scene(container, spec)        fills an empty <div id="…"> with: numbers strip · the scene (isometric tiles joined by wires, packets
 *                                       travelling on them) · packet legend + Replay / Pause / Reset · detail box · step rail (clickable dots)
 *                                       · step card (tag, title, text, tip, "What changed") with Back / "Next: <name>".
 *                                       The picture never changes between steps; a step only changes its STATE (lit / hidden nodes, badges,
 *                                       gauges, queues, wire labels, which wires carry packets) and the numbers.
 *                                       returns { go(i), open(n), next(), back(), replay(), reset(), play(), pause(), index, playing, narrow,
 *                                       id, count, card, detail, el, svg }. go(i) is 0-based; open(n) is 1-based and scrolls to the scene.
 *                                       card / detail = the CURRENT step's card / detail element (in the DOM: .sc-card-in.is-live,
 *                                       .sc-detail-in.is-live; the scene's box has data-step="<n>"). Every step's card is in the page, so
 *                                       a test must not take the first .sc-card-in: that is step 1's, hidden.
 *                                       Deep link: page.html#<id>-<n> opens step n (1-based) and scrolls to the scene (at once, not smoothly);
 *                                       clicking a step writes that hash (history.replaceState: no scroll jump, no extra Back-button entries).
 *                                       A plain link does the same, from this page or another: <a href="#apply-8">step 8</a>,
 *                                       <a href="01-02-architecture.html#apply-8">. No page script needed (tools/check.mjs links knows
 *                                       these anchors and checks n against the number of steps). From code: K8sLab.scene.open("apply", 8);
 *                                       K8sLab.scene.get("apply") = that scene's api.
 *                                       "Reduce motion" on: packets stand still (evenly spaced on their wires), numbers do not count up.
 *                                       Wide layout: nothing below the scene moves when the step changes, the card and the detail box are as
 *                                       tall as their tallest step (a phone's one-column layout: see stableHeight below).
 *                                       More than 12 steps (on a phone: 10): the rail wraps into rows of equal length.
 *                                       Nothing is cut off: the viewBox grows by itself when a tile, label or wire would stick out of it.
 *   spec = {
 *     id: "apply",                      hash prefix (default: the container's id). Must not be the id of an element.
 *     label: "plain text",              aria-label of the picture
 *     size: { w: 620, h: 400 },         the wide viewBox. Keep w ≈ 620: the picture is then drawn 1 : 1 and 11px text stays 11px
 *     narrow: "column",                 the phone layout (used at ≤ narrowBelow px, default 600). USE THIS: the nodes in spec order in ONE column,
 *                                       labels to the right, as tall as it needs. Wires route themselves: neighbors = a straight line, a wire that
 *                                       skips nodes = a detour on the left, a self-loop = a bracket under the tile. So ORDER THE NODES the way the
 *                                       data flows, and put nodes that appear later (hidden) last. Options: { layout: "column", w: 330, x: 60,
 *                                       gap: 104, top: 48, collapse: false, dim: true }. gap = the least distance between two nodes: a node whose
 *                                       badge + gauge + queue (over all steps) reach lower gets a taller slot, so nothing overlaps the next label.
 *                                       One node somewhere else: its own narrow: { x, y }.
 *                                       One wire: narrow: { via } or narrow: { straight: true }.
 *                                       A hidden node keeps its slot: the gap shows where it will appear. collapse: true = hidden nodes give up
 *                                       their slot and the nodes after them move up (one node only: its own narrow: { collapse: true }); the
 *                                       picture is as tall as the nodes the step shows (no empty grid under the last one; with
 *                                       stableHeight: "always" it keeps the size of its fullest step). Use it when a gap in the middle
 *                                       reads as "something is missing".
 *                                       dim: wires that are not the current step's are drawn fainter (they all share one narrow strip). A wire is
 *                                       the step's when it carries a flow, has a label / tone / cut, or joins two focus nodes; a step with no
 *                                       flows and no focus dims nothing. dim: false = never.
 *                                       By hand instead: narrow: { w: 330, h: 500 } and narrow: { x, y } on EVERY node.
 *                                       No narrow = the wide picture, scrolling sideways inside its own box.
 *     nodes: [ { id: "api", x: 528, y: 196,        center of the tile, in viewBox units
 *                kind: "plumbing",                its color: what the node IS (workload · spec · actual · controller · plumbing · podnet · svcnet · extnet)
 *                icon: "apiserver",                a key of K8sLab.scene.icons (kubectl user apiserver etcd scheduler controller kubelet runtime node
 *                                                  pod container deployment replicaset service ingress lb volume secret configmap image registry dns
 *                                                  client server queue proxy shield db doc tool search loop memory clock table target knobs cloud text bolt),
 *                                                  or your own 24×24 path "M…"
 *                shape: "box",                     "box" (default) · "flat" (a low slab) · "cylinder" (a store)
 *                label: "API server", sub: "kube-apiserver",   plain text (drawn in the SVG). Keep both short: ≤ 14 and ≤ 22 characters
 *                labelAt: "below",                 "below" (wide default) · "above" · "right" (narrow default) · "left"
 *                bar: { label: "CPU requested", kind: "spec", w: 96 },   a gauge; a step fills it with state.nodes.<id>.bar (0 … 1)
 *                queue: { kind: "workload", cols: 8, rows: 2 },           waiting items as small squares; a step sets state.nodes.<id>.queue (a count,
 *                                                  or two kinds in one queue: a list, see the step's state below)
 *                badgeAt: [dx, dy], barAt: [dx, dy], queueAt: [dx, dy],   move one of them (offsets from the tile's center; default: stacked by the label)
 *                narrow: { labelAt, badgeAt, barAt, queueAt, x, y } } ],   the phone layout's own options (the wide ones are NOT reused there);
 *                                                  x and y only to take the node out of the column
 *     wires: [ { id: "api-etcd", from: "api", to: "etcd",               drawn from tile edge to tile edge, arrowhead at "to"
 *                                                  from / to may be a GROUP id: the wire then stops at that frame's edge (a client → the
 *                                                  whole cluster, a Service → a node), at the point nearest to the other end, never in the
 *                                                  frame's label. It is hidden while the frame is. Phone column: a straight line to the
 *                                                  band's edge, so put the node next to the band (or give narrow: { via })
 *                both: true,                       two-way: an arrowhead at each end, and each direction's packets keep to their own side
 *                via: [[604, 168], [604, 226]],    corner points
 *                loop: "right",                    from === to = a self-loop (a watch loop, a retry): a bracket on this side of the tile.
 *                                                  "right" (default) · "left" · "below" · "above". Or your own shape: from === to + two via points
 *                dashed: true, arrow: false,
 *                labelAt: 0.5, labelOffset: [0, -14], labelAnchor: "middle",    where a step's label pill sits (share of the wire's length + offset)
 *                labelSide: "above",               instead of an offset: "above" (the wide default) · "below" · "right" · "left" of that point
 *                                                  A wire's label is drawn on top of everything (never half behind a badge or a queue)
 *                narrow: { via, straight, loop, labelAt, labelOffset, labelAnchor, labelSide } } ],   narrow: the wide via is NOT reused. Column layout:
 *                                                  all optional. straight: true = one straight line from tile to tile instead of a detour
 *                                                  lane: for a wire that only skips slots that are empty while it is shown (hidden nodes).
 *                                                  via: [] does the same (any via, also an empty one, takes the wire out of the routing).
 *                                                  Its label then sits at the middle of the line, to the right. A self-loop in the column
 *                                                  is a small bracket under the tile's left half, clear of the wire to the next node
 *     groups: [ { id: "cp", label: "Control plane node",            GROUP FRAMES: what is inside what (cluster ⊃ node ⊃ Pod ⊃ container).
 *                 kind: "plumbing",                 its color: plumbing = control plane · workload = a Pod · leave it out (neutral) for a cluster,
 *                                                  a worker node, a namespace, a zone. Never "fail": red comes from a step's tone
 *                 members: ["api", "etcd", "cm"],   node ids, and / or ids of other groups = nested frames: { id: "cluster", members: ["cp", "w1"] }
 *                 pad: 10,                          wide: room between the members and the frame
 *                 tab: "left",                      wide: where the label sits. "left" (default: top-left) · "right" (top-right) ·
 *                                                  "bottom-left" · "bottom-right" (the label strip is then UNDER the members: leave the
 *                                                  31 units below them, not above) · "auto" (left, or right when a wire between two nodes
 *                                                  runs through the left place and the right one is free). Labels are drawn above the
 *                                                  wires, so a wire never strikes one through. Phone: right; narrow: { tab: "left" }
 *                 fit: "shown",                     wide: the frame is the box around the members THIS STEP shows, so a hidden node leaves
 *                                                  no empty room in it (default: the box of all members, in every step). For all frames:
 *                                                  groupFit: "shown" on the spec. Wires to the frame still end at its full box
 *                 labelFit: "wrap",                 wide: the label never makes the frame wider than its members. A long label wraps onto a
 *                                                  second line (the label strip gets 13 units taller: leave 44, not 31, above the top
 *                                                  members) and what still does not fit ends in "…", with the full text as the frame's
 *                                                  tooltip (<title>). Default "grow": the frame is widened to hold its longest label, also
 *                                                  a step's (it can then reach over a neighbor: check every step). For all frames of a
 *                                                  scene: labelFit: "wrap" on the spec. USE "wrap" IN NEW SCENES.
 *                 narrow: { label: "Control plane", tab: "left" } } ],          a shorter label on a phone
 *                                       A labeled, rounded frame drawn BEHIND its members. Its size is computed, never given:
 *                                       wide = the box around the members with everything they ever show (labels, badges, gauges, queues,
 *                                       nested frames) + a strip on top that holds the label tab (top-left), so the tab never covers a member's
 *                                       label, badge or gauge. So PLACE THE NODES so that only members are inside: a non-member drawn inside a
 *                                       frame gives a console warning (the test kit fails on it). Leave about 31 units above a frame's top
 *                                       members per nesting level.
 *                                       Phone (narrow: "column") = a band over the members' rows, from edge to edge, label tab top-right; nested
 *                                       bands are inset. A band's label has one line: one longer than the band ends in "…" (full text = tooltip);
 *                                       give a shorter one with narrow: { label }, for one step with state.groups.<id>.narrow: { label }.
 *                                       The column makes room for the bands by itself. A band covers whole rows, so a group's
 *                                       members must FOLLOW EACH OTHER in the nodes list (else: a warning).
 *                                       A frame is hidden while all its nodes are hidden (and fades in with them), and dimmed while none of its
 *                                       nodes is in the step's focus. A step can say more: state.groups (below).
 *                                       A node that stands for a whole machine ("Worker 2") inside a frame named "Worker 2": label the node by
 *                                       what is in it ("Same parts"), the frame by what it is.
 *     packets: { spec: { kind: "spec", label: "desired state" }, status: { kind: "actual", label: "status report" } },
 *                                       the dot colors and their meaning: this is the legend under the picture (label: html)
 *     legend: [ { kind: "spec", label: "CPU requested", shape: "bar" } ],    more legend entries. shape: "square" (default) · "bar" · "dot" · "hollow" · "stop"
 *     metrics: [ { id: "ready", label: "Ready", unit: "Pods", digits: 0, kind: "actual", format: (v) => "text" } ],     the numbers strip.
 *                                       kind: only when the number IS desired state / actual state / …; leave it out for times, counts and settings
 *                                       (a plain tile). Never kind: "fail": a tile is red only in a step that sets tone: "fail" on it.
 *                                       digits: decimals of a number that has any left after rounding; a whole number prints whole (32, not 32.0). fixed: true =
 *                                       always that many decimals (a loss column: 1.000). format: your own text for the number; the unit is
 *                                       added after it (leave unit out, or end your text with it, if you write the unit yourself).
 *                                       label: html, shown in capitals; Greek letters keep their case (τ, η). A long label or value shrinks to
 *                                       fit its tile (a phone shows 4 tiles in a row: about 9 characters at full size); then a label wraps
 *                                       onto a second line and a value ends in "…". Aim for label ≤ 12, value with unit ≤ 10 characters.
 *     detailTitle: "On the wire", detailClass: "wire",                a box under the picture for each step's detail html (shown if any step has one).
 *                                       Write it like a terminal: lines joined by "\n". Wide: a long line wraps. One column (≤ 860px, a phone):
 *                                       lines keep their columns and the box scrolls sideways, so command output and YAML stay aligned.
 *                                       detailWrap: true = the details are sentences: wrap them at every width.
 *                                       Shared span colors inside it, no page CSS needed: <span class="wl"> workload · "spec" desired · "ok" actual ·
 *                                       "ctl" controller · "sys" plumbing · "bad" failure · "pod" "svc" "ext" the network colors.
 *                                       detailClass: "code" = a code listing (keeps its indentation, scrolls sideways): write every line as
 *                                       <span class="ln">…</span>, joined by "\n". "ln on" = the current line, "ln new" = an added line,
 *                                       "ln cut" = struck out, "ln bad" = the faulty line
 *     state: { … },                     the base state, same shape as a step's state. Every step starts from it (steps do NOT pile up)
 *     steps: [ {
 *       name: "Schedule",               short: shown under the rail dot and on the Next button (≤ 10 characters)
 *       tag: "step",                    "step" · "technique" · "problem" (red: break it) · "fix" · "idea" (key idea)
 *       title: "html", body: "html" or ["html", …] (2 to 4 short sentences), tip: "html" or { label: "Good to know", html },
 *       changes: [ ["+", "html: something new"], ["~", "Ready 0 → 3 Pods"], ["-", "html: gone"], ["!", "html: broken"] ],
 *       metrics: { ready: 3, pending: "–", restarts: { value: 12, tone: "fail" } },      a number counts up from the value shown before;
 *                                       a tile whose value differs from the step before is highlighted; tone "fail" = red tile
 *       detail: "html",
 *       state: {
 *         focus: ["api", "etcd"],        the nodes of this step; all others are dimmed (none given = all lit)
 *         nodes: { sched: { badge: "0/2 nodes fit", tone: "fail" (the tile turns this color; "fail" also pulses), badgeTone: "actual",
 *                         label: "new name", sub: "new sub-label",       both only for this step (plain text)
 *                         bar: 0.44, barText: "1.75 of 4 CPU", queue: 3, queueText: "waiting", queueKind: "fail",
 *                         queue: [{ n: 3, kind: "actual" }, { n: 2, kind: "workload", hollow: true }],     two (or more) kinds in one queue, drawn
 *                                       in this order: 3 available + 2 starting Pods. hollow: true = outlined squares ("not there yet").
 *                                       Say what they mean in queueText and in legend: [{ kind: "workload", label: "starting", shape: "hollow" }]
 *                         hidden: true,                          hidden: not in the picture in this step (its wires go with it)
 *                         from: "podA" } },                      it MOVED here from that node's place (a Pod rescheduled to another worker, drawn
 *                                       as two nodes: the old one hidden, this one shown): it slides in from there when the step opens
 *         wires: { "api-etcd": { label: "write", tone: "fail", cut: true, hidden: true,
 *                                blocked: true,                  stopped ON PURPOSE (a NetworkPolicy, a closed gate): gray dashes and a stop mark,
 *                                                                not red (red = failure). 0 … 1 = where the mark sits (default 0.5). Legend:
 *                                                                legend: [{ kind: "plumbing", label: "blocked on purpose", shape: "stop" }]
 *                                labelOffset: [0, -12],          move this step's label (added to the wire's own place)
 *                                labelSide: "below",             this step's label on that side of the wire ("above" "below" "left" "right")
 *                                narrow: { label: "", labelOffset: [30, 0] } } },      on a phone only: any of these values. label: "" = no
 *                                       label there (the card says it), or a shorter text, or the same label moved
 *         groups: { w1: { tone: "fail" (red frame: only in a problem step), label: "Worker 1 · full" (this step only), lit: true (bright edge),
 *                         dim: true / false, hidden: true / false (default for both: follows its nodes),
 *                         narrow: { label: "Worker 1" } } },     on a phone only (a band's label has one line)
 *                                       A component that joins later (a new node, a second replica, a load balancer): hidden: true in the BASE state,
 *                                       hidden: false in the steps that have it. It fades in when you come from a step where it was hidden.
 *         flows: [ { path: ["c-p", "p-api"], packet: "req", count: 2, period: 2.4 } ],
 *                                       dots that loop along one wire (wire: "id") or several in a row (path). "-id" = against the wire's direction;
 *                                       reverse: true = the whole path backwards. count dots, one loop every period seconds, phase 0 … 1,
 *                                       spread 1 = evenly spaced, 0.2 = one clump (a burst). Wires that carry a flow are drawn brighter.
 *                  { path: ["x-m", "m-l"], packet: "x", once: true, delay: 1.5, period: 2, hold: true } ],
 *                                       once: true = ONE trip: the dots start delay seconds after the step opens (or after Replay), travel for
 *                                       period seconds, then are gone (hold: true = they stay at the end). count defaults to 1. A sequence =
 *                                       several once-flows with growing delays (apply 0 s → store 1 s → watch event 2 s → status back 4 s).
 *         cycle: 8,                     play this step's once-flows again every 8 seconds (leave out = once, until Replay)
 *       } } ],
 *     start: 0, narrowBelow: 600,
 *     stableHeight: true,               true = wide layout (card beside the picture, > 860px): the card and the detail box are as tall as their
 *                                       tallest step, so the page below never moves. One column (≤ 860px, a phone): as tall as the current
 *                                       step, because the tallest step would leave up to half a screen of empty box under a short one; Back /
 *                                       Next are above the card there and do not move. "always" = reserve the tallest step on a phone too.
 *                                       false = never reserve
 *     onStep: (step, index, api) => { … }     your page's own side effects
 *   }
 *   Example:
 *     K8sLab.scene($("demo"), { id: "demo", label: "A client calls a server", narrow: "column",
 *       nodes: [{ id: "c", x: 150, y: 200, kind: "workload", icon: "client", label: "Client" },
 *               { id: "s", x: 400, y: 200, kind: "plumbing", icon: "server", label: "Server", queue: { kind: "workload" } },
 *               { id: "s2", x: 400, y: 80, kind: "plumbing", icon: "server", label: "Server 2" }],
 *       wires: [{ id: "c-s", from: "c", to: "s", both: true }, { id: "c-s2", from: "c", to: "s2", both: true }, { id: "retry", from: "c", to: "c", loop: "left" }],
 *       groups: [{ id: "dc", label: "Data center", members: ["s", "s2"] }],
 *       packets: { req: { kind: "workload", label: "request" }, res: { kind: "actual", label: "response" } },
 *       metrics: [{ id: "lat", label: "Latency", unit: "ms" }],
 *       state: { nodes: { s2: { hidden: true } } },
 *       steps: [{ name: "Ask", title: "The request", body: "One GET, once.", metrics: { lat: 20 }, state: { flows: [{ wire: "c-s", packet: "req", once: true }] } },
 *               { name: "Answer", title: "The response", body: "200 OK.", changes: [["+", "a response"]], metrics: { lat: 40 },
 *                 state: { cycle: 4, flows: [{ wire: "c-s", packet: "req", once: true, period: 1 }, { wire: "-c-s", packet: "res", once: true, delay: 1, period: 1 }] } },
 *               { name: "Overload", tag: "problem", title: "Too many", body: "Requests wait.", changes: [["~", "Latency 40 → 900 ms"]],
 *                 metrics: { lat: { value: 900, tone: "fail" } },
 *                 state: { groups: { dc: { tone: "fail", label: "Data center · overloaded" } }, nodes: { s: { tone: "fail", badge: "busy", queue: 14 } },
 *                          flows: [{ wire: "c-s", packet: "req", count: 6 }, { wire: "retry", packet: "req", count: 2 }] } },
 *               { name: "Scale out", tag: "fix", title: "A second server", body: "Half the load each.", changes: [["+", "Server 2"], ["~", "Latency 900 → 40 ms"]],
 *                 metrics: { lat: 40 },
 *                 state: { nodes: { s2: { hidden: false, badge: "new" } }, flows: [{ wire: "c-s", packet: "req" }, { wire: "c-s2", packet: "req", phase: 0.5 }] } }] });
 *   Rules: colors follow STUDY.md (a node's kind says what it IS: a Pod = workload, a controller = controller, API server / etcd / kubelet = plumbing …); every
 *     packet kind is in packets (so it is in the legend); page-only colors also go in the page's colorkey. Red = failure only: a metric
 *     tile, node or wire is red through tone: "fail" in the step where something is wrong. Label every PROBLEM step with tag "problem"
 *     and follow it with a "fix". Texts in the picture are plain text; card texts are html. Look at it at 390px: every label readable.
 *   CSS: SCENE in style.css (everything is .scene / .sc-…).
 *
 * ONE PICTURE — the whole lesson as one dense, static, numbered picture that a learner screenshots or prints to remember it.
 *   Every lesson has one, under <h2 id="one-picture">One picture</h2>, directly before the Recap. A scene shows time, cause and failure;
 *   the picture shows everything at once: what is inside what, who talks to whom, and the scene's steps as numbered circles.
 *   You write DATA (a tree of boxes), not coordinates and not SVG.
 *   Why a helper and not hand-drawn SVG: a 900-wide drawing on a 390px phone has 5px text. The helper lays the same tree out three times
 *   (900, 600 and 340 units wide; rows wrap) and CSS shows the one that fits the figure's width, so 11px text is never smaller than 11px
 *   on a phone or a desktop (paper always gets the 900 layout: one sheet). And data can be drawn again: on the module's cheat sheet.
 *   The data lives in its own file next to the lesson, lessons/NN-module/NN-MM-picture.js (so the cheat sheet can load it too):
 *     K8sLab.onePicture.define("01-02", { … });                     the file
 *     <script src="01-02-picture.js"></script>                      the lesson, after lab.js
 *     K8sLab.onePicture($("one-picture-figure"), "01-02");          the lesson's script (a spec object works too). Returns { el, spec }
 *   spec = {
 *     title: "html",                    the figure's title
 *     label: "plain text",              aria-label of the picture
 *     page: "01-02-architecture.html",  the lesson's file name (the cheat sheet links here)
 *     scene: "apply",                   the id of the lesson's scene: a number n links to #apply-n (on the cheat sheet: page#apply-n).
 *                                       No scene = the numbers are plain circles. A number the scene does not have = a console warning.
 *     root: { gap: 18, items: [ box, … ] },      the tree. The root is a column
 *     box = { id: "api",                 needed only when a link names it
 *             label: "API server",       plain text. Keep it short: ≤ 24 characters. A frame's label that is longer than the frame can be
 *                                        (a phone) wraps onto more lines; a box's own label is one line (it wraps only when the layout
 *                                        has no room for the box: see "Too wide" below)
 *             sub: "the only front door" or ["line", …],      small text; it wraps to the box by itself
 *             kind: "plumbing",          its color: what it IS (STUDY.md). None = neutral (a cluster, a worker node, a note)
 *             icon: "apiserver",         a key of K8sLab.scene.icons, as in the lesson's scene
 *             n: 2 or [4, 5],            numbered circles on its top-right corner = scene steps
 *             optional: true,            dashed edge: a part that is not always there
 *             tone: "fail",              red: only for a "what breaks" note
 *             lines: ["text", { n: 10, text: "…" }],          a note: bullet lines; with n, the bullet is that numbered circle, colored
 *                                        like the flow list: red when step n is tagged "problem", green when "fix". Its own color:
 *                                        { n: 10, tag: "fix" / "problem", text: "…" }
 *             items: [ box, … ],         it holds boxes = a FRAME: label (shown in capitals) and sub on top, then its boxes
 *             dir: "row" (default: side by side, wrapping onto more lines) or "col", cols: 4 (so many per line, equal widths), gap: 14,
 *             plain: true,               a frame without edge and label: only to lay boxes out (a row inside a column)
 *             flex: 2,                   its share of spare room in a row (default 1). stretch: false on the frame = no box grows
 *             wrap: 30,                  the most characters of small text on one line before the box stops growing; minWidth: 120
 *             mid: { cols: 2 }, narrow: { cols: 1, hidden: true } }     other values in the 600-wide / 340-wide layout (any field)
 *     links: [ { from: "kubelet", to: "api",       a line with an arrowhead at "to". Ends may be frames
 *                both: true, dashed: true, arrow: false, kind: "spec", label: "CRI", labelSide: "left" / "right" / "below", labelAt: 0.3,
 *                at: 0.3,                           where on the facing edges (0 … 1). Default: the middle, moved off frame labels and numbers
 *                                       A label that would be written over a frame's title or small text is moved along its line (or to the
 *                                       line's other side) to a free place, in every layout. With your own labelSide / labelAt it stays where
 *                                       you put it; if it then covers such text, or no free place exists: a console warning (shorter label,
 *                                       more gap, or narrow: { label: "" })
 *                enter: "left" / "right",           an elbow into that side of "to" (see below)
 *                mid: { enter: "left" } / false, narrow: { to: "podA" } / false } ],     other values, or no link, in a smaller layout
 *                                       Two boxes that face each other (one above the other, or side by side) get a straight line.
 *                                       Else, or with enter: the line runs in the padding of the outermost frame it enters and turns into
 *                                       the side of "to", so it crosses frame edges but no box (several such lines share that run: a bus).
 *                                       A line that crosses another box = a console warning that names it: move a box, or use enter / at /
 *                                       narrow: false. Arrange the tree so the hub is BETWEEN its spokes (the API server under the other
 *                                       control plane parts and above the workers). A link needs a gap ≥ 20 to be seen. A labeled link
 *                                       between two boxes side by side in one line (also when an end sits inside one of them): the gap
 *                                       between the two grows to hold the label, if the line has the room. A label that still lies on a
 *                                       box (or on a frame's text) is moved along its line; no free place = a console warning.
 *     Too wide: a line of boxes that does not fit a layout (the 340 one on a phone and in a cheat sheet, the 600 one on a tablet) is not
 *       cut off: its boxes give way (their labels wrap, long words break after / . : = , _ -). What still sticks out is drawn smaller
 *       and reported with a console warning that names the layout, the box and its widest part: then use cols, dir: "col" or
 *       narrow / mid: { … }. K8sLab.onePicture.check("NN-MM") returns these warnings without a browser (Node).
 *     flow: [ "html", { tag: "problem", html: "…" }, { tag: "fix", html: "…" } ],
 *                                       the numbered list under the picture: entry k = scene step k, one short sentence each.
 *                                       tag "problem" = a red number (also in the picture), "fix" = green
 *     legend: { plumbing: "plumbing: API server, etcd, kubelet" }     the color key lists the kinds the picture uses; here: your wording
 *   }
 *   Rules: every scene step's number is in the picture or in a note; numbers = the scene's step numbers (never renumber); labels short,
 *     facts current (no Docker on nodes: containerd through the CRI); one "What breaks" note (tone: "fail") with the lesson's real failure
 *     modes. Look at it at 1280, about 760 and 390, dark and light, and in print preview. Draw it yourself: never copy another
 *     author's picture, layout or wording.
 *   Example:
 *     K8sLab.onePicture.define("00-01", { title: "A client calls a server", page: "00-01-demo.html", scene: "demo",
 *       root: { items: [
 *         { id: "c", label: "Client", sub: "asks", kind: "workload", icon: "client", n: 1 },
 *         { id: "dc", label: "Data center", gap: 40, items: [
 *           { id: "s", label: "Server", sub: "answers", kind: "plumbing", icon: "server", n: 2 },
 *           { id: "s2", label: "Server 2", sub: "added when busy", kind: "plumbing", icon: "server", optional: true, n: 4 } ] },
 *         { label: "What breaks", tone: "fail", lines: [{ n: 3, text: "Too many requests: they wait." }] } ] },
 *       links: [{ from: "c", to: "s", both: true, label: "HTTP" }],
 *       flow: ["The request.", "The response.", { tag: "problem", html: "Overload." }, { tag: "fix", html: "A second server." }] });
 *   MODULE CHEAT SHEET: the module's LAST lesson shows all the module's pictures on one page, under <h2 id="cheat-sheet">Cheat sheet</h2>,
 *     directly before its own One picture. It loads every NN-MM-picture.js of the module and calls
 *     K8sLab.onePicture.sheet($("cheat-sheet-figure"), { title: "Module 01 on one page", pictures: ["01-01", "01-02", …], cols: 2,
 *                                                        flow: false (leave the numbered lists out), sub: "html", legend: { … } });
 *     Each panel is headed by the lesson's number (a link to the lesson) and its title; one color key; one 🖨 Print button.
 *     Nothing is copied by hand: change a lesson's picture file and the sheet follows.
 *   🖨 Print prints the figure (or the sheet) alone: the 900 layout, light colors, one picture per row, never cut in two (PRINT in style.css).
 *     K8sLab.onePicture.printOnly(el, true / false) switches that print view on and off (for tests).
 *   CSS: ONE PICTURE in style.css (everything is .one-picture / .op-…).
 *
 * Small helpers:
 *   K8sLab.$(id)                         document.getElementById
 *   K8sLab.setText(id, text)             set textContent by id          K8sLab.setHtml(id, html) sets innerHTML
 *   K8sLab.svg(tag, attrs, parent)       create an SVG element
 *   K8sLab.el(tag, className, html)      create an HTML element
 *   K8sLab.esc(text)                     text → safe HTML (& < > " escaped)
 *   K8sLab.keepCode(root)                marks every short inline <code> / <kbd> in root (≤ 24 characters; in a table cell ≤ 12) .nb = never cut at a hyphen or a
 *                                       space. Runs by itself when the page has loaded, and in scenes and explainers; call it for HTML your
 *                                       own script writes later. A long inline code wraps where the line ends (style.css)
 *   K8sLab.chip(text, cls = "")          one small chip, as an HTML string:  <span class="tok cls">text</span>   (text is escaped)
 *                                       a leading "_" is the space marker and is dimmed:  chip("_fast") → <i class="sp">_</i>fast
 *                                       cls: extra classes, space-separated: "tk0" … "tk5" (force a color), "special", "unk",
 *                                            "byte", "ghost", "hit", "fresh", or your page's own
 *                                       put chips in <span class="toks">…</span>: there the 6 colors cycle by position
 *                                       setHtml("row", tokens.map((t) => chip(t)).join(""))
 *                                       CSS: .toks .tok .tok-id in style.css (TOKEN CHIPS). Needs no browser.
 *   K8sLab.fmt(n, digits)                number → fixed string with a real minus sign:  −1.5 → "−1.50"
 *   K8sLab.num(n, digits)                like fmt, without trailing zeros:  3 → "3", 0.6 → "0.6", −1.25 → "−1.25"
 *   K8sLab.signed(n, digits)             like fmt, negatives in brackets (for formulas):  −1.5 → "(−1.50)"
 *   K8sLab.clamp(v, lo, hi)              keep v between lo and hi
 *   K8sLab.smoothstep(t)                 ease-in-out for t in 0..1
 *   K8sLab.pointerToSvg(svg, event)      mouse / touch position → { x, y } in viewBox units
 *   K8sLab.rng(seed)                     seeded random numbers (same seed = same numbers, every reload)
 *                                       const r = K8sLab.rng(7);  r() → 0..1   r.normal() → bell curve, mean 0, std 1
 *   K8sLab.shuffled(n, seedOrRng)        a random order of 0 … n−1
 *   K8sLab.sleep(ms)                     promise that resolves after ms
 *
 * QUIZ — the lesson's self-test. No scores, nothing stored. How to write one: docs/briefs/quiz-pass.md.
 *   K8sLab.quiz(container, questions)
 *   questions: [ { tag: "what", prompt: "html", options: [ { text: "html", correct: true, explain: "html" }, … ] },      multiple choice:
 *                                       exactly one correct option; after a click EVERY option shows its own explain, and "Try again" clears it
 *                { tag: "scenario", prompt: "html", hint: "html", reveal: "html: the model answer" } ]                  think, then reveal
 *   tag = which question it trains: what · why · where · how · notfor · scenario.
 *   THE ORDER OF THE OPTIONS IS THE WIDGET'S: write them in any order (the right one first is fine). The widget shows them in a
 *   stable order seeded from the prompt, and spreads the right ones: four questions in a row have it in four different places. So
 *   never name an option by its place or letter ("the first option", "answer B", "all of the above"). K8sLab.quiz.order(questions) → the
 *   orders (Node too); node tools/check.mjs quiz checks the pages.
 *   CSS: QUIZ in style.css (.quiz, .quiz-…).
 */
const K8sLab = (() => {
  /* ── Seeded random numbers (mulberry32) ─────────────── */
  function rng(seed) {
    let a = seed >>> 0;
    const next = () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    next.normal = () => Math.sqrt(-2 * Math.log(1 - next())) * Math.cos(2 * Math.PI * next());
    return next;
  }

  /* A random order of 0 … n−1 (Fisher–Yates). random = a seed, or a generator from rng() to keep drawing from. */
  function shuffled(n, random) {
    const r = typeof random === "function" ? random : rng(random);
    const order = Array.from({ length: n }, (_, i) => i);
    for (let i = n - 1; i > 0; i -= 1) {
      const j = Math.floor(r() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    return order;
  }

  /* ── Small helpers ──────────────────────────────────── */
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  function fmt(value, digits = 2) {
    if (!Number.isFinite(value)) return "∞";
    const text = Math.abs(value).toFixed(digits);
    return (value < 0 && Number(text) !== 0 ? "−" : "") + text;
  }

  /* number → short string: 3 → "3", 0.6 → "0.6", −1.25 → "−1.25" */
  function num(value, digits = 2) {
    const text = fmt(value, digits);
    return text.includes(".") ? text.replace(/\.?0+$/, "") : text;
  }
  const groupDigits = (text) => String(text).replace(/\d+(?:\.\d+)?/g, (run) => { const [whole, rest] = run.split("."); return whole.replace(/\B(?=(\d{3})+$)/g, ",") + (rest === undefined ? "" : `.${rest}`); });   /* "−1048576.50" → "−1,048,576.50" */
  const signed = (value, digits = 2) => (value < 0 ? `(${fmt(value, digits)})` : fmt(value, digits));
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const smoothstep = (t) => t * t * (3 - 2 * t);
  const $ = (id) => document.getElementById(id);
  const setText = (id, text) => { $(id).textContent = text; };
  const setHtml = (id, html) => { $(id).innerHTML = html; };
  const reducedMotion = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

  function el(tag, className, html) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (html !== undefined) node.innerHTML = html;
    return node;
  }

  function svg(tag, attrs = {}, parent) {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    if (parent) parent.append(node);
    return node;
  }

  /* ── Stepper ──────────────────────────────────────────
   * steps: [{ title, html }]
   * onEnter(step, index) is called whenever a step is shown (run your animation there).
   */
  function stepper(container, steps, onEnter = () => {}) {
    container.innerHTML = `
      <div class="btn-row">
        <button data-action="back">◀ Back</button>
        <button class="primary" data-action="next">Next ▶</button>
        <button data-action="replay">↻ Replay step</button>
        <button data-action="play">▶▶ Play all</button>
        <span class="stepper-count"></span>
      </div>
      <div class="stepper-panel"><h4></h4><div class="stepper-body"></div></div>`;
    const title = container.querySelector("h4");
    const body = container.querySelector(".stepper-body");
    const counter = container.querySelector(".stepper-count");
    const backButton = container.querySelector('[data-action="back"]');
    const nextButton = container.querySelector('[data-action="next"]');
    let index = 0;
    let playToken = 0; // bump to cancel a running "Play all"

    async function show(newIndex) {
      index = Math.max(0, Math.min(steps.length - 1, newIndex));
      const step = steps[index];
      title.textContent = step.title;
      body.innerHTML = step.html;
      counter.textContent = `step ${index + 1} / ${steps.length}`;
      backButton.disabled = index === 0;
      nextButton.disabled = index === steps.length - 1;
      await onEnter(step, index);
    }

    container.addEventListener("click", async (event) => {
      const button = event.target.closest("[data-action]");
      if (!button) return;
      const action = button.dataset.action;
      playToken += 1;
      const myToken = playToken;
      if (action === "back") show(index - 1);
      if (action === "next") show(index + 1);
      if (action === "replay") show(index);
      if (action === "play") {
        for (let i = 0; i < steps.length && myToken === playToken; i += 1) {
          await show(i);
          await sleep(steps[i].hold || 2200);
        }
      }
    });

    show(0);
    return { show, get index() { return index; } };
  }

  /* ── Slider ───────────────────────────────────────────
   * Builds:  <div class="control c-param"><label><span><b>w</b> slope</span><output>2.00</output></label>
   *          <input type="range"></div>
   */
  function slider(container, options) {
    const { label = "", symbol = "", kind = "plumbing", min = 0, max = 1, step = 0.01, value = 0,
            format = (v) => fmt(v, 2), onInput = () => {} } = options;
    container.classList.add("control", `c-${kind}`);
    container.innerHTML = `<label><span>${symbol ? `<b>${symbol}</b> ` : ""}${label}</span><output></output></label>
      <input type="range" min="${min}" max="${max}" step="${step}" value="${value}" aria-label="${symbol} ${label}">`;
    const input = container.querySelector("input");
    const output = container.querySelector("output");
    const show = () => { output.textContent = format(Number(input.value)); };
    input.addEventListener("input", () => { show(); onInput(Number(input.value)); });
    show();
    return {
      input,
      get value() { return Number(input.value); },
      /* set(v) moves the thumb and updates the readout. It does NOT call onInput. */
      set(newValue) { input.value = newValue; show(); },
      reset() { input.value = value; show(); },
    };
  }

  /* ── Pointer position → picture / data coordinates ──── */
  function pointerToSvg(svgNode, event) {
    const point = svgNode.createSVGPoint();
    point.x = event.clientX; point.y = event.clientY;
    return point.matrixTransform(svgNode.getScreenCTM().inverse());
  }
  /* ── Arrowhead marker ─────────────────────────────────
   * Use:  svg("path", { "marker-end": K8sLab.arrowhead() }, layer)   or   marker-end="url(#arrowhead)" in the HTML.
   */
  function arrowhead(options = {}) {
    const { id = "arrowhead", size = 6, refX = 8, fill = "", orient = "auto-start-reverse" } = options;
    if (!document.getElementById(id)) {
      let defs = document.getElementById("ailab-defs");
      if (!defs) {
        const holder = svg("svg", { width: 0, height: 0, style: "position:absolute", "aria-hidden": "true" });
        defs = svg("defs", { id: "ailab-defs" }, holder);
        document.body.prepend(holder);
      }
      const marker = svg("marker", { id, viewBox: "0 0 10 10", refX, refY: 5, markerWidth: size, markerHeight: size, orient }, defs);
      /* context-stroke = the color of the line that uses the marker (gray where a browser lacks it) */
      svg("path", { d: "M0,0 L10,5 L0,10 z", style: fill ? `fill:${fill}` : "fill: var(--text-dim); fill: context-stroke;" }, marker);
    }
    return `url(#${id})`;
  }

  /* ── Replayable CSS animations ──────────────────────── */
  function replay(block) {
    block.classList.remove("run");
    void block.getBoundingClientRect(); // force layout so the animations restart
    block.classList.add("run");
  }

  function wireAnimations(root = document) {
    const blocks = root.querySelectorAll("[data-anim]");
    const canObserve = typeof IntersectionObserver !== "undefined";
    const observer = canObserve && new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        replay(entry.target);
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.35 });
    blocks.forEach((block) => {
      if (observer) observer.observe(block); else replay(block);
      block.querySelectorAll("[data-replay]").forEach((button) => {
        if (button.closest("[data-anim]") === block) button.addEventListener("click", () => replay(block));
      });
    });
  }

  /* ── Ticker ─────────────────────────────────────────── */
  function ticker(onTick, intervalMs = 60) {
    let timer = null;
    const api = {
      get running() { return timer !== null; },
      start() {
        if (timer !== null) return;
        timer = setInterval(() => { if (onTick() === false) api.stop(); }, intervalMs);
      },
      stop() { clearInterval(timer); timer = null; },
    };
    return api;
  }

  /* ── Tween ────────────────────────────────────────────
   * onFrame(t) for t = 0 → 1 over ms, then onDone(). Returns a cancel function.
   */
  function tween(ms, onFrame, onDone = () => {}, options = {}) {
    const ease = options.ease || ((t) => t);
    if ((reducedMotion() && !options.always) || ms <= 0) { onFrame(ease(1)); onDone(); return () => {}; }
    const start = performance.now();
    let frame = 0, cancelled = false;
    const tick = (now) => {
      if (cancelled) return;
      const t = Math.min(1, Math.max(0, (now - start) / ms));
      onFrame(ease(t));
      if (t < 1) frame = requestAnimationFrame(tick); else onDone();
    };
    frame = requestAnimationFrame(tick);
    return () => { cancelled = true; cancelAnimationFrame(frame); };
  }

  /* ── Run / Pause player ───────────────────────────────
   * tick() returns false when the animation is over. delay(k) = ms before tick k (or one number).
   */
  function player(button, idleLabel, tick, delay) {
    const wait = typeof delay === "function" ? delay : () => delay;
    let timer = null, count = 0;
    const api = {
      get running() { return timer !== null; },
      stop() { clearTimeout(timer); timer = null; button.textContent = idleLabel; },
      start() {
        if (timer !== null) return;
        button.textContent = "❚❚ Pause";
        const loop = () => { count += 1; if (tick() === false) { api.stop(); return; } timer = setTimeout(loop, wait(count)); };
        count = 0; timer = setTimeout(loop, 0);
      },
    };
    return api;
  }

  /* ── Token chips (CSS: TOKEN CHIPS in style.css) ───── */
  const esc = (text) => String(text).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const chip = (text, cls = "") => `<span class="tok${cls ? " " + cls : ""}">${text[0] === "_" ? `<i class="sp">_</i>${esc(text.slice(1))}` : esc(text)}</span>`;

  function pressOne(container, attribute, value) {
    container.querySelectorAll(`[${attribute}]`).forEach((button) => button.setAttribute("aria-pressed", button.getAttribute(attribute) === value));
  }

  function markCurrentNav() {
    const here = location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll(".topbar a").forEach((link) => {
      if (link.getAttribute("href").split("#")[0].endsWith(here)) link.classList.add("current");
    });
    /* phones: the top bar is a sideways-scrolling strip (style.css). Bring the current lesson to its middle. */
    const bar = document.querySelector(".topbar"), current = bar && bar.querySelector("a.current:not(.brand)");
    if (current && bar.scrollWidth > bar.clientWidth) bar.scrollLeft = current.offsetLeft - (bar.clientWidth - current.offsetWidth) / 2;
  }

  /* Inline code. A short one (at most 24 characters: --rm, -n dev, kube-system; in a table cell: at most 12) gets .nb = it is never cut at a hyphen or a space and
     moves to the next line whole; a long one wraps where the line ends (style.css: code). Runs by itself when the page has loaded and
     in every scene and explainer; call K8sLab.keepCode(root) for HTML that your own script adds later */
  function keepCode(root) {
    const scope = root || (typeof document !== "undefined" ? document : null);
    if (!scope || !scope.querySelectorAll) return;
    scope.querySelectorAll("code, kbd").forEach((node) => {
      if (node.classList.contains("nb") || node.closest("pre")) return;
      const length = [...node.textContent].length;
      if (length && length <= (node.closest("td, th") ? 12 : 24)) node.classList.add("nb");      /* a table's columns are tight: only the really short ones */
    });
  }
  /* table.fields.stack (a phone shows one block per row): every cell gets its column's name from the header row, as data-l */
  function labelStackTables(root) {
    root.querySelectorAll("table.fields.stack").forEach((table) => {
      const head = table.querySelector("tr"), names = head ? [...head.children].map((cell) => (cell.tagName === "TH" ? cell.textContent.trim() : "")) : [];
      if (!names.some(Boolean)) return;
      table.querySelectorAll("tr").forEach((row) => [...row.children].forEach((cell, i) => { if (cell.tagName === "TD" && !cell.hasAttribute("data-l") && names[i]) cell.setAttribute("data-l", names[i]); }));
    });
  }
  if (typeof document !== "undefined") {
    const boot = () => { keepCode(document); labelStackTables(document); };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
  }

  /* ── Formula explainer ────────────────────────────────
   * K8sLab.explain(formulaEl, spec): the "👁 See it" button + panel under a .formula. Spec format: see FORMULA EXPLAINERS in the header.
   */

  /* "{dw}" → "−11.72".  {name|3} = 3 digits, {name|s} = negatives in brackets, {name|+} = with a plus sign. Unknown names stay as they are. */
  function fillTokens(html, values) {
    const digits = values["#digits"] || {}, groups = values["#group"] || {};
    return String(html).replace(/\{([\w.]+)(?:\|([\w+]+))?\}/g, (all, name, mod) => {
      if (!(name in values)) return all;
      const v = values[name];
      if (typeof v !== "number") return v;
      const d = digits[name] === undefined ? 2 : digits[name], out = (text) => (groups[name] ? groupDigits(text) : text);
      if (mod === "s") return out(signed(v, d));
      if (mod === "+") return out((v > 0 ? "+" : "") + fmt(v, d));
      return out(fmt(v, mod === undefined ? d : Number(mod)));
    });
  }

  function explain(formulaEl, spec) {
    const steps = spec.steps || [], whatIfs = spec.whatIf || [], parts = spec.parts || [];
    const makeFigure = spec.figure && (typeof spec.figure === "function" ? spec.figure : explain.figures[spec.figure.kind]);

    /* the symbol shown in the "piece by piece" list: given, or copied from the formula */
    const symbolOf = (part) => {
      if (part.symbol) return part.symbol;
      const node = formulaEl.querySelector(`[data-sym~="${part.key}"]`);
      if (!node) return esc(part.key);
      const copy = node.cloneNode(true);
      [copy, ...copy.querySelectorAll("[data-sym], [id]")].forEach((n) => { n.removeAttribute("data-sym"); n.removeAttribute("id"); });
      return copy.outerHTML;
    };

    /* a symbol too long for its narrow column (a flag, a field name): it gets .ex-long = smaller type that may wrap (style.css) */
    const longSym = (html, most) => ([...String(html === undefined ? "" : html).replace(/<[^>]*>/g, "").replace(/&[#\w]+;/g, "x").trim()].length > most ? " ex-long" : "");
    let count = 0;
    const section = (title, hint, body) => {
      count += 1;
      return `<section class="ex-sec"><h5><i>${count}</i>${title}${hint ? `<small>${hint}</small>` : ""}</h5>${body}</section>`;
    };
    const html = [];
    if (spec.says) html.push(section("In one sentence", "", `<p class="ex-says">${spec.says}</p>`));
    /* read aloud: one sentence, or one per equation. A chunk with a key lights up with its symbol. */
    const aloud = spec.readAloud || [], sentences = Array.isArray(aloud[0]) ? aloud : aloud.length ? [aloud] : [];
    if (sentences.length) html.push(section("How to read it aloud", "tap a chunk: its symbol lights up", sentences.map((chunks) =>
      `<p class="ex-aloud">“${chunks.map((chunk) => (typeof chunk === "string" ? `<span>${chunk}</span>`
        : `<span class="ex-chunk"${chunk.key ? ` data-key="${esc(chunk.key)}"` : ""}>${chunk.say}</span>`)).join(" ")}”</p>`).join("")));
    const symbols = spec.symbols || [];
    if (symbols.length) html.push(section(spec.symbolsTitle || "Symbols and fields", "name · how to say it · meaning", `<div class="ex-dict">${symbols.map((entry) =>
      `<div class="ex-word"${entry.key ? ` data-key="${esc(entry.key)}"` : ""}><span class="ex-sym${longSym(entry.symbol, 5)}">${entry.symbol}</span><span><b>${entry.name || ""}</b>` +
      `${entry.say ? ` <i>say “${entry.say}”</i>` : ""}<br>${entry.means || ""}${entry.example ? `<small>${entry.example}</small>` : ""}</span></div>`).join("")}</div>` +
      (spec.symbolsRule ? `<p class="ex-rule">${spec.symbolsRule}</p>` : "")));
    if (parts.length) html.push(section("Piece by piece", "hover or tap a symbol", `<div class="ex-parts">${parts.map((part) => [part, symbolOf(part)]).map(([part, symbol]) =>
      `<button type="button" class="ex-part" data-key="${esc(part.key)}" aria-pressed="false"><span class="ex-sym${longSym(symbol, 8)}">${symbol}</span>` +
      `<span>${part.means || ""}${part.depends ? `<small>depends on: ${part.depends}</small>` : ""}</span></button>`).join("")}</div>`));
    const build = spec.buildSteps || [];
    if (build.length) html.push(section(spec.buildTitle || "How it is built", "one small step per line", `<div class="btn-row ex-ctl">
        <button type="button" class="primary" data-ex-build="next">Next line ▶</button><button type="button" data-ex-build="back">◀ Back</button>
        <button type="button" data-ex-build="all">Show all</button><button type="button" data-ex-build="reset">↺ Reset</button>
        <span class="stepper-count ex-build-count"></span></div>
      <ol class="ex-build">${build.map((row, k) => `<li class="ex-row"${row.key ? ` data-key="${esc(row.key)}"` : ""}><div class="ex-math">${row.math}</div>` +
        `<p>${row.caption || ""}${row.step !== undefined && makeFigure ? ` <button type="button" class="ex-see" data-ex-see="${k}">▶ see it</button>` : ""}</p></li>`).join("")}</ol>`));
    if (makeFigure) html.push(section(spec.figureTitle || "Watch it compute", "", `<div class="ex-fig">
      <div><div class="stage ex-stage"></div><p class="ex-calc"></p><p class="ex-item"></p></div>
      <div><div class="btn-row ex-ctl">
          <button type="button" class="primary" data-ex="play">▶ Play</button><button type="button" data-ex="next">Step ▶</button>
          <button type="button" data-ex="back">◀ Back</button><button type="button" data-ex="replay">↻ Replay</button>
          <button type="button" data-ex="reset">↺ Reset</button><span class="stepper-count ex-count"></span></div>
        <div class="ex-step"><h4></h4><div class="ex-step-body"></div></div>
        <div class="ex-results"></div></div></div>`));
    if (makeFigure && whatIfs.length) html.push(section("What if…", "change one thing, watch the result", `<div class="btn-row pick ex-whatif">${
      whatIfs.map((item, k) => `<button type="button" data-ex-if="${k}" aria-pressed="false">${item.label}</button>`).join("")
      }<button type="button" data-ex-if="-1">↺ ${spec.whatIfReset || "Back to the real data"}</button></div><p class="ex-whatif-text"></p>`));
    if (spec.why && spec.why.length) html.push(section("Why it's built this way", "", `<ul class="ex-list">${spec.why.map((line) => `<li>${line}</li>`).join("")}</ul>`));
    if (spec.again && spec.again.length) html.push(section("Where you'll meet it again", "", `<ul class="ex-list">${
      spec.again.map((link) => `<li><a href="${esc(link.href)}">${link.label}</a>${link.note ? ` ${link.note}` : ""}</li>`).join("")}</ul>`));

    const wrap = el("div", "ex", `<div class="ex-bar"><button type="button" class="ex-open" aria-expanded="false"></button></div><div class="ex-panel" hidden>${html.join("")}</div>`);
    formulaEl.after(wrap);
    const panel = wrap.querySelector(".ex-panel"), openButton = wrap.querySelector(".ex-open");
    const find = (selector) => panel.querySelector(selector);
    const partButtons = [...panel.querySelectorAll(".ex-part")];
    const figure = makeFigure ? makeFigure(find(".ex-stage"), spec.figure, { calc: find(".ex-calc"), item: find(".ex-item") }) : null;

    /* ── piece by piece: formula symbol ↔ list row ↔ figure ── */
    let pinned = "", hovered = "";
    function showPart() {
      const key = hovered || pinned, part = parts.find((x) => x.key === key);
      formulaEl.querySelectorAll(".ex-hit").forEach((node) => node.classList.remove("ex-hit"));
      panel.querySelectorAll("[data-key]").forEach((node) => node.classList.toggle("ex-hit", Boolean(key) && node.dataset.key === key));
      partButtons.forEach((button) => button.setAttribute("aria-pressed", button.dataset.key === pinned));
      if (key) formulaEl.querySelectorAll(`[data-sym~="${key}"]`).forEach((node) => node.classList.add("ex-hit"));
      if (figure && figure.highlight) figure.highlight(String(part && part.fig !== undefined ? part.fig : key).split(/\s+/).filter(Boolean));
    }
    const keyAt = (event) => {
      const node = event.target.closest("[data-sym], [data-key]");
      if (!node || panel.hidden || event.target.closest("a, .ex-see")) return "";
      return node.dataset.key || node.getAttribute("data-sym").split(/\s+/)[0];
    };
    for (const zone of [formulaEl, panel]) {
      zone.addEventListener("pointerover", (event) => { if (event.pointerType === "mouse") { hovered = keyAt(event); showPart(); } });
      zone.addEventListener("pointerout", (event) => { if (event.pointerType === "mouse") { hovered = ""; showPart(); } });
      zone.addEventListener("click", (event) => {
        const key = keyAt(event);
        if (!key) return;
        pinned = pinned === key ? "" : key;
        showPart();
      });
    }

    /* ── steps ── */
    let index = 0, run = 0, activeIf = -1, dirty = false;
    const playButton = find('[data-ex="play"]');
    function fillTexts() {
      if (!figure) return;
      const values = figure.values ? figure.values() : {}, step = steps[index];
      if (step) {
        find(".ex-step h4").innerHTML = fillTokens(step.title || "", values);
        find(".ex-step-body").innerHTML = fillTokens(step.html || "", values);
      }
      find(".ex-count").textContent = `step ${index + 1} / ${steps.length}`;
      find('[data-ex="back"]').disabled = index === 0;
      find('[data-ex="next"]').disabled = index >= steps.length - 1;
      /* a result is a number (printed with its digits), or words: a string value, or text / beforeText (a ladder row's own format) */
      const resultText = (r, value, text) => (text !== undefined && text !== null ? String(text) : typeof value === "number" ? fmt(value, r.digits) : String(value === undefined || value === null ? "–" : value));
      find(".ex-results").innerHTML = (figure.results ? figure.results() : []).map((r) =>
        `<span>${r.label} = <b class="s-${r.kind}">${resultText(r, r.value, r.text)}</b>${r.before === undefined ? "" : ` <small>before: ${resultText(r, r.before, r.beforeText)}</small>`}</span>`).join("");
      const text = find(".ex-whatif-text");
      if (text) text.innerHTML = activeIf >= 0 ? fillTokens(whatIfs[activeIf].html || "", values) : (spec.whatIfHint || "Pick one. The figure and the result change.");
      keepCode(panel);
    }
    function stopPlay() { run += 1; if (playButton) playButton.textContent = "▶ Play"; }
    /* show step i. animate = play its animation, starting from the picture of step `from` (nothing = an empty picture) */
    function go(i, animate = false, from = null) {
      index = clamp(i, 0, Math.max(0, steps.length - 1));
      fillTexts();
      return figure && steps[index] ? figure.go(steps[index], animate, from) : Promise.resolve(true);
    }
    const before = (i) => (i > 0 ? steps[i - 1] : null);
    async function play() {
      run += 1;
      const mine = run;
      playButton.textContent = "❚❚ Pause";
      for (let i = index >= steps.length - 1 ? 0 : index; ; i += 1) {
        const finished = await go(i, true, before(i));
        if (mine !== run || !finished) return;
        if (i >= steps.length - 1) break;
        await sleep(steps[i].hold || 1500);
        if (mine !== run) return;
      }
      stopPlay();
    }
    function whatIf(k) {
      stopPlay();
      activeIf = k >= 0 && k < whatIfs.length && k !== activeIf ? k : -1;
      const item = whatIfs[activeIf];
      pressOne(find(".ex-whatif"), "data-ex-if", String(activeIf));
      go(item && item.step !== undefined ? item.step : index);
      if (figure.apply) figure.apply(item ? item.set : null, true);
      fillTexts();
    }
    /* ── how the formula is built: one more line per click ── */
    const rows = [...panel.querySelectorAll(".ex-row")];
    let built = 1;
    function showBuild(count, fresh = false) {
      built = clamp(count, 1, Math.max(1, rows.length));
      rows.forEach((row, k) => { row.hidden = k >= built; row.classList.toggle("ex-new", fresh && k === built - 1); });
      if (!rows.length) return;
      find(".ex-build-count").textContent = `line ${built} / ${rows.length}`;
      find('[data-ex-build="back"]').disabled = built <= 1;
      find('[data-ex-build="next"]').disabled = built >= rows.length;
    }
    showBuild(1);
    panel.addEventListener("click", (event) => {
      const button = event.target.closest("[data-ex-build], [data-ex-see]");
      if (!button) return;
      const action = button.dataset.exBuild;
      if (action === "next") showBuild(built + 1, true);
      if (action === "back") showBuild(built - 1);
      if (action === "all") showBuild(rows.length);
      if (action === "reset") showBuild(1, true);
      if (button.dataset.exSee !== undefined && figure) {      // play the matching step of the figure
        const k = build[Number(button.dataset.exSee)].step;
        stopPlay();
        go(k, true, before(k));
        if (!panel.hidden) find(".ex-stage").scrollIntoView({ block: "nearest" });
      }
    });
    panel.addEventListener("click", (event) => {
      const button = event.target.closest("[data-ex], [data-ex-if]");
      if (!button || !figure) return;
      if (button.dataset.exIf !== undefined) { whatIf(Number(button.dataset.exIf)); return; }
      const action = button.dataset.ex, wasPlaying = playButton.textContent !== "▶ Play";
      stopPlay();
      if (action === "play") { if (wasPlaying) figure.stop(); else play(); }
      if (action === "next") go(index + 1, true, steps[index]);
      if (action === "back") go(index - 1);
      if (action === "replay") go(index, true, before(index));
      if (action === "reset") {
        if (activeIf >= 0) whatIf(-1);
        pinned = ""; showPart();
        go(0);
      }
    });

    /* ── open / close ── */
    const label = spec.button || "👁 See it";
    function setOpen(open) {
      panel.hidden = !open;
      openButton.setAttribute("aria-expanded", open);
      openButton.textContent = open ? "✕ Hide" : label;
      formulaEl.classList.toggle("ex-on", open);
      if (!open) { stopPlay(); if (figure) figure.stop(); hovered = ""; showPart(); }
      if (open && dirty) { dirty = false; if (figure) figure.refresh(); fillTexts(); }
    }
    openButton.addEventListener("click", () => setOpen(panel.hidden));
    /* a what-if's set uses add / scale / fn as commands: a wrong shape would silently do nothing (or write NaN) */
    whatIfs.forEach((item, k) => {
      const set = item && item.set; if (!set || typeof set !== "object") return;
      const say = (text) => { if (typeof console !== "undefined") console.warn(`K8sLab.explain: what-if ${k + 1} ("${String(item.label || "").replace(/<[^>]*>/g, "")}"): ${text}`); };
      for (const name of ["add", "scale"]) if (name in set && (set[name] === null || typeof set[name] !== "object")) say(`set.${name} must be an object ({ ${name}: { n: 1 } }): "${name}" is a reserved name, not a data field`);
      if ("fn" in set && typeof set.fn !== "function") say('set.fn must be a function ((d) => ({ … })): "fn" is a reserved name, not a data field');
    });
    go(0);
    setOpen(Boolean(spec.open));

    return {
      el: wrap, figure, go, whatIf, showBuild,
      open: () => setOpen(true), close: () => setOpen(false),
      get index() { return index; },
      /* the page's live numbers changed: redraw with them (waits until the panel is open) */
      refresh() { if (panel.hidden) { dirty = true; return; } if (figure) figure.refresh(); fillTexts(); },
    };
  }

  /* ── Shared engine for figure kinds ──
   * A figure draws from S (the numbers: live page values, changed by the active "what if") and V (how far each part of the story has
   * played, 0 … 1). stagedFigure does the step tweens, the what-if tween, refresh and highlight; the kind only writes scenario() and draw().
   *   order:  the V keys, in the order they animate          time: { key: ms }
   *   stages: { stageName: { key: 1, … } }                   what is fully shown at each step.stage (unknown stage = the last one)
   *   pick(step) → { r: … }                                  extra V values that are not animated (which row, which curve)
   *   scenario(set) → S                                      set = whatIf.set, or nothing        draw(S, V) */
  const mixDeep = (a, z, t) => {
    if (typeof a === "number" && typeof z === "number") return a + (z - a) * t;
    if (Array.isArray(a) && Array.isArray(z) && a.length === z.length) return a.map((v, i) => mixDeep(v, z[i], t));
    if (a && z && typeof a === "object" && typeof z === "object" && !Array.isArray(a) && !Array.isArray(z)) {
      const out = {};
      for (const key in z) out[key] = key in a ? mixDeep(a[key], z[key], t) : z[key];
      return out;
    }
    return z;
  };
  function stagedFigure({ root, order, time = {}, stages, pick = () => ({}), scenario, draw }) {
    const blank = {};
    order.forEach((key) => { blank[key] = 0; });
    const names = Object.keys(stages), viewOf = (step) => ({ ...blank, ...(stages[step.stage] || stages[names[names.length - 1]]), ...pick(step) });
    const me = { S: scenario(null), V: { ...blank, ...pick({}) }, active: null };
    let glow = [], cancel = () => {}, cancelData = () => {}, finish = null;
    me.highlight = (layers) => {
      glow = layers;
      root.classList.toggle("ex-dim", layers.length > 0);
      root.querySelectorAll("[data-fig]").forEach((node) => {
        const mine = node.getAttribute("data-fig").split(" ");
        node.classList.toggle("ex-glow", layers.some((name) => mine.includes(name)));
      });
    };
    me.paint = () => { draw(me.S, me.V); if (glow.length) me.highlight(glow); };
    me.stop = () => {
      cancel(); cancel = () => {};
      if (finish) { const done = finish; finish = null; done(false); }
    };
    me.go = (step, animate, from) => {
      me.stop();
      const target = viewOf(step);
      if (!animate) { me.V = target; me.paint(); return Promise.resolve(true); }
      let start = from ? viewOf(from) : { ...blank, ...pick(step) };
      if (Object.keys(target).some((key) => !order.includes(key) && start[key] !== target[key])) start = { ...blank, ...pick(step) };   // another row / curve: from the start
      me.V = { ...start }; me.paint();
      const queue = order.filter((key) => start[key] !== target[key]);
      return new Promise((resolve) => {
        finish = resolve;
        const next = () => {
          const key = queue.shift();
          if (!key) { finish = null; resolve(true); return; }
          const a = me.V[key], z = target[key];
          cancel = tween(time[key] || 800, (t) => { me.V[key] = a + (z - a) * t; me.paint(); }, next, { ease: smoothstep });
        };
        next();
      });
    };
    me.apply = (set, animate) => {
      cancelData();
      me.active = set || null;
      const from = me.S, to = scenario(me.active);
      if (!animate) { me.S = to; me.paint(); return; }
      cancelData = tween(700, (t) => { me.S = mixDeep(from, to, t); me.paint(); }, () => { me.S = to; me.paint(); }, { ease: smoothstep });
    };
    me.refresh = () => { cancelData(); me.S = scenario(me.active); me.paint(); };
    return me;
  }
  const setAttrs = (node, values) => { for (const key in values) node.setAttribute(key, values[key]); };
  /* a what-if's set on a figure's data: { n: 5 } · { add: { n: 1 } } · { scale: { n: 2 } } · { fn: (d) => ({ … }) }. Returns a new object */
  const RESERVED = ["add", "scale", "fn"], reservedWarned = new Set();
  function checkData(data, label) {      /* a data field named add / scale / fn can never be set by a what-if: tell the author (once) */
    for (const name of RESERVED) if (data && name in data && !reservedWarned.has(`${label}|${name}`)) {
      reservedWarned.add(`${label}|${name}`);
      if (typeof console !== "undefined") console.warn(`K8sLab.explain figure "${label}": the data field "${name}" has a reserved name (a what-if's set reads add / scale / fn as commands). Rename it`);
    }
    return data;
  }
  function applySet(data, set) {
    let d = { ...data };
    for (const key in set || {}) {
      if (key === "add") for (const name in set.add) d[name] += set.add[name];
      else if (key === "scale") for (const name in set.scale) d[name] *= set.scale[name];
      else if (key === "fn") d = { ...d, ...set.fn(d) };
      else d[key] = set[key];
    }
    return d;
  }
  /* Figure kind "ladder": a recipe. Named quantities, one row each (name · bar · value), every row computed from the data and the rows above.
   * Spec: see the header. */
  function ladderFigure(stageEl, f, ui) {
    const rows = f.rows || [], n = rows.length, digits = f.digits === undefined ? 2 : f.digits;
    const read = () => checkData((typeof f.data === "function" ? f.data() : f.data) || {}, f.label || "ladder");
    /* group: true (on the figure, or on one row) = thousands separators: 1,048,576 */
    const grouped = (row) => Boolean(row && row.group !== undefined ? row.group : f.group);
    const num0 = (value, d, row) => (grouped(row) ? groupDigits(fmt(value, d)) : fmt(value, d));
    const safe = (v) => (Number.isFinite(v) ? v : 0), digitsOf = (row) => (row.digits === undefined ? digits : row.digits);
    function scenario(set) {
      const d = applySet(read(), set);
      const v = {};
      rows.forEach((row) => { v[row.key] = safe(Number(row.calc(d, v))); });
      return { d, v };
    }
    const W = 560, rowH = n > 7 ? 30 : n > 5 ? 36 : 42, top = 10, H = top + n * rowH + 6, xL = 168, xR = 432, barH = Math.min(18, rowH - 14);
    const root = svg("svg", { class: "ex-svg", viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": f.label || "A recipe: each row is computed from the rows above" }, stageEl);
    let selected = -1;
    const parts = rows.map((row, i) => {
      const y = top + i * rowH, g = svg("g", { class: "ex-ld-row", "data-fig": `${row.key}${row.fig ? ` ${row.fig}` : ""}`, style: `--c:var(--${row.kind || "plumbing"})` }, root);
      if (row.total) svg("line", { class: "axis", x1: 6, x2: W - 6, y1: y - 2, y2: y - 2 }, g);
      svg("text", { class: "ex-ld-name", x: 6, y: y + barH + 1 }, g).textContent = row.label || row.key;
      svg("rect", { class: "ex-ld-track", x: xL, y: y + 3, width: xR - xL, height: barH, rx: 3 }, g);
      const bar = svg("rect", { class: "ex-pbar", y: y + 3, height: barH, rx: 2 }, g), zero = svg("line", { class: "axis", y1: y, y2: y + barH + 6 }, g);
      const value = svg("text", { class: "ex-num ex-ld-val", x: xR + 8, y: y + barH + 1 }, g);
      const hit = svg("rect", { class: "ex-col", x: 0, y: y - 2, width: W, height: rowH }, g);
      hit.addEventListener("click", () => { selected = selected === i ? -1 : i; engine.paint(); });
      return { g, bar, zero, value };
    });
    const shown = {}, say = (node, text) => { if (node && shown[node.className] !== text) { shown[node.className] = text; node.innerHTML = text; } };
    const textOf = (row, value, S) => (row.format ? String(row.format(value, S.d, S.v)) : num0(value, digitsOf(row), row));
    const howOf = (row, S) => {
      const t = (value, d = digitsOf(row)) => (grouped(row) ? groupDigits(signed(safe(Number(value)), d)) : signed(safe(Number(value)), d));
      const how = row.how ? row.how(S.d, S.v, t) : "";
      return `${esc(row.label || row.key)}${how ? ` = ${how}` : ""} = <b class="s-${row.kind || "plumbing"}">${textOf(row, S.v[row.key], S)}</b>`;
    };

    function draw(S, V) {
      /* one bar scale per unit (rows without a unit: their own scale) */
      const range = {};
      rows.forEach((row, i) => {
        const name = row.unit || `#${i}`, value = S.v[row.key], full = row.full ? safe(Number(row.full(S.d, S.v))) : 0, r = range[name] || (range[name] = { low: 0, high: 0 });
        r.low = Math.min(r.low, value, full); r.high = Math.max(r.high, value, full);
      });
      rows.forEach((row, i) => {
        const r = range[row.unit || `#${i}`], span = r.high - r.low > 1e-12 ? r.high - r.low : 1, grown = clamp(V.k - i, 0, 1), value = S.v[row.key];
        const X = (v) => xL + (v - r.low) / span * (xR - xL), x0 = X(0), x1 = X(value * grown);
        setAttrs(parts[i].bar, { x: Math.min(x0, x1), width: Math.abs(x1 - x0) });
        setAttrs(parts[i].zero, { x1: x0, x2: x0 });
        parts[i].value.textContent = grown > 0.5 ? textOf(row, value, S) : "?";
        parts[i].g.style.opacity = 0.22 + 0.78 * grown;
        parts[i].g.classList.toggle("ex-sel", i === selected);
      });
      const last = clamp(Math.ceil(V.k - 1e-9), 0, n) - 1;
      say(ui.calc, last >= 0 ? howOf(rows[last], S) : "Each row is computed from the rows above it.");
      say(ui.item, selected >= 0 ? howOf(rows[selected], S) : "Tap a row to read how it is computed.");
    }
    const stages = { start: { k: 0 } };
    rows.forEach((row, i) => { stages[row.key] = { k: i + 1 }; });
    stages.all = { k: n };
    const engine = stagedFigure({ root, order: ["k"], time: { k: 900 }, scenario, draw, stages });

    function values() {
      const S = scenario(engine.active), base = scenario(null), out = { n: String(n), "#digits": {}, "#group": {} };
      const put = (name, value, before, d, group) => {
        if (typeof value !== "number") { if (typeof value === "string") out[name] = value; return; }
        out[name] = safe(value); out[`${name}.before`] = safe(typeof before === "number" ? before : value);
        out["#digits"][name] = d; out["#digits"][`${name}.before`] = d;
        if (group) { out["#group"][name] = true; out["#group"][`${name}.before`] = true; }
      };
      for (const name in S.d) put(name, S.d[name], base.d[name], digits, Boolean(f.group));
      rows.forEach((row) => {
        put(row.key, S.v[row.key], base.v[row.key], digitsOf(row), grouped(row));
        if (row.format) { out[`${row.key}.text`] = textOf(row, S.v[row.key], S); out[`${row.key}.text.before`] = out[`${row.key}.before.text`] = textOf(row, base.v[row.key], base); }
      });
      return out;
    }
    function resultList() {
      const S = scenario(engine.active), base = engine.active ? scenario(null) : null;
      const list = f.results || (n ? [{ token: rows[n - 1].key, label: rows[n - 1].label, kind: rows[n - 1].kind }] : []);
      return list.map((r) => {
        const row = rows.find((one) => one.key === r.token);
        const pick = (T) => { const raw = r.token in T.v ? T.v[r.token] : T.d[r.token]; return typeof raw === "string" ? raw : safe(Number(raw)); };   /* a data field may be words */
        /* the words: the result's own format, else its row's format (format: false = the plain number) */
        const format = r.format === false ? null : typeof r.format === "function" ? r.format : row && row.format ? row.format : null;
        const d1 = r.digits === undefined ? (row ? digitsOf(row) : digits) : r.digits, group = r.group !== undefined ? r.group : row ? grouped(row) : f.group;
        const words = (T) => { const raw = pick(T); return format ? String(format(raw, T.d, T.v)) : group && typeof raw === "number" ? groupDigits(fmt(raw, d1)) : undefined; };
        return { label: r.label || r.token, kind: r.kind || (row && row.kind) || "actual", digits: r.digits === undefined ? (row ? digitsOf(row) : digits) : r.digits,
          value: pick(S), before: base ? pick(base) : undefined, text: words(S), beforeText: base ? words(base) : undefined };
      });
    }
    engine.paint();
    return { go: engine.go, stop: engine.stop, highlight: engine.highlight, apply: engine.apply, refresh: engine.refresh, values, results: resultList, svg: root };
  }
  /* Figure kind "html": a picture made of HTML rows and cards instead of an SVG. It wraps on a phone and it can show words (a namespace,
   * a label selector, a verdict), not only numbers. You write render(S, shown, h) → html; the kind does steps, what-ifs, tokens, results
   * and the highlight ([data-fig] parts: .ex-dim / .ex-glow, as in an SVG figure). Spec: see the header. CSS: .ex-html, .ex-h-… */
  const HTML_PARTS = {
    esc,
    /* every helper returns an HTML string. fig = its data-fig name(s); at = the stage count from which it is in the picture (it pops in
       when a step reaches it); state / tone = a class from the list in the header */
    attrs: (o) => `${o.fig ? ` data-fig="${esc(o.fig)}"` : ""}${o.at !== undefined ? ` data-at="${esc(o.at)}"` : ""}${o.kind || o.min ? ` style="${o.kind ? `--c: var(--${esc(o.kind)});` : ""}${o.min ? ` --label-min: ${esc(o.min)}` : ""}"` : ""}`,
    cmd: (text) => `<div class="ex-h-cmd">$ ${esc(text)}</div>`,
    title: (html) => `<h6 class="ex-h-title">${html}</h6>`,
    row: (o) => `<div class="ex-h-row${o.state ? ` ${esc(o.state)}` : ""}"${HTML_PARTS.attrs(o)}><i>${o.n === undefined ? "" : esc(o.n)}</i><b>${o.label || ""}</b><span>${o.value === undefined ? "" : o.value}</span></div>`,
    card: (o) => `<div class="ex-h-card${o.state ? ` ${esc(o.state)}` : ""}"${HTML_PARTS.attrs(o)}><b>${o.title || ""}</b>${[].concat(o.lines || []).map((line) => `<span>${line}</span>`).join("")}${o.note ? `<small>${o.note}</small>` : ""}</div>`,
    cards: (list) => `<div class="ex-h-cards">${[].concat(list).join("")}</div>`,
    out: (o) => `<div class="ex-h-out${o.tone ? ` ${esc(o.tone)}` : ""}"${HTML_PARTS.attrs(o)}>${o.html || ""}${o.note ? `<small>${o.note}</small>` : ""}</div>`,
  };
  function htmlFigure(stageEl, f, ui) {
    const names = f.stages || [], n = names.length, digits = f.digits === undefined ? 0 : f.digits;
    const read = () => checkData((typeof f.data === "function" ? f.data() : f.data) || {}, f.label || f.class || "html");
    const scenario = (set) => applySet(read(), set);
    const box = el("div", `ex-html${f.class ? ` ${f.class}` : ""}`);
    if (f.label) { box.setAttribute("role", "group"); box.setAttribute("aria-label", f.label); }
    stageEl.append(box);
    /* shown = how many stages of the story are in the picture: "start" = 0, a name in stages = its place, a number = itself, else all */
    const shownOf = (step) => { const stage = step ? step.stage : undefined; if (stage === "start") return 0; if (typeof stage === "number") return clamp(Math.round(stage), 0, Math.max(n, stage)); const i = names.indexOf(stage); return i < 0 ? n : i + 1; };
    let S = scenario(null), active = null, shown = n, glow = [];
    const mark = () => {
      box.classList.toggle("ex-dim", glow.length > 0);
      box.querySelectorAll("[data-fig]").forEach((node) => { const mine = node.getAttribute("data-fig").split(/\s+/); node.classList.toggle("ex-glow", glow.some((name) => mine.includes(name))); });
    };
    const line = (node, make) => { if (!node) return; const text = make ? make(S, shown) : ""; node.innerHTML = text === undefined || text === null ? "" : String(text); };
    function paint(from) {
      const text = f.render ? f.render(S, shown, HTML_PARTS) : "";
      box.innerHTML = text === undefined || text === null ? "" : String(text);
      if (from !== undefined) box.querySelectorAll("[data-at]").forEach((node) => { const k = Number(node.getAttribute("data-at")); node.classList.toggle("ex-new", k > from && k <= shown); });   /* the parts this step adds pop in */
      mark(); line(ui.calc, f.calc); line(ui.item, f.item); keepCode(box);
    }
    const flat = (T, out, suffix) => { for (const name in T) if (typeof T[name] === "number" || typeof T[name] === "string") out[name + suffix] = T[name]; return out; };
    function values() {
      const base = scenario(null), out = flat(base, flat(S, {}, ""), ".before"), own = f.values ? f.values(S, base) || {} : {}, marks = {};
      for (const name in own) out[name] = own[name];
      for (const name in out) if (typeof out[name] === "number") { out[name] = Number.isFinite(out[name]) ? out[name] : 0; marks[name] = digits; }
      out["#digits"] = marks;
      return out;
    }
    paint();
    return {
      el: box,
      go(step, animate, from) { shown = shownOf(step); paint(animate ? (from ? shownOf(from) : 0) : undefined); return Promise.resolve(true); },
      stop() {}, refresh() { S = scenario(active); paint(); },
      highlight(layers) { glow = layers || []; mark(); },
      apply(set) { active = set || null; S = scenario(active); paint(); },
      values,
      results() { return (f.results ? f.results(S, active ? scenario(null) : null) || [] : []).map((r) => ({ kind: "actual", digits, ...r })); },
    };
  }
  /* Figure kind "chain": a precedence chain / decision list ("the first place that says something wins": the namespace kubectl uses,
   * which kubeconfig file, which context; later: which StorageClass, which imagePullPolicy). Data only; built on the "html" kind. */
  function chainFigure(stageEl, f, ui) {
    const chains = (f.chains || [{ title: f.title, rows: f.rows, result: f.result, check: f.check }]).map((c) => ({ ...c, rows: c.rows || [], result: c.result || {} }));
    const keys = chains.flatMap((c) => c.rows.map((row) => row.key));
    const plain = (html) => String(html === undefined ? "" : html).replace(/<[^>]*>/g, "");
    const nothing = (v) => v === undefined || v === null || v === false || v === "";
    /* one chain for the data d: who wins, what comes out, and a clash if its check finds one */
    function solve(c, d) {
      const said = c.rows.map((row) => { const v = row.value ? row.value(d) : undefined; return nothing(v) ? null : v; });
      const at = said.findIndex((v) => v !== null), winner = at < 0 ? null : c.rows[at], clash = (c.check && c.check(d)) || null, R = c.result;
      const value = clash ? clash.text || "none" : winner ? String(R.value ? R.value(d, winner, said[at]) : said[at]) : R.none || "nothing";
      const why = clash ? clash.why || "" : winner ? (R.why ? R.why(d, winner) : `${plain(winner.label)} wins`) : R.noneWhy || "no place says anything";
      return { said, at, winner, clash, value, why: why === undefined || why === null ? "" : String(why) };
    }
    /* what a row shows: nothing said + its own none → that text; else show(d); else the value; else "not set" */
    const textOfRow = (row, d, said) => String(said === null && row.none !== undefined ? (typeof row.none === "function" ? row.none(d) : row.none) : row.show ? row.show(d) : said !== null ? said : "not set");
    /* tone of an answer: a clash is red; else result.tone ("bad" · "act" · "plain", or (d, row) => one of them); else the winning row's
       own tone (a diagnosis chain: every row that finds the fault has tone: "bad", the last "all fine" row has none = green) */
    const toneOf = (c, r, d) => { if (r.clash) return "bad"; const own = typeof c.result.tone === "function" ? c.result.tone(d, r.winner) : c.result.tone; return (own !== undefined && own !== null ? own : r.winner && r.winner.tone) || ""; };
    const afterOf = (c) => { const text = c.after !== undefined ? c.after : f.after; return text === true ? "not asked" : text || ""; };
    function render(d, shown, h) {
      let offset = 0;
      return (f.command ? h.cmd(typeof f.command === "function" ? f.command(d) : f.command) : "") + chains.map((c, ci) => {
        const r = solve(c, d), first = offset, done = r.at >= 0 ? shown > first + r.at : shown >= first + c.rows.length;
        offset += c.rows.length;
        const tone = toneOf(c, r, d), after = afterOf(c);
        const rows = c.rows.map((row, i) => {
          const reached = first + i < shown, hit = done && (i === r.at || Boolean(r.clash && (r.clash.rows || []).includes(row.key)));
          const state = !reached ? "off" : hit ? (tone === "bad" ? "bad" : "win") : "skip";
          /* after: "not asked" = the places behind the winner say so instead of their own value (they were never looked at) */
          const text = after && done && r.at >= 0 && i > r.at && !hit ? after : textOfRow(row, d, r.said[i]);
          return h.row({ fig: `${row.key}${row.fig ? ` ${row.fig}` : ""}`, at: first + i + 1, n: i + 1, label: row.label || esc(row.key), value: `<code>${esc(text)}</code>`, state, kind: row.kind, min: row.min || c.min || f.min });
        }).join("");
        const key = c.result.key || (chains.length > 1 ? `result${ci + 1}` : "result");
        return (c.title ? h.title(c.title) : "") + rows + (done ? h.out({ fig: key, at: first + Math.max(r.at, 0) + 1, tone,
          html: `${c.result.label || "Result"}: <code>${esc(r.value)}</code>`, note: r.why ? esc(r.why) : "" }) : "");
      }).join("");
    }
    function values(d, base) {
      const out = {};
      chains.forEach((c, ci) => {
        const key = c.result.key || (chains.length > 1 ? `result${ci + 1}` : "result"), now = solve(c, d), was = solve(c, base);
        c.rows.forEach((row, i) => { out[row.key] = textOfRow(row, d, now.said[i]); out[`${row.key}.before`] = textOfRow(row, base, was.said[i]); });
        out[key] = now.value; out[`${key}.before`] = was.value; out[`${key}.why`] = now.why; out[`${key}.winner`] = now.winner ? plain(now.winner.label) : "nothing";
      });
      return out;
    }
    const results = (d, base) => chains.map((c) => { const now = solve(c, d), was = base ? solve(c, base) : null;
      return { label: c.result.label || "Result", kind: toneOf(c, now, d) === "bad" ? "fail" : c.result.kind || "actual", value: esc(now.value), before: was && was.value !== now.value ? esc(was.value) : undefined }; });
    return htmlFigure(stageEl, { label: f.label, data: f.data, digits: f.digits, class: "ex-chain", stages: keys, render, values, results,
      calc: () => f.note || "Checked from top to bottom. The first place that says something wins; the rest is not looked at." }, ui);
  }
  /* every figure kind registers itself on its own line (new kinds: add your function above, your line below) */
  explain.figures = { ladder: ladderFigure, html: htmlFigure, chain: chainFigure };
  explain.htmlParts = HTML_PARTS;
  explain.stagedFigure = stagedFigure;

  /* ══ SCENE ════════════════════════════════════════════════════════════════════════════════════════
   * K8sLab.scene(container, spec): a stepped system scene. One fixed picture of components (nodes) joined by wires;
   * every step only changes its state: which nodes are lit, badges, gauges, queues, which wires carry packets.
   * Spec format: see STEPPED SYSTEM SCENES in the header. CSS: SCENE in style.css (.scene, .sc-…).
   * Rules kept here: no sizes are read from the DOM, no NaN reaches an attribute, and the packet positions depend only on the
   * animation clock (requestAnimationFrame time), so the test kit's fake clock gives the same pixels on every run.
   */
  const SCENE_ICONS = {                                   /* 24 × 24 line icons, drawn for this course */
    /* Kubernetes */
    kubectl: "M3.5 5h17v14h-17z M7 9.5l3 2.5l-3 2.5 M12.5 15h4.5",
    apiserver: "M12 3l7.8 4.5v9L12 21l-7.8-4.5v-9z M12 9.2a2.8 2.8 0 1 0 0 5.6a2.8 2.8 0 0 0 0-5.6z M12 3v6.2 M12 14.8V21 M4.2 7.5l5.4 3.1 M14.4 13.4l5.4 3.1",
    etcd: "M5 6c0-1.7 3.1-3 7-3s7 1.3 7 3v12c0 1.7-3.1 3-7 3s-7-1.3-7-3z M5 6c0 1.7 3.1 3 7 3s7-1.3 7-3 M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3",
    scheduler: "M9.5 3.5h5 M12 3.5V10 M12 10l-6 4.5 M12 10l6 4.5 M3.5 14.5h5v6h-5z M15.5 14.5h5v6h-5z",
    controller: "M4.5 11a7.5 7.5 0 0 1 13-4l2 2 M19.5 4v5h-5 M19.5 13a7.5 7.5 0 0 1-13 4l-2-2 M4.5 20v-5h5 M12 10.5a1.5 1.5 0 1 0 0 3a1.5 1.5 0 0 0 0-3z",
    kubelet: "M5 5h14v14H5z M8.5 12l2.5 2.5l4.5-5 M9 2.5V5 M15 2.5V5 M9 19v2.5 M15 19v2.5",
    runtime: "M4 6h16v12H4z M10 9.5v5l4.5-2.5z",
    node: "M4 4.5h16v6H4z M4 13.5h16v6H4z M7.5 7.5h1 M7.5 16.5h1 M12 7.5h5 M12 16.5h5",
    pod: "M12 3l8 4.5v9L12 21l-8-4.5v-9z M4 7.5l8 4.5l8-4.5 M12 12v9",
    container: "M3.5 7h17v10h-17z M7.5 9.5v5 M10.5 9.5v5 M13.5 9.5v5 M16.5 9.5v5",
    deployment: "M8 4h12v12H8z M4 8v12h12",
    replicaset: "M9 3.5h11.5V15H9z M6 6.5V18h11.5 M3 9.5V21h11.5",
    service: "M3.5 12a1.5 1.5 0 1 0 3 0a1.5 1.5 0 0 0-3 0z M6.5 12H11 M11 12l4-5.5h5 M11 12h9 M11 12l4 5.5h5",
    ingress: "M13 4h7v16h-7 M3 12h11 M10.5 8.5L14 12l-3.5 3.5",
    lb: "M7 14a4 4 0 0 1-.5-8A6 6 0 0 1 18 5.5a4.3 4.3 0 0 1-.5 8.5z M8 17v4 M12 17v4 M16 17v4",
    volume: "M4 14h16v6H4z M4 14l3-9h10l3 9 M16.5 17h1 M7.5 17h4",
    secret: "M6 11h12v9H6z M8.5 11V7.5a3.5 3.5 0 0 1 7 0V11 M12 14.5v2.5",
    configmap: "M7 3h7l4 4v14H7z M14 3v4h4 M10 12h5 M10 16h5",
    image: "M12 3l9 5l-9 5l-9-5z M3 12.5l9 5l9-5 M3 17l9 5l9-5",
    registry: "M4 5h16v4H4z M4 10h16v4H4z M4 15h16v4H4z M7 7h1 M7 12h1 M7 17h1",
    dns: "M11 4a7 7 0 1 0 0 14a7 7 0 0 0 0-14z M16 16l5 5 M8 11h6",
    /* general */
    client: "M5 5h14v10H5z M2.5 18.5h19 M9 9h6",
    user: "M12 12a4 4 0 1 0 0-8a4 4 0 0 0 0 8z M4.5 20.5c0-4 3.4-6 7.5-6s7.5 2 7.5 6",
    server: "M4 4.5h16v6H4z M4 13.5h16v6H4z M7.5 7.5h1 M7.5 16.5h1 M12 7.5h5 M12 16.5h5",
    queue: "M4 6h16 M4 12h16 M4 18h10",
    proxy: "M3.5 9h14 M14 5.5L17.5 9L14 12.5 M20.5 15h-14 M10 11.5L6.5 15l3.5 3.5",
    shield: "M12 3l8 3v6c0 4.5-3.4 7.7-8 9c-4.6-1.3-8-4.5-8-9V6z M8.5 12l2.5 2.5l4.5-5",
    db: "M5 6c0-1.7 3.1-3 7-3s7 1.3 7 3v12c0 1.7-3.1 3-7 3s-7-1.3-7-3z M5 6c0 1.7 3.1 3 7 3s7-1.3 7-3 M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3",
    doc: "M7 3h7l4 4v14H7z M14 3v4h4 M10 12h5 M10 16h5",
    tool: "M14.5 4.5a4.5 4.5 0 0 0-4.2 6.2L4 17v3h3l6.3-6.3a4.5 4.5 0 0 0 6.2-4.2l-2.8 2.8l-2.6-.7l-.7-2.6l2.8-2.8a4.5 4.5 0 0 0-1.7-.7z",
    search: "M11 4a7 7 0 1 0 0 14a7 7 0 0 0 0-14z M16 16l5 5",
    loop: "M4.5 11a7.5 7.5 0 0 1 13-4l2 2 M19.5 4v5h-5 M19.5 13a7.5 7.5 0 0 1-13 4l-2-2 M4.5 20v-5h5",
    memory: "M3.5 8h17v8h-17z M7.5 8v8 M12 8v8 M16.5 8v8 M6 16v3 M18 16v3",
    clock: "M12 4a8 8 0 1 0 0 16a8 8 0 0 0 0-16z M12 8v4l3 2",
    table: "M4 5h16v14H4z M4 10h16 M4 15h16 M10 5v14",
    target: "M12 4a8 8 0 1 0 0 16a8 8 0 0 0 0-16z M12 9a3 3 0 1 0 0 6a3 3 0 0 0 0-6z",
    knobs: "M5 7h14 M5 12h14 M5 17h14 M9 5v4 M15 10v4 M8 15v4",
    cloud: "M7 18a4 4 0 0 1-.5-8A6 6 0 0 1 18 9.5a4.3 4.3 0 0 1-.5 8.5z",
    text: "M5 6h14 M5 10h14 M5 14h14 M5 18h8",
    bolt: "M13 3L5 13.5h6L10 21l8-10.5h-6z",
  };

  const SCENE_TAGS = { step: "Step", technique: "Technique", problem: "Problem", fix: "Fix", idea: "Key idea" };

  const SCENES = {};                                      /* every scene on the page, by its id: for deep links and K8sLab.scene.open */
  const sceneLink = (hash) => { const m = /^#?(.+)-(\d+)$/.exec(hash || ""), api = m && SCENES[m[1]]; return api ? { api, step: Number(m[2]) } : null; };
  let sceneLinksWatched = false;
  /* <a href="#<id>-<n>"> anywhere on the page opens step n. A new hash is handled by the scene's own hashchange listener; this is for
     the link whose hash is already in the address bar (no hashchange fires then, so a second click would do nothing) */
  function watchSceneLinks() {
    if (sceneLinksWatched || typeof document === "undefined") return;
    sceneLinksWatched = true;
    document.addEventListener("click", (event) => {
      if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target && event.target.closest ? event.target.closest("a[href]") : null;
      const frame = link && link.target && link.target.baseVal !== undefined ? link.target.baseVal : link && link.target;
      if (!link || (frame && frame !== "_self")) return;
      const raw = link.href && link.href.baseVal !== undefined ? link.href.baseVal : link.href;      /* an <a> inside an SVG: href is an object */
      let href = String(raw || ""); try { href = new URL(href, location.href).href; } catch (error) { /* keep it as written */ }
      const cut = href.indexOf("#");
      if (cut < 0 || href.slice(0, cut) !== location.href.split("#")[0] || href.slice(cut) !== location.hash) return;
      const hit = sceneLink(href.slice(cut));
      if (hit) { event.preventDefault(); hit.api.open(hit.step); }
    });
  }

  function scene(container, spec) {
    const steps = spec.steps || [], nodes = spec.nodes || [], wires = spec.wires || [], packetKinds = spec.packets || {}, metricDefs = spec.metrics || [];
    const sid = spec.id || container.id || "scene";
    const nodeById = Object.fromEntries(nodes.map((n) => [n.id, n])), wireById = Object.fromEntries(wires.map((w) => [w.id, w]));
    /* group frames: a labeled frame behind its member nodes (members: node ids and / or ids of other groups = nested frames) */
    const groups = (spec.groups || []).filter((g) => g && g.id), groupById = Object.fromEntries(groups.map((g) => [g.id, g]));
    const groupWalk = (g, pick, seen = new Set()) => { if (seen.has(g.id)) return []; seen.add(g.id); return (g.members || []).flatMap((m) => (groupById[m] ? [...pick(groupById[m], true), ...groupWalk(groupById[m], pick, seen)] : pick(m, false))); };
    const groupLeaves = Object.fromEntries(groups.map((g) => [g.id, [...new Set(groupWalk(g, (m, isGroup) => (!isGroup && nodeById[m] ? [m] : [])))]]));   /* its nodes, also those of nested frames */
    const groupInner = Object.fromEntries(groups.map((g) => [g.id, new Set(groupWalk(g, (m, isGroup) => (isGroup ? [m.id] : [])))]));                    /* the frames nested in it */
    const groupDepth = Object.fromEntries(groups.map((g) => [g.id, groups.filter((o) => groupInner[o.id].has(g.id)).length]));                            /* 0 = outermost */
    const framesOf = Object.fromEntries(nodes.map((n) => [n.id, groups.filter((g) => groupLeaves[g.id].includes(n.id)).map((g) => g.id)]));
    const FRAME = { pad: 10, head: 21, colPad: 5, colHead: 20, colInset: 5, char: 7.2, line: 13 };   /* wide: padding + the label strip on top; phone column: the same, smaller */
    const wide = { w: 620, h: 400, ...spec.size };
    const columnOpt = spec.narrow === "column" ? {} : spec.narrow && spec.narrow.layout === "column" ? spec.narrow : null;   /* the automatic phone layout */
    const query = (text) => (typeof matchMedia !== "undefined" ? matchMedia(text) : null);
    const media = spec.narrow ? query(`(max-width: ${spec.narrowBelow || 600}px)`) : null, phone = query("(max-width: 600px)");
    const color = (kind) => `var(--${kind || "plumbing"})`;
    const TW = 38, TH = 20, DEPTH = 22, HALF = TH + DEPTH / 2;       /* tile: half width, half height of its top face, depth; HALF = center → bottom */
    const attr = (value) => String(Math.round((Number(value) || 0) * 10) / 10);   /* a number for an SVG attribute: plain ASCII minus, never NaN */
    const textW = (text, px) => String(text).length * px * 0.61;     /* width of monospace text, without measuring the DOM */
    let narrow = Boolean(media && media.matches), index = -1, playing = true, clock = 0, since = 0, last = null, frame = 0;
    let parts = { nodes: {}, wires: {} }, flows = [], cycle = 0, shown = {}, wasOff = {}, view = { x: 0, y: 0, w: wide.w, h: wide.h }, stopCount = () => {};

    /* ── the fixed HTML around the picture ── */
    container.classList.add("scene");
    if (!spec.narrow) container.classList.add("sc-scroll");
    if (spec.stableHeight === false) container.classList.add("sc-loose");
    if (spec.stableHeight === "always") container.classList.add("sc-fixed");
    const anyDetail = steps.some((s) => s.detail);
    const marks = { "+": "add", "~": "change", "-": "gone", "−": "gone", "!": "bad" };
    const tagOf = (step) => (SCENE_TAGS[step.tag] ? step.tag : "step");
    /* every step's card and detail are in the page from the start, stacked in one grid cell: the cell is as tall as the tallest one,
       so nothing below the scene moves when the step changes (spec.stableHeight: false = only the current one takes room) */
    const cardHtml = (step, i) => {
      const tag = tagOf(step), body = [].concat(step.body || []), tip = typeof step.tip === "string" ? { html: step.tip } : step.tip;
      return `<div class="sc-card-in" aria-hidden="true"><div class="sc-card-top"><span class="sc-tag ${tag}">${SCENE_TAGS[tag]}</span><span class="sc-count">Step ${i + 1} / ${steps.length}</span></div>
        <h4>${step.title || step.name || ""}</h4>${body.map((p) => `<p>${p}</p>`).join("")}
        ${tip ? `<div class="sc-tip"><small>${tip.label || (tag === "idea" ? "Key idea" : "Good to know")}</small>${tip.html}</div>` : ""}
        ${step.changes && step.changes.length ? `<div class="sc-changes"><small>What changed</small><ul>${step.changes.map(([mark, html]) => `<li class="${marks[mark] || "change"}"><i>${mark === "-" ? "−" : esc(mark)}</i><span>${html}</span></li>`).join("")}</ul></div>` : ""}</div>`;
    };
    /* a metric's color is what the number IS (workload, actual …). Red is never a tile's own color: it comes from a step's tone: "fail" */
    const metricKind = (m) => (m.kind && m.kind !== "fail" ? m.kind : "plumbing");
    /* tile labels are uppercased by CSS. Greek letters keep their case (τ must not become Τ, η not Η): they get their own span */
    const keepCase = (html) => String(html === undefined ? "" : html).replace(/(<[^>]*>|&[#\w]+;)|([\u0370-\u03ff\u1f00-\u1fff]+)/g, (all, skip, greek) => skip || `<span class="sc-asis">${greek}</span>`);
    const plainLength = (html) => Math.max(1, [...String(html === undefined ? "" : html).replace(/<[^>]*>/g, "").replace(/&[#\w]+;/g, "x")].length);   /* characters you see */
    container.innerHTML = `
      <div class="sc-metrics">${metricDefs.map((m) => `<div class="sc-metric${metricKind(m) === "plumbing" ? " plain" : ""}" data-m="${esc(m.id)}" style="--c: ${color(metricKind(m))}; --ln: ${plainLength(m.label)}"><small>${keepCase(m.label)}</small><b><span>–</span></b></div>`).join("")}</div>
      <div class="sc-stage"><svg class="sc-svg" role="img" aria-label="${esc(spec.label || "System diagram")}"></svg></div>
      <div class="sc-under">
        <div class="sc-legend">${Object.values(packetKinds).map((p) => `<span style="--c: ${color(p.kind)}"><i class="dot"></i>${p.label}</span>`).join("")}${(spec.legend || []).map((l) => `<span style="--c: ${color(l.kind)}"><i class="${l.shape || "square"}"></i>${l.label}</span>`).join("")}</div>
        <div class="btn-row sc-ctl"><button data-act="replay">↻ Replay</button><button data-act="pause">❚❚ Pause</button><button data-act="reset">↺ Reset</button></div>
      </div>
      ${anyDetail ? `<div class="sc-detail">${spec.detailTitle ? `<small>${spec.detailTitle}</small>` : ""}<div class="sc-detail-body ${esc(spec.detailClass || "")}${spec.detailWrap ? " sc-wrap" : ""}">${steps.map((s) => `<div class="sc-detail-in" aria-hidden="true">${s.detail || ""}</div>`).join("")}</div></div>` : ""}
      <div class="sc-rail">${steps.map((s, i) => `<button class="sc-dot${s.tag === "problem" ? " problem" : ""}" data-go="${i}" title="${esc(s.name || `Step ${i + 1}`)}"><i>${i + 1}</i><span>${s.name || ""}</span></button>`).join("")}</div>
      <div class="sc-side">
        <div class="sc-nav"><button data-act="back">◀ Back</button><button class="primary" data-act="next"></button></div>
        <div class="sc-card">${steps.map(cardHtml).join("")}</div>
      </div>`;
    const q = (selector) => container.querySelector(selector);
    const root = q(".sc-svg"), card = q(".sc-card"), rail = q(".sc-rail"), pauseButton = q('[data-act="pause"]'), backButton = q('[data-act="back"]'), nextButton = q('[data-act="next"]');
    const dots = [...container.querySelectorAll(".sc-dot")], cardLayers = [...container.querySelectorAll(".sc-card-in")], detailLayers = [...container.querySelectorAll(".sc-detail-in")];

    /* the rail wraps into rows of equal length: at most 12 dots in a row, 10 on a phone (so a dot stays ≥ 28px wide at 390px) */
    function layRail() {
      const most = phone && phone.matches ? 10 : 12, rows = Math.max(1, Math.ceil(steps.length / most)), cols = Math.max(1, Math.ceil(steps.length / rows));
      rail.style.setProperty("--cols", cols);
      rail.classList.toggle("rows", rows > 1);
      dots.forEach((dot, i) => { dot.classList.toggle("row-start", i % cols === 0); dot.classList.toggle("row-end", i % cols === cols - 1 || i === dots.length - 1); });
    }

    /* ── geometry: everything is computed from the spec ── */
    const opt = (n, key) => (narrow && (n.narrow || columnOpt) ? (n.narrow || {})[key] : n[key]);   /* labelAt, badgeAt …: the phone layout never reuses the wide ones */
    const flat = (n) => n.shape === "flat";
    /* narrow: "column" = the nodes in spec order in one column. A wire between neighbors is a straight line; a wire that skips nodes
       takes a lane on the left (short detours inside, long ones outside); the column moves right to make room for the lanes. */
    /* collapse (column option, or one node's narrow: { collapse: true }): a hidden node gives up its slot and the nodes after it move up.
       So there is one column layout per set of collapsed nodes ("a|b" = the key) */
    const collapses = (n) => Boolean(columnOpt && (columnOpt.collapse || (n.narrow && n.narrow.collapse)));
    const anyCollapse = nodes.some(collapses);
    const goneKey = (state) => (anyCollapse && state ? nodes.filter((n) => collapses(n) && nodeOff(state, n.id)).map((n) => n.id).join("|") : "");
    const direct = (w) => Boolean(w.narrow && (w.narrow.via || w.narrow.straight));   /* the wire is not routed by the column: one line, or its own via */
    function layColumn(gone) {
      const gap = Number(columnOpt.gap) || 104, top = Number(columnOpt.top) || 48, order = {}, lane = {}, shift = {}, pos = {}, pairs = {}, detours = [];
      const auto = (n) => !(n.narrow && n.narrow.x !== undefined && n.narrow.y !== undefined);
      let slot = 0;
      for (const n of nodes) { if (gone.has(n.id)) order[n.id] = Math.max(0, slot - 1); else { order[n.id] = slot; slot += 1; } }
      for (const w of wires) {
        const a = nodeById[w.from], b = nodeById[w.to];
        if (!a || !b || !auto(a) || !auto(b) || direct(w) || w.from === w.to || gone.has(w.from) || gone.has(w.to)) continue;
        const lo = Math.min(order[w.from], order[w.to]), hi = Math.max(order[w.from], order[w.to]);
        if (hi - lo > 1) detours.push({ id: w.id, lo, hi }); else (pairs[lo] = pairs[lo] || []).push(w.id);
      }
      detours.sort((a, b) => (a.hi - a.lo) - (b.hi - b.lo));
      let lanes = 0;
      for (const d of detours) {
        let k = 0;
        while (detours.some((o) => lane[o.id] === k && o.lo <= d.hi && d.lo <= o.hi)) k += 1;
        lane[d.id] = k; lanes = Math.max(lanes, k + 1);
      }
      for (const ids of Object.values(pairs)) ids.forEach((id, i) => { shift[id] = (i - (ids.length - 1) / 2) * 16; });   /* two wires between the same neighbors: side by side */
      const x = Math.max(Number(columnOpt.x) || 60, lanes ? 62 + 12 * (lanes - 1) : 0);
      /* a slot is `gap` tall, or taller when the node's own stack (badge, gauge, queue: stackDepth) would reach the next node's label */
      /* group frames (bands in this layout): where a band starts or ends between two nodes, the slot also holds the band's edge and label strip */
      const here = nodes.filter((n) => !gone.has(n.id));
      const bandRoom = (above, below) => {
        const a = above ? framesOf[above.id] : [], b = below ? framesOf[below.id] : [];
        const ends = a.filter((id) => !b.includes(id)).length, starts = b.filter((id) => !a.includes(id)).length;
        return ends || starts ? { ends, starts, room: ends * FRAME.colPad + (above ? 6 : 0) + starts * (FRAME.colPad + FRAME.colHead) } : null;
      };
      const first = groups.length ? bandRoom(null, here[0]) : null;
      const slotY = [top + (first ? first.room : 0)];
      here.forEach((n, i) => {
        const k = order[n.id], depth = auto(n) ? stackDepth(n) : 0, band = groups.length && here[i + 1] ? bandRoom(n, here[i + 1]) : null;
        let need = auto(n) ? depth + 24 : 0;
        if (band) need = Math.max(need, Math.max(40, depth + 4) + band.room + 36);      /* 40 = tile bottom, 36 = the next tile's top */
        slotY[k + 1] = slotY[k] + Math.max(gap, Math.ceil(need));
      });
      nodes.forEach((n) => { pos[n.id] = [x, slotY[order[n.id]]]; });
      /* near(id, dir): the height of the gap next to that node (dir -1 = the one above it, 1 = below) */
      const near = (id, dir) => { const k = order[id], other = slotY[k + (dir < 0 ? 0 : 1)], self = slotY[k + (dir < 0 ? -1 : 0)]; return other === undefined || self === undefined ? gap : other - self; };
      return { pos, lane, lanes, shift, auto, gap, near, x, laneX: (k) => x - 54 - 12 * k };
    }
    /* column layout: how far below its center a node's stack reaches, over all steps (label right of the tile, then badge, gauge, queue).
       The same numbers as in draw(). Parts with their own narrow: { badgeAt / barAt / queueAt } are placed by hand and not counted */
    function stackDepth(n) {
      const own = n.narrow || {}, side = own.labelAt || "right";
      if (side !== "right" && side !== "left") return 0;
      const mine = states.map((s) => s.nodes[n.id] || {});
      let y = n.sub ? 21 : 15, depth = y - 8;
      if (!own.badgeAt) { if (mine.some((s) => s.badge)) depth = Math.max(depth, y + 17); y += 22; }
      if (n.bar && !own.barAt) { depth = Math.max(depth, y + 28); y += 36; }
      if (n.queue && !own.queueAt) {
        const Q = { cols: n.queue.cols || 8, rows: n.queue.rows || 2 };
        for (const s of mine) { const v = queueView(Q, s); if (v.count) depth = Math.max(depth, y + v.lines * 11 + (v.note ? 16 : 0)); }
      }
      return depth;
    }
    const columns = {};
    const columnOf = (key) => { if (!columnOpt) return null; if (!columns[key]) columns[key] = layColumn(new Set(key ? key.split("|") : [])); return columns[key]; };
    let column = null, builtKey = "", unionBox = null;
    const inColumn = (n) => Boolean(narrow && column && column.auto(n));
    const at = (n) => { if (inColumn(n)) return column.pos[n.id]; const p = (narrow && n.narrow) || n; return [Number(p.x) || 0, Number(p.y) || 0]; };
    function loopPoints(n, side, tight) {                            /* a self-loop: a bracket that leaves the tile and comes back to it */
      const [x, y] = at(n), d = flat(n) ? 8 : DEPTH, e = d / 2 + 10.4, sign = side === "left" || side === "above" ? -1 : 1;
      /* tight (column layout): the bracket keeps to the tile's left half, clear of the wire that leaves the tile's middle for the next node */
      const xa = tight ? 36 : 34, xb = tight ? 17 : 6, back = tight ? 14 : 20;
      if (side === "below" || side === "above") return [[x - xa, y + sign * (d / 2 + 5)], [x - xa, y + sign * (d / 2 + 36)], [x - xb, y + sign * (d / 2 + 36)], [x - xb, y + sign * (d / 2 + back)]];
      return [[x + sign * 24, y - e], [x + sign * 56, y - e], [x + sign * 56, y + e], [x + sign * 24, y + e]];
    }
    /* where a wire meets a frame: the point of the frame's edge nearest to `p`, clear of the rounded corners and of the label tab */
    function frameEdge(r, p) {
      const m = 14, dx = Math.max(r.x0 - p[0], p[0] - r.x1, 0), dy = Math.max(r.y0 - p[1], p[1] - r.y1, 0);
      const inX = clamp(p[0], Math.min(r.x0 + m, r.x1), Math.max(r.x1 - m, r.x0)), inY = clamp(p[1], Math.min(r.y0 + m, r.y1), Math.max(r.y1 - m, r.y0));
      if (!dx && !dy) {                                              /* p is inside the frame: go to the nearest edge */
        const gaps = [[p[0] - r.x0, [r.x0, inY]], [r.x1 - p[0], [r.x1, inY]], [p[1] - r.y0, [inX, r.y0]], [r.y1 - p[1], [inX, r.y1]]];
        return gaps.sort((a, b) => a[0] - b[0])[0][1];
      }
      if (dx >= dy) return [p[0] < r.x0 ? r.x0 : r.x1, inY];
      const top = p[1] < r.y0, onTabEdge = r.tabW && (r.tabBottom ? !top : top);
      let x = inX;
      if (onTabEdge) {                                               /* not into the label: next to it */
        const t0 = r.tabRight ? r.x1 - 5 - r.tabW : r.x0 + 5, t1 = t0 + r.tabW;
        if (x > t0 - 8 && x < t1 + 8) x = r.tabRight ? (t0 - 10 >= r.x0 + m ? t0 - 10 : x) : (t1 + 10 <= r.x1 - m ? t1 + 10 : x);
      }
      return [x, top ? r.y0 : r.y1];
    }
    function wirePoints(w, frames) {
      const from = nodeById[w.from], to = nodeById[w.to], own = (narrow && w.narrow) || {};
      if (!from || !to) {                                            /* one end is a group frame (to: "<group id>"): the wire stops at the frame's edge */
        const ra = from ? null : frames && frames[w.from], rb = to ? null : frames && frames[w.to];
        if ((!from && !ra) || (!to && !rb)) return [];
        const mid = (r) => [(r.x0 + r.x1) / 2, (r.y0 + r.y1) / 2], bends = ((narrow ? own.via : w.via) || []).map((p) => [p[0], p[1]]);
        const pts = [from ? at(from) : mid(ra), ...bends, to ? at(to) : mid(rb)];
        const tileEdge = (p, toward) => { const dx = toward[0] - p[0], dy = toward[1] - p[1], len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len, t = Math.min(len * 0.45, 1 / Math.hypot(ux / (TW + 7), uy / (HALF + 4))); return [p[0] + ux * t, p[1] + uy * t]; };
        /* a frame end looks at the point before it (the other end, or the last bend); two frames: each at the other's nearest point */
        const last = pts.length - 1;
        if (!from) pts[0] = frameEdge(ra, last === 1 && !to ? frameEdge(rb, mid(ra)) : pts[1]);
        if (!to) pts[last] = frameEdge(rb, pts[last - 1]);
        if (from) pts[0] = tileEdge(pts[0], pts[1]);
        if (to) pts[last] = tileEdge(pts[last], pts[last - 1]);
        return pts;
      }
      const columned = inColumn(from) && inColumn(to) && !(narrow && direct(w));
      const via = (narrow ? own.via : w.via) || [];
      if (w.from === w.to && !via.length) return loopPoints(from, (narrow ? own.loop || (columned ? "below" : w.loop) : w.loop) || "right", columned);
      if (columned && column.lane[w.id] !== undefined) {             /* a detour: out of the tile's left corner, along its lane, back in */
        const k = column.lane[w.id], lx = column.laneX(k), dy = clamp((k - (column.lanes - 1) / 2) * 6, -6, 6), a = at(from), b = at(to);
        return [[a[0] - TW - 4, a[1] + dy], [lx, a[1] + dy], [lx, b[1] + dy], [b[0] - TW - 4, b[1] + dy]];
      }
      const pts = [at(from), ...via.map((p) => [p[0], p[1]]), at(to)];
      if (pts.length < 3 && w.from === w.to) return [];
      const trim = (p, toward) => {                                  /* stop at the edge of the tile, not at its center */
        const dx = toward[0] - p[0], dy = toward[1] - p[1], len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len;
        const t = Math.min(len * 0.45, 1 / Math.hypot(ux / (TW + 7), uy / (HALF + 4)));
        return [p[0] + ux * t, p[1] + uy * t];
      };
      const first = trim(pts[0], pts[1]), end = trim(pts[pts.length - 1], pts[pts.length - 2]);
      pts[0] = first; pts[pts.length - 1] = end;
      const dx = columned ? column.shift[w.id] || 0 : 0;
      return dx ? pts.map((p) => [p[0] + dx, p[1]]) : pts;
    }
    const alongPoints = (pts, share) => {                            /* the point at share (0 … 1) of a polyline's length */
      let total = 0; const lens = [];
      for (let i = 1; i < pts.length; i += 1) { lens.push(Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); total += lens[i - 1]; }
      let left = clamp(share, 0, 1) * total;
      for (let i = 0; i < lens.length; i += 1) {
        if (left <= lens[i] || i === lens.length - 1) { const t = lens[i] ? clamp(left / lens[i], 0, 1) : 0; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t]; }
        left -= lens[i];
      }
      return pts[0] || [0, 0];
    };
    function pill(parent, cls) {                                     /* a rounded label: { g, set(text, x, y, anchor) } */
      const g = svg("g", { class: cls }, parent), rect = svg("rect", { rx: 9, height: 18, y: -9 }, g), text = svg("text", { "text-anchor": "middle", y: 4 }, g);
      return { g, set(label, x, y, anchor = "middle") {
        const w = textW(label, 11) + 14, shift = anchor === "start" ? w / 2 : anchor === "end" ? -w / 2 : 0;
        const cx = clamp(x + shift, view.x + w / 2 + 2, Math.max(view.x + w / 2 + 2, view.x + view.w - w / 2 - 2));   /* always inside the picture */
        text.textContent = label; rect.setAttribute("width", attr(w)); rect.setAttribute("x", attr(-w / 2));
        g.setAttribute("transform", `translate(${attr(cx)} ${attr(y)})`);
      } };
    }
    const size = () => (narrow ? { w: 330, h: columnOpt ? 0 : 500, ...(typeof spec.narrow === "object" ? spec.narrow : {}) } : wide);

    /* ── one step's state = the spec's base state with the step's own state on top ── */
    const overlay = (a = {}, b = {}) => { const out = {}; for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) out[key] = { ...a[key], ...b[key] }; return out; };
    function stateOf(step) {
      const base = spec.state || {}, own = (step && step.state) || {};
      return { focus: own.focus || base.focus || null, flows: own.flows || base.flows || [], cycle: own.cycle === undefined ? base.cycle : own.cycle, nodes: overlay(base.nodes, own.nodes), wires: overlay(base.wires, own.wires), groups: overlay(base.groups, own.groups) };
    }
    const states = steps.map(stateOf);
    const flowWires = (flow) => (flow.path || (flow.wire ? [flow.wire] : [])).map((id) => ({ id: String(id).replace(/^-/, ""), back: String(id)[0] === "-" }));
    const nodeOff = (state, id) => Boolean((state.nodes[id] || {}).hidden);
    const endOff = (state, id) => (nodeById[id] ? nodeOff(state, id) : groupById[id] ? groupOff(state, groupById[id]) : false);
    const wireOff = (state, w) => Boolean((state.wires[w.id] || {}).hidden) || endOff(state, w.from) || endOff(state, w.to);   /* a wire needs both its ends (a node, or a group frame) */
    const LABEL_SIDES = { above: { off: [0, -14], anchor: "middle" }, below: { off: [0, 16], anchor: "middle" }, right: { off: [10, 0], anchor: "start" }, left: { off: [-10, 0], anchor: "end" } };
    /* a frame is hidden when the step says so, or by itself when every node in it is hidden */
    const groupOff = (state, g) => { const own = (state.groups[g.id] || {}).hidden; return own === undefined ? groupLeaves[g.id].length > 0 && groupLeaves[g.id].every((id) => nodeOff(state, id)) : Boolean(own); };
    const warned = new Set(), warn = (text) => { if (!warned.has(text) && typeof console !== "undefined") { warned.add(text); console.warn(`K8sLab.scene "${sid}": ${text}`); } };

    /* ── draw the fixed picture (again when the layout switches between wide and narrow) ── */
    function draw(key) {
      const { w: W, h: H } = size();
      column = columnOf(narrow ? key : ""); builtKey = key;
      view = { x: 0, y: 0, w: W, h: H || 100 };
      root.innerHTML = "";
      const floorId = `sc-floor-${sid}`;
      const defs = svg("defs", {}, root), pattern = svg("pattern", { id: floorId, width: 44, height: 24, patternUnits: "userSpaceOnUse" }, defs);
      svg("path", { d: "M0 12L22 0L44 12L22 24Z", class: "sc-floor" }, pattern);
      const floor = svg("rect", { fill: `url(#${floorId})` }, root);
      const groupLayer = svg("g", { class: "sc-groups" }, root);
      const wireLayer = svg("g", { class: "sc-wires" }, root), packetLayer = svg("g", { class: "sc-packets" }, root);
      const tabLayer = svg("g", { class: "sc-tabs" }, root);                      /* frame labels: above the wires, so a wire never strikes one through */
      const nodeLayer = svg("g", { class: "sc-nodes" }, root), labelLayer = svg("g", { class: "sc-labels" }, root);
      const wireLabelLayer = svg("g", { class: "sc-wire-labels" }, root);         /* on top: a wire's label is never half hidden behind a badge, gauge or queue */
      parts = { nodes: {}, wires: {}, groups: {}, packetLayer, floor, markLayer: wireLabelLayer };
      const extent = {};                                             /* per node: the box of its tile, texts, badge, gauge and queue over all steps (for group frames) */
      /* everything that is drawn reports its box here; the viewBox then grows to hold it all, so nothing can be cut off at an edge */
      const box = { x0: 0, y0: 0, x1: W, y1: H };
      const grow = (xa, ya, xb, yb) => { box.x0 = Math.min(box.x0, xa); box.y0 = Math.min(box.y0, ya); box.x1 = Math.max(box.x1, xb); box.y1 = Math.max(box.y1, yb); };
      const growText = (x, y, width, anchor) => { const left = anchor === "start" ? x : anchor === "end" ? x - width : x - width / 2; grow(left, y - 12, left + width, y + 5); };

      const isEnd = (id) => Boolean(nodeById[id] || groupById[id]);
      const drawWires = (frames) => { for (const w of wires) {
        if (!isEnd(w.from) || !isEnd(w.to)) continue;
        const pts = wirePoints(w, frames);
        if (pts.length < 2) continue;
        const g = svg("g", { class: `sc-wire${w.dashed ? " dashed" : ""}` }, wireLayer);
        svg("polyline", { points: pts.map((p) => `${attr(p[0])},${attr(p[1])}`).join(" ") }, g);
        const head = (tip, before) => { const a = Math.atan2(tip[1] - before[1], tip[0] - before[0]) * 180 / Math.PI; svg("path", { d: "M0 0L-9 -4.5L-9 4.5Z", class: "sc-head", transform: `translate(${attr(tip[0])} ${attr(tip[1])}) rotate(${attr(a)})` }, g); };
        if (w.arrow !== false) head(pts[pts.length - 1], pts[pts.length - 2]);
        if (w.both) head(pts[0], pts[1]);
        for (const p of pts) grow(p[0] - 7, p[1] - 7, p[0] + 7, p[1] + 7);
        const label = pill(wireLabelLayer, "sc-wire-label"), where = narrow ? w.narrow || {} : w, side = LABEL_SIDES[where.labelSide];
        const placed = where.labelAt !== undefined || where.labelOffset || where.labelAnchor || side;
        const part = { g, pts, label, anchor: where.labelAnchor || (side ? side.anchor : narrow && !where.labelOffset ? "start" : "middle"), mid: alongPoints(pts, where.labelAt === undefined ? 0.5 : where.labelAt) };
        if (!placed && nodeById[w.from] && nodeById[w.to] && inColumn(nodeById[w.from]) && inColumn(nodeById[w.to]) && w.from !== w.to && !direct(w)) {
          /* column layout: a neighbor wire's label sits right of it, in the middle of the gap. A detour's label sits on its lane, in the gap
             next to its target and close to that tile; a neighbor label in the same gap then moves away a little (paintState) */
          const a = at(nodeById[w.from]), b = at(nodeById[w.to]), dir = a[1] < b[1] ? -1 : 1, detour = column.lane[w.id] !== undefined;
          const room = column.near(w.to, dir);
          part.slot = Math.round(b[1] + dir * room / 2); part.detour = detour; part.away = dir * 10;
          part.labelX = detour ? column.laneX(column.lane[w.id]) - 5 : column.x + 8 + Math.max(0, column.shift[w.id] || 0);
          part.labelY = b[1] + dir * (detour ? room / 2 - 11 : room / 2);
        } else {
          const mid = part.mid, off = where.labelOffset || (side ? side.off : narrow ? [8, 0] : [0, -14]);
          part.labelX = mid[0] + off[0]; part.labelY = mid[1] + off[1];
        }
        if (states.some((s) => (s.wires[w.id] || {}).label)) grow(part.labelX, part.labelY - 21, part.labelX, part.labelY + 21);
        parts.wires[w.id] = part;
      } };

      for (const n of nodes) {
        const [x, y] = at(n), d = flat(n) ? 8 : DEPTH, top = -d / 2, bottom = TH + d / 2;
        const g = svg("g", { class: "sc-node", transform: `translate(${attr(x)} ${attr(y)})` }, nodeLayer), inner = svg("g", { class: "sc-node-in" }, g);
        svg("ellipse", { class: "sc-glow", cx: 0, cy: bottom - TH + 3, rx: TW + 6, ry: TH + 3 }, inner);
        if (n.shape === "cylinder") {
          svg("path", { class: "sc-face left", d: `M-30 ${top}V${bottom - 12}A30 12 0 0 0 30 ${bottom - 12}V${top}Z` }, inner);
          svg("ellipse", { class: "sc-face top", cx: 0, cy: top, rx: 30, ry: 12 }, inner);
        } else {
          svg("path", { class: "sc-face left", d: `M${-TW} ${top}L0 ${top + TH}V${bottom}L${-TW} ${bottom - TH}Z` }, inner);
          svg("path", { class: "sc-face right", d: `M${TW} ${top}L0 ${top + TH}V${bottom}L${TW} ${bottom - TH}Z` }, inner);
          svg("path", { class: "sc-face top", d: `M0 ${top - TH}L${TW} ${top}L0 ${top + TH}L${-TW} ${top}Z` }, inner);
        }
        const icon = n.icon && (SCENE_ICONS[n.icon] || (/^M/.test(n.icon) ? n.icon : ""));
        if (icon) svg("path", { class: "sc-icon", d: icon, transform: `translate(-10 ${top - 10}) scale(.833)` }, inner);
        const own = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity }; extent[n.id] = own;
        const reach = (xa, ya, xb, yb) => { own.x0 = Math.min(own.x0, xa); own.y0 = Math.min(own.y0, ya); own.x1 = Math.max(own.x1, xb); own.y1 = Math.max(own.y1, yb); };
        const mark = (xa, ya, xb, yb) => { grow(xa, ya, xb, yb); reach(xa, ya, xb, yb); };
        const markText = (tx, ty, width, anchor) => { growText(tx, ty, width, anchor); const left = anchor === "start" ? tx : anchor === "end" ? tx - width : tx - width / 2; reach(left, ty - 12, left + width, ty + 5); };
        mark(x - TW - 7, y + top - TH - 3, x + TW + 7, y + bottom + 7);

        /* label, sub-label, badge, gauge and queue: stacked on one side of the tile */
        const side = opt(n, "labelAt") || (narrow ? "right" : "below"), sideways = side === "right" || side === "left";
        const anchor = side === "right" ? "start" : side === "left" ? "end" : "middle", lx = side === "right" ? TW + 10 : side === "left" ? -TW - 10 : 0;
        const tg = svg("g", { class: "sc-node-text" }, labelLayer);
        let ly = side === "below" ? bottom + 17 : side === "above" ? top - TH - (n.sub ? 24 : 9) : (n.sub ? -5 : 3);
        const name = svg("text", { class: "sc-name", x: attr(x + lx), y: attr(y + ly), "text-anchor": anchor }, tg); name.textContent = n.label || "";
        const sub = svg("text", { class: "sc-sub", x: attr(x + lx), y: attr(y + ly + 14), "text-anchor": anchor }, tg);
        const mine = states.map((s) => s.nodes[n.id] || {}), longest = (list) => list.reduce((most, text) => Math.max(most, String(text || "").length), 0);
        markText(x + lx, y + ly, longest([n.label, ...mine.map((s) => s.label)]) * 12 * 0.61, anchor);
        const subLength = longest([n.sub, ...mine.map((s) => s.sub)]); if (subLength) markText(x + lx, y + ly + 14, subLength * 6.7, anchor);
        let stackY = side === "above" ? bottom + 12 : ly + (n.sub ? 26 : 12);      /* the next free line under the label (under the tile when the label is above) */
        const stackX = side === "above" ? 0 : lx, stackAnchor = side === "above" ? "middle" : anchor;
        const badge = pill(labelLayer, "sc-badge"), badgeAt = opt(n, "badgeAt");
        const badgePos = badgeAt ? [x + badgeAt[0], y + badgeAt[1], "middle"] : sideways ? [x + lx, y + stackY + 6, anchor] : side === "above" ? [x, y + bottom + 16, "middle"] : [x, y + top - TH - 14, "middle"];
        if (!badgeAt && sideways) stackY += 22; else if (!badgeAt && side === "above") stackY += 24;
        if (mine.some((s) => s.badge)) {
          grow(badgePos[0], badgePos[1] - 11, badgePos[0], badgePos[1] + 11);      /* sideways a pill keeps itself inside (pill.set) */
          const width = textW("x".repeat(longest(mine.map((s) => s.badge))), 11) + 14, bx = badgePos[2] === "start" ? badgePos[0] : badgePos[2] === "end" ? badgePos[0] - width : badgePos[0] - width / 2;
          reach(bx, badgePos[1] - 11, bx + width, badgePos[1] + 11);
        }
        const part = { g, tg, name, sub, badge, badgePos, kind: n.kind, baseLabel: n.label || "", baseSub: n.sub || "" };
        const left = (width) => (stackAnchor === "start" ? stackX : stackAnchor === "end" ? stackX - width : stackX - width / 2);
        if (n.bar) {
          const width = n.bar.w || 96, barAt = opt(n, "barAt"), bx = x + (barAt ? barAt[0] : left(width)), by = y + (barAt ? barAt[1] : stackY);
          const bg = svg("g", { class: "sc-bar", style: `--c: ${color(n.bar.kind || n.kind)}` }, labelLayer);
          svg("rect", { class: "track", x: attr(bx), y: attr(by), width, height: 9, rx: 4.5 }, bg);
          part.barFill = svg("rect", { class: "fill", x: attr(bx), y: attr(by), width: 0, height: 9, rx: 4.5 }, bg);
          part.barText = svg("text", { x: attr(bx), y: attr(by + 23) }, bg); part.barWidth = width; part.barG = bg; part.barX = bx;
          mark(bx - 1, by - 1, bx + width + 1, by + 28);
          reach(bx, by, bx + textW("x".repeat(longest([n.bar.label, ...mine.map((s) => s.barText)])), 11) + 2, by + 28);
          if (!barAt) stackY += 36;
        }
        if (n.queue) {
          const cols = n.queue.cols || 8, rows = n.queue.rows || 2, queueAt = opt(n, "queueAt"), width = cols * 11 - 2;
          const qx = x + (queueAt ? queueAt[0] : left(width)), qy = y + (queueAt ? queueAt[1] : stackY);
          part.queue = { g: svg("g", { class: "sc-queue", style: `--c: ${color(n.queue.kind || n.kind)}` }, labelLayer), x: qx, y: qy, cols, rows };
          for (const s of mine) {
            const view1 = queueView(part.queue, s); if (!view1.count) continue;
            mark(qx, qy, qx + Math.max(Math.min(view1.drawn, cols) * 11, textW(view1.note, 11)), qy + view1.lines * 11 + (view1.note ? 16 : 0));
          }
        }
        parts.nodes[n.id] = part;
      }

      /* group frames. Wide: the padded box of the members (nodes with everything they ever show, and nested frames), plus a label strip on
         top; the label tab sits in that strip, top-left, where no member can be. Phone column: a band over the members' rows, from edge to
         edge (nested bands are inset), label tab top-right (the left side belongs to the wires' lanes) */
      const band = Boolean(narrow && column), goneNow = new Set(key ? key.split("|") : []), frame = {};
      const labelOf = (g) => (narrow && g.narrow && g.narrow.label !== undefined ? g.narrow.label : g.label) || "";
      const labelsOf = (g) => [labelOf(g), ...states.map((s) => groupState(s, g.id).label)].map((text) => String(text || ""));      /* every label this frame ever shows in this layout */
      /* tab: where the label sits. Wide: "left" (default) · "right" · "bottom-left" · "bottom-right" (the label strip is then under the
         members) · "auto" (left, or right when a wire crosses the left place). Phone band: right, or narrow: { tab: "left" } */
      const tabOf = (g) => { const t = String((band ? g.narrow && g.narrow.tab : g.tab) || (band ? "right" : "left")); return { right: /right/.test(t), bottom: !band && /bottom/.test(t), auto: !band && t === "auto" }; };
      const fitShown = (g) => !band && (g.fit || spec.groupFit) === "shown";
      /* the frames' boxes. off = a state: frames with fit: "shown" then only hold the members that state shows (frame = the full boxes) */
      const frameBoxes = (frame, off) => { for (const g of [...groups].sort((a, b) => groupDepth[b.id] - groupDepth[a.id])) {      /* inner frames first: an outer frame holds their boxes */
        const pad = band ? FRAME.colPad : g.pad === undefined ? FRAME.pad : Number(g.pad) || 0, head = band ? FRAME.colHead : FRAME.head, tab = tabOf(g), mine = off && fitShown(g);
        let b = null;
        for (const m of g.members || []) {
          const r = groupById[m] ? (mine && groupOff(off, groupById[m]) ? null : frame[m]) : nodeById[m] && !(band && goneNow.has(m)) && !(mine && nodeOff(off, m)) ? extent[m] : null;
          if (r) b = b ? { x0: Math.min(b.x0, r.x0), y0: Math.min(b.y0, r.y0), x1: Math.max(b.x1, r.x1), y1: Math.max(b.y1, r.y1) } : { ...r };
        }
        if (!b) continue;
        const labels = labelsOf(g), most = labels.reduce((n, text) => Math.max(n, text.length), 0);
        const r = { x0: b.x0 - pad, y0: b.y0 - pad - (tab.bottom ? 0 : head), x1: b.x1 + pad, y1: b.y1 + pad + (tab.bottom ? head : 0), tabRight: tab.right, tabBottom: tab.bottom };
        if (band) { r.x0 = 3 + FRAME.colInset * groupDepth[g.id]; r.x1 = W - 3 - FRAME.colInset * groupDepth[g.id]; }
        else if ((g.labelFit || spec.labelFit) !== "wrap") { const short = most * FRAME.char + 30 - (r.x1 - r.x0); if (short > 0) { r.x0 -= short / 2; r.x1 += short / 2; } }      /* default: never narrower than its label */
        /* labelFit: "wrap" = the label never makes the frame wider than its members: a long one wraps onto a second line (the label strip
           gets taller for it), and what still does not fit ends in "…" (the full text is the frame's <title>). A phone band is as wide as
           the picture and has one line: only a label longer than the band is cut */
        r.chars = Math.max(4, Math.floor((r.x1 - r.x0 - 24) / FRAME.char)); r.lines = band ? 1 : labels.reduce((n, text) => Math.max(n, fitLabel(text, r.chars, 2).lines.length), 1);
        if (tab.bottom) r.y1 += (r.lines - 1) * FRAME.line; else r.y0 -= (r.lines - 1) * FRAME.line;
        r.tabW = most ? Math.min(most, r.chars) * FRAME.char + 14 : 0;
        frame[g.id] = r;
      } return frame; };
      frameBoxes(frame, null);
      for (const r of Object.values(frame)) grow(r.x0 - 2, r.y0 - 2, r.x1 + 2, r.y1 + 2);
      /* tab: "auto": the label moves to the right when a wire (between two nodes) runs through its place on the left, and the right is free */
      const crossesTab = (r, right) => { const x0 = right ? r.x1 - 5 - r.tabW : r.x0 + 5, y0 = r.y0 + 2, x1 = x0 + r.tabW, y1 = r.y0 + 21 + (r.lines - 1) * FRAME.line;
        return wires.some((w) => { if (!nodeById[w.from] || !nodeById[w.to]) return false; const pts = wirePoints(w);
          return pts.some((p, i) => { if (!i) return false; const a = pts[i - 1]; for (let t = 0; t <= 1; t += 0.04) { const x = a[0] + (p[0] - a[0]) * t, y = a[1] + (p[1] - a[1]) * t; if (x > x0 && x < x1 && y > y0 && y < y1) return true; } return false; }); }); };
      for (const g of groups) { const r = frame[g.id]; if (r && tabOf(g).auto && r.tabW && crossesTab(r, false) && !crossesTab(r, true)) r.tabRight = true; }
      drawWires(frame);
      const fitCache = {};
      parts.frameFor = (state, stateKey) => { if (!groups.some(fitShown)) return frame; if (!fitCache[stateKey]) { const boxes = frameBoxes({}, state); for (const id in boxes) { boxes[id].tabRight = frame[id] ? frame[id].tabRight : boxes[id].tabRight; } fitCache[stateKey] = boxes; } return fitCache[stateKey]; };
      for (const g of [...groups].sort((a, b) => groupDepth[a.id] - groupDepth[b.id])) {      /* outer frames first = behind */
        const r = frame[g.id]; if (!r) continue;
        const el1 = svg("g", { class: "sc-group" }, groupLayer), el2 = svg("g", { class: "sc-group sc-group-tab" }, tabLayer);
        const rect = svg("rect", { class: "sc-frame", x: attr(r.x0), y: attr(r.y0), width: attr(r.x1 - r.x0), height: attr(r.y1 - r.y0), rx: band ? 9 : 12 }, el1);
        const tab = svg("rect", { class: "sc-tab", y: attr(r.y0 + 4), height: 15, rx: 5 }, el2), text = svg("text", { y: attr(r.y0 + 15) }, el2);
        parts.groups[g.id] = { g: el1, tg: el2, rect, tab, text, box: r, fit: fitShown(g), base: labelOf(g), kind: g.kind };
        if (!narrow) for (const n of nodes) {                        /* a frame says "this is inside": tell the author when a non-member is drawn in it */
          const [x, y] = at(n);
          if (!groupLeaves[g.id].includes(n.id) && x > r.x0 && x < r.x1 && y > r.y0 && y < r.y1) warn(`node "${n.id}" is drawn inside the frame of group "${g.id}" but is not one of its members`);
        }
      }
      if (band) for (const g of groups) {                            /* a band covers whole rows: its members must be neighbors in the nodes list */
        const rows = nodes.filter((n) => !goneNow.has(n.id)), mine = rows.map((n, i) => (groupLeaves[g.id].includes(n.id) ? i : -1)).filter((i) => i >= 0);
        if (mine.length && mine[mine.length - 1] - mine[0] + 1 !== mine.length) warn(`group "${g.id}": on a phone its members must follow each other in the nodes list (a band covers whole rows)`);
      }
      return box;
    }
    function build(keep) {
      if (!keep) { wasOff = {}; unionBox = null; }
      const key = narrow ? goneKey(states[Math.max(index, 0)]) : "", { w: W, h: H } = size();
      let box = draw(key);
      if (narrow && anyCollapse && spec.stableHeight === "always") {      /* collapsing slots, stableHeight: "always": the picture is as big as its biggest layout, so its box never changes size.
                                                                        Default: as tall as the nodes this step shows (no empty grid under the last one) */
        if (!unionBox) {
          unionBox = { ...box };
          for (const other of new Set(states.map(goneKey))) { if (other === key) continue; const b = draw(other); unionBox = { x0: Math.min(unionBox.x0, b.x0), y0: Math.min(unionBox.y0, b.y0), x1: Math.max(unionBox.x1, b.x1), y1: Math.max(unionBox.y1, b.y1) }; }
          draw(key);
        }
        box = unionBox;
      }
      /* the viewBox: the size you asked for, grown where something would stick out (column layout: as tall as its content) */
      const pad = 6, x0 = Math.floor(box.x0 < 0 ? box.x0 - pad : 0), y0 = Math.floor(box.y0 < 0 ? box.y0 - pad : 0);
      const x1 = Math.ceil(box.x1 > W ? box.x1 + pad : W), y1 = Math.ceil(box.y1 > H ? box.y1 + (H ? pad : 10) : H);
      view = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
      root.setAttribute("viewBox", `${view.x} ${view.y} ${view.w} ${view.h}`);
      root.style.aspectRatio = `${view.w} / ${view.h}`;
      for (const [name, value] of Object.entries({ x: view.x, y: view.y, width: view.w, height: view.h })) parts.floor.setAttribute(name, value);
      root.classList.toggle("sc-col", Boolean(narrow && column));
    }
    /* a frame label on at most `lines` lines of `chars` characters: wrapped at spaces, then cut with "…" */
    function fitLabel(label, chars, lines) {
      const text = String(label || "");
      if (text.length <= chars) return { lines: [text], cut: false };
      const rows = opWrap(text, chars), out = rows.slice(0, lines);
      if (rows.length > lines) out[lines - 1] = rows.slice(lines - 1).join(" ");
      let cut = false;
      return { lines: out.map((row) => { if (row.length <= chars) return row; cut = true; return `${row.slice(0, Math.max(1, chars - 1)).trimEnd()}…`; }), cut };
    }
    /* a step's state of one group / wire; on a phone its narrow: { … } values go on top (a shorter label, no label, a moved label) */
    const groupState = (state, id) => { const own = state.groups[id] || {}; return narrow && own.narrow ? { ...own, ...own.narrow } : own; };
    const wireState = (state, id) => { const own = state.wires[id] || {}; return narrow && own.narrow ? { ...own, ...own.narrow } : own; };
    function queueView(Q, s) {                                       /* how a queue of s.queue items is drawn: squares, "+n" for the rest, a note */
      /* queue: a count, or a list of kinds [{ n: 2, kind: "actual" }, { n: 1, kind: "workload", hollow: true }]: drawn in that order */
      const kinds = Array.isArray(s.queue) ? s.queue.flatMap((part) => Array.from({ length: clamp(Math.round(Number(part && (part.n === undefined ? part.count : part.n)) || 0), 0, 999) }, () => part)) : null;
      const count = kinds ? kinds.length : Math.max(0, Math.round(Number(s.queue) || 0)), room = Q.cols * Q.rows, drawn = Math.min(count, count > room ? room - 1 : room);
      const note = [count > drawn ? `+${count - drawn}` : "", s.queueText || ""].filter(Boolean).join(" · ");
      return { count, drawn, note, kinds, lines: Math.max(1, Math.ceil(drawn / Q.cols)) };
    }
    const restart = (element, cls, on) => { element.classList.remove(cls); if (on) { void element.getBoundingClientRect(); element.classList.add(cls); } };   /* (re)start a CSS animation */

    function paintState(replayed) {
      const state = states[index], before = index > 0 ? states[index - 1] : null;
      const live = new Set(); state.flows.forEach((f) => flowWires(f).forEach((w) => live.add(w.id)));
      /* hidden parts: gone in this step. A part that was hidden in the step shown before (after Replay: in the step before this one) fades in */
      const show = (key, off, elements) => {
        const appear = !off && (wasOff[key] === true || Boolean(replayed && before && (key[0] === "n" ? nodeOff(before, key.slice(2)) : key[0] === "g" ? groupOff(before, groupById[key.slice(2)]) : wireOff(before, wireById[key.slice(2)]))));
        for (const element of elements) { if (!element) continue; element.classList.toggle("off", off); restart(element, "appear", appear); }
        wasOff[key] = off;
      };
      for (const n of nodes) {
        const part = parts.nodes[n.id], s = state.nodes[n.id] || {};
        const lit = !state.focus || state.focus.includes(n.id) || Boolean(s.tone);
        for (const g of [part.g, part.tg]) { g.classList.toggle("dim", !lit); g.classList.toggle("alert", s.tone === "fail"); g.style.setProperty("--c", color(s.tone || part.kind)); }
        part.name.textContent = s.label === undefined ? part.baseLabel : s.label;
        part.sub.textContent = s.sub === undefined ? part.baseSub : s.sub;
        part.badge.g.style.display = s.badge ? "" : "none";
        part.badge.g.style.setProperty("--c", color(s.badgeTone || s.tone || part.kind));
        part.badge.g.classList.toggle("alert", (s.badgeTone || s.tone) === "fail");
        if (s.badge) part.badge.set(s.badge, ...part.badgePos);
        if (part.barFill) {
          const share = clamp(Number(s.bar) || 0, 0, 1);
          part.barFill.setAttribute("width", attr(share * part.barWidth));
          const caption = s.barText === undefined ? (n.bar.label || "") : s.barText;
          part.barText.textContent = caption;
          part.barText.setAttribute("x", attr(Math.max(view.x + 2, Math.min(part.barX, view.x + view.w - textW(caption, 11) - 4))));   /* a long caption stays inside the picture */
          part.barG.classList.toggle("dim", !lit);
        }
        if (part.queue) {
          const Q = part.queue, { drawn, note, lines, kinds } = queueView(Q, s);
          Q.g.innerHTML = ""; Q.g.style.setProperty("--c", color(s.queueKind || n.queue.kind || part.kind));
          for (let i = 0; i < drawn; i += 1) {
            const one = kinds ? kinds[i] : null, square = svg("rect", { x: attr(Q.x + (i % Q.cols) * 11), y: attr(Q.y + Math.floor(i / Q.cols) * 11), width: 9, height: 9, rx: 2, style: `animation-delay: ${Math.min(i, 24) * 25}ms${one && one.kind ? `; --c: ${color(one.kind)}` : ""}` }, Q.g);
            if (one && one.hollow) square.setAttribute("class", "hollow");
          }
          if (note) svg("text", { x: attr(Q.x), y: attr(Q.y + lines * 11 + 12) }, Q.g).textContent = note;
        }
        const all = [part.g, part.tg, part.badge.g, part.barG, part.queue && part.queue.g];
        show(`n:${n.id}`, Boolean(s.hidden), all);
        /* from: "<node id>" = it came from that node's place (a Pod that moves to another worker): it slides in from there */
        const origin = !s.hidden && s.from && nodeById[s.from] ? at(nodeById[s.from]) : null, here = origin ? at(n) : null;
        for (const element of all) { if (!element) continue; if (origin) { element.style.setProperty("--sx", `${attr(origin[0] - here[0])}px`); element.style.setProperty("--sy", `${attr(origin[1] - here[1])}px`); } restart(element, "slide", Boolean(origin)); }
      }
      /* group frames: lit like their nodes (a frame none of whose nodes is in this step's focus is dimmed), red only with tone: "fail" */
      for (const g of groups) {
        const part = parts.groups[g.id], s = groupState(state, g.id);
        if (!part) { wasOff[`g:${g.id}`] = true; continue; }          /* phone, collapsed: none of its rows is in this layout */
        const inFocus = !state.focus || groupLeaves[g.id].some((id) => state.focus.includes(id) || Boolean((state.nodes[id] || {}).tone));
        /* fit: "shown" = the frame is the box around the members this step shows */
        const box = (part.fit && parts.frameFor(state, String(index))[g.id]) || part.box;
        if (part.fit) setAttrs(part.rect, { x: attr(box.x0), y: attr(box.y0), width: attr(box.x1 - box.x0), height: attr(box.y1 - box.y0) });
        const label = s.label === undefined || s.label === null ? part.base : String(s.label), fit = fitLabel(label, box.chars, box.lines);
        const width = fit.lines.reduce((n, row) => Math.max(n, row.length), 0) * FRAME.char + 14, tall = 15 + (fit.lines.length - 1) * FRAME.line;
        const left = box.tabRight ? box.x1 - 5 - width : box.x0 + 5, topY = box.tabBottom ? box.y1 - 4 - tall : box.y0 + 4;
        for (const one of [part.g, part.tg]) {
          one.classList.toggle("dim", s.dim === undefined ? !(inFocus || s.tone || s.lit) : Boolean(s.dim));
          one.classList.toggle("lit", Boolean(s.lit)); one.classList.toggle("alert", s.tone === "fail");
          one.style.setProperty("--c", s.tone || part.kind ? color(s.tone || part.kind) : "var(--text-dim)");
        }
        setAttrs(part.tab, { width: attr(width), height: attr(tall), x: attr(left), y: attr(topY) }); setAttrs(part.text, { x: attr(left + 7), y: attr(topY + 11) });
        if (fit.lines.length === 1) part.text.textContent = fit.lines[0];
        else { part.text.textContent = ""; fit.lines.forEach((row, k) => { svg("tspan", { x: attr(left + 7), dy: k ? FRAME.line : 0 }, part.text).textContent = row; }); }
        if (fit.cut) { if (!part.title) part.title = svg("title", {}); part.title.textContent = label; part.tg.prepend(part.title); } else if (part.title) part.title.remove();
        part.tab.style.display = part.text.style.display = label ? "" : "none";
        show(`g:${g.id}`, groupOff(state, g), [part.g, part.tg]);
      }
      /* phone column: all wires share one narrow strip, so the ones that are not this step's are drawn fainter. "This step's" = it carries
         a flow, has a label / tone / cut, or joins two focus nodes. A step with no flows and no focus dims nothing. dim: false = never */
      const quiet = Boolean(narrow && column && columnOpt.dim !== false && (live.size || state.focus));
      const slots = {};
      for (const w of wires) {
        const part = parts.wires[w.id]; if (!part) continue;
        const s = wireState(state, w.id), shift = s.labelOffset || [0, 0], side = LABEL_SIDES[s.labelSide];      /* labelSide in a step: this step's label on that side of the wire */
        const lx = (side ? part.mid[0] + side.off[0] : part.labelX) + (Number(shift[0]) || 0), ly = (side ? part.mid[1] + side.off[1] : part.labelY) + (Number(shift[1]) || 0);
        part.off = wireOff(state, w);
        part.g.classList.toggle("idle", quiet && !live.has(w.id) && !s.tone && !s.cut && !s.blocked && !s.label && !(state.focus && state.focus.includes(w.from) && state.focus.includes(w.to)));
        part.g.classList.toggle("live", live.has(w.id)); part.g.classList.toggle("alert", s.tone === "fail"); part.g.classList.toggle("cut", Boolean(s.cut));
        /* blocked: true = stopped on purpose (a NetworkPolicy, a closed gate): gray dashes and a stop mark, not red. 0 … 1 = where the mark sits */
        part.g.classList.toggle("blocked", Boolean(s.blocked));
        if (s.blocked && !part.stop) { part.stop = svg("g", { class: "sc-stop" }, parts.markLayer); svg("circle", { r: 7.5 }, part.stop); svg("path", { d: "M-4.6 4.6L4.6 -4.6" }, part.stop); parts.markLayer.prepend(part.stop); }
        if (part.stop) { const p = alongPoints(part.pts, typeof s.blocked === "number" ? s.blocked : 0.5); part.stop.setAttribute("transform", `translate(${attr(p[0])} ${attr(p[1])})`); part.stop.style.display = s.blocked ? "" : "none"; }
        part.g.style.setProperty("--c", color(s.tone || "plumbing"));
        part.label.g.style.display = s.label ? "" : "none";
        part.label.g.style.setProperty("--c", color(s.tone || "plumbing"));
        if (s.label && part.slot !== undefined && !part.off) (slots[part.slot] = slots[part.slot] || []).push([part, s.label, lx, ly]);
        if (s.label) part.label.set(s.label, lx, ly, s.labelAnchor || (side ? side.anchor : part.anchor));
        show(`w:${w.id}`, part.off, [part.g, part.label.g, part.stop]);
      }
      for (const list of Object.values(slots)) {                      /* column layout: a detour label and a neighbor label in the same gap */
        const detour = list.find(([part]) => part.detour); if (!detour) continue;
        for (const [part, label, lx, ly] of list) if (!part.detour) part.label.set(label, lx, ly + detour[0].away, part.anchor);
      }
      /* packets: each flow = dots that travel along one or more wires: in a loop, or once (once: true) */
      parts.packetLayer.innerHTML = "";
      cycle = Math.max(0, Number(state.cycle) || 0);
      flows = state.flows.map((flow) => {
        const segments = []; let total = 0;
        let list = flowWires(flow); if (flow.reverse) list = list.reverse().map((w) => ({ id: w.id, back: !w.back }));
        for (const item of list) {
          const part = parts.wires[item.id]; if (!part || part.off) continue;
          const pts = item.back ? [...part.pts].reverse() : part.pts, lane = flow.lane === undefined ? (wireById[item.id].both ? 4 : 0) : flow.lane;
          for (let i = 1; i < pts.length; i += 1) {
            const dx = pts[i][0] - pts[i - 1][0], dy = pts[i][1] - pts[i - 1][1], len = Math.hypot(dx, dy); if (!len) continue;
            const ox = (dy / len) * lane, oy = (-dx / len) * lane;                 /* two-way wires: each direction keeps to its own side */
            segments.push({ x: pts[i - 1][0] + ox, y: pts[i - 1][1] + oy, dx, dy, len, from: total }); total += len;
          }
        }
        const kind = packetKinds[flow.packet] || {}, count = total ? clamp(Math.round(flow.count || (flow.once ? 1 : 3)), 1, 24) : 0;
        const dotsOf = Array.from({ length: count }, () => svg("circle", { class: "sc-packet", r: flow.r || 4.5, cx: -20, cy: -20, style: `--c: ${color(flow.kind || kind.kind || "workload")}` }, parts.packetLayer));
        return { segments, total, dots: dotsOf, period: Math.max(0.3, Number(flow.period) || 2.4), spread: flow.spread === undefined ? 1 : flow.spread, phase: Number(flow.phase) || 0,
          once: Boolean(flow.once), delay: Math.max(0, Number(flow.delay) || 0), hold: Boolean(flow.hold) };
      });
      placePackets();
    }
    function placePackets() {
      const still = reducedMotion(), time = cycle ? (clock - since) % cycle : clock - since;      /* seconds since this step started (or since Replay) */
      for (const f of flows) {
        f.dots.forEach((dot, i) => {
          let share = (((clock / f.period + f.phase + (i * f.spread) / f.dots.length) % 1) + 1) % 1;
          if (f.once) {                                              /* one trip: wait for delay, travel for period seconds, then go (or stay at the end: hold) */
            share = still ? (i + 1) / (f.dots.length + 1) : (time - f.delay) / f.period - (i * f.spread) / f.dots.length;
            const there = share >= 0 && (share <= 1 || f.hold);
            dot.setAttribute("visibility", there ? "visible" : "hidden");
            share = clamp(share, 0, 1);
          }
          const dist = share * f.total;
          let seg = f.segments[f.segments.length - 1];
          for (const s of f.segments) if (dist <= s.from + s.len) { seg = s; break; }
          const t = clamp((dist - seg.from) / seg.len, 0, 1);
          dot.setAttribute("cx", attr(seg.x + seg.dx * t)); dot.setAttribute("cy", attr(seg.y + seg.dy * t));
        });
      }
    }
    function tick(now) {
      frame = 0;
      const time = typeof now === "number" && Number.isFinite(now) ? now : performance.now();
      if (last !== null) clock += clamp(time - last, 0, 250) / 1000;
      last = time;
      placePackets(); run();
    }
    function run() {
      if (frame || !playing || reducedMotion() || !flows.some((f) => f.dots.length)) { if (!frame) last = null; return; }
      frame = requestAnimationFrame(tick);
    }

    /* ── numbers strip ── */
    const metricOf = (step, id) => { const raw = step && step.metrics ? step.metrics[id] : undefined, v = raw && typeof raw === "object" ? raw : { value: raw };
      return { value: typeof v.value === "number" && Number.isFinite(v.value) ? v.value : null, text: typeof v.value === "string" ? v.value : v.text || null, tone: v.tone || null }; };
    /* digits = decimals of a number that has any: a whole number prints whole (32, not 32.0), unless the tile says fixed: true.
       While a number counts up (moving) every frame has the same decimals, so the text does not twitch. format + unit: the unit is added
       after your text (not when your text already ends with it) */
    const metricText = (def, value, moving) => {
      const digits = def.digits || 0, unit = def.unit ? ` ${def.unit}` : "";
      if (def.format) { const text = String(def.format(value)); return def.unit && !text.trimEnd().endsWith(def.unit) ? text + unit : text; }
      const whole = Number.isInteger(Math.round(value * 10 ** digits) / 10 ** digits);      /* 63.04 at 1 decimal is whole too: 63, not 63.0 */
      return `${value.toLocaleString("en-US", { minimumFractionDigits: moving || def.fixed || !whole ? digits : 0, maximumFractionDigits: digits })}${unit}`;
    };
    /* a tile's value: CSS shrinks the font until `--n` characters fit the tile (no size is read from the DOM here). The text is in a
       span inside the <b>: the <b> keeps its font size, so the tile keeps its height when the text shrinks */
    const setValue = (out, text, atLeast = 0) => { out.firstChild.textContent = text; out.style.setProperty("--n", Math.max(atLeast, [...String(text)].length, 1)); };
    function paintMetrics(fromPrevious) {
      stopCount();
      const step = steps[index], before = index > 0 ? steps[index - 1] : null, moving = [];
      for (const def of metricDefs) {
        const tile = q(`.sc-metric[data-m="${def.id}"]`), out = tile.querySelector("b"), now = metricOf(step, def.id), old = metricOf(before, def.id);
        const changed = Boolean(before) && (now.value !== old.value || now.text !== old.text);
        restart(tile, "changed", changed);
        tile.classList.toggle("alert", now.tone === "fail");
        const start = fromPrevious ? old.value : shown[def.id];
        if (now.value === null) { setValue(out, now.text || "–"); shown[def.id] = null; continue; }
        if (typeof start === "number" && start !== now.value) moving.push({ def, out, start, end: now.value, length: [...metricText(def, now.value)].length });
        else setValue(out, now.text || metricText(def, now.value));
        shown[def.id] = now.value;
      }
      if (moving.length) stopCount = tween(700, (t) => { for (const m of moving) { const v = m.start + (m.end - m.start) * t, unit = 10 ** (m.def.digits || 0); if (t >= 1) setValue(m.out, metricText(m.def, m.end)); else setValue(m.out, metricText(m.def, Math.round(v * unit) / unit, true), m.length); } }, () => {}, { ease: smoothstep });
    }

    /* ── step card, rail, buttons ── */
    function paintCard() {
      const step = steps[index], tag = tagOf(step);
      card.dataset.tag = tag;
      for (const layers of [cardLayers, detailLayers]) layers.forEach((layer, i) => { restart(layer, "on", i === index); layer.classList.toggle("is-live", i === index); layer.setAttribute("aria-hidden", i === index ? "false" : "true"); });
      dots.forEach((dot, i) => { dot.classList.toggle("done", i < index); dot.classList.toggle("current", i === index); if (i === index) dot.setAttribute("aria-current", "step"); else dot.removeAttribute("aria-current"); });
      backButton.disabled = index === 0;
      const next = steps[index + 1];
      nextButton.disabled = !next; nextButton.textContent = next ? `Next: ${next.name || `step ${index + 2}`} ▶` : "The end ✓";
      container.dataset.tag = tag; container.dataset.step = index + 1;
    }
    function go(to, options = {}) {
      if (!steps.length) return;
      const first = index === -1, target = clamp(Math.round(Number(to)) || 0, 0, steps.length - 1), replayed = target === index;
      index = target;
      if (narrow && anyCollapse && goneKey(states[index]) !== builtKey) build(true);      /* a slot opened or closed: lay the column out again */
      if (replayed) { clock = 0; last = null; }
      since = clock;                                                 /* one-shot flows count from here */
      paintCard(); paintMetrics(replayed || options.fromPrevious); paintState(replayed); run();
      if (!first && options.hash !== false) { try { history.replaceState(null, "", `#${sid}-${index + 1}`); } catch (error) { /* a sandboxed page: no deep link, nothing else changes */ } }
      if (spec.onStep) spec.onStep(steps[index], index, api);
    }
    function setPlaying(on) {
      playing = on; pauseButton.textContent = on ? "❚❚ Pause" : "▶ Play";
      if (!on) { cancelAnimationFrame(frame); frame = 0; last = null; } else run();
    }
    container.addEventListener("click", (event) => {
      const dot = event.target.closest("[data-go]"), button = event.target.closest("[data-act]");
      if (dot && container.contains(dot)) go(Number(dot.dataset.go));
      if (!button || !container.contains(button)) return;
      const act = button.dataset.act;
      if (act === "back") go(index - 1);
      if (act === "next") go(index + 1);
      if (act === "replay") { setPlaying(true); go(index); }
      if (act === "reset") { setPlaying(true); go(0); }
      if (act === "pause") setPlaying(!playing);
    });
    rail.addEventListener("keydown", (event) => {
      const move = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0; if (!move) return;
      event.preventDefault(); go(index + move); dots[index].focus();
    });
    /* deep link: #<id>-<n> opens step n (1-based) and brings the scene into view */
    const fromHash = () => { const m = typeof location !== "undefined" && new RegExp(`^#${sid.replace(/[^\w-]/g, "")}-(\\d+)$`).exec(location.hash || ""); return m ? clamp(Number(m[1]) - 1, 0, steps.length - 1) : null; };
    /* instant: style.css scrolls smoothly, and a smooth scroll down a long page takes seconds and shows everything on the way */
    const reveal = () => { try { container.scrollIntoView({ block: "start", behavior: "instant" }); } catch (error) { try { container.scrollIntoView(true); } catch (e) { /* no scrolling here */ } } };
    const listen = (list, fn) => { if (!list) return; if (list.addEventListener) list.addEventListener("change", fn); else if (list.addListener) list.addListener(fn); };
    if (typeof window !== "undefined") window.addEventListener("hashchange", () => { const i = fromHash(); if (i !== null) { go(i, { hash: false }); reveal(); } });
    listen(media, () => { narrow = media.matches; build(); if (index >= 0) { paintState(); run(); } });
    watchSceneLinks();
    listen(phone, layRail);
    if (reducedMotion()) { pauseButton.disabled = true; pauseButton.title = "Your system asks for reduced motion: the packets stand still."; }

    const api = { go, next: () => go(index + 1), back: () => go(index - 1), replay: () => go(index), reset: () => go(0), play: () => setPlaying(true), pause: () => setPlaying(false),
      open: (n) => { go(Number(n) - 1); reveal(); },             /* step n (1-based), and scroll to the scene */
      get index() { return index; }, get playing() { return playing; }, get narrow() { return narrow; },
      get card() { return cardLayers[index] || null; }, get detail() { return detailLayers[index] || null; },      /* the current step's card / detail element */
      id: sid, count: steps.length, el: container, svg: root };
    SCENES[sid] = api;
    keepCode(container);
    layRail(); build();
    const linked = fromHash();
    go(linked !== null ? linked : spec.start || 0, { hash: false });
    if (linked !== null) { reveal(); if (typeof window !== "undefined") window.addEventListener("load", reveal, { once: true }); }
    return api;
  }
  scene.icons = SCENE_ICONS;
  scene.get = (id) => SCENES[id] || null;                                    /* the api of the scene with this id */
  scene.ids = () => Object.keys(SCENES);                                     /* the ids of the page's scenes, in the order they were made */
  scene.open = (id, n) => { const api = SCENES[id]; if (api) api.open(n); return api || null; };   /* open step n (1-based) of that scene and scroll to it */
  /* ══ end of SCENE ══ */

  /* ══ ONE PICTURE ══════════════════════════════════════════════════════════════════════════════════
   * K8sLab.onePicture(container, spec | id): the whole lesson as ONE dense, static, numbered picture (to screenshot or print).
   * Nested boxes are laid out by this code (rows and columns that wrap), three times: 900, 600 and 340 units wide. CSS shows the
   * one that fits the figure's width (container queries), so text is never drawn smaller than it is written, and print works without JS.
   * Spec format: see ONE PICTURE in the header. CSS: ONE PICTURE in style.css (.one-picture, .op-…).
   * Same rules as the scene: no sizes are read from the DOM, no NaN reaches an attribute.
   */
  const PICTURES = {};
  const OP = { sizes: { l: 900, m: 600, s: 340 }, label: 7.7, cap: 7.3, mono: 6.65, pad: 12, gap: 14, leafX: 10, leafY: 8, num: 22 };
  const OP_KINDS = { workload: "your workload", spec: "desired state", actual: "actual state", fail: "failure", controller: "control loops",
    plumbing: "plumbing", podnet: "Pod network", svcnet: "Service", extnet: "external traffic" };

  /* plain text → lines of at most `chars` characters. A longer word stays whole; with breakLong it is cut after / . : = , _ - (a path,
     a field path, a taint key), and anywhere when a piece is still too long */
  function opWrap(text, chars, breakLong) {
    const lines = []; let line = "";
    const pieces = (word) => {
      if (!breakLong || word.length <= chars) return [[word, false]];
      const out = [];
      for (const part of word.split(/(?<=[\/.:=,_-])/)) for (let i = 0; i < part.length; i += chars) out.push([part.slice(i, i + chars), out.length > 0]);
      return out;
    };
    for (const word of String(text).split(/\s+/).filter(Boolean)) {
      for (const [piece, glued] of pieces(word)) {
        if (glued) { if (line.length + piece.length > chars) { lines.push(line); line = piece; } else line += piece; }
        else if (line && line.length + 1 + piece.length > chars) { lines.push(line); line = piece; } else line = line ? `${line} ${piece}` : piece;
      }
    }
    if (line) lines.push(line);
    return lines;
  }

  /* one layout of the picture, W units wide: { w, h, boxes (every box with its place), byId, links } */
  function opLayout(spec, size, warn) {
    const W = OP.sizes[size], byId = {}, all = [];
    const longestWord = (texts) => texts.reduce((most, t) => Math.max(most, ...String(t).split(/\s+/).map((word) => word.length)), 0);
    const itemOf = (line) => (typeof line === "string" ? { text: line } : line);
    function make(raw, parent) {
      const N = { ...raw, ...(size === "s" ? raw.narrow : size === "m" ? raw.mid : null) };
      if (N.hidden) return null;
      const me = { id: N.id, parent, kind: N.tone || N.kind || "", label: String(N.label || ""), sub: [].concat(N.sub || []).map(String), lines: (N.lines || []).map(itemOf),
        nums: [].concat(N.n === undefined ? [] : N.n), icon: N.icon && (SCENE_ICONS[N.icon] || (/^M/.test(N.icon) ? N.icon : "")), optional: Boolean(N.optional),
        frame: Array.isArray(N.items), plain: Boolean(N.plain), dir: N.dir || "row", cols: Number(N.cols) || 0, gap: N.gap === undefined ? OP.gap : Number(N.gap) || 0,
        flex: N.flex === undefined ? 1 : Math.max(0, Number(N.flex) || 0), stretch: N.stretch !== false, wrap: Number(N.wrap) || 30, depth: parent ? parent.depth + 1 : 0 };
      me.items = (N.items || []).map((child) => make(child, me)).filter(Boolean);
      if (me.id) byId[me.id] = me;
      all.push(me);
      const numsW = me.nums.length ? me.nums.length * OP.num + 2 : 0;
      if (!me.frame) {
        me.iconW = me.icon ? 25 : 0; me.numsW = 0;
        const texts = [...me.sub, ...me.lines.map((l) => l.text)], bullet = me.lines.length ? 4 : 0;
        const natural = texts.reduce((most, t) => Math.max(most, String(t).length), 0);
        const base = 2 * OP.leafX + me.iconW, labelW = me.label.length * OP.label;
        /* its numbered circles sit on the top-right corner and cost no width, but the box is never narrower than the row of circles
           (they would stick out on the left: over the neighbor, or out of the picture) */
        me.minW = Math.max(Number(N.minWidth) || 0, me.nums.length * OP.num + 8, base + Math.max(labelW, (Math.max(longestWord(texts), Math.min(natural, 16)) + bullet) * OP.mono));
        me.natW = Math.max(me.minW, base + Math.max(labelW, (Math.min(natural, me.wrap) + bullet) * OP.mono));
        /* tightW: the least width when there is no room for minW (the layout would be cut off): the label then wraps and long words break */
        me.tightW = Math.min(me.minW, Math.max(Number(N.minWidth) || 0, me.nums.length * OP.num + 8, base + Math.max(Math.min(longestWord([me.label]), 14) * OP.label, (Math.min(longestWord(texts), 12) + bullet) * OP.mono)));
      } else {
        const p = me.plain ? 0 : OP.pad, mins = me.items.map((c) => c.minW), nats = me.items.map((c) => c.natW), n = me.items.length, gaps = Math.max(0, n - 1) * me.gap;
        const most = (list) => list.reduce((a, b) => Math.max(a, b), 0), sum = (list) => list.reduce((a, b) => a + b, 0);
        const perLine = me.dir === "col" ? 1 : me.cols ? Math.min(me.cols, n) : 0;                  /* boxes per line; 0 = as many as fit (so: at least one) */
        const lineSums = (list) => { const out = []; for (let i = 0; i < n; i += perLine || 1) out.push(sum(list.slice(i, i + (perLine || 1))) + (Math.min(perLine || 1, n - i) - 1) * me.gap); return out; };
        const head = me.plain ? 0 : me.label.length * OP.cap + numsW + 4;
        me.minW = 2 * p + Math.max(head, most(lineSums(mins)));
        me.natW = Math.max(me.minW, 2 * p + Math.max(head, perLine ? most(lineSums(nats)) : sum(nats) + gaps));
        /* tightW: the least width when the frame's label may wrap. Used only for a frame that does not fit its parent (layout below) */
        me.tightW = 2 * p + Math.max(me.plain ? 0 : longestWord([me.label]) * OP.cap + numsW + 4, most(lineSums(me.items.map((c) => c.tightW))));
        me.numsW = numsW;
      }
      return me;
    }
    /* a link with a label between two boxes that stand side by side in one line: the gap between them is made wide enough for the
       label (it was written over the two boxes' edges). need(a, b) = that gap, 0 = no such link */
    const labeled = [];
    for (const raw of spec.links || []) {
      const L = { ...raw, ...(size === "s" && raw.narrow && typeof raw.narrow === "object" ? raw.narrow : null), ...(size === "m" && raw.mid && typeof raw.mid === "object" ? raw.mid : null) };
      if ((size === "s" && raw.narrow === false) || (size === "m" && raw.mid === false) || L.hidden || !L.label || L.enter) continue;
      labeled.push({ from: L.from, to: L.to, need: String(L.label).length * OP.mono + 10 });
    }
    /* how many frames deep box x sits in box a (0 = it is a); -1 = not in it. A link's end inside a frame is one padding further in */
    const depthIn = (x, a) => { let d = 0; for (let up = x; up; up = up.parent) { if (up === a) return d; if (!up.plain) d += 1; } return -1; };
    const gapAfter = (me, a, b) => labeled.reduce((gap, L) => {
      const A = byId[L.from], B = byId[L.to]; if (!A || !B) return gap;
      const d1 = Math.max(depthIn(A, a), depthIn(B, a)), d2 = Math.max(depthIn(A, b), depthIn(B, b));
      if (d1 < 0 || d2 < 0 || depthIn(A, a) >= 0 === depthIn(B, a) >= 0) return gap;      /* one end in a, the other in b */
      return Math.max(gap, L.need - OP.pad * (d1 + d2));
    }, me.gap);
    function layout(me, w) {
      me.w = w;
      if (!me.frame) {
        const chars = Math.max(4, Math.floor((w - 2 * OP.leafX - me.iconW - me.numsW) / OP.mono));
        me.text = []; me.marks = [];
        let y = 0;
        if (me.label) {      /* one line, as ever; only a box that got less than its minW (no room in this layout) wraps its label */
          const room = Math.max(4, Math.floor((w - 2 * OP.leafX - me.iconW) / OP.label + 1e-6)), rows = me.label.length <= room || w >= me.minW - 0.5 ? [me.label] : opWrap(me.label, room, true);
          rows.forEach((row, k) => { me.text.push({ t: row, cls: "op-label", y: y + 12 }); y += k < rows.length - 1 ? 15 : 17; });
        }
        for (const s of me.sub) for (const line of opWrap(s, chars, true)) { me.text.push({ t: line, cls: "op-sub", y: y + 10 }); y += 14; }
        if (me.lines.length && y) y += 3;
        for (const item of me.lines) {
          const numbered = item.n !== undefined, indent = numbered ? 26 : 4 * OP.mono;
          const rows = opWrap(item.text, Math.max(4, chars - Math.ceil(indent / OP.mono)), true), block = numbered ? Math.max(24, rows.length * 14 + 4) : rows.length * 14, first = y + (block - rows.length * 14) / 2 + 10;
          rows.forEach((line, k) => me.text.push({ t: line, cls: "op-sub", y: first + k * 14, x: indent }));
          me.marks.push(numbered ? { n: item.n, tag: item.tag, y: y + block / 2 } : { y: first - 3.5 });
          y += block;
        }
        me.ch = y; me.h = Math.max(30, y + 2 * OP.leafY);
        return;
      }
      const p = me.plain ? 0 : OP.pad, iw = w - 2 * p;
      let top = p; me.head = [];
      if (!me.plain && (me.label || me.sub.length || me.nums.length)) {
        if (me.label || me.nums.length) {      /* a label longer than the frame is wide (a phone) wraps; one that fits is one line, as ever */
          const room = Math.max(4, Math.floor((iw - me.numsW - 4) / OP.cap + 1e-6)), rows = me.label.length <= room ? [me.label] : opWrap(me.label, room, true);
          (rows.length ? rows : [""]).forEach((row, k) => { if (k) top += 14; me.head.push({ t: row, cls: "op-frame-label", y: top + 11 }); });
          top += 18;
        }
        const chars = Math.max(4, Math.floor(iw / OP.mono));
        for (const s of me.sub) for (const line of opWrap(s, chars, true)) { me.head.push({ t: line, cls: "op-sub", y: top + 10 }); top += 14; }
        top += 6;
      }
      const rows = [];
      /* a box's least width here: its minW, or, for a frame that is wider than this frame's inside only because of a long label, down to its tightW */
      const least = (c) => (c.minW <= iw + 0.5 ? c.minW : Math.max(Math.min(c.tightW, c.minW), Math.min(c.minW, iw)));
      if (me.dir === "col") me.items.forEach((c) => rows.push([c]));
      else if (me.cols) for (let i = 0; i < me.items.length; i += me.cols) rows.push(me.items.slice(i, i + me.cols));
      else { let row = [], used = 0; for (const c of me.items) { if (row.length && used + me.gap + least(c) > iw + 0.5) { rows.push(row); row = []; used = 0; } used += (row.length ? me.gap : 0) + least(c); row.push(c); } if (row.length) rows.push(row); }
      let y = top;
      for (const row of rows) {
        /* the gaps of this line: me.gap, or more where a labeled link joins two neighbors, if the line has the room for it */
        const n = row.length, minSum = row.reduce((a, c) => a + least(c), 0);
        let gaps = row.map((c, i) => (i < n - 1 ? gapAfter(me, c, row[i + 1]) : 0)), gapSum = gaps.reduce((a, b) => a + b, 0);
        if (minSum + gapSum > iw + 0.5) { gaps = row.map((c, i) => (i < n - 1 ? me.gap : 0)); gapSum = me.gap * (n - 1); }
        const room = iw - gapSum, want = row.map((c) => Math.max(0, c.natW - least(c))), wantSum = want.reduce((a, b) => a + b, 0);
        const free = Math.max(0, room - minSum), flexSum = row.reduce((a, c) => a + c.flex, 0);
        let widths;
        if (me.cols && n === me.cols && row.every((c) => least(c) <= room / n + 0.5)) widths = row.map(() => room / n);                    /* a full grid line: equal columns */
        else if (!me.stretch) widths = row.map((c, i) => least(c) + (wantSum > free ? free * want[i] / wantSum : want[i]));
        else if (free <= wantSum) widths = row.map((c, i) => least(c) + (wantSum ? free * want[i] / wantSum : 0));
        else widths = row.map((c, i) => least(c) + want[i] + (flexSum ? (free - wantSum) * c.flex / flexSum : 0));
        /* the line does not fit even at the boxes' least widths (it would be cut off at the picture's edge): the boxes give way, each
           down to its tightW; their labels wrap and long words break. What still does not fit is reported (too wide) */
        const deficit = minSum - room, slack = row.reduce((a, c) => a + Math.max(0, least(c) - Math.min(c.tightW, least(c))), 0), tight = deficit > 0.5 && slack > 0;
        if (tight) widths = row.map((c) => least(c) - Math.min(1, deficit / slack) * Math.max(0, least(c) - Math.min(c.tightW, least(c))));
        let x = p, tall = 0;
        row.forEach((c, i) => { layout(c, tight ? Math.floor(widths[i] * 2) / 2 : Math.max(least(c), Math.floor(widths[i] * 2) / 2)); c.x = x; c.y = y; x += c.w + gaps[i]; tall = Math.max(tall, c.h); });
        for (const c of row) c.h = tall;                             /* boxes in one line are equally tall */
        y += tall + me.gap;
      }
      me.h = (rows.length ? y - me.gap : top) + p;
    }
    const root = make({ plain: true, dir: "col", gap: 16, ...spec.root, items: (spec.root && spec.root.items) || spec.items || [] }, null);
    layout(root, W);
    (function place(me, ox, oy) { me.ax = ox + (me.x || 0); me.ay = oy + (me.y || 0); me.items.forEach((c) => place(c, me.ax, me.ay)); })(root, 0, 0);
    /* too wide: a box that does not fit (a long label never wraps, a long word in a frame's label, too many boxes in a cols line) sticks
       out of its frame, or out of the picture, where it is cut off. Name the innermost such box: that is the one to change */
    const where = size === "l" ? "" : ` (${size === "s" ? "narrow" : "mid"}: { … } changes only this layout)`, nameOf = (b) => b.id || b.label || "(no id)";
    /* how far a box reaches over the edge of the frame around it (the nearest one that is drawn), or out of the picture (2 units of margin) */
    const out = (b) => { let p = b.parent; while (p && p.plain) p = p.parent; return Math.max(p ? p.ax - b.ax : 0, p ? b.ax + b.w - (p.ax + p.w) : 0, -2 - b.ax, b.ax + b.w - W - 2); };
    const wideBoxes = all.filter((b) => b !== root && out(b) > 0.75);
    /* say it once per place: the outermost box that sticks out, and inside it the chain of widest parts down to the box that needs the room */
    const isWide = new Set(wideBoxes), under = (b) => { for (let up = b.parent; up; up = up.parent) if (isWide.has(up)) return true; return false; };
    for (const b of wideBoxes) {
      if (under(b)) continue;
      const chain = []; for (let c = b; c.frame && c.items.length;) { c = c.items.reduce((most, one) => (one.minW > most.minW ? one : most)); chain.push(nameOf(c)); }
      warn(`box "${nameOf(b)}" is ${Math.ceil(out(b))} units too wide for the ${W}-wide layout: it sticks out of its frame or is cut off at the picture's edge${chain.length ? ` (its widest part: ${chain.map((name) => `"${name}"`).join(" → ")})` : ""}. A shorter label, no long unbreakable word in the small text, fewer boxes in a line (cols), or dir: "col"${where}`);
    }
    for (const b of all) if (b.frame && !b.plain) for (const line of b.head || []) { const need = line.t.length * (line.cls === "op-sub" ? OP.mono : OP.cap) + (line.cls === "op-sub" ? 0 : b.numsW), room = b.w - 2 * OP.pad; if (need > room + 2) warn(`frame "${nameOf(b)}": its ${line.cls === "op-sub" ? "small text" : "label"} "${line.t}" is ${Math.ceil(need - room)} units wider than the frame at ${W} wide (one long word cannot wrap): shorten it${where}`); }

    /* links: a straight line when the two boxes face each other; else an elbow that runs in the padding ("gutter") of the outermost
       frame it enters, so it only crosses frame borders. A vertical line looks for an x that is clear of frame labels and of other boxes */
    const rect = (b) => ({ x0: b.ax, y0: b.ay, x1: b.ax + b.w, y1: b.ay + b.h });
    const inside = (b, a) => { for (let up = b; up; up = up.parent) if (up === a) return true; return false; };
    const leaves = all.filter((b) => !b.frame), titles = all.filter((b) => b.frame && !b.plain && b.head).flatMap((b) => b.head.map((line) => ({ x0: b.ax + OP.pad - 3, y0: b.ay + line.y - 12, x1: b.ax + OP.pad + line.t.length * (line.cls === "op-sub" ? OP.mono : OP.cap) + 5, y1: b.ay + line.y + 5 })));
    const badges = leaves.flatMap((b) => b.nums.map((n, i) => { const cx = b.ax + b.w - 15 - (b.nums.length - 1 - i) * OP.num; return { x0: cx - 9, y0: b.ay - 10, x1: cx + 9, y1: b.ay + 10 }; }));
    const links = [];
    for (const raw of spec.links || []) {
      const L = { ...raw, ...(size === "s" && raw.narrow && typeof raw.narrow === "object" ? raw.narrow : null), ...(size === "m" && raw.mid && typeof raw.mid === "object" ? raw.mid : null) };
      if ((size === "s" && raw.narrow === false) || (size === "m" && raw.mid === false) || L.hidden) continue;
      const A = byId[L.from], B = byId[L.to];
      if (!A || !B) { if (size === "l") warn(`link ${L.from} → ${L.to}: no box with that id`); continue; }      /* in the smaller layouts a box may be hidden: its links go with it */
      const a = rect(A), b = rect(B), share = L.at === undefined ? 0.5 : clamp(Number(L.at) || 0, 0, 1);
      const blocks = (x, ya, yb) => [...titles, ...badges, ...leaves.filter((o) => o !== A && o !== B && !inside(A, o) && !inside(B, o)).map(rect)].some((o) => x > o.x0 - 4 && x < o.x1 + 4 && Math.max(ya, yb) >= o.y0 && Math.min(ya, yb) <= o.y1);
      const ox0 = Math.max(a.x0, b.x0) + 7, ox1 = Math.min(a.x1, b.x1) - 7, oy0 = Math.max(a.y0, b.y0) + 7, oy1 = Math.min(a.y1, b.y1) - 7;
      let pts = null, enter = L.enter;
      if (!enter && ox1 >= ox0 && (a.y1 <= b.y0 || b.y1 <= a.y0)) {
        const ya = a.y1 <= b.y0 ? a.y1 : a.y0, yb = a.y1 <= b.y0 ? b.y0 : b.y1, wish = ox0 + (ox1 - ox0) * share;
        let x = wish;
        if (L.at === undefined) for (let d = 0; d <= ox1 - ox0; d += 2) { const hit = [wish + d, wish - d].find((v) => v >= ox0 && v <= ox1 && !blocks(v, ya, yb)); if (hit !== undefined) { x = hit; break; } }
        pts = [[x, ya], [x, yb]];
      } else if (!enter && oy1 >= oy0 && (a.x1 <= b.x0 || b.x1 <= a.x0)) {
        const y = oy0 + (oy1 - oy0) * share;
        pts = a.x1 <= b.x0 ? [[a.x1, y], [b.x0, y]] : [[a.x0, y], [b.x1, y]];
      } else {
        if (enter !== "left" && enter !== "right") enter = (a.x0 + a.x1) / 2 <= (b.x0 + b.x1) / 2 ? "left" : "right";
        const ty = b.y0 + (b.y1 - b.y0) * share, bx = enter === "left" ? b.x0 : b.x1;
        let outer = null; for (let up = B.parent; up && !inside(A, up); up = up.parent) if (!up.plain) outer = up;
        const gx = outer ? (enter === "left" ? outer.ax + OP.pad / 2 : outer.ax + outer.w - OP.pad / 2) : enter === "left" ? b.x0 - 9 : b.x1 + 9;
        if (ty > a.y0 + 5 && ty < a.y1 - 5 && (enter === "left" ? a.x1 <= b.x0 : a.x0 >= b.x1)) pts = [[enter === "left" ? a.x1 : a.x0, ty], [bx, ty]];
        else if (gx > a.x0 + 3 && gx < a.x1 - 3) pts = [[gx, (a.y0 + a.y1) / 2 < ty ? a.y1 : a.y0], [gx, ty], [bx, ty]];
        else { const ay = (a.y0 + a.y1) / 2; pts = [[gx > (a.x0 + a.x1) / 2 ? a.x1 : a.x0, ay], [gx, ay], [gx, ty], [bx, ty]]; }
      }
      for (let i = 1; i < pts.length; i += 1) {
        const [xa, ya] = pts[i - 1], [xb, yb] = pts[i];
        const crossed = leaves.find((o) => o !== A && o !== B && !inside(A, o) && !inside(B, o) && Math.max(xa, xb) > o.ax + 1 && Math.min(xa, xb) < o.ax + o.w - 1 && Math.max(ya, yb) > o.ay + 1 && Math.min(ya, yb) < o.ay + o.h - 1);
        if (crossed) warn(`link ${L.from} → ${L.to} crosses the box "${crossed.id || crossed.label}" at ${W} wide: move a box, or give the link enter / at / narrow: false`);
      }
      links.push({ name: `${L.from} → ${L.to}`, placed: L.labelSide !== undefined || L.labelAt !== undefined, pts, both: Boolean(L.both), arrow: L.arrow !== false, dashed: Boolean(L.dashed), kind: L.kind || "", label: L.label || "", labelSide: L.labelSide || "", labelAt: L.labelAt === undefined ? 0.5 : clamp(Number(L.labelAt) || 0, 0, 1) });
    }
    return { w: W, h: root.h, root, byId, links, all, titles, badges, leaves: leaves.map((b) => ({ ...rect(b), name: b.id || b.label || "" })) };
  }

  function opDraw(spec, size, hrefOf, problems, warn, fixes = new Set()) {
    const L = opLayout(spec, size, warn), at = (v) => String(Math.round((Number(v) || 0) * 10) / 10);
    /* a picture that is too wide for this layout (there is a warning for it) is shown whole, a little smaller, instead of cut off */
    const reach = L.all.reduce((most, b) => Math.max(most, b.ax + b.w), L.w);
    const root = svg("svg", { class: "op-svg", viewBox: `-2 -12 ${at(reach + 4)} ${at(L.h + 14)}`, role: "img", "aria-label": spec.label || spec.title || "The lesson in one picture" });
    const colorOf = (kind) => (kind ? `var(--${kind})` : "var(--text-dim)");
    /* tag: a note line's own color ("problem" red · "fix" green); every number of a problem step is red */
    const number = (parent, n, cx, cy, tag) => {
      const href = hrefOf(n), g = svg(href ? "a" : "g", { class: `op-num${tag === "fix" ? " fix" : tag === "problem" || problems.has(Number(n)) ? " problem" : ""}`, ...(href ? { href } : {}), transform: `translate(${at(cx)} ${at(cy)})` }, parent);
      if (href) svg("title", {}, g).textContent = `Open step ${n} of the scene`;
      svg("circle", { r: 9.5 }, g); svg("text", { y: 4, "text-anchor": "middle" }, g).textContent = String(n);
    };
    const textLine = (parent, line, x, y) => { svg("text", { class: line.cls, x: at(x + (line.x || 0)), y: at(y + line.y) }, parent).textContent = line.t; };
    (function draw(me) {
      if (!me.plain) {
        const g = svg("g", { class: `op-box ${me.frame ? "op-frame" : "op-leaf"}${me.optional ? " optional" : ""}${me.kind ? "" : " neutral"}`, style: `--c: ${colorOf(me.kind)}` }, root);
        svg("rect", { x: at(me.ax), y: at(me.ay), width: at(me.w), height: at(me.h), rx: me.frame ? 11 : 8 }, g);
        if (me.frame) {
          me.head.forEach((line) => textLine(g, line, me.ax + OP.pad, me.ay));
          me.nums.forEach((n, i) => number(g, n, me.ax + me.w - OP.pad - 9 - (me.nums.length - 1 - i) * OP.num, me.ay + OP.pad + 7));
        } else {
          const top = me.ay + (me.lines.length ? OP.leafY : (me.h - me.ch) / 2), left = me.ax + OP.leafX + me.iconW;
          if (me.icon) svg("path", { class: "op-icon", d: me.icon, transform: `translate(${at(me.ax + OP.leafX - 1)} ${at(top + Math.min(me.ch, 34) / 2 - 9)}) scale(.75)` }, g);
          me.text.forEach((line) => textLine(g, line, left, top));
          me.marks.forEach((mark) => { if (mark.n !== undefined) number(g, mark.n, left + 10, top + mark.y, mark.tag || (fixes.has(Number(mark.n)) ? "fix" : "")); else svg("circle", { class: "op-bullet", cx: at(left + 9), cy: at(top + mark.y), r: 2 }, g); });
          me.nums.forEach((n, i) => number(g, n, me.ax + me.w - 15 - (me.nums.length - 1 - i) * OP.num, me.ay));      /* on the top-right corner: costs no width */
        }
      }
      me.items.forEach(draw);
    })(L.root);
    const linkLayer = svg("g", { class: "op-links" }, root), written = [];
    for (const link of L.links) {
      const g = svg("g", { class: `op-link${link.dashed ? " dashed" : ""}`, style: `--c: ${colorOf(link.kind)}` }, linkLayer), pts = link.pts;
      const head = (tip, before) => svg("path", { class: "op-head", d: "M0 0L-7 -3.6L-7 3.6Z", transform: `translate(${at(tip[0])} ${at(tip[1])}) rotate(${at(Math.atan2(tip[1] - before[1], tip[0] - before[0]) * 180 / Math.PI)})` }, g);
      svg("polyline", { points: pts.map((p) => `${at(p[0])},${at(p[1])}`).join(" ") }, g);
      if (link.arrow) head(pts[pts.length - 1], pts[pts.length - 2]);
      if (link.both) head(pts[0], pts[1]);
      if (link.label) {
        let best = 1; for (let i = 2; i < pts.length; i += 1) if (Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]) > Math.hypot(pts[best][0] - pts[best - 1][0], pts[best][1] - pts[best - 1][1])) best = i;
        const mx = pts[best - 1][0] + (pts[best][0] - pts[best - 1][0]) * link.labelAt, my = pts[best - 1][1] + (pts[best][1] - pts[best - 1][1]) * link.labelAt, upright = Math.abs(pts[best][0] - pts[best - 1][0]) < 1;
        const left = link.labelSide === "left" || (link.labelSide !== "right" && upright && mx + 9 + link.label.length * OP.mono > L.w);      /* no room on the right: write it on the left */
        /* where the label would be written: beside an upright line (side: left / right), above or below a level one. { x, y, anchor, box } */
        const wide = link.label.length * OP.mono, seg = [pts[best - 1], pts[best]];
        const spot = (share, side) => {
          const px = seg[0][0] + (seg[1][0] - seg[0][0]) * share, py = seg[0][1] + (seg[1][1] - seg[0][1]) * share;
          if (upright) { const x = px + (side === "left" ? -7 : 7); return { x, y: py + 4, anchor: side === "left" ? "end" : "start", box: { x0: side === "left" ? x - wide : x, y0: py - 6, x1: side === "left" ? x : x + wide, y1: py + 7 } }; }
          const cx = clamp(px, Math.min(wide / 2 + 1, L.w / 2), Math.max(L.w - wide / 2 - 1, L.w / 2));      /* a label near the edge stays inside the picture */
          const y = py + (side === "below" ? 15 : -6); return { x: cx, y, anchor: "middle", box: { x0: cx - wide / 2, y0: y - 10, x1: cx + wide / 2, y1: y + 3 } };
        };
        const over = (a, list) => list.some((o) => a.x0 < o.x1 && a.x1 > o.x0 && a.y0 < o.y1 && a.y1 > o.y0);
        let where = spot(link.labelAt, upright ? (left ? "left" : "right") : link.labelSide === "below" ? "below" : "above");
        /* it would be written over a frame's title or small text, or over a box (two boxes closer together than the label is long: the
           text lies on their edges): look for a free place along the line (a place the author chose is kept). None: a warning */
        const taken = [...L.titles, ...L.badges, ...L.leaves, ...written], tight = (a) => ({ x0: a.x0 + 2, y0: a.y0 + 2, x1: a.x1 - 2, y1: a.y1 - 2 });
        const onTitle = over(where.box, L.titles), onBox = !onTitle && L.leaves.find((o) => over(tight(where.box), [o]));
        if (onTitle || onBox) {
          const sides = upright ? (left ? ["left", "right"] : ["right", "left"]) : link.labelSide === "below" ? ["below", "above"] : ["above", "below"];
          const free = link.placed ? null : [link.labelAt, 0.5, 0.35, 0.65, 0.2, 0.8, 0.1, 0.9].flatMap((share) => sides.map((side) => spot(share, side))).find((c) => c.box.x0 >= 0 && c.box.x1 <= L.w && !over(c.box, taken));
          const how = `give the link labelSide / labelAt${size === "l" ? "" : ` (in ${size === "s" ? "narrow" : "mid"}: { … })`}, a shorter label, or more gap`;
          if (free) where = free;
          else if (onTitle) warn(`link ${link.name}: its label "${link.label}" is written over a frame's title or small text at ${L.w} wide: ${how}`);
          else warn(`link ${link.name}: its label "${link.label}" is written over the box "${onBox.name}" at ${L.w} wide (the boxes are closer together than the label needs): ${how}${size === "l" ? "" : `, or narrow / mid: { label: "" }`}`);
        }
        written.push(where.box);
        svg("text", { class: "op-link-label", x: at(where.x), y: at(where.y), "text-anchor": where.anchor }, g).textContent = link.label;
      }
    }
    return { svg: root, layout: L };
  }

  /* the figure: title · the picture (three layouts) · the numbered flow · the color key */
  function opFigure(spec, options = {}) {
    const here = typeof location !== "undefined" ? decodeURIComponent(location.pathname.split("/").pop() || "") : "";
    const samePage = !spec.page || spec.page === here, target = spec.scene ? `${samePage ? "" : spec.page}#${spec.scene}-` : "";
    const hrefOf = (n) => (target && Number.isInteger(Number(n)) ? `${target}${Number(n)}` : "");
    const flow = (spec.flow || []).map((item, i) => (typeof item === "string" ? { n: i + 1, html: item } : { n: i + 1, ...item }));
    const problems = new Set(flow.filter((f) => f.tag === "problem").map((f) => Number(f.n))), fixes = new Set(flow.filter((f) => f.tag === "fix").map((f) => Number(f.n)));
    const warned = new Set(), warn = (text) => { if (!warned.has(text) && typeof console !== "undefined") { warned.add(text); console.warn(`K8sLab.onePicture "${spec.id || spec.title || ""}": ${text}`); } };
    const figure = el("figure", `one-picture${options.panel ? " op-in-sheet" : ""}`);
    if (spec.id) figure.dataset.picture = spec.id;
    const title = options.panel
      ? `<b class="op-title">${spec.page ? `<a href="${esc(spec.page)}">${esc(spec.id || "")}</a> ` : ""}${spec.title || ""}</b>`
      : `<b class="op-title">${spec.title || "The lesson in one picture"}</b>`;
    figure.innerHTML = `<figcaption class="op-head">${title}${options.panel ? "" : `<span class="op-hint">${target ? "A number = a step of the scene. Tap it to open that step." : ""}</span><button type="button" class="op-print" data-op-print>🖨 Print</button>`}</figcaption>`;
    const used = [], seen = new Set();
    let numbers = [];
    for (const size of Object.keys(OP.sizes)) {
      const holder = el("div", `op-pic op-${size}`), drawn = opDraw(spec, size, hrefOf, problems, warn, fixes);
      holder.appendChild(drawn.svg); figure.appendChild(holder);
      if (size === "l") for (const box of drawn.layout.all) { if (box.kind && !seen.has(box.kind) && !box.plain) { seen.add(box.kind); used.push(box.kind); } numbers = numbers.concat(box.nums, (box.lines || []).filter((l) => l.n !== undefined).map((l) => l.n)); }
    }
    if (flow.length) {
      const list = el("ol", "op-flow");
      list.innerHTML = flow.map((f) => `<li${f.tag ? ` class="${esc(f.tag)}"` : ""}>${hrefOf(f.n) ? `<a class="op-n" href="${esc(hrefOf(f.n))}" title="Open step ${esc(f.n)} of the scene">${esc(f.n)}</a>` : `<span class="op-n">${esc(f.n)}</span>`}<span>${f.html || ""}</span></li>`).join("");
      figure.appendChild(list);
    }
    const names = { ...OP_KINDS, ...spec.legend }, keys = used.filter((kind) => names[kind]);
    const legend = keys.map((kind) => `<span class="op-key" style="--c: var(--${esc(kind)})"><i></i>${names[kind]}</span>`).join("");
    if (!options.panel && legend) figure.appendChild(el("div", "op-legend", legend));
    /* a number that the scene does not have is a broken link: say so (the test kit fails on console warnings) */
    if (spec.scene && samePage) Promise.resolve().then(() => { const api = SCENES[spec.scene]; if (!api) return; for (const n of [...numbers, ...flow.map((f) => f.n)]) if (Number(n) > api.count || Number(n) < 1) warn(`number ${n}: the scene "${spec.scene}" has ${api.count} steps`); });
    return { el: figure, kinds: keys, names };
  }

  /* 🖨 Print: only this figure (or this sheet) goes to the printer. printOnly marks the block and the elements around it; style.css
     (PRINT) then leaves everything else out, so the figure starts at the top of page 1 and no empty pages follow */
  function printOnly(block, on) {
    if (!block || typeof document === "undefined") return;
    document.documentElement.classList.toggle("op-printing", on); block.classList.toggle("op-print-me", on);
    for (let up = block.parentElement; up && up !== document.documentElement; up = up.parentElement) up.classList.toggle("op-print-path", on);
  }
  function opPrint(block) {
    if (!block || typeof window === "undefined" || typeof window.print !== "function") return;
    const done = () => { printOnly(block, false); window.removeEventListener("afterprint", done); };
    printOnly(block, true);
    window.addEventListener("afterprint", done);
    window.print();
    setTimeout(done, 1500);                                          /* a browser that never fires afterprint */
  }
  let opPrintWatched = false;
  function watchPrintButtons() {
    if (opPrintWatched || typeof document === "undefined") return;
    opPrintWatched = true;
    document.addEventListener("click", (event) => { const button = event.target && event.target.closest ? event.target.closest("[data-op-print]") : null; if (button) opPrint(button.closest(".op-sheet, .one-picture")); });
  }

  const opSpec = (specOrId) => (typeof specOrId === "string" ? PICTURES[specOrId] || null : specOrId);
  function onePicture(container, specOrId) {
    const spec = opSpec(specOrId);
    if (!spec) { if (typeof console !== "undefined") console.warn(`K8sLab.onePicture: no picture "${specOrId}" (is its NN-MM-picture.js loaded?)`); return null; }
    const built = opFigure(spec);
    container.innerHTML = ""; container.appendChild(built.el);
    watchPrintButtons(); watchSceneLinks();
    return { el: built.el, spec };
  }
  onePicture.define = (id, spec) => { PICTURES[id] = { id, ...spec }; return PICTURES[id]; };
  onePicture.get = (id) => PICTURES[id] || null;
  /* a module's cheat sheet: several lessons' pictures as panels in a grid, one color key, one Print button */
  onePicture.sheet = (container, sheet) => {
    const specs = (sheet.pictures || []).map((p) => { const s = opSpec(p); if (!s && typeof console !== "undefined") console.warn(`K8sLab.onePicture.sheet: no picture "${p}" (is its NN-MM-picture.js loaded?)`); return s; }).filter(Boolean);
    container.classList.add("op-sheet"); container.style.setProperty("--cols", Math.max(1, Number(sheet.cols) || 2));
    container.innerHTML = `<div class="op-head"><b class="op-title">${sheet.title || "Cheat sheet"}</b><span class="op-hint">${sheet.sub || "One picture per lesson. A number opens that step of the lesson's scene."}</span><button type="button" class="op-print" data-op-print>🖨 Print</button></div><div class="op-grid"></div>`;
    const grid = container.querySelector(".op-grid"), names = {}, kinds = [];
    for (const spec of specs) {
      const built = opFigure(sheet.flow === false ? { ...spec, flow: [] } : spec, { panel: true });
      grid.appendChild(built.el);
      for (const kind of built.kinds) { if (!kinds.includes(kind)) kinds.push(kind); names[kind] = names[kind] || OP_KINDS[kind] || built.names[kind]; }
    }
    if (kinds.length) container.appendChild(el("div", "op-legend", kinds.map((kind) => `<span class="op-key" style="--c: var(--${esc(kind)})"><i></i>${{ ...names, ...sheet.legend }[kind]}</span>`).join("")));
    watchPrintButtons(); watchSceneLinks();
    return { el: container, pictures: specs };
  };
  /* the layout warnings of a picture (too wide for a layout, a link that crosses a box, an unknown box id), without drawing it: needs no
     browser.  node -e 'const K = require("./assets/lab.js"); global.K8sLab = K; require("./lessons/01-big-picture/01-02-picture.js");
     console.log(K.onePicture.check("01-02"))'   → [] when all three layouts are fine. (Link labels are checked when the picture is drawn) */
  onePicture.check = (specOrId) => { const spec = opSpec(specOrId), found = []; if (!spec) return [`no picture "${specOrId}"`]; for (const size of Object.keys(OP.sizes)) opLayout(spec, size, (text) => { if (!found.includes(text)) found.push(text); }); return found; };
  onePicture.printOnly = printOnly;                                   /* (block, true / false): for tests of the print layout */
  onePicture.sizes = OP.sizes;
  /* ══ end of ONE PICTURE ══ */

  /* ══ QUIZ: "Check yourself" (see QUIZ in the header) ══ */
  const QUIZ_TAGS = { what: "What is it?", why: "Why was it built?", where: "Where is it used?", how: "How does it work?", notfor: "What is it NOT for?", scenario: "Real scenario" };
  /* THE ORDER OF THE OPTIONS is the widget's, not the author's: the right option must not always be A. The seed is the question's own
     text, so the order is the same on every visit; the right options of four questions in a row stand in four different places.
     Write the options in any order (the right one first is fine), and never name an option by its place or letter in a text */
  const textSeed = (text) => { let seed = 2166136261; for (const c of String(text)) seed = Math.imul(seed ^ c.codePointAt(0), 16777619) >>> 0; return seed; };
  function quizOrder(questions) {
    let places = [];
    return questions.map(({ prompt, options }) => {
      if (!options) return null;
      const random = rng(textSeed(prompt)), order = shuffled(options.length, random), right = options.findIndex((option) => option.correct);
      if (!places.length) places = shuffled(4, random);
      const place = places.pop() % options.length, now = order.indexOf(right);
      if (right >= 0) [order[place], order[now]] = [order[now], order[place]];
      return order;
    });
  }
  let quizCount = 0;
  function quiz(container, questions) {
    const orders = quizOrder(questions);
    quizCount += 1;
    const quizId = container.id || `quiz${quizCount}`;
    const tagChip = (tag) => `<span class="chip quiz-tag">${esc(QUIZ_TAGS[tag] || tag)}</span>`;
    container.classList.add("quiz");
    container.innerHTML = "";
    container.append(el("p", "quiz-coverage muted", `Covers: ${[...new Set(questions.map((q) => q.tag))].map(tagChip).join(" ")} · nothing is saved or scored.`));
    questions.forEach((question, index) => {
      const qid = `${quizId}-q${index + 1}`, card = el("section", "quiz-q");
      card.setAttribute("aria-labelledby", `${qid}-prompt`);
      card.append(el("div", "quiz-head", `<span class="quiz-num">Q${index + 1}</span>${tagChip(question.tag)}`));
      const prompt = el("div", "quiz-prompt", question.prompt);
      prompt.id = `${qid}-prompt`;
      card.append(prompt);
      if (question.options) {
        const list = el("div", "quiz-options"), status = el("p", "quiz-status"), retry = el("button", "quiz-retry", "↺ Try again");
        list.setAttribute("role", "group"); list.setAttribute("aria-labelledby", prompt.id); status.setAttribute("aria-live", "polite");
        retry.type = "button"; retry.hidden = true;
        const letter = (k) => String.fromCharCode(65 + k);
        /* the round mark of an option: a letter (decoration, not read out), or after the answer ✔ / ✗ with a spoken name */
        const verdict = (r, sign, spoken) => { const mark = r.button.querySelector(".quiz-mark"); mark.textContent = sign;
          if (spoken) { mark.removeAttribute("aria-hidden"); mark.setAttribute("role", "img"); mark.setAttribute("aria-label", spoken); } else { mark.setAttribute("aria-hidden", "true"); mark.removeAttribute("role"); mark.removeAttribute("aria-label"); } };
        const rows = orders[index].map((n, k) => {
          const option = question.options[n], row = el("div", "quiz-option"), button = el("button", "quiz-choice", `<span class="quiz-mark" aria-hidden="true">${letter(k)}</span><span class="quiz-text">${option.text}</span>`);
          const explain = el("div", "quiz-explain", option.explain || "");
          button.type = "button"; button.setAttribute("aria-pressed", "false"); explain.id = `${qid}-o${k}`; explain.hidden = true;
          row.append(button, explain); list.append(row);
          button.addEventListener("click", () => {
            if (card.classList.contains("answered")) return;
            card.classList.add("answered");
            rows.forEach((r, j) => { r.row.classList.toggle("chosen", j === k); r.row.classList.add(r.option.correct ? "right" : "wrong"); r.button.setAttribute("aria-pressed", String(j === k)); verdict(r, r.option.correct ? "✔" : "✗", r.option.correct ? "correct" : "wrong"); r.explain.hidden = false; r.button.setAttribute("aria-describedby", r.explain.id); });
            status.className = `quiz-status ${option.correct ? "right" : "wrong"}`;
            status.textContent = option.correct ? "✔ Right. Read the other explanations too: each one teaches something." : "✗ Not quite. Every option now explains itself; the ✔ one is correct.";
            retry.hidden = false;
          });
          return { row, button, explain, option };
        });
        retry.addEventListener("click", () => {
          const chosen = list.querySelector(".chosen .quiz-choice");
          card.classList.remove("answered");
          rows.forEach((r, j) => { r.row.classList.remove("chosen", "right", "wrong"); r.button.setAttribute("aria-pressed", "false"); verdict(r, letter(j), ""); r.explain.hidden = true; r.button.removeAttribute("aria-describedby"); });
          status.className = "quiz-status"; status.textContent = "";
          (rows.find((r) => r.button === chosen) || rows[0]).button.focus({ preventScroll: true });      /* the button that had the focus goes away */
          retry.hidden = true;
        });
        card.append(list, status, retry);
      } else {
        if (question.hint) card.append(el("p", "quiz-hint muted", `💡 Hint: ${question.hint}`));
        const notes = el("textarea", "quiz-notes"), button = el("button", "quiz-reveal", "🤔 Reveal the model answer"), answer = el("div", "quiz-answer", `<strong>Model answer</strong>${question.reveal || ""}`);
        notes.rows = 2; notes.placeholder = "Think first. Type your answer here if it helps (it isn't saved)."; notes.setAttribute("aria-label", "Your answer (not saved)");
        button.type = "button"; answer.id = `${qid}-answer`; answer.hidden = true; button.setAttribute("aria-expanded", "false"); button.setAttribute("aria-controls", answer.id);
        button.addEventListener("click", () => { const open = answer.hidden; answer.hidden = !open; button.setAttribute("aria-expanded", String(open)); button.textContent = open ? "🙈 Hide the model answer" : "🤔 Reveal the model answer"; card.classList.toggle("answered", open); });
        card.append(notes, button, answer);
      }
      container.append(card);
    });
    keepCode(container);
    return { el: container, count: questions.length };
  }
  quiz.tags = QUIZ_TAGS;
  quiz.order = quizOrder;                                  /* (questions) → per question the order its options are shown in (null: a reveal question). No browser needed */
  /* ══ end of QUIZ ══ */

  return { sleep, fmt, num, signed, clamp, smoothstep, $, setText, setHtml, el, svg, rng, shuffled,
    stepper, slider, arrowhead, pointerToSvg,
    replay, wireAnimations, ticker, tween, player, pressOne, markCurrentNav, esc, chip, keepCode, explain, fillTokens, scene, onePicture, quiz };
})();

if (typeof module !== "undefined") module.exports = K8sLab;
