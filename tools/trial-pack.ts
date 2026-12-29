/**
 * Prints what a small trial with children needs: docs/TRIAL_PACK.pdf. Safety rules, guardian consent form, watch sheet.
 *   pnpm trial:pack
 * The forms are blank here. Never commit a filled one.
 */
import { box, choice, line, printSheet, top } from "./print-sheet.js";

const rule = (n: number) => `<div class="rule"></div>`.repeat(n);
const ticks = (items: string[]) => items.map((x) => `<p class="tick row">${box}<span>${x}</span></p>`).join("");

const safety = `${top("Safety rules", "Moye trial with children aged 5 to 7")}
<p>Everyone helping with the trial reads this page and signs it before meeting a child. If one rule cannot be kept, the session does not happen.</p>
<div class="two"><div>${line("Safeguarding lead")}</div><div>${line("Phone")}</div></div>
<p>The lead is an adult who is not running the sessions. They hold the consent forms, and they decide what happens if someone is worried about a child.</p>
<h3>Before</h3><ol>
<li>Get written advice on whether this needs ethics approval, from a research ethics committee. If it does, wait for the approval.</li>
<li>Every helper gives the lead a government ID and two people who can speak for their conduct with children. The lead calls both.</li>
<li>A guardian has read or heard the consent form, asked their questions and signed. The lead has seen their ID.</li></ol>
<h3>During</h3><ol>
<li>The guardian, or an adult they chose, stays in the room and can see the child the whole time. No helper is ever alone with a child.</li>
<li>Ask the child if they want to play. A child who says no, turns away, cries or goes quiet has said stop. Stop at once and thank them.</li>
<li>Twenty minutes at most, once a day.</li>
<li>No photos, video or sound recording, by anyone. No touching the child. No food, gifts or money.</li>
<li>Use our phone, never the family's. Keep it off the charger while a child holds it.</li>
<li>Do not test, score or compare a child in front of anyone. Never message a child afterwards.</li></ol>
<h3>If you are worried about a child</h3><ol>
<li>If a child tells you something, listen and stay calm. Do not ask leading questions, and do not promise to keep it secret.</li>
<li>If the child is in danger now, call 112.</li>
<li>Call the lead the same day. Write down what you saw or heard, in the child's own words, with the time.</li>
<li>In Lagos the lead reports to the Domestic and Sexual Violence Agency, free, on 0 8000 333 333. If the worry is about the guardian, do not raise it with them first.</li>
<li>If the worry is about a helper or the lead, call the agency yourself. That helper meets no more children.</li></ol>
<h3>Notes and names</h3><ol>
<li>The watch sheet has a code such as C1, never a name. The code is written on the consent form, and the lead keeps those forms locked away from the notes.</li>
<li>On the phone, type the code as the nickname. After the last child each day, and before a fifth child, clear Moye's site data in the browser.</li>
<li>Destroy the watch sheets by 31 March 2027 and the consent forms by 31 December 2027.</li>
<li>If a form or sheet is lost or seen by the wrong person, tell the lead the same day. The lead tells the guardian.</li></ol>
<p class="ask">I have read these rules and I will keep them.</p>
<table class="signs"><thead><tr><th>Name</th><th>Role</th><th>Signature</th><th>Date</th></tr></thead><tbody>${"<tr><td></td><td></td><td></td><td></td></tr>".repeat(4)}</tbody></table>`;

const consent = `<section>${top("Guardian consent form", "Trying Moye with your child")}
<div class="big form"><p>We made Moye, a free learning app for young children. We want to watch children aged 5 to 7 use it, so we can find what is confusing and fix it. We are testing the app. We are not testing your child.</p>
<h3>What will happen</h3><ul>
<li>Your child uses Moye on our phone for up to 20 minutes: counting, listening, letters and short words.</li>
<li>You, or an adult you choose, stay in the room the whole time.</li>
<li>One of us sits beside your child and writes down where they get stuck.</li>
<li>We ask your child first. If they do not want to, or want to stop, we stop.</li></ul>
<h3>What we keep</h3><ul>
<li>Notes about how the app worked, with a code in place of your child's name. We also note their age and class.</li>
<li>This form, locked away from the notes. We look at your ID to check who is signing. We do not copy it.</li>
<li>No photos, video or sound recording. Moye keeps its answers on our phone, and we clear them the same day.</li>
<li>We destroy the notes by 31 March 2027 and this form by 31 December 2027.</li></ul>
<h3>How we use it</h3><ul>
<li>To fix Moye, and to tell the judges of a competition called XPRIZE Accelerate Learning what we learned. We do not give them your child's name, school or address.</li>
<li>There is one exception. If we are worried that a child is not safe, we tell the people whose job is to protect children.</li></ul>
<h3>Good and bad sides</h3><ul>
<li>Your child may enjoy it, but we cannot promise they will learn anything. They may get tired or annoyed by a question.</li>
<li>There is no payment. Saying no changes nothing for you, your child or their school.</li></ul>
<h3>You can change your mind</h3><ul>
<li>Stop at any time, with no reason. You can ask to see your child's notes, or have them destroyed. After 31 January 2027 what we learned may already be in our entry, without any name.</li>
<li>If you are unhappy with how we handle your information, you can also complain to the Nigeria Data Protection Commission.</li></ul></div>
<div class="two">${line("Person running the trial")}${line("Phone")}${line("Safeguarding lead")}${line("Phone")}</div></section>
<section><h2>Your decision</h2><p>Tick each one you agree with. We need all five ticks to go ahead.</p>
<div class="big">${ticks([
  "I have read this form, or someone read it to me in a language I understand.",
  "I asked my questions and I am happy with the answers.",
  "I am this child's parent or legal guardian.",
  "My child may use Moye while you watch and take notes.",
  "You may use what you learn, without my child's name, to fix Moye and in your XPRIZE entry.",
])}</div>
<div class="gap"></div>${line("Child's name")}<div class="two">${line("Child's age")}${line("Class")}</div>${line("Your name")}${line("You are the child's (mother, father, guardian)")}${line("Phone")}<div class="two">${line("Signature or thumbprint")}${line("Date")}</div>
<p class="ask">Who will stay in the room?</p>${choice(["Me", "Another adult I choose"])}${line("Their name, if not you")}
<h3>If the form was read aloud</h3><p>A witness who is not part of the trial signs here to say it was read in full and the guardian agreed freely.</p>${line("Language used")}<div class="two">${line("Witness name")}${line("Signature")}</div>
<div class="office"><h3>For the safeguarding lead</h3>${choice(["I saw the guardian's ID", "I gave them a copy of this form"])}<div class="two">${line("Child's code")}${line("Date")}</div>${line("Signature")}</div></section>`;

