# Packet Template

Part of the **ModelTweaking Building Methodology**. A packet is our unit of work: one written assignment that a lane — human or agent — can execute cold, with no meeting & no back-channel. If the receiver has to ask what you meant, the packet failed, not the receiver.

Copy this skeleton, fill every section & send it as one document or one email.

---

## Packet NNN — [short title]

**From:** [name, lane] · **To:** [name, lane] · **Date:** [date]
**Repo / workspace:** [where the work lands] · **Branch:** dev (all lanes edit dev; production pushes are the coordinator's job)

### Context

Two or three sentences: what exists, what just changed & why this work exists now. Link the receipts (log entries, live pages, prior packets) instead of retelling them.

### What is locked

The decisions the receiver must not reopen: structure, numbers, names, rules. Quote the human's verdicts in the human's own words when a verdict set the lock.

### The work

The deliverables, numbered. For each: the file or artifact, its format & where it goes.

### Contracts & schemas

The exact interfaces the work must fit: key lists, file formats, size limits, naming rules. Point at the contract document when one exists; paste the relevant slice when it does not.

### Acceptance checks

How the coordinator will verify the work: the commands, the greps, the live checks & the human playtest. The receiver runs these before handing back.

### What is parked

Adjacent ideas that are explicitly out of scope for this packet, so the receiver does not build them & the sender does not expect them.

### Hand-back

How the work returns: the channel, the format & what the reply must contain (files, check results, open questions, pushback). Pushback is welcome & expected — a lane that spots a flaw in the packet says so in the hand-back, in plain words.

---

## Why it works

- **Cold-start test.** Gem built a full chassis revision from packets & contracts alone, without sitting in the conversations that produced them. A packet that passes the cold-start test is the methodology working.
- **Locks up front.** Most rework is a reopened decision. Naming the locks costs one paragraph & saves a rebuild.
- **Checks inside the assignment.** Verification is part of the work, not a surprise at the end.
