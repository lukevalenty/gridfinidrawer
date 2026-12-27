#!/usr/bin/env python3
"""The report of one evaluated bin: python3 report.py FOLDER [FOLDER ...]   (after check.py, with your judge.json in the folder; its format is in references/rubric.md)
Writes FOLDER/report.md and prints one line. Refuses a judgement without evidence. Needs nothing but Python."""
import json, os, sys
W = dict(out=(18, 'Take one out'), back=(10, 'Put it back'), see=(14, 'See and find'), still=(10, 'Hold still'), safe=(12, 'Protect and be safe'), fit=(10, 'Many makers, any printer'), space=(8, 'Use of space'), print=(8, 'Easy to print'), clean=(4, 'Clean and empty'), grow=(3, 'Grow and adapt'), feel=(3, 'Look and feel'))
assert sum(w for w, _ in W.values()) == 100
def run(F):
    c = json.load(open(os.path.join(F, 'check.json'))); j = json.load(open(os.path.join(F, 'judge.json'))); L = j['levels']; bad = [k for k in W if k not in L or L[k][0] not in (0, 1, 2, 3, 4) or len(str(L[k][1])) < 8]
    if bad: raise SystemExit('%s: no level 0 to 4 with evidence for: %s' % (F, ', '.join(bad)))
    score = sum(W[k][0] * L[k][0] / 4 for k in W); over = {o['gate']: o['why'] for o in j.get('overrules', [])}; unknown = [g for g in over if g not in c['gates']]
    if unknown: raise SystemExit('%s: there is no gate %s' % (F, unknown))
    fails = {g: v for g, v in c['gates'].items() if v and g not in over}
    if j.get('danger'): fails['hands stay off edges'] = [j['danger']]
    verdict = 'NOT READY: ' + ', '.join(fails) if fails else 'ready for a test print' if score >= 80 else 'improve first' if score >= 65 else 'look for another concept'
    P = c['print']; o = ['# %s' % c['name'], '', '**%d of 100. %s.** %s' % (round(score), verdict[0].upper() + verdict[1:], 'Judged by its designer: have somebody else look at it.' if j.get('evaluator') != 'independent' else 'Judged independently of its designer.'), '',
        'Computed and looked at, **not printed**: experimental until somebody has used it.', '', 'Use: %s' % j.get('use', '?'), '', '%d x %d squares, %s high, %s with the things in (a drawer of %d units). About %s g, %s h (rough).' % (*c['squares'], c['bin_high'], c['high_with_things'], c['drawer_units'], P['plastic_g'], P['hours']), '', '## Findings, the worst for the user first', '']
    for n, f in enumerate(sorted(j['findings'], key=lambda f: f['rank']), 1): o += ['%d. **%s** (rank %d; %s)  ' % (n, f['what'], f['rank'], f['who']), '   Evidence: %s.  ' % f['evidence'], '   Direction: %s.' % f['cure']]
    o += ['', 'Good, keep it: %s.' % j.get('good', '-'), '', '## Gates', ''] + ['- %s: %s' % (g, '**failed**: ' + '; '.join(fails[g]) if g in fails else 'passed by judgement, against the computation: ' + over[g] if g in over and c['gates'].get(g) else 'not computed: ' + c['not_judged'][g] if g in c.get('not_judged', {}) else 'ok') for g in list(c['gates']) + ['hands stay off edges']]
    o += ['', '## Levels', '', '| | Weight | Level | Evidence |', '|---|---|---|---|'] + ['| %s | %d | %d | %s |' % (W[k][1], W[k][0], L[k][0], L[k][1]) for k in W]
    o += ['', '## Not checked', ''] + ['- ' + n for n in j.get('not_checked', []) or ['nothing named: that is hardly true']] + ['', '## Ask the person who prints it', ''] + ['- ' + a for a in j.get('ask', [])] + ['- and the form in references/print-test.md', '']
    open(os.path.join(F, 'report.md'), 'w').write('\n'.join(o)); print('%-40s %3d  %s' % (c['name'], round(score), verdict)); return score, fails
if __name__ == '__main__':
    if len(sys.argv) < 2: raise SystemExit(__doc__)
    for f in sys.argv[1:]: run(f)
