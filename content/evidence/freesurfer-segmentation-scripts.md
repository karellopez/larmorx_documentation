---
title: The segmentation completed
kicker: Evidence · FreeSurfer
lede: >-
  Three scripts that add to a finished segmentation: seg2cc finds the corpus callosum and cuts it into five, defect2seg marks where the surfaces had to be corrected, mergeseg puts one segmentation into another. The clean rooms (`larmorx`) give FreeSurfer 8.2.0's volumes, every voxel, in every step of recon-all compared.
description: >-
  How LARMORX's clean rooms of FreeSurfer's seg2cc, defect2seg and mergeseg compare with FreeSurfer 8.2.0: the corpus callosum of an adult, a child's surface defects, six heads, every case of the records with its verdict, and times.
evidence: true
wide: true
---

<dl class="facts">
<dt>Port shown</dt><dd><ul class="ref-ports">
<li class="port port--clean-room"><span class="port-name">clean room</span> <code>larmorx</code> <span class="port-licence">Apache-2.0</span>: written from <a href="{{ repo('specs/seg2cc.md') }}">specs/seg2cc.md</a> and <a href="{{ repo('specs/defect2seg.md') }}">specs/defect2seg.md</a> and <a href="{{ repo('specs/mergeseg.md') }}">specs/mergeseg.md</a> and runs of FreeSurfer 8.2.0's scripts, which were never opened</li>
</ul></dd>
<dt>Status</dt><dd>clean rooms <span class="status-tag status-tag--experimental">experimental</span></dd>
<dt>Records</dt><dd>standard comparison: <a href="{{ repo('docs/validation/freesurfer-seg2cc-clean-room.md') }}">seg2cc</a> · <a href="{{ repo('docs/validation/freesurfer-defect2seg-clean-room.md') }}">defect2seg</a> · <a href="{{ repo('docs/validation/freesurfer-mergeseg-clean-room.md') }}">mergeseg</a> (FreeSurfer 8.2.0)</dd>
<dt>The replicas</dt><dd>in <code>larmorx-freesurfer</code>, under FreeSurfer's licence, with records of their own: <a href="{{ repo('docs/validation/freesurfer-seg2cc.md') }}">seg2cc</a> · <a href="{{ repo('docs/validation/freesurfer-defect2seg.md') }}">defect2seg</a> · <a href="{{ repo('docs/validation/freesurfer-mergeseg.md') }}">mergeseg</a>; not shown on this page</dd>
<dt>Reference</dt><dd>Where they stand in recon-all: <a href="{{ link('/roadmap/freesurfer/') }}">FreeSurfer's roadmap</a></dd>
</dl>

## What is compared {#what-it-is}

- **`seg2cc`** labels the corpus callosum, the large bundle of fibres between the two halves of the brain. recon-all calls it once a head.
- **`defect2seg`** writes the faults of the first surfaces, which recon-all then repairs, into a volume, a label each, and as lists of points. recon-all calls it once a head.
- **`mergeseg`** copies one segmentation into another where it is not empty. `seg2cc` can need it, and people use it to put a lesion they have drawn into FreeSurfer's labels.

```bash
larmorx freesurfer seg2cc --s <subject>
larmorx freesurfer defect2seg --s <subject> --cortex
larmorx freesurfer mergeseg --src aseg.mgz --merge lesion.mgz --segid 25 --o aseg+lesion.mgz
```

How to read what follows: [how to read the evidence](/validation/#reading).

## The corpus callosum {#callosum}

The colours are those of FreeSurfer's own table. Select a voxel to read its label in each volume.

{{ ev.example('freesurfer-segmentation-scripts', 'callosum-ds000005') }}

### A volume that is no cube {#no-cube}

{{ ev.example('freesurfer-segmentation-scripts', 'no-cube-ds000005') }}

## Where the surfaces were corrected {#defects}

{{ ev.example('freesurfer-segmentation-scripts', 'defects-ds000228') }}

### The same places in the segmentation {#marked}

{{ ev.example('freesurfer-segmentation-scripts', 'marked-ds000228') }}

## Six heads {#heads}

{{ ev.table('freesurfer-segmentation-scripts', 'heads') }}

## The verdicts at a glance {#verdicts}

{{ ev.agreement('freesurfer-segmentation-scripts', 'seg2cc') }}

{{ ev.agreement('freesurfer-segmentation-scripts', 'defect2seg') }}

{{ ev.agreement('freesurfer-segmentation-scripts', 'mergeseg') }}

- **Bit-identical**: FreeSurfer's files, lines and exit status, every one, with `reproduce`; by default the same but for the corrections the script names.

A case is a group of command lines, up to several hundred, or one step of recon-all on one head. It counts as identical only when every line and file of it is.

## Every case {#cases}

### seg2cc {#list-seg2cc}

{{ ev.cases('freesurfer-segmentation-scripts', 'seg2cc') }}

### defect2seg {#list-defect2seg}

{{ ev.cases('freesurfer-segmentation-scripts', 'defect2seg') }}

### mergeseg {#list-mergeseg}

{{ ev.cases('freesurfer-segmentation-scripts', 'mergeseg') }}

## Speed {#speed}

FreeSurfer's `defect2seg` starts six programs one after the other, each of which reads its surface anew. `seg2cc`'s time is that of `mri_cc`, the program inside that turns the head until its two halves match.

{{ ev.speed('freesurfer-segmentation-scripts') }}

## Corrections by default {#corrections}

The clean rooms correct FreeSurfer's defects by default (`fix`) and say so on standard error; `--upstream-defects reproduce` gives FreeSurfer's behaviour. **None of them changes recon-all's volumes.** Some of them ([the register](repo:docs/findings/upstream-defects.md) has every one):

- `defect2seg --cortex` without `--s` starts a program without the segmentation it needs (FS-1503). The clean room says what is missing before anything is made;
- `defect2seg` tells its running time in minutes of 50 seconds (FS-1504);
- `seg2cc --ctab` has no effect (FS-1276). Here its colours go into the segmentation, where the script puts any in;
- `seg2cc` looks for a relative `--log`, `--tmp` or `SUBJECTS_DIR` again from the subject's folder (FS-1279, FS-1280).

## Known limits {#limits}

- `--debug` gives no trace of the shell's lines, as there is no shell.
- The clean rooms are experimental: long random testing and more heads come in the final validation phase.

## History {#history}

- **2026-12-27**: `seg2cc`'s and `mergeseg`'s clean rooms.
- **2026-12-28**: `defect2seg`'s.
- **2026-12-29**: this page.
