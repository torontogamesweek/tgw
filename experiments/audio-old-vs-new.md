# Audio notes: old (commit 48e1b2d) vs now

Captured before pushing the new sound work, so we can A/B and cherry-pick.

## What actually PLAYED in the old version

The big layered sequencer (CAST / scheduler) was defined but never ran, so the
real sounds were just these, all in **A minor pentatonic** (ROOT = A3, scale
0,3,5,7,10), mono, light delay, no reverb:

| Trigger | Sound | Detail |
|---|---|---|
| Character emerges / returns | `boop` | one sine note at A, pitched by the char. soft and round |
| Footstep | `step` | short low triangle ~150Hz to 105Hz through a 900Hz lowpass, quiet (0.055). a soft "tok" per step |
| Every downbeat (~1s) | bass pulse | one sine note, pattern root-root-fifth (`[0,0,7,0,0,0,5,7]`) low A2 area. a slow heartbeat |
| Click / reach the logo | `thump` + `chordNote` | kick (sine 140 to 45Hz) plus a single triangle+octave note with delay, pitched by the char. louder/noisier on rapid hits |
| Drag off path | `zap` | sawtooth slide 900 to 120Hz. a descending zap |
| Tap (no drag) | `pluck` | triangle at E, 0.22s, light delay |

Tuning: delay ~0.47s feedback 0.3, no reverb, no stereo. Everything one or two
oscillators, short, chiptune flavored.

Unused one-shots sitting in the old SFX library (never wired up): pop, blip,
coin, bell, chime, sparkle, marimba.

## Why it felt charming

Few elements, each a clean single tone. Pentatonic so nothing ever clashes.
Sparse: bass heartbeat + footsteps + the odd blip. Toy-like and simple.

## Why it also felt thin (the original complaint)

No harmonic movement (one static key, never resolves). No real backing music.
The "chord" on click was actually one note. That flatness read as rudimentary.

## What we have now

- Moving chord loop: Cmaj9, Gadd9, Am9, Fmaj9, advancing silently
- Background is a beat only (kick, off-beat kick, clap, hats). No pad.
- Tap a character: a short chord riff in that char's own timbre (5 voices:
  warm, supersaw, bell, reedy, soft). Note picked by where it is left to right.
- Logo hit: an echoey arpeggio with a random-walk top note, never repeats
- Reverb + delay, stereo, supersaw stacks

Richer and more musical/interactive, but less of that bare simplicity.

## If we want some old charm back

Cheap options without losing the new structure:
- bring back the single-note `boop` on emerge instead of the pluck
- thin the tap riff to one or two notes
- drop the sparkle run on logo hits
- simpler timbres (sine/triangle) for a couple of the character voices
