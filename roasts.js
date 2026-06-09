// roasts.js — hardcoded roast bank
// Roasts are bucketed by overall attendance average.
// Each roast is a function that receives a `data` object:
//   data.avg        — overall average percentage (number)
//   data.worst      — { name, pct } of the worst subject
//   data.best       — { name, pct } of the best subject
//   data.deadCount  — number of subjects below 60%
//   data.dangerCount— number of subjects between 60–74%
//   data.totalSubjects

const ROASTS = {

  // 85%+ — you're safe, but we can still clown you
  safe: [
    (d) => `${d.avg}% average? Okay nerd, go touch grass. Your professors probably know your name and not in a "oh no" way. Disgusting. Have some fun.`,
    (d) => `Congrats on your ${d.avg}% attendance. Your chair has your butt-print on it. The peon uncle nods at you every morning. You are the peon uncle's favorite child. Seek help.`,
    (d) => `${d.avg}% and you're still stressed? Bro you could literally sleep through ${d.best.name} and still be fine. Let the rest of us suffer in peace.`,
    (d) => `Sir/ma'am your attendance is ${d.avg}%. At this point you're not a student, you're the building's furniture. The janitor schedules around you.`,
    (d) => `${d.avg}%?? You attended every class including the ones that got cancelled. Touch a ceiling fan and cool off.`,
  ],

  // 75–84% — walking the line
  warning: [
    (d) => `${d.avg}% overall. You're not safe, you're not cooked — you're just vibing on the knife's edge like a complete maniac. One flu and you're done.`,
    (d) => `Bro ${d.worst.name} is at ${d.worst.pct}%. That subject is about 2 bunks away from becoming your villain origin story.`,
    (d) => `${d.avg}% average. You have the audacity to bunk classes and then check this app like it'll give you good news. This IS the bad news.`,
    (d) => `Your attendance is ${d.avg}%. You are a single cricket match, birthday party, or "yaar chal na" from detainment. Choose wisely.`,
    (d) => `${d.avg}% — statistically surviving. Emotionally? Completely cooked. ${d.worst.name} at ${d.worst.pct}% is sending you to therapy before detainment does.`,
  ],

  // 60–74% — below threshold, damage control mode
  danger: [
    (d) => `You have ${d.dangerCount} subject${d.dangerCount > 1 ? 's' : ''} below 75%. At this point your attendance sheet is a horror movie and you're the one who went upstairs. ALONE.`,
    (d) => `${d.worst.name} is at ${d.worst.pct}%. That number is not a percentage, that's a cry for help. Your professor has definitely noticed. They've made peace with it.`,
    (d) => `Overall ${d.avg}%. You need to attend class like your WiFi depends on it. Which it does. Because your parents will cut it when they find out.`,
    (d) => `Bhai ${d.avg}% mein kya hoga. The attendance register has your name in red pen. The HOD has your photo on the wall. Not as a topper.`,
    (d) => `${d.avg}% average with ${d.dangerCount} subject${d.dangerCount > 1 ? 's' : ''} in the danger zone. Your semester is not going badly — it's going clinically.`,
    (d) => `You skipped ${d.worst.name} so many times (${d.worst.pct}%) that the professor refers to your seat as "the haunted one." Legendary. Tragic. Same thing.`,
  ],

  // below 60% — full detainment imminent
  dead: [
    (d) => `${d.deadCount} subject${d.deadCount > 1 ? 's' : ''} below 60%. You're not in the danger zone. You ARE the danger zone. Walter White energy but make it academic.`,
    (d) => `${d.avg}% overall average. Your attendance is not a number, it's a statement. The statement is: "I have given up on this institution and possibly myself."`,
    (d) => `${d.worst.name} at ${d.worst.pct}%?? That's not attendance, that's a cameo appearance. You showed up, waved, and left. Like a Bollywood special appearance.`,
    (d) => `With ${d.avg}% average you don't need an attendance app. You need an exorcist, a lawyer, and a really good excuse for your parents.`,
    (d) => `Bro at ${d.avg}% even the attendance register has stopped expecting you. It just leaves your row blank now. Out of respect. Or grief. Probably grief.`,
    (d) => `${d.deadCount} subject${d.deadCount > 1 ? 's' : ''} below 60% and you opened this app like the numbers would lie to you. They don't. But your CPI might have to.`,
    (d) => `Your overall is ${d.avg}%. The library misses you. The classroom misses you. Your professor has started a missing persons file. Actually no they're relieved.`,
  ],
};

// pick a random roast from the right bucket
function getRoastText(subjects) {
  if (subjects.length === 0) {
    return "Add some subjects first, coward.";
  }

  const pcts = subjects.map(s => calcPct(s.attended, s.total));
  const avg = Math.round(pcts.reduce((a, b) => a + b, 0) / pcts.length);

  const sorted = subjects
    .map((s, i) => ({ name: s.name, pct: pcts[i] }))
    .sort((a, b) => a.pct - b.pct);

  const data = {
    avg,
    worst: sorted[0],
    best: sorted[sorted.length - 1],
    deadCount: pcts.filter(p => p < 60).length,
    dangerCount: pcts.filter(p => p >= 60 && p < 75).length,
    totalSubjects: subjects.length,
  };

  let bucket;
  if (avg >= 85)      bucket = ROASTS.safe;
  else if (avg >= 75) bucket = ROASTS.warning;
  else if (avg >= 60) bucket = ROASTS.danger;
  else                bucket = ROASTS.dead;

  const fn = bucket[Math.floor(Math.random() * bucket.length)];
  return fn(data);
}

// helper used by roasts.js (mirrors app.js)
function calcPct(attended, total) {
  if (total === 0) return 100;
  return Math.round((attended / total) * 100);
}
