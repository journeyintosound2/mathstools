/* Whole Number Zoom Rounding — the shared zoom engine (/online-quizzes/shared/zoom-rounding.js) on whole numbers. */
ZoomRounding({
  mode:"whole", tool:"Whole Number Zoom Rounding Quiz", title:"Rounding Whole Numbers", mastery:"rounding-whole-numbers", topic:"Rounding whole numbers",
  levels:{
    sweet:{ name:"Sweet", ico:"\u{1F36C}", d:"Round to the nearest ten. Estimate where the number sits first; the zoom line shows the two tens, halfway and the number." },
    mild:{ name:"Mild", ico:"\u{1F343}", d:"The nearest ten or hundred. Exactly halfway rounds up. Which numbers round to …, and a mistake to spot." },
    medium:{ name:"Medium", ico:"\u{1F336}️", d:"The nearest hundred or thousand. The zoom line marks halfway but not the number: use the deciding digit." },
    spicy:{ name:"Spicy", ico:"\u{1F525}", d:"No zoom line. Tens to ten thousands, numbers that round up into the next place, and stories." }
  },
  levelSub:"Ten numbers to round. Find the two neighbours at the place you are rounding to, then ask: is it past halfway? On Sweet, Mild and Medium the zoom line on the right is a model — press <b>Show me</b>."
});
