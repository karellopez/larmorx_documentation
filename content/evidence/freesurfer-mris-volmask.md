---
title: mris_volmask
kicker: Evidence · FreeSurfer
lede: >-
  `mris_volmask` turns the surfaces of the cortex back into voxels: for every voxel of the head it says whether its middle
  lies inside the white surface, between the white and the pial one, or outside. Both ports, the replica
  (`larmorx-freesurfer`) and the clean room (`larmorx`), give FreeSurfer 8.2.0's volumes in every call of recon-all
  compared, every voxel.
description: >-
  How LARMORX's two ports of FreeSurfer's mris_volmask, a replica and a clean room, compare with FreeSurfer 8.2.0: the
  cortical ribbon of real heads, voxel by voxel, beside the segmentation made without surfaces; every case of both
  records with its verdict; the speed.
evidence: true
wide: true
---

<dl class="facts">
<dt>Ports</dt><dd><ul class="ref-ports">
<li class="port port--replica"><span class="port-name">replica</span> <code>larmorx-freesurfer</code> <span class="port-licence">FreeSurfer Software License: research use only</span>: translated from FreeSurfer 8.2.0's source; it runs as a separate program</li>
<li class="port port--clean-room"><span class="port-name">clean room</span> <code>larmorx</code> <span class="port-licence">Apache-2.0</span>: written from <a href="{{ repo('specs/mris_volmask.md') }}">specs/mris_volmask.md</a> and runs of FreeSurfer 8.2.0, without FreeSurfer's source</li>
</ul></dd>
<dt>Status</dt><dd>replica <span class="status-tag status-tag--experimental">experimental</span>; clean room <span class="status-tag status-tag--experimental">experimental</span></dd>
<dt>Records</dt><dd>the replica's: <a href="{{ repo('docs/validation/freesurfer-mris-volmask.md') }}">standard comparison</a> · the clean room's: <a href="{{ repo('docs/validation/freesurfer-volmask.md') }}">standard comparison</a> (both FreeSurfer 8.2.0)</dd>
<dt>Reference</dt><dd>Every option: <a href="{{ repo('docs/api/freesurfer-mris-volmask.md') }}">mris_volmask in the API</a> · where the surfaces come from: <a href="{{ link('/evidence/freesurfer-mris-place-surface/') }}">mris_place_surface</a> · where it stands in recon-all: <a href="{{ link('/roadmap/freesurfer/') }}">FreeSurfer's roadmap</a></dd>
</dl>

## What is compared {#what-it-is}

FreeSurfer knows the cortex as the space between two surfaces, but much of what follows works with voxels: the corrected segmentation, the volumes of a study's table, the sampling of a functional image. The bridge is a volume in which every voxel has one of five numbers: outside, white matter or cortex, left or right. People call it the ribbon.

What the program has to decide is simple to say. Take a voxel's middle: on which side of each of the four surfaces does it lie? A head has 16.7 million voxels and some 700,000 triangles, so what matters is to ask no more than needed.

recon-all calls it once a head.

```bash
larmorx freesurfer mris_volmask --aseg_name aseg.presurf --label_left_white 2 --label_left_ribbon 3 \
  --label_right_white 41 --label_right_ribbon 42 --save_ribbon --parallel sub-01
```

A voxel is on one side or on the other: there are no small differences. The question for both ports is: is every voxel's number FreeSurfer's?

How to read what follows: [how to read the evidence](/validation/#reading).

## The ribbon in the head {#ribbon}

{{ ev.example('freesurfer-mris-volmask', 'ribbon-ds000005') }}

### A brain with a glioma {#glioma}

{{ ev.example('freesurfer-mris-volmask', 'ribbon-ds005003') }}

## recon-all's own calls, head by head {#heads}

{{ ev.table('freesurfer-mris-volmask', 'heads') }}

## The verdicts at a glance {#verdicts}

{{ ev.agreement('freesurfer-mris-volmask', 'replica') }}

{{ ev.agreement('freesurfer-mris-volmask', 'clean-room') }}

- **Bit-identical**: FreeSurfer's files, lines and exit status, every one.
- **Rejected by both**: a call that cannot work. FreeSurfer stops with a message, and the port stops with the same.
- **Corrected by default**: a call on which FreeSurfer crashes. With `reproduce` the port ends as FreeSurfer does; by default it does what was asked, or says what is wrong.

A case of the clean room's record is a group of command lines, up to 400, and counts as identical only when every line of the group is.

## Every case {#cases}

{{ ev.cases('freesurfer-mris-volmask') }}

## Speed {#speed}

FreeSurfer measures every voxel's distance to the surfaces, and for the voxels near them it follows a line through the head and counts the triangles on it, some 45,000 times a surface. In the clean room each triangle marks the voxels beside it, all others fall into groups that share one answer, and the lines that remain all go through one point, so that the triangles can be sorted once by the direction they are seen in: a line then meets some ten of them.

{{ ev.speed('freesurfer-mris-volmask') }}

{{ ev.table('freesurfer-mris-volmask', 'quiet') }}

## Corrections by default {#corrections}

Both ports correct FreeSurfer's defects by default (`fix`) and say so on standard error; `--upstream-defects reproduce` gives FreeSurfer's behaviour. **None of them changes recon-all's volumes.** Some of them ([the API page](repo:docs/api/freesurfer-mris-volmask.md) has every one):

- `--rh-only` crashes in FreeSurfer (FS-1698). The ports make the right hemisphere's volume;
- a label that is not a whole number from 0 to 255 is written as another number (FS-1902). The ports stop and say so;
- when a volume cannot be written, FreeSurfer still ends as if all went well (FS-1901), so a script goes on without it. The ports end with an error.

## Known limits {#limits}

- Both ports are experimental: long random testing and more heads come in the final validation phase.
- The ribbon is as good as the surfaces it is made from; the program judges nothing.
- The times in the chart are first estimates, taken on a machine busy with other work; the clean room's in the table under it are from a quiet one.

## History {#history}

- **2026-12-22**: the replica, every option; its first record.
- **2026-12-25**: the clean room, every option.
- **2026-12-27**: this page, with the replica's record made again on every recorded head, a longitudinal series included.
