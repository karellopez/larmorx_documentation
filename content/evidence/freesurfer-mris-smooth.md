---
title: mris_smooth
kicker: Evidence · FreeSurfer
lede: >-
  `mris_smooth` takes the roughness out of a surface of the cortex: it moves every vertex to the average of itself and
  its neighbours, a few times. Both ports, the replica (`larmorx-freesurfer`) and the clean room (`larmorx`), give
  FreeSurfer 8.2.0's surface in every call of recon-all compared, every coordinate of every vertex.
description: >-
  How LARMORX's two ports of FreeSurfer's mris_smooth, a replica and a clean room, compare with FreeSurfer 8.2.0:
  recon-all's two calls on real hemispheres, on surfaces you can turn and enlarge, with how far each vertex
  moved and how rough the surface was; every case of both records with its verdict; the speed.
evidence: true
surface: true
wide: true
---

<dl class="facts">
<dt>Ports</dt><dd><ul class="ref-ports">
<li class="port port--replica"><span class="port-name">replica</span> <code>larmorx-freesurfer</code> <span class="port-licence">FreeSurfer Software License: research use only</span>: translated from FreeSurfer 8.2.0's source; it runs as a separate program</li>
<li class="port port--clean-room"><span class="port-name">clean room</span> <code>larmorx</code> <span class="port-licence">Apache-2.0</span>: written from <a href="{{ repo('specs/mris_smooth.md') }}">specs/mris_smooth.md</a> and runs of FreeSurfer 8.2.0, without FreeSurfer's source</li>
</ul></dd>
<dt>Status</dt><dd>replica <span class="status-tag status-tag--experimental">experimental</span>; clean room <span class="status-tag status-tag--experimental">experimental</span></dd>
<dt>Records</dt><dd>the replica's: <a href="{{ repo('docs/validation/freesurfer-mris-smooth.md') }}">standard comparison</a> · the clean room's: <a href="{{ repo('docs/validation/freesurfer-smooth.md') }}">standard comparison</a> (both FreeSurfer 8.2.0)</dd>
<dt>Reference</dt><dd>Where it stands in recon-all: <a href="{{ link('/roadmap/freesurfer/') }}">FreeSurfer's roadmap</a> · the program after it: <a href="{{ link('/evidence/freesurfer-mris-inflate/') }}">mris_inflate</a></dd>
</dl>

## What is compared {#what-it-is}

recon-all's first surface of the white matter runs along the sides of its voxels: a sheet of tiny squares, each 1 mm wide, that climbs every slope in steps. `mris_smooth` turns it into a surface that bends.

It does so in the simplest way there is. Every vertex moves to the average of its own place and its neighbours', all at once; and again, ten times. At the end the program measures the surface it has made: its normals, its areas and its curvature.

recon-all calls it twice for each hemisphere. The first call smooths the surface of the voxels, ten times. The second one, after the white surface has been placed on the border of the white matter, averages three times: enough for the inflation, which starts from the result.

```bash
larmorx freesurfer mris_smooth -nw -seed 1234 lh.orig.nofix lh.smoothwm.nofix
larmorx freesurfer mris_smooth -n 3 -nw -seed 1234 lh.white.preaparc lh.smoothwm
```

recon-all gives a seed, but nothing in these two calls is drawn at random, and FreeSurfer gives the same files on one thread and on four. So the question for both ports is simple: is every coordinate FreeSurfer's?

How to read what follows: [how to read the evidence](/validation/#reading).

## The first call, on surfaces you can turn {#first-call}

Every panel shows the same place of the same hemisphere, enlarged, and turns with the others. The first is the input, the others are what each program made of it. They are painted with their roughness: the more neighbouring faces are tilted against each other, the more apricot. The first map shows how far the program moved each vertex; the other two compare each port with FreeSurfer: every vertex is at the same place.

{{ ev.example('freesurfer-mris-smooth', 'first-ds000005') }}

### A hemisphere with a glioma {#glioma}

{{ ev.example('freesurfer-mris-smooth', 'first-ds005003') }}

## The second call {#second-call}

{{ ev.example('freesurfer-mris-smooth', 'second-ds000005') }}

## recon-all's own calls, head by head {#heads}

{{ ev.table('freesurfer-mris-smooth', 'heads') }}

## The verdicts at a glance {#verdicts}

{{ ev.agreement('freesurfer-mris-smooth', 'replica') }}

{{ ev.agreement('freesurfer-mris-smooth', 'clean-room') }}

- **Bit-identical**: FreeSurfer's files, lines and exit status, every one.
- **Rejected by both**: a call that cannot work. FreeSurfer stops with a message, and the port stops with the same.
- **Expected divergence**: the call that FreeSurfer never ends (below). There is no answer to compare.

A case of the clean room's record is a group of command lines, up to several hundred, and counts as identical only when every line of the group is.

## Every case {#cases}

{{ ev.cases('freesurfer-mris-smooth') }}

## Speed {#speed}

The averages themselves take little time. FreeSurfer spends most of the program on what comes before and after them: reading the surface, finding every vertex's neighbours and measuring the result. The replica does that work on several threads; the clean room needs a fraction of the time even on one.

{{ ev.speed('freesurfer-mris-smooth') }}

{{ ev.table('freesurfer-mris-smooth', 'quiet') }}

## Corrections by default {#corrections}

Both ports correct FreeSurfer's defects by default (`fix`) and say so on standard error; `--upstream-defects reproduce` gives FreeSurfer's behaviour. **None of them changes recon-all's surfaces.** Some of them ([the register](repo:docs/findings/upstream-defects.md) has every one):

- `-g` with a number of steps that halving never brings to exactly 2, such as 3, never ends in FreeSurfer (FS-1137). The ports take the last stage there;
- when the surface cannot be written, FreeSurfer prints an error and still ends as if all went well (FS-1884), so a script goes on without the file. The ports end with an error;
- an option without its value crashes FreeSurfer (FS-1138). The ports name the option and stop.

## Known limits {#limits}

- Both ports are experimental: long random testing and more heads come in the final validation phase.
- The times in the chart are first estimates, taken on a machine busy with other work; those in the table under it are both programs' on a quiet one.

## History {#history}

- **2026-12-16**: the replica, every option; its first record.
- **2026-12-25**: the clean room; this page, with the replica's record made again on a seventh head.
- **2026-12-29**: both programs' times on a quiet machine, on the same numbers of threads.
