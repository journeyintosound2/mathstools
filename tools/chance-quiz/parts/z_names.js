/* =====================================================================
   NAMES — what a kind of question is called on the certificate and in
   the teacher's reports, and what each level says.
   ===================================================================== */
const CAT_NAMES = {
  "ss-list":"The sample space", "ss-eq":"Are they equally likely?", "ss-in":"Who is in?", "ss-ch":"The chance of an event", "ss-line":"From impossible to certain", "ss-call":"Making a call", "ss-back":"Working back from a chance", "ss-mis":"Explaining mistakes with chance",
  "so-bag":"Which bag is better?", "so-fix":"Changing a bag to fit a chance", "so-wheel":"Reading and making a wheel", "so-miss":"Finding a missing chance", "so-can":"Could the table be right?", "so-back":"Working back from a clue", "so-mis":"Explaining how chances share 1",
  "ce-name":"Everyone else: the complement", "ce-pair":"Are they complementary?", "ce-one":"Taking a chance from 1", "ce-pic":"One event in different pictures", "ce-back":"Working back from the complement", "ce-mis":"Explaining what complementary means",
  "eo-way":"Count it or try it?", "eo-exp":"What we expect", "eo-obs":"What we got", "eo-tog":"Putting results together", "eo-fair":"Fair or biased?", "eo-long":"More goes, better estimates", "eo-rand":"Random numbers", "eo-mis":"Explaining expected and observed",
  "mx-way":"Choosing the way in", "mx-alg":"Algebra with chances", "mx-day":"A stall with several steps"
};
const SUB = {
  ss:"Ten questions on what could happen. None missed, and none twice.",
  so:"Ten questions on sharing out 1. All the chances together make 1.",
  ce:"Ten questions on an event and everyone else. The two chances make 1.",
  eo:"Ten questions on what we expect, and what we got.",
  mix:"Ten questions from the whole topic: sample spaces, chances that share 1, complements, and results."
};
const DESC = {
  ss:{ sweet:"What could happen? Who is in? Count them.", mild:"Write a chance as a fraction. Are they equally likely?", medium:"Decimals and percentages, and a call that fits.", spicy:"Work backwards, and say what is always true." },
  so:{ sweet:"Two bags. Which one gives you the better chance?", mild:"Change a bag, read a wheel, and find what is missing.", medium:"Decimals and percentages. Could the table be right?", spicy:"Use the clues to find every chance." },
  ce:{ sweet:"Who is in, and who is everyone else?", mild:"Take a chance from 1. Is everyone in exactly one of them?", medium:"Decimals and percentages. Which side is quicker to count?", spicy:"Work backwards, and explain why a pair isn’t complementary." },
  eo:{ sweet:"Can we count it, or do we have to try it?", mild:"What do we expect? What did we get?", medium:"Put the results together. Is it fair?", spicy:"How many goes? How sure can we be?" },
  mix:{ sweet:"Bags, classes, wheels and cups.", mild:"Fractions, everyone else, and what we expect.", medium:"Choose the way in. Decimals and percentages.", spicy:"Work backwards, use algebra, and judge a result." }
};
