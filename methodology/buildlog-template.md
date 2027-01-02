# BUILDLOG Template

Part of the **ModelTweaking Building Methodology**. The log is the receipt: a permanent, public record of what was tried, what it cost, what broke & what shipped. Scrum's review evaporates when the meeting ends; a log stays on the record & any lane — human or agent — can load it cold & know the truth.

Start a project log from this skeleton. Append entries; never rewrite history. A correction gets its own entry that names what it replaces.

---

# BUILDLOG — [project name]

## The method

- **The human** is the entrant & the quarterback: final calls, accounts & sign-ins stay human.
- **Three lanes.** Dev: builders stage the work. QA: the human & reviewers approve. Production: one coordinator checks the work line by line & ships it.
- **All lanes edit dev. The coordinator alone pushes to production.**
- **Playtest verdicts outrank plans.** A verdict from the chair is a design document.
- **Budget posture.** Lean on purpose. Every entry states its cash cost, even when the cost is $0.
- **Archive rule.** Nothing is deleted. Superseded builds stay in the repo with their history intact; pivots are cheaper when the old road stays on the map.

## Entries

### [Date] — [Pass N: short title]

- What changed, in plain words: the build, the files, the commit.
- The verdict that caused it, quoted in the human's own words when there is one.
- What it cost: cash, credits, time.
- What is still open when the entry closes.

---

## Rules for keeping the log

1. **Write the entry in the same session as the work.** A log reconstructed later is a story, not a receipt.
2. **Quote verdicts verbatim.** "Felt right" is data; a paraphrase is not.
3. **State costs every time.** The $0 lines are the ones readers trust the $20 lines because of.
4. **Record the failures at full size.** A parked build with its reason teaches more than a shipped one without.
5. **The log is publish-bound text.** Run the project's style checks on every entry before it commits.
