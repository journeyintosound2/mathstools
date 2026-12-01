/* Decimal Zoom Rounding — the shared zoom engine (/online-quizzes/shared/zoom-rounding.js) on decimals. */
ZoomRounding({
  mode:"decimal", tool:"Decimal Zoom Rounding Quiz", title:"Rounding Decimals", mastery:"rounding-decimals", topic:"Rounding & Decimals",
  levels:{
    sweet:{ name:"Sweet", ico:"\u{1F36C}", d:"Round to one decimal place. Estimate where the number sits first; the zoom line shows the two neighbours, halfway and the number." },
    mild:{ name:"Mild", ico:"\u{1F343}", d:"One or two decimal places. Exactly halfway rounds up. Which numbers round to …, and a mistake to spot." },
    medium:{ name:"Medium", ico:"\u{1F336}️", d:"Up to three decimal places and whole numbers. The zoom line marks halfway but not the number: use the deciding digit. Keep the zeros (3.996 → 4.00)." },
    spicy:{ name:"Spicy", ico:"\u{1F525}", d:"No zoom line. Mixed places — tens to thousandths — zeros to keep, and stories." }
  },
  levelSub:"Ten numbers to round. Find the two neighbours at the place you are rounding to, then ask: is it past halfway? On Sweet, Mild and Medium the zoom line on the right is a model — press <b>Show me</b>."
});
