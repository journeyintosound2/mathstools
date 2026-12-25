#!/usr/bin/env python3
"""Rebuild every worksheet creator in src/ (src/<name>.html → its page in the repo).
   python3 rebuild.py [repo root] [name …]   (no names = every page in MAP)
A source with /*@CORE@*/ takes src/_<core>_core.js (the earlier generator's code, kept verbatim)."""
import os, subprocess, sys, tempfile
here = os.path.dirname(os.path.abspath(__file__))
REPO = sys.argv[1] if len(sys.argv) > 1 else os.path.abspath(os.path.join(here, '..', '..'))   # the repo root (this folder is tools/worksheet-frame)
MAP = {
  'substitution': 'worksheet-creators/stage-4/algebra/substitution.html',
  'integer-addition': 'worksheet-creators/stage-4/number/integer-addition.html',
  'factor-circles': 'worksheet-creators/stage-4/number/factor-circles.html',
  'fraction-to-percentage': 'worksheet-creators/stage-4/number/fraction-to-percentage.html',
  'negatives-on-the-number-line': 'worksheet-creators/stage-4/number/negatives-on-the-number-line.html',
  'multiplicative-strategies': 'worksheet-creators/stage-3/number/multiplicative-strategies/index.html',
  'stacked-bar-ratio': ('worksheet-creators/stage-4/ratios-rates/stacked-bar-ratio.html', 'sbr'),
  'fraction-grid-number-line': ('worksheet-creators/stage-4/number/fraction-grid-number-line.html', 'fgnl'),
  'visual-patterns': ('worksheet-creators/stage-4/algebra/visual-patterns.html', 'vp'),
  'counting-strategies-linear': ('worksheet-creators/stage-4/algebra/counting-strategies-linear.html', 'csl'),
  'division-grouping': ('worksheet-creators/stage-3/number/division-grouping.html', 'dg'),
  'ratio-table-division': ('worksheet-creators/stage-3/number/ratio-table-division.html', 'rtd'),
  'multiplying-fractions': ('worksheet-creators/stage-4/number/multiplying-fractions.html', 'mf'),
  'adding-subtracting-fractions': ('worksheet-creators/stage-4/number/adding-subtracting-fractions.html', 'asf'),
  'complete-the-square': ('worksheet-creators/stage-5/algebra/complete-the-square.html', 'cts'),
  'unit-conversion': ('worksheet-creators/stage-4/measurement-space/unit-conversion.html', 'uc'),
  'perimeter-plane-shapes': ('worksheet-creators/stage-4/measurement-space/perimeter-plane-shapes.html', 'pps'),
  'multiply-divide-by-ten': ('worksheet-creators/stage-3/number/multiply-divide-by-ten.html', 'x10'),
  'earning-money': ('worksheet-creators/stage-5/number/earning-money.html', 'em'),
  'simple-interest': ('worksheet-creators/stage-5/number/simple-interest.html', 'si'),
  'compound-interest': ('worksheet-creators/stage-5/number/compound-interest.html', 'ci'),
  'commission-piecework-royalties': ('worksheet-creators/stage-5/number/commission-piecework-royalties.html', 'cpr'),
  'leave-loading': ('worksheet-creators/stage-5/number/leave-loading.html', 'll'),
  'income-tax': ('worksheet-creators/stage-5/number/income-tax.html', 'it'),
  'paying-over-time': ('worksheet-creators/stage-5/number/paying-over-time.html', 'pot'),
  'algebraic-fractions': ('worksheet-creators/stage-5/algebra/algebraic-fractions.html', 'af'),
  'expanding-brackets': ('worksheet-creators/stage-5/algebra/expanding-brackets.html', 'eb'),
  'simplifying-algebraic-fractions': ('worksheet-creators/stage-5/algebra/simplifying-algebraic-fractions.html', 'saf'),
  'factorising': ('worksheet-creators/stage-5/algebra/factorising.html', 'fac'),
  'special-products': ('worksheet-creators/stage-5/algebra/special-products.html', 'sp'),
  'index-laws': ('worksheet-creators/stage-5/number/index-laws.html', 'il'),
  'real-numbers': ('worksheet-creators/stage-5/number/real-numbers.html', 'rn'),
  'surds': ('worksheet-creators/stage-5/number/surds.html', 'su'),
  'keep-it-true': ('worksheet-creators/stage-5/algebra/keep-it-true.html', 'kit'),
  'two-lines-one-point': ('worksheet-creators/stage-5/algebra/two-lines-one-point.html', 'tlop'),
  'where-the-two-sides-meet': ('worksheet-creators/stage-5/algebra/where-the-two-sides-meet.html', 'tsm'),
  'powers-ladder': ('worksheet-creators/stage-5/number/powers-ladder.html', 'pl'),
  'zero-product': ('worksheet-creators/stage-5/algebra/zero-product.html', 'zp'),
  'scientific-notation': ('worksheet-creators/stage-5/measurement-space/scientific-notation.html', 'nmsn'),
  'rounding-significant-figures': ('worksheet-creators/stage-5/measurement-space/rounding-significant-figures.html', 'nmrs'),
  'standard-deviation': ('worksheet-creators/stage-5/statistics-probability/standard-deviation.html', 'dasd'),
  'quartiles-box-plots': ('worksheet-creators/stage-5/statistics-probability/quartiles-box-plots.html', 'daqb'),
  'comparing-datasets': ('worksheet-creators/stage-5/statistics-probability/comparing-datasets.html', 'dacm'),
  'two-variables': ('worksheet-creators/stage-5/statistics-probability/two-variables.html', 'dbtv'),
  'samples-and-surveys': ('worksheet-creators/stage-5/statistics-probability/samples-and-surveys.html', 'dcss'),
  'right-angled-trigonometry': ('worksheet-creators/stage-5/measurement-space/right-angled-trigonometry.html', 'trra'),
  'angles-of-elevation-and-depression': ('worksheet-creators/stage-5/measurement-space/angles-of-elevation-and-depression.html', 'trel'),
  'bearings': ('worksheet-creators/stage-5/measurement-space/bearings.html', 'trbe'),
  'trigonometry-in-3d': ('worksheet-creators/stage-5/measurement-space/trigonometry-in-3d.html', 'trtd'),
  'sine-cosine-and-area-rules': ('worksheet-creators/stage-5/measurement-space/sine-cosine-and-area-rules.html', 'trsc'),
  'absolute-percentage-error': ('worksheet-creators/stage-5/measurement-space/absolute-percentage-error.html', 'nmer'),
  'squares-on-the-sides': ('worksheet-creators/stage-4/measurement-space/squares-on-the-sides.html', 'sqs'),
  'same-shape-any-size': ('worksheet-creators/stage-5/measurement-space/same-shape-any-size.html', 'ssa'),
  'congruent-similar-triangles': ('worksheet-creators/stage-5/measurement-space/congruent-similar-triangles.html', 'csq'),
  'congruence-similarity-proofs': ('worksheet-creators/stage-5/measurement-space/congruence-similarity-proofs.html', 'csp'),
  'definitions-properties-tests-ws': ('worksheet-creators/stage-5/measurement-space/definitions-properties-tests.html', 'dpw'),
  'angles-in-polygons': ('worksheet-creators/stage-5/measurement-space/angles-in-polygons.html', 'aip'),
  'chords-and-angles-in-circles': ('worksheet-creators/stage-5/measurement-space/chords-and-angles-in-circles.html', 'cca'),
  'tangents-and-secants': ('worksheet-creators/stage-5/measurement-space/tangents-and-secants.html', 'ccb'),
  'circle-proofs': ('worksheet-creators/stage-5/measurement-space/circle-proofs.html', 'ccc'),
  'composite-areas': ('worksheet-creators/stage-5/measurement-space/composite-areas.html', 'cpa'),
  'nets-and-surface-area': ('worksheet-creators/stage-5/measurement-space/nets-and-surface-area.html', 'nsa'),
  'volume-of-composite-solids': ('worksheet-creators/stage-5/measurement-space/volume-of-composite-solids.html', 'vcs'),
  'pyramids-cones-and-spheres': ('worksheet-creators/stage-5/measurement-space/pyramids-cones-and-spheres.html', 'pcs'),
  'volume-of-pyramids-cones-and-spheres': ('worksheet-creators/stage-5/measurement-space/volume-of-pyramids-cones-and-spheres.html', 'vpc'),
  'volume-and-capacity': ('worksheet-creators/stage-4/measurement-space/volume-and-capacity.html', 'vac'),
  'angles-and-parallel-lines': ('worksheet-creators/stage-4/measurement-space/angles-and-parallel-lines.html', 'apl'),
  'classifying-and-drawing-data': ('worksheet-creators/stage-4/statistics-probability/classifying-and-drawing-data.html', 'dgc'),
  'reading-and-questioning-graphs': ('worksheet-creators/stage-4/statistics-probability/reading-and-questioning-graphs.html', 'dgr'),
  'mean-median-mode-and-range': ('worksheet-creators/stage-4/statistics-probability/mean-median-mode-and-range.html', 'mmr'),
  'outliers-shape-and-conclusions': ('worksheet-creators/stage-4/statistics-probability/outliers-shape-and-conclusions.html', 'osc'),
  'intervals-on-the-plane': ('worksheet-creators/stage-5/algebra/intervals-on-the-plane.html', 'iop'),
  'linear-relationships': ('worksheet-creators/stage-5/algebra/linear-relationships.html', 'lrs'),
  'which-relationship': ('worksheet-creators/stage-5/algebra/which-relationship.html', 'wrs'),
  'parabolas-and-exponentials': ('worksheet-creators/stage-5/algebra/parabolas-and-exponentials.html', 'pae'),
  'functions-domain-and-range': ('worksheet-creators/stage-5/algebra/functions-domain-and-range.html', 'fdr'),
  'moving-graphs-and-regions': ('worksheet-creators/stage-5/algebra/moving-graphs-and-regions.html', 'mgr'),
  'polynomials-operations-and-division': ('worksheet-creators/stage-5/algebra/polynomials-operations-and-division.html', 'pod'),
  'polynomials-factors-and-graphs': ('worksheet-creators/stage-5/algebra/polynomials-factors-and-graphs.html', 'pfg'),
  'equations-of-lines': ('worksheet-creators/stage-5/algebra/equations-of-lines.html', 'eol'),
  'shapes-on-the-plane': ('worksheet-creators/stage-5/algebra/shapes-on-the-plane.html', 'sop'),
  'moves-and-symmetry': ('worksheet-creators/stage-5/algebra/moves-and-symmetry.html', 'mas'),
}
only = sys.argv[2:] 
for name, dest in MAP.items():
    if only and name not in only: continue
    core = None
    if isinstance(dest, tuple): dest, core = dest
    src = os.path.join(here, 'src', name + '.html')
    if core:
        t = open(src).read(); c = open(os.path.join(here, 'src', '_%s_core.js' % core)).read()
        assert t.count('/*@CORE@*/') == 1
        tmp = os.path.join(tempfile.gettempdir(), name + '.gen.html'); open(tmp, 'w').write(t.replace('/*@CORE@*/', c)); src = tmp   # the joined source, built from a temp file
    subprocess.run([sys.executable, os.path.join(here, 'build.py'), src, os.path.join(REPO, dest)], check=True)
