---
title: mris_inflate
kicker: Evidence · FreeSurfer
lede: >-
  `mris_inflate` blows up one hemisphere of the cortex until its folds are smoothed out, and notes how deep each
  point lay: the *sulcal depth*. Both ports, the replica (`larmorx-freesurfer`) and the clean room (`larmorx`),
  give FreeSurfer 8.2.0's inflated surface and FreeSurfer's depths in every call of recon-all compared: every
  coordinate, every depth.
description: >-
  How LARMORX's two ports of FreeSurfer's mris_inflate, a replica and a clean room, compare with FreeSurfer
  8.2.0: recon-all's calls on an adult, a child and a brain with a glioma, on surfaces you can turn, each with
  its input, FreeSurfer's output, both ports' outputs and which cortex the folds hold; every case of
  both records with its verdict; the speed.
evidence: true
surface: true
wide: true
---

<dl class="facts">
<dt>Ports</dt><dd><ul class="ref-ports">
<li class="port port--replica"><span class="port-name">replica</span> <code>larmorx-freesurfer</code> <span class="port-licence">FreeSurfer Software License: research use only</span>: translated from FreeSurfer 8.2.0's source; it runs as a separate program</li>
<li class="port port--clean-room"><span class="port-name">clean room</span> <code>larmorx</code> <span class="port-licence">Apache-2.0</span>: written from <a href="{{ repo('specs/mris_inflate.md') }}">specs/mris_inflate.md</a> and runs of FreeSurfer 8.2.0, without FreeSurfer's source</li>
</ul></dd>
<dt>Status</dt><dd>replica <span class="status-tag status-tag--experimental">experimental</span>; clean room <span class="status-tag status-tag--experimental">experimental</span></dd>
<dt>Records</dt><dd>the replica's: <a href="{{ repo('docs/validation/freesurfer-mris-inflate.md') }}">standard comparison</a> · the clean room's: <a href="{{ repo('docs/validation/freesurfer-inflate.md') }}">standard comparison</a> (both FreeSurfer 8.2.0)</dd>
<dt>Reference</dt><dd>API page <a href="{{ repo('docs/api/freesurfer-mris-inflate.md') }}">mris_inflate</a> · where it stands in recon-all: <a href="{{ link('/roadmap/freesurfer/') }}">FreeSurfer's roadmap</a> · the program after it: <a href="{{ link('/evidence/freesurfer-mris-sphere/') }}">mris_sphere</a></dd>
</dl>

## What is compared {#what-it-is}

More than half of the human cortex lies inside its folds. To show it, and to compare one person's folds with another's, recon-all first smooths the folds out. `mris_inflate` does it in sixty small steps:

- a spring pulls every vertex towards the middle of its neighbours, so the surface gets smoother and swells;
- a second force keeps neighbouring vertices about as far apart as they were, so the cortex is not simply stretched;
- at the end the surface is scaled back to its first area.

While a vertex moves, the program adds up how far it goes outwards, along the surface's own direction. A vertex at the bottom of a valley travels far; one on a ridge moves inwards. That sum is the sulcal depth, `lh.sulc`. recon-all's registration to the average brain starts from it, so it matters as much as the surface.

recon-all calls the program twice for each hemisphere: on the surface as it was first cut out of the white matter, holes and all, and again after the repair. Only the second call writes the depths.

```bash
larmorx freesurfer mris_inflate -no-save-sulc lh.smoothwm.nofix lh.inflated.nofix
larmorx freesurfer mris_inflate lh.smoothwm lh.inflated
```

```python
import larmorx as lx

r = lx.freesurfer.mris_inflate("lh.smoothwm")
r.output.vertices, r.sulcal_depth
```

The program draws no random numbers, and FreeSurfer gives the same files on one thread and on four. So the question for both ports is simple: is every number FreeSurfer's?

How to read what follows: [how to read the evidence](/validation/#reading).

## The full call, on surfaces you can turn {#full-call}

Every panel shows the same hemisphere and turns with the others. The first is the input, folded; the others are what each program made of it. They are painted with the sulcal depth each program wrote. The last panels compare each port with FreeSurfer: every vertex is at the same place.

Try *Painted with: In the folds* to see how much cortex comes into sight, *Drawn on: Folded* to see the depths where they were measured, and *Compared: Sulcal depth* for the second file.

{{ ev.example('freesurfer-mris-inflate', 'full-ds000005') }}

### A child of three and a half years {#child}

{{ ev.example('freesurfer-mris-inflate', 'full-ds000228') }}

### A hemisphere with a glioma {#glioma}

{{ ev.example('freesurfer-mris-inflate', 'full-ds005003') }}

## The first call, before the surface is repaired {#first-call}

{{ ev.example('freesurfer-mris-inflate', 'quick-ds000005') }}

## recon-all's own calls, head by head {#heads}

{{ ev.table('freesurfer-mris-inflate', 'heads') }}

## The verdicts at a glance {#verdicts}

{{ ev.agreement('freesurfer-mris-inflate', 'replica') }}

{{ ev.agreement('freesurfer-mris-inflate', 'clean-room') }}

- **Bit-identical**: FreeSurfer's files, lines and exit status, every one.
- **Rejected by both**: a call that cannot work. FreeSurfer stops with a message, and the port stops with the same.
- **Expected divergence**: a call with no answer of FreeSurfer's to compare: a diagnostic option, or a file name longer than a disk takes.

A case of the clean room's record is a group of command lines, up to several hundred, and counts as identical only when every line of the group is.

## Every case {#cases}

{{ ev.cases('freesurfer-mris-inflate') }}

## Speed {#speed}

FreeSurfer goes over every vertex's neighbours, or its faces, about ten times a step. The replica does the same operations on several threads. The clean room gathers all a step needs in one pass, for sixteen vertices side by side, on patches of the surface that fit the processor's cache.

{{ ev.speed('freesurfer-mris-inflate') }}

{{ ev.table('freesurfer-mris-inflate', 'quiet') }}

## Corrections by default {#corrections}

Both ports correct FreeSurfer's defects by default (`fix`) and say so on standard error; `--upstream-defects reproduce` gives FreeSurfer's behaviour. **None of them changes recon-all's surfaces or depths.** Some of them ([the register](repo:docs/findings/upstream-defects.md) has every one):

- `-explode`, meant to tear the surface where it is stretched most, stops FreeSurfer with a failed assertion at its first step (FS-1307). The ports print the same lines and end with an error;
- when the surface cannot be written, FreeSurfer prints an error and still ends as if all went well (FS-1883), so a script goes on without the file. The replica ends with an error; the clean room will;
- an option without its value crashes FreeSurfer (FS-1305). The ports name the option and stop.

## Known limits {#limits}

- Both ports are experimental: long random testing and more heads come in the final validation phase.
- The clean room does not write the snapshots of `-explode` yet; it says so and stops. When its output cannot be written it still ends as FreeSurfer does (FS-1883).
- The times in the chart are first estimates, taken on a machine busy with other work; the clean room's in the table under it are from a quiet one.

## History {#history}

- **2026-12-20**: the replica, every option; its first record.
- **2026-12-23**: the clean room.
- **2026-12-25**: this page, with the replica's record made again on a seventh head.