const tasks: [string, string, string][] = [
  ["1", "Hand over First Steps.", "Do they pick a picture without help?"],
  ["2", "First Steps, the first six questions.", "Do they know what to do from the voice alone?"],
  ["3", "First Steps, a missed answer.", "Do they use the help and try again, or stop?"],
  ["4", "First Steps, six more. Adding and first letters come in here.", "Do they count both groups? Do they say the word to themselves?"],
  ["5", "Counting to 10, first three questions.", "Do they count the picture, or guess?"],
  ["6", "First and Middle Sounds, first two questions.", "Can they hear the sounds clearly?"],
  ["7", "Ask them to stop and come back.", "Can they find the way out?"],
];

const watch = `<section>${top("Watch sheet", "One for each child. Write the code, never the name.")}
<div class="four">${line("Code")}${line("Age")}${line("Class")}${line("Date")}</div><div class="four">${line("Phone")}${line("Start")}${line("End")}${line("Watcher")}</div>
<p class="ask">Before the child arrives</p><div class="ready">${ticks(["Consent form signed", "Guardian or their adult is here", "First Steps opened once online, then internet off", "Nickname set to the code, Nigeria course", "Sound on and loud enough", "A picture no other child has used"])}</div>
<p class="ask">Say this to the child</p>
<p class="say">I made a game and I want to know if it is good. I am checking the game, not you. You can stop any time. Just say stop. Do you want to try it?</p>
${choice(["Yes", "No, so we stopped here"])}
<p>Then stay quiet. Count to ten in your head before you help. If they ask you something, say: what do you think?</p>
<table class="tasks"><colgroup><col style="width:5%"><col style="width:27%"><col style="width:27%"><col style="width:8%"><col style="width:8%"><col style="width:9%"><col style="width:16%"></colgroup>
<thead><tr><th></th><th>What they do</th><th>Watch for</th><th>Alone</th><th>Helped</th><th>Stopped</th><th>Where stuck</th></tr></thead><tbody>${tasks
  .map(([n, a, w]) => `<tr><td>${n}</td><td>${a}</td><td>${w}</td><td class="mark">${box}</td><td class="mark">${box}</td><td class="mark">${box}</td><td></td></tr>`)
  .join("")}</tbody></table>
<p class="after">Stop at 20 minutes, even if tasks are left. Leave blank what they did not reach.</p></section>
<section><h2>What you saw</h2><p>Write what the child did and said, not why you think they did it.</p>
<p class="ask">The first place they got stuck</p>${rule(3)}
<p class="ask after">Words they could not read, or did not understand</p>${rule(3)}
<p class="ask after">What they said, in their own words</p>${rule(4)}
<p class="ask after">What made them smile, or want to go on</p>${rule(2)}
<p class="ask after">Did the phone or the app go wrong?</p>${rule(2)}
<p class="ask after">Ask the child: which part was hard? Would you play it again?</p>${rule(2)}
<p class="ask after">Ask the guardian: what would you change?</p>${rule(2)}
<p class="ask after">How did it end?</p>${choice(["Finished", "Time ran out", "Child stopped", "We stopped"])}
<p>Do not write a score. Five children can show us what is confusing. They cannot show that Moye teaches.</p></section>`;

const extra = `.two{display:grid;grid-template-columns:1fr 1fr;gap:0 18pt}.four{display:grid;grid-template-columns:repeat(4,1fr);gap:0 14pt}.row{display:flex;align-items:flex-start}.row .box{flex:none;margin-top:1pt}.signs td{height:22pt}.tasks td{height:34pt}.mark{text-align:center}
.ready{display:grid;grid-template-columns:1fr 1fr;gap:0 18pt;margin-bottom:8pt}.say,.office{width:calc(100% - 1pt)}.say{font-size:12pt;border:1pt solid #2b1a3d;border-radius:4pt;padding:8pt}.office{border:1pt solid #2b1a3d;border-radius:4pt;padding:10pt 10pt 0;margin-top:8pt}.gap{height:12pt}.after{margin-top:14pt}.form{font-size:10.5pt}.form li{margin-bottom:3pt}.form ul{margin-bottom:8pt}`;

void printSheet({ title: "Moye: trial pack", body: safety + consent + watch, extra, foot: "Moye trial pack, draft of 28 December 2026", file: "docs/TRIAL_PACK.pdf" })
  .then(() => console.log("trial:pack wrote docs/TRIAL_PACK.pdf"));
