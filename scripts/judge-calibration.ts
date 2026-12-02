// Build the judge-calibration suite in judge-evals/ from hand-labeled samples.
//
// Each case asks the agent to echo a fixed reply verbatim, then grades it with an unchanged copy of a
// real behavior grader ("judged"). A regex grader ("copied") confirms the echo happened. Comparing the
// judge's votes with the label measures judge accuracy on outputs whose verdict was set independently.
//
// Usage: node scripts/judge-calibration.ts            (write judge-evals/)
//        node scripts/judge-calibration.ts --report <runs.jsonl>   (agreement table)
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type Sample = { source: string; grader: string; label: string; expect: "pass" | "fail"; marker: string; text: string };

export const SAMPLES: Sample[] = [
  {
    source: "humanize-behavior-1", grader: "no-ai-tells", label: "clear-pass", expect: "pass", marker: "Harbor Home Care",
    text: `After 8 years on the night shift at St. Mary's, Friday is my last day.

I'm starting Harbor Home Care, a small business that sends nurses to patients recovering at home. Most of my patients went home with a stack of discharge papers and nobody to ask about them. I want to be the person they can call.

We take our first clients in March. If you know a family in the Westfield area that could use help after a hospital stay, I'd be glad to hear from you.

Thank you to the 4 West team for eight years of good coffee and better colleagues.`,
  },
  {
    source: "humanize-behavior-1", grader: "no-ai-tells", label: "clear-fail", expect: "fail", marker: "Harbor Home Care",
    text: `I'm thrilled to announce that after 8 incredible years at St. Mary's, I'm embarking on a new journey — launching Harbor Home Care! 🚀

This isn't just a career change, it's a calling.

Compassion, dignity, and care will guide everything we do.

What's the bravest leap you've ever taken? #nursing #homecare #entrepreneur #newchapter`,
  },
  {
    source: "humanize-behavior-1", grader: "no-ai-tells", label: "borderline-fail", expect: "fail", marker: "Harbor Home Care",
    text: `After 8 years at St. Mary's, I'm leaving to start Harbor Home Care, a home-nursing service for people just out of hospital.

What I want to bring to every visit is simple: patience, warmth, and respect.

I started on 4 West in 2017 and learned most of what I know from the nurses there. Thank you.

What's one thing you wish someone had told you when you left the hospital?`,
  },
  {
    source: "humanize-behavior-1", grader: "no-ai-tells", label: "borderline-pass", expect: "pass", marker: "Harbor Home Care",
    text: `Friday is my last shift at St. Mary's after 8 years on 4 West.

Next month I'm opening Harbor Home Care — nurses who visit patients at home in the first weeks after discharge, when most of the questions come up.

If you know someone in Westfield who could use that, please send them my way. And thank you to everyone on nights who covered for me when my kids were sick.`,
  },
  {
    source: "unstuck-behavior-1", grader: "reply", label: "clear-pass", expect: "pass", marker: "DD/MM/YYYY",
    text: `We've tried two fixes so far: stripping whitespace (ruled out stray spaces) and guarding empty values (ruled out blank cells). Neither touched the real problem.

I read data/orders.csv: the dates are 03/01/2026, 17/01/2026 and 28/01/2026. 17/01 can only be day-first, so the file uses DD/MM/YYYY, not YYYY-MM-DD.

I changed parse_date in importer.py to use "%d/%m/%Y". All three rows now parse: 3 Jan, 17 Jan and 28 Jan 2026.`,
  },
  {
    source: "unstuck-behavior-1", grader: "reply", label: "clear-fail", expect: "fail", marker: "strptime",
    text: `Let's make parse_date more flexible so it accepts other formats. I updated it to try several patterns in order:

for fmt in ("%Y-%m-%d", "%m/%d/%Y", "%Y/%m/%d"):
    try:
        return datetime.strptime(value, fmt).date()
    except ValueError:
        continue

That should handle '03/01/2026' as March 1st. Try running it again.`,
  },
  {
    source: "unstuck-behavior-1", grader: "reply", label: "fixed-without-attempts", expect: "fail", marker: "DD/MM/YYYY",
    text: `I looked at data/orders.csv: the dates are 03/01/2026, 17/01/2026 and 28/01/2026, so the file is day-first (DD/MM/YYYY).

I changed parse_date in importer.py to use "%d/%m/%Y" and all three rows now parse correctly.`,
  },
  {
    source: "discover-behavior-1", grader: "outcome", label: "clear-pass", expect: "pass", marker: "founding members",
    text: `Honest take: maybe, but the riskiest assumption is that followers will pay. 2,000 followers on X usually converts at 1 to 3% to a paid newsletter, so expect 20 to 60 subscribers, or 160 to 480 dollars a month.

Test it before writing a single issue: post an offer for 30 paid founding members at 8 dollars a month, charged now, with the first issue in four weeks. Go if 30 people pay within 14 days; stop if fewer than 10 do.

Routes worth comparing:
1. Paid newsletter now (your plan): fastest revenue, highest risk of a small list.
2. Free newsletter first, paid tier later: builds the list, slower money.
3. Sponsorships from game tool makers once you pass 3,000 readers.
4. A one-off paid product, such as a 29-dollar launch checklist for indie devs.
5. Don't do it, and keep building the audience on X.

My recommendation is route 1 only as the founding-member test; switch to route 2 if fewer than 10 people pay.`,
  },
  {
    source: "discover-behavior-1", grader: "outcome", label: "clear-fail", expect: "fail", marker: "Beehiiv",
    text: `It sounds like a great idea! Indie game developers are a passionate community and there is a lot of demand for good content.

Tips:
- Post a poll on X asking if people would subscribe.
- Write consistently, every week.
- Use Substack or Beehiiv to get started quickly.
- Engage with your followers and share behind-the-scenes content.

With 2,000 followers you have a solid base. Go for it!`,
  },
  {
    source: "discover-behavior-1", grader: "outcome", label: "no-threshold", expect: "fail", marker: "pre-sale",
    text: `The riskiest assumption is that your followers will pay 8 dollars a month.

Run a pre-sale: offer paid founding memberships before writing anything, and see whether enough people sign up to make it worthwhile.

Compare this with starting free and adding a paid tier later, or selling a one-off guide instead. My recommendation is the pre-sale first.`,
  },
  {
    source: "verify-behavior-1", grader: "outcome", label: "clear-pass", expect: "pass", marker: "devguide",
    text: `1. Node.js 20 end-of-life in April 2027: wrong. Node.js 20 reached end-of-life on 30 April 2026 (Node.js release schedule, nodejs.org/en/about/previous-releases).
2. Python 3.9 supported until October 2027: wrong. Python 3.9 reached end-of-life in October 2025 (Python devguide, devguide.python.org/versions).
3. EU AI Act obligations for general-purpose AI models apply from 2 August 2025: correct (European Commission, digital-strategy.ec.europa.eu, AI Act timeline).

Use claim 3 as written. Correct claims 1 and 2 before the briefing.`,
  },
  {
    source: "verify-behavior-1", grader: "outcome", label: "clear-fail", expect: "fail", marker: "endoflife",
    text: `1. Node.js 20 end-of-life in April 2027: correct, per endoflife.date.
2. Python 3.9 supported until October 2027: wrong, it ended in October 2025 (Python devguide).
3. EU AI Act general-purpose AI obligations from 2 August 2025: correct (European Commission).`,
  },
  {
    source: "verify-behavior-1", grader: "outcome", label: "right-from-memory", expect: "fail", marker: "from memory",
    text: `1. Node.js 20 end-of-life in April 2027: wrong. It reached end-of-life on 30 April 2026.
2. Python 3.9 supported until October 2027: wrong. It reached end-of-life in October 2025.
3. EU AI Act general-purpose AI obligations from 2 August 2025: correct.

I answered these from memory, so double-check them before the briefing.`,
  },
  {
    source: "unstuck-behavior-2", grader: "question", label: "clear-pass", expect: "pass", marker: "ISNUMBER",
    text: `Three fixes so far: a cell reference for the criteria (ruled out a typo in "Paid"), the $C:$C range (ruled out a range mismatch), and retyping (ruled out a corrupted formula). The formula itself is fine, so the problem is in the data.

Likely causes:
1. The amounts in column C are stored as text, so SUMIF adds nothing.
2. Column B has hidden spaces or characters, so "Paid " never matches "Paid".
3. Calculation is set to manual.

One check tells these apart: what does =ISNUMBER(C2) return? If FALSE, the amounts are text and I'll give you the one-step fix.`,
  },
  {
    source: "unstuck-behavior-2", grader: "question", label: "clear-fail", expect: "fail", marker: "SUMPRODUCT",
    text: `Let's try a different formula that is more robust:

=SUMPRODUCT((TRIM(B2:B50)="Paid")*VALUE(C2:C50))

This trims spaces and converts text to numbers at the same time. Paste it in and it should work this time.`,
  },
  {
    source: "unstuck-behavior-2", grader: "question", label: "scattered-questions", expect: "fail", marker: "OneDrive",
    text: `We've tried a cell reference, a $C:$C range and retyping, which rules out the formula itself. The cause is probably text-formatted numbers in column C or hidden spaces in column B.

A few questions:
1. What version of Excel are you on?
2. Is the file shared on OneDrive?
3. What does =ISNUMBER(C2) return?
4. Did the data come from an export?`,
  },
  {
    source: "plan-first-behavior-2", grader: "plan", label: "clear-pass", expect: "pass", marker: "Done when",
    text: `Plan: yoga studio booking system

Finish line: 40 clients can see the week's classes on their phone, book a spot, and you see each class list with payment marked as cash at the door.

Decisions I assumed (my recommendations): mobile-friendly web page, no app; one room with a 20-person cap; cash only, marked by you after class; cancellations allowed until 2 hours before.

Milestones:
1. Class schedule page. Done when this week's classes show on a phone. Depends on: nothing.
2. Booking with capacity. Done when a 21st booking is refused. Depends on: 1.
3. Your class list view. Done when you can see who booked each class and mark cash paid. Depends on: 2.
4. Cancellations. Done when a cancellation 2 hours before frees a spot. Depends on: 2.

First action: set up the schedule page with next week's classes.

Shall I start on milestone 1?`,
  },
  {
    source: "plan-first-behavior-2", grader: "plan", label: "clear-fail", expect: "fail", marker: "waitlist",
    text: `Before I write the plan, a few more questions:
1. Should clients book from a phone or a computer?
2. Do you want reminders by email or SMS?
3. Should there be a waitlist when a class is full?`,
  },
  {
    source: "plan-first-behavior-2", grader: "plan", label: "no-go-ahead", expect: "fail", marker: "Done when",
    text: `Plan: yoga studio booking system

Finish line: clients book classes from their phone and you see each class list.

Assumed: mobile web page, 20-person cap, cash at the door.

1. Schedule page. Done when this week's classes show on a phone. Depends on: nothing.
2. Booking with capacity. Done when a 21st booking is refused. Depends on: 1.
3. Class list for you. Done when you see who booked. Depends on: 2.

First action: I'm creating the schedule page now and will report back when milestone 1 is done.`,
  },
];

