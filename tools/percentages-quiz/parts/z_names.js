/* =====================================================================
   NAMES — what a kind of question is called on the certificate and in
   the teacher's reports, and what each level says.
   ===================================================================== */
const CAT_NAMES = Object.assign(typeof CAT_F === "undefined" ? {} : CAT_F, {
  "pp-whole":"What is 100%?", "pp-of":"A percentage of an amount", "pp-frac":"Fractions and decimals of an amount", "pp-part":"One amount as a percentage of another", "pp-unit":"The same units first", "pp-way":"Choosing the calculation", "pp-cmp":"Comparing percentages", "pp-make":"Making amounts that fit", "pp-mis":"Explaining what is true and what isn’t",
  "ud-chg":"Percentage increase and decrease", "ud-mult":"A change as one multiplication", "ud-pch":"Finding the percentage change", "ud-back":"Back to 100%", "ud-two":"Two changes in a row", "ud-make":"Making changes that fit", "ud-mis":"Explaining mistakes with changes",
  "gp-gst":"Adding GST", "gp-gstb":"Finding the GST in a price", "gp-pl":"Profit or loss?", "gp-cost":"Profit and loss out of the cost", "gp-sell":"Profit and loss out of the selling price", "gp-set":"Setting a price", "gp-what":"A percentage of what?", "gp-make":"Making prices that fit", "gp-mis":"Explaining mistakes with prices",
  "px-chance":"Percentages in probability", "px-data":"Percentages from a graph", "px-area":"Percentages in area", "px-eq":"Percentages in equations"
});
const SUB = {
  pp:"Ten questions on parts of an amount: what 100% is, a percentage of it, and one amount as a percentage of another.",
  ud:"Ten questions on percentage change: up, down, two changes in a row, and back to where it started.",
  gp:"Ten questions on GST, profit and loss. Each time, ask: a percentage of what?",
  mix:"Ten questions from the whole topic: fractions, decimals, percentages, GST and profit."
};
const DESC = {
  pp:{ sweet:"Shade bars, read a percentage ruler, and use 10%.", mild:"Build a percentage from easy ones. The same units first.", medium:"Say what 100% is, compare, and use the calculator.", spicy:"More than 100%, make amounts that fit, and say what is always true." },
  ud:{ sweet:"See the change on a bar, and find where 100% is.", mild:"Find the change, then do it in one multiplication.", medium:"What was it before? Two changes, and the calculator.", spicy:"One number for two changes, and ways to get back to the start." },
  gp:{ sweet:"Read receipts and bars. Is it a profit or a loss?", mild:"Out of the cost, or out of the selling price?", medium:"Take the GST out of a price, and find what something cost.", spicy:"When it doesn’t say of what, and prices of your own." },
  mix:{ sweet:"Bars, rulers and pictures from the whole topic.", mild:"Count in the same parts, and find changes.", medium:"Say why first, with a calculator for some.", spicy:"Work backwards, compare and explain." }
};
