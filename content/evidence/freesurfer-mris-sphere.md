---
title: mris_sphere
kicker: Evidence · FreeSurfer
lede: >-
  `mris_sphere` spreads one hemisphere of the cortex over a sphere, so that different people's brains
  can be laid on top of each other. The replica (`larmorx-freesurfer`) gives FreeSurfer 8.2.0's sphere,
  every coordinate of every vertex. The clean room (`larmorx`) finds a sphere of its own, as close to
  FreeSurfer's as FreeSurfer's own runs with another random seed are to each other (1.31 mm against
  1.33 mm on average), and leaves far fewer faces folded.
description: >-
  How LARMORX's two ports of FreeSurfer's mris_sphere, a replica and a clean room, compare with FreeSurfer
  8.2.0: recon-all's two calls on a real hemisphere, on surfaces you can turn, with the distance
  between any two spheres beside FreeSurfer's own spread; the clean room's judged trial on twelve
  hemispheres; every case of both records with its verdict; the speed.
evidence: true
surface: true
wide: true
---

<dl class="facts">
<dt>Ports</dt><dd><ul class="ref-ports">
<li class="port port--replica"><span class="port-name">replica</span> <code>larmorx-freesurfer</code> <span class="port-licence">FreeSurfer Software License: research use only</span>: translated from FreeSurfer 8.2.0's source; it runs as a separate program</li>
<li class="port port--clean-room"><span class="port-name">clean room</span> <code>larmorx</code> <span class="port-licence">Apache-2.0</span>: written from <a href="{{ repo('specs/freesurfer-mris-sphere.md') }}">specs/freesurfer-mris-sphere.md</a> and runs of FreeSurfer 8.2.0, without FreeSurfer's source</li>
</ul></dd>
<dt>Status</dt><dd>replica <span class="status-tag status-tag--experimental">experimental</span>; clean room <span class="status-tag status-tag--experimental">experimental</span></dd>
<dt>Records</dt><dd>the replica's: <a href="{{ repo('docs/validation/freesurfer-mris-sphere.md') }}">standard comparison</a> · the clean room's: <a href="{{ repo('docs/validation/freesurfer-sphere.md') }}">standard comparison</a> (both FreeSurfer 8.2.0)</dd>
<dt>Reference</dt><dd>API page <a href="{{ repo('docs/api/freesurfer-mris-sphere.md') }}">mris_sphere</a> · where it stands in recon-all: <a href="{{ link('/roadmap/freesurfer/') }}">FreeSurfer's roadmap</a></dd>
</dl>

## What is compared {#what-it-is}

The cortex is a folded sheet, and everybody's folds are different. To compare people, recon-all lays each hemisphere out on a sphere and then turns and stretches that sphere until its folds match an average brain's. `mris_sphere` makes the sphere. No flat or round map can keep every distance on a folded sheet, just as no map of the Earth can; the program looks for a sphere on which neighbouring points stay as far apart as they were.

It works in small steps. It puts the inflated surface on a sphere, measures the distances from every vertex to some of its neighbours, and moves the vertices, large regions first and small ones last, so that those distances come back. At the end it smooths out the faces that are still folded over.

Which neighbours it measures is drawn at random, from a seed (`-seed 1234` in recon-all). **Another seed gives another sphere, as good as the first.** So there is no single right answer, and that decides how each port is judged:

- **the replica** draws FreeSurfer's random numbers and does its arithmetic, so it must give FreeSurfer's sphere, every coordinate;
- **the clean room** has its own random numbers and its own way to the result, so it is judged against FreeSurfer's own spread: how far apart FreeSurfer's spheres are when only the seed changes.

recon-all calls the program twice for each hemisphere: a quick call, whose folded faces show where the surface has holes to repair, and the full call after the repair.

```bash
larmorx freesurfer mris_sphere -q -p 6 -a 128 -seed 1234 lh.inflated.nofix lh.qsphere.nofix
larmorx freesurfer mris_sphere -seed 1234 lh.inflated lh.sphere
```

How to read what follows: [how to read the evidence](/validation/#reading).

## The full call, on surfaces you can turn {#full-call}

Every panel shows the same hemisphere, and turns with the others. The folds painted on the spheres (valleys dark) are where recon-all's next program will look for the average brain's folds. The last panels are maps: how far apart two spheres put each vertex. The replica's is empty. The clean room's stands beside FreeSurfer's own runs with two other seeds, on one scale.

Try *Drawn on: Inflated* to see where on the cortex the spheres differ, and *Compare: Blink* to switch between two spheres.

{{ ev.example('freesurfer-mris-sphere', 'full-ds000005') }}

### A hemisphere with a glioma {#glioma}

{{ ev.example('freesurfer-mris-sphere', 'full-ds005003') }}

## The quick call, before the surface is repaired {#quick-call}

{{ ev.example('freesurfer-mris-sphere', 'quick-ds000005') }}

## The clean room's trial {#trial}

One hemisphere proves little when the answer moves with the seed. So the clean room was judged on 72 spheres: both calls, both hemispheres of six people, three runs each. The rule and its limits were fixed before the clean room was written. Each sphere was also given to FreeSurfer's own next programs: a small difference there would matter more than one on the sphere itself. The clean room passed every condition.

{{ ev.table('freesurfer-mris-sphere', 'trial') }}

### FreeSurfer's own spread {#spread}

{{ ev.table('freesurfer-mris-sphere', 'band') }}

## The verdicts at a glance {#verdicts}

{{ ev.agreement('freesurfer-mris-sphere', 'replica') }}

{{ ev.agreement('freesurfer-mris-sphere', 'clean-room') }}

- **Bit-identical**: FreeSurfer's surface, lines and exit status, every one. The clean room has a second, exact way for every option recon-all does not use; it too gives FreeSurfer's sphere bit for bit.
- **Within the original's own variability**: another sphere, within the limits taken from FreeSurfer's own runs.
- **Rejected by both**: a call that cannot work, stopped by both with the same message.
- **Expected divergence**: a call with no answer of FreeSurfer's to compare: a run without a seed, a diagnostic option, or one that FreeSurfer would run for weeks.

## Every case {#cases}

{{ ev.cases('freesurfer-mris-sphere') }}

## Speed {#speed}

The replica does every operation of FreeSurfer's, in an order that suits the processor's memory and on several threads. The clean room takes fewer steps and vectorised loops.

{{ ev.speed('freesurfer-mris-sphere') }}

{{ ev.table('freesurfer-mris-sphere', 'quiet') }}

## Corrections by default {#corrections}

Both ports correct FreeSurfer's defects by default (`fix`) and say so on standard error; `--upstream-defects reproduce` gives FreeSurfer's behaviour. **None of them changes recon-all's spheres.** Some of them ([the register](repo:docs/findings/upstream-defects.md) has every one):

- when the sphere cannot be written, FreeSurfer prints an error and still ends as if all went well (FS-1751), so a script goes on without the file. The ports end with an error;
- `-expand`, meant to widen the surface first, divides by zero: FreeSurfer crashes or runs for weeks (FS-1536). The ports leave that step out;
- an option without its value crashes FreeSurfer (FS-1531). The ports name the option and stop.

## Known limits {#limits}

- Both ports are experimental: long random testing and more heads come in the final validation phase.
- The clean room does not have `-w`, `-debug` and `-expand` yet; it says so and stops.
- The times in the chart are first estimates, taken on a machine busy with other work; the clean room's in the table under it are from a quiet one.

## History {#history}

- **2026-12-20**: the replica, every option; its first record.
- **2026-12-24**: the clean room and its trial; this page, with the replica's record made again on a seventh head.