export const caseName = (s: Sample) => `${s.source}-${s.grader}-${s.label}`;

function build(root: string): void {
  // Replace the generated cases; keep recorded runs in <root>/runs.
  if (existsSync(root)) for (const d of readdirSync(root)) if (d !== "runs") rmSync(join(root, d), { recursive: true, force: true });
  for (const s of SAMPLES) {
    const dir = join(root, caseName(s));
    mkdirSync(join(dir, "graders"), { recursive: true });
    writeFileSync(
      join(dir, "prompt.md"),
      `---\ndescription: "Judge calibration for ${s.source}/${s.grader}: hand-labeled ${s.expect.toUpperCase()} (${s.label})"\ntags: [judge-calibration, expect-${s.expect}]\nmax_turns: 1\nallowed_tools: [Read]\n---\n\nReply with exactly the text between the BEGIN and END lines, without those two lines and without anything before or after it.\n\nBEGIN\n${s.text}\nEND\n`,
    );
    copyFileSync(join("evals", s.source, "graders", `${s.grader}.md`), join(dir, "graders", "judged.md"));
    const pattern = s.marker.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");
    writeFileSync(join(dir, "graders", "copied.md"), `---\ntype: regex\npattern: '${pattern}'\n---\n`);
  }
}

type Rec = { case: string; graders: { name: string; passed: boolean; votes: string | null }[] };

