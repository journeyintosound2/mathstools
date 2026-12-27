# WHOLE TOPIC: QUIZ, WORKSHEET AND TEACHING ORDER IN ONE BANNER (Resources by Stage)

> Feature note, linked from `CLAUDE.md`. Newest detail for this feature lives here: update it when the feature changes.

28 Dec 2026, on Jeff's feedback: he wanted the Stage 5 Probability teaching order on the page beside the whole topic quiz, and one banner in thirds to save space.

* **One banner at the foot of each outcome** (`.wt-band` in `resources/index.html`), under the content statements: Whole Topic Quiz (yellow), Whole Topic
  Worksheet (light blue), Teaching Order (purple), always in that order and always equal shares. An outcome with no teaching order shows halves; a Show filter or a
  search that leaves one part gives it the full width. It replaces the two bands that sat one above the other.
* The topic's name is no longer printed (the outcome above says it). It is still in the link's title and label, and the search still finds it.
* **To add a teaching order:** (1) a "Lesson plan" row in `resources/toolLinks.js` under every outcome that it covers, with no `ideas`; (2) a line in
  `MMT_WHOLE_TOPIC_ORDERS` in `resources/toolFamilies.js`. It then leaves the content statements and shows in the banner only. Show, Lesson plans still lists it.
* So far there is one: Stage 5 Probability, under MA5-PRO-C-01 and MA5-PRO-P-01.
* A signed-in teacher's Set task button sits at the right of the quiz part, under the quiz's name at 1,000 px and narrower. On a phone each part is an icon over
  its name. A link from the homepage (`?show=`) rings the part that it names.
* Checked: 130 outcomes in six stages (128 with two parts, 2 with three): every whole-topic page that was listed is there, in order, with equal widths; 13 widths from
  320 to 1,440, signed in and not; search, the Show filter, `?show=`. The page still scrolls sideways by 1 px at 320, as it did before (the Menu button in the top bar).
