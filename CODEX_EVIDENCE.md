# Codex Evidence Pack

The project helps lifters answer two questions when they return to the gym. What did I do last time, and am I moving toward this week's target?

**Session metadata.** The initial chat used Codex in the GPT-6 family. The exact model label and reasoning effort for those turns and the inherited reviewer settings were unavailable. Future entries will record the displayed model and effort when observable, along with the reason for that choice. Stage descriptions summarize the user's requests.

| Stage | Request and Codex capability | Result and evidence |
| --- | --- | --- |
| Understand | Explore a set-and-rep tracker that shows ups, downs, and weekly trends. Use Superpowers brainstorming, a clickable mockup, and web browsing for the inspiration project and challenge rules. | The intended flow became daily logging, chart-to-set review, and a user-set weekly target. [Interactive mockup](docs/evidence/workout-timeline-mockup.html) · [Project design](docs/superpowers/specs/2026-12-02-gym-tracker-design.md) · [openGym reference](https://github.com/DuarteSantos8/openGym) |
| Plan | Plan an installable PWA with accounts and a recoverable history. Use the Superpowers writing-plans skill and review feasibility with a builder-check subagent. | The plan covers account ownership, offline changes, sync, and a runnable challenge release. [Implementation plan](docs/superpowers/plans/2026-12-02-gym-tracker.md) |
| Build | Use Codex workspace editing to build the approved PWA in focused changes. | Pending application implementation. Add links to the first working logging, progress, and sync commits. |
| Test | Use a terminal check to exercise the clickable timeline prototype. Later, use Codex to test the product flows and failure cases. | A Node check verified six sample sessions, the selected dip and its sets, both metrics, and exercise switching. The browser blocked opening the local preview. Product tests are pending. [Reproducible mockup check](docs/evidence/check-mockup.cjs) |
| Review | Use independent Codex builder-check subagents to read the original design and the revision adding auth and offline sync. | The review prompted an explicit Monday-to-Sunday target period. The revised review checked account isolation, restoration limits, and offline conflict behavior. Code review is pending. [Reviewed design](docs/superpowers/specs/2026-12-02-gym-tracker-design.md) |
| Document | Use Codex workspace editing to write contributor guidance and collect lifecycle evidence. | [Contributor instructions](AGENTS.md) and this evidence file exist. The application setup guide is pending. |
| Ship | Use Codex to prepare a versioned runnable release and check setup on a fresh checkout. | Pending. Add the verified release or live URL and the smoke-check result. |
| Automate | Use Codex to set up GitHub Actions to run checks on commits and pull requests and produce a release artifact. | Pending. Add the workflow and an actual run link once verified. |

Submission requirements and separate link fields were checked against the [challenge page](https://www.geeksforgeeks.org/build-with-codex-access-code) and the [official submission form](https://docs.google.com/forms/d/e/1FAIpQLScmhNGybHj5MBDIqfYy_u_bZWBR7xec9_VbiInaSVbRYESVjg/viewform).
