/* Extended Karplus-Strong plucked string (Jaffe & Smith 1983).
 *
 * Loop:  y[n] = x[n] + g * AP( (y[n-N] + y[n-N-1]) / 2 )
 *   - the two-point average damps upper harmonics faster (natural string decay)
 *   - AP is a first-order allpass that supplies the fractional part of the
 *     period, so every note is in tune (integer delays alone drift by up to
 *     ~12 cents at ukulele pitches)
 *   - g is the per-period loss that gives the requested T60
 *   - from damp_at onwards a second (shorter) T60 applies: a fingertip mute,
 *     used for bass note-offs and when a ukulele string is re-strummed.
 *
 * Build: gcc -O3 -march=native -shared -fPIC -o libsynth.so synth.c -lm
 */
#include <math.h>
#include <stdlib.h>

void ks_pluck(float *out, int n, const float *excite, int nex, double period,
              double t60_samples, int damp_at, double damp_t60_samples) {
    int N = (int)floor(period - 0.6);
    if (N < 2) N = 2;
    double d = period - 0.5 - N;            /* fractional delay in [0.1, 1.1) */
    double C = (1.0 - d) / (1.0 + d);
    int size = N + 4;
    float *buf = (float *)calloc((size_t)size, sizeof(float));
    if (!buf) return;
    double g = pow(10.0, -3.0 * period / t60_samples);
    double gd = pow(10.0, -3.0 * period / damp_t60_samples);
    double apx = 0.0, apy = 0.0;
    int w = 0;
    for (int i = 0; i < n; i++) {
        int r0 = w - N;     if (r0 < 0) r0 += size;
        int r1 = r0 - 1;    if (r1 < 0) r1 += size;
        double avg = 0.5 * ((double)buf[r0] + (double)buf[r1]);
        double ap = C * avg + apx - C * apy;
        apx = avg; apy = ap;
        double gg = (damp_at >= 0 && i >= damp_at) ? gd : g;
        double y = gg * ap + (i < nex ? (double)excite[i] : 0.0);
        buf[w] = (float)y;
        if (++w == size) w = 0;
        out[i] = (float)y;
    }
    free(buf);
}