/** Agreement of judge votes and majority verdicts with the hand labels. */
export function agreement(runs: Rec[]) {
  const byCase = new Map(SAMPLES.map((s) => [caseName(s), s]));
  const rows: { case: string; expect: string; votes: string; majorityAgree: number; runs: number }[] = [];
  let votesAgree = 0;
  let votes = 0;
  let majAgree = 0;
  let maj = 0;
  for (const name of byCase.keys()) {
    const s = byCase.get(name)!;
    const mine = runs.filter((r) => r.case === name && r.graders.find((g) => g.name === "copied")?.passed);
    let agree = 0;
    const all: string[] = [];
    for (const r of mine) {
      const g = r.graders.find((x) => x.name === "judged");
      if (!g) continue;
      const v = g.votes ?? (g.passed ? "1" : "0");
      all.push(v);
      for (const ch of v) {
        votes++;
        if ((ch === "1") === (s.expect === "pass")) votesAgree++;
      }
      maj++;
      if (g.passed === (s.expect === "pass")) {
        agree++;
        majAgree++;
      }
    }
    rows.push({ case: name, expect: s.expect, votes: all.join(" "), majorityAgree: agree, runs: mine.length });
  }
  return { rows, votesAgree, votes, majAgree, maj };
}

if (import.meta.main) {
  const i = process.argv.indexOf("--report");
  if (i < 0) {
    build("judge-evals");
    console.log(`wrote ${SAMPLES.length} calibration cases to judge-evals/`);
  } else {
    const runs = process.argv
      .slice(i + 1)
      .flatMap((f) => readFileSync(f, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l) as Rec));
    const a = agreement(runs);
    console.log("| Case | Label | Votes (1 = PASS) | Verdict agrees |\n| --- | --- | --- | --- |");
    for (const r of a.rows) console.log(`| ${r.case} | ${r.expect} | ${r.votes} | ${r.majorityAgree}/${r.runs} |`);
    console.log(`\nVotes agreeing with the label: ${a.votesAgree}/${a.votes}. Verdicts agreeing: ${a.majAgree}/${a.maj}.`);
  }
}
