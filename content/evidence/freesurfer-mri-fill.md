---
title: mri_fill
kicker: Evidence · FreeSurfer
lede: >-
  `mri_fill` turns the white matter of a head into two solid halves, from which the cortex's surfaces are made. Both
  ports, the replica (`larmorx-freesurfer`) and the clean room (`larmorx`), give FreeSurfer 8.2.0's volume in every
  call of recon-all compared, every voxel, by default as well as when asked to reproduce it.
description: >-
  How LARMORX's two ports of FreeSurfer's mri_fill, a replica and a clean room, compare with FreeSurfer 8.2.0:
  recon-all's call on an adult, a child and a brain with a glioma, with what becomes of each structure's voxels; every
  case of both records with its verdict; the speed.
evidence: true
wide: true
---

<dl class="facts">
<dt>Ports</dt><dd><ul class="ref-ports">
<li class="port port--replica"><span class="port-name">replica</span> <code>larmorx-freesurfer</code> <span class="port-licence">FreeSurfer Software License: research use only</span>: translated from FreeSurfer 8.2.0's source; it runs as a separate program</li>
<li class="port port--clean-room"><span class="port-name">clean room</span> <code>larmorx</code> <span class="port-licence">Apache-2.0</span>: written from <a href="{{ repo('specs/mri_fill.md') }}">specs/mri_fill.md</a> and runs of FreeSurfer 8.2.0, without FreeSurfer's source</li>
</ul></dd>
<dt>Status</dt><dd>replica <span class="status-tag status-tag--experimental">experimental</span>; clean room <span class="status-tag status-tag--experimental">experimental</span></dd>
<dt>Records</dt><dd>the replica's: <a href="{{ repo('docs/validation/freesurfer-mri-fill.md') }}">standard comparison</a> · the clean room's: <a href="{{ repo('docs/validation/freesurfer-fill.md') }}">standard comparison</a> (both FreeSurfer 8.2.0)</dd>
<dt>Reference</dt><dd>API page <a href="{{ repo('docs/api/freesurfer-mri-fill.md') }}">mri_fill</a> · where it stands in recon-all: <a href="{{ link('/roadmap/freesurfer/') }}">FreeSurfer's roadmap</a></dd>
</dl>

## What is compared {#what-it-is}

recon-all makes one surface for each half of the brain. By this step it has the white matter of the whole head as one volume, joined across the corpus callosum and at the brain stem. `mri_fill` makes two pieces of it, the left one with the value 255 and the right one with 127. Each has to be in one piece and without holes, because a hole in the volume is a handle in the surface.

With the segmentation of the brain's structures, as recon-all calls it, the program works so:

- the brain stem, and what is left of the cerebellum, are taken out;
- every other voxel goes to the side of the labelled voxel that is nearest to it: this decides the corpus callosum, which belongs to neither side;
- of each side the largest connected piece is kept, and its holes are filled.

Without a segmentation it looks for the corpus callosum and the pons itself, cuts through them and fills each half from a point inside. recon-all does not use this way; the records compare it too.

```bash
larmorx freesurfer mri_fill -a ponscc.cut.log -xform transforms/talairach.lta -segmentation aseg.presurf.mgz -ctab $FREESURFER_HOME/SubCorticalMassLUT.txt wm.mgz filled.mgz
```

```python
import larmorx as lx

halves = lx.freesurfer.mri_fill("wm.mgz", segmentation="aseg.presurf.mgz", transform="transforms/talairach.lta")
```

How to read what follows: [how to read the evidence](/validation/#reading).

## recon-all's call {#call}

Sand is the left half, blue the right one. The second panel is no program's answer: it shows the input with each voxel on the side its label names (apricot where the label has none), so that the first difference panel, *FreeSurfer − its input by the labels*, holds what the program does beyond looking labels up.

{{ ev.example('freesurfer-mri-fill', 'fill-ds000005') }}

### The cut through the corpus callosum {#callosum}

{{ ev.example('freesurfer-mri-fill', 'fill-ds000228') }}

### A brain with a glioma {#glioma}

{{ ev.example('freesurfer-mri-fill', 'fill-ds005003') }}

## recon-all's own calls, head by head {#heads}

{{ ev.table('freesurfer-mri-fill', 'heads') }}

## The verdicts at a glance {#verdicts}

{{ ev.agreement('freesurfer-mri-fill', 'replica') }}

{{ ev.agreement('freesurfer-mri-fill', 'clean-room') }}

- **Bit-identical**: FreeSurfer's files, lines and exit status, every one, with `reproduce`.
- **Rejected by both**: a call that cannot work. FreeSurfer stops with a message, and the port stops with the same.
- **Expected divergence**: a made-up volume on which FreeSurfer reads or writes memory it does not own. Its answer is no answer to compare.

A case of the clean room's record is a group of command lines, up to several hundred, and counts as identical only when every line of the group is.

## Every case {#cases}

{{ ev.cases('freesurfer-mri-fill') }}

## Speed {#speed}

FreeSurfer first makes the whole volume in Talairach space, then distances and nearest labels over the whole head. The replica does the same, on several threads where the steps allow it. The clean room makes only what the steps ask for: the voxels between the two halves, one plane, and the nearest label as far as white matter reaches.

{{ ev.speed('freesurfer-mri-fill') }}

{{ ev.table('freesurfer-mri-fill', 'quiet') }}

## Corrections by default {#corrections}

Both ports correct FreeSurfer's defects by default (`fix`) and say so on standard error; `--upstream-defects reproduce` gives FreeSurfer's behaviour. None of them changes a call of recon-all with files that FreeSurfer wrote. They matter for others ([the register](repo:docs/findings/upstream-defects.md) has every one):

- a `wm.mgz` written by other software, after an edit by hand for example, no longer names the transform to Talairach space, and FreeSurfer crashes on it in recon-all's own call (FS-60). The ports go on;
- without a segmentation, places where voxels meet only along the third axis are not seen (FS-1297). The ports see them: on five heads three of 237 holes in the surfaces go;
- `-lhonly` and `-rhonly` without a segmentation always crash (FS-1301). The ports fill the half asked for;
- when the volume cannot be written, FreeSurfer ends as if all went well (FS-1299). The ports end with an error.

One value for both halves, where they overlap, makes FreeSurfer run for ever (FS-1296). The ports stop with an error.

## Known limits {#limits}

- Both ports are experimental: long random testing and more heads come in the final validation phase.
- The clean room refuses some settings on which FreeSurfer would end: a threshold of 27 or more for the holes (`-T`), and a fill value of 0 (FS-1296). No call of recon-all gives them; the replica does as FreeSurfer.
- The times in the chart are first estimates, taken on a machine busy with other work; the clean room's in the table under it are from a quiet one.

## History {#history}

- **2026-11-25**: the replica, every option; its first record.
- **2026-12-24**: the clean room.
- **2026-12-27**: this page, with the replica's record made again on every recorded head.
