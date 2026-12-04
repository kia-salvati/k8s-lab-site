/* 07-04 Jobs and CronJobs: the lesson in one picture. Format: ONE PICTURE in assets/lab.js.
   Its own file, so the module's cheat sheet (in lesson 07-13) can load it too.
   The numbers are the steps of the scene "job" in 07-04-jobs-cronjobs.html. */
K8sLab.onePicture.define("07-04", {
  title: "A Job runs Pods until enough of them succeed. A CronJob creates Jobs on a schedule",
  label: "A CronJob creates a Job at each scheduled time; the Job controller creates Pods for the Job, counts the ones that succeed, replaces the ones that fail up to the back-off limit, and marks the Job Complete or Failed",
  page: "07-04-jobs-cronjobs.html", scene: "job",
  legend: { spec: "desired state: the CronJob and Job you write", controller: "controllers: CronJob and Job controller", workload: "your workload: Pods that run to completion",
    actual: "actual state: succeeded", fail: "failure" },
  root: { gap: 18, items: [
    { id: "cluster", label: "Cluster", gap: 40, cols: 1, items: [
      { plain: true, gap: 48, narrow: { cols: 1, gap: 26 }, items: [
        { id: "cj", label: "CronJob backup", sub: "schedule \"*/5 * * * *\" (minute hour day-of-month month day-of-week) · timeZone · concurrencyPolicy Allow / Forbid / Replace · startingDeadlineSeconds · history 3 + 1", kind: "spec", icon: "clock", n: [8, 9, 10], optional: true, wrap: 42 },
        { id: "job", label: "Job", sub: "completions 3 · parallelism 2 · backoffLimit 6 · activeDeadlineSeconds · ttlSecondsAfterFinished · suspend · template immutable", kind: "spec", icon: "doc", n: [1, 4, 7], wrap: 40 },
      ] },
      { plain: true, gap: 48, narrow: { cols: 1, gap: 26 }, items: [
        { id: "ctl", label: "Job + CronJob controllers", sub: "in kube-controller-manager · create Pods and Jobs, count results, clean up", kind: "controller", icon: "loop", n: [2, 5, 8], wrap: 36 },
        { id: "node", label: "Worker nodes", gap: 14, cols: 1, items: [
          { id: "pods", label: "Pods of the Job", sub: "restartPolicy Never (a new Pod per try) or OnFailure (restart in place) · exit 0 = Succeeded · finished Pods stay for their logs", kind: "workload", icon: "pod", n: [2, 3, 5], wrap: 40 },
        ] },
      ] },
    ] },
    { plain: true, narrow: { cols: 1 }, items: [
      { label: "What breaks", tone: "fail", wrap: 46, lines: [
        { n: 5, text: "Every try fails: 10 s, 20 s, 40 s … then BackoffLimitExceeded. The Job is Failed for good." },
        { n: 9, text: "A run outlasts its interval with concurrencyPolicy Allow: runs pile up." },
        "restartPolicy Always in a Job: refused.",
        "A valid schedule that never comes: 0 0 31 2 *.",
        "No ttlSecondsAfterFinished: finished Jobs and Pods collect forever.",
      ] },
      { label: "Fix and check", wrap: 44, lines: [
        { n: 6, text: "Read the failed Pods' logs, fix, delete the Job, create it again." },
        { n: 10, text: "concurrencyPolicy: Forbid (skip) or Replace (kill the old run)." },
        { n: 7, text: "ttlSecondsAfterFinished cleans up Job and Pods." },
        "kubectl get jobs · kubectl describe job NAME",
        "kubectl logs job/NAME",
        "kubectl create job test --from=cronjob/backup",
      ] },
      { label: "Remember", wrap: 40, lines: [
        "completions = how many must succeed; parallelism = how many at once.",
        "Indexed: each Pod gets JOB_COMPLETION_INDEX 0 … n−1.",
        "podFailurePolicy: FailJob on a bug's exit code, Ignore a node drain.",
        "A CronJob runs \"about once\" per time: make the work idempotent.",
      ] },
    ] },
  ] },
  links: [
    { from: "cj", to: "job", label: "creates" },
    { from: "ctl", to: "pods", label: "creates", narrow: { label: "" } },
  ],
  flow: [
    "<b>Create.</b> A Job: 3 completions, 2 at a time.",
    "<b>Run.</b> The controller starts 2 Pods.",
    "<b>Progress.</b> One succeeds; the third starts.",
    "<b>Complete.</b> 3 of 3: the Job is Complete; its Pods stay.",
    { tag: "problem", html: "<b>Fail.</b> Every Pod exits 1: back-off, then BackoffLimitExceeded." },
    { tag: "fix", html: "<b>Logs.</b> Read the failed Pods, fix, recreate the Job." },
    "<b>TTL.</b> ttlSecondsAfterFinished deletes Job and Pods.",
    "<b>Cron.</b> A CronJob creates one Job per scheduled time.",
    { tag: "problem", html: "<b>Overlap.</b> Slow runs with Allow: three Jobs at once." },
    { tag: "fix", html: "<b>Forbid.</b> Skip a run while the last one is active." },
  ],
});
