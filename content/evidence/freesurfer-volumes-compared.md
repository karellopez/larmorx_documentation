---
title: Volumes compared and edited
kicker: Evidence · FreeSurfer
lede: >-
  `mri_diff` tells whether two volumes differ and where, `mri_seg_diff` which labels changed, `mri_compile_edits` what a
  person changed by hand. Their clean rooms (`larmorx`) give FreeSurfer 8.2.0's volumes, lines and exit statuses in every
  case compared.
description: >-
  How LARMORX's clean rooms of FreeSurfer's mri_diff, mri_seg_diff and mri_compile_edits compare with FreeSurfer 8.2.0 on a
  recorded head: what evening the brightness changed, the corpus callosum's labels, three edits made for the page, what
  each program says line by line, every case of the record, and the times.
evidence: true
wide: true
---

<dl class="facts">
<dt>Port shown</dt><dd><ul class="ref-ports">
<li class="port port--clean-room"><span class="port-name">clean room</span> <code>larmorx</code> <span class="port-licence">Apache-2.0</span>: written from <a href="{{ repo('specs/freesurfer-longitudinal.md') }}">specs/freesurfer-longitudinal.md</a> and <a href="{{ repo('specs/freesurfer-small-scripts.md') }}">specs/freesurfer-small-scripts.md</a> and runs of FreeSurfer 8.2.0, without FreeSurfer's source</li>
</ul></dd>
<dt>Status</dt><dd>clean rooms <span class="status-tag status-tag--experimental">experimental</span></dd>
<dt>Records</dt><dd>standard comparison: <a href="{{ repo('docs/validation/freesurfer-small-volumes.md') }}">the three programs, with two others</a> (FreeSurfer 8.2.0)</dd>
<dt>The replicas</dt><dd>in <code>larmorx-freesurfer</code>, under FreeSurfer's licence, with records of their own; not shown on this page</dd>
<dt>Reference</dt><dd>Where they stand in recon-all: <a href="{{ link('/roadmap/freesurfer/') }}">FreeSurfer's roadmap</a></dd>
</dl>

## What is compared {#what-it-is}

- **`mri_diff`** compares two volumes, or two morphs: their size, geometry, type and values. It counts, adds up, can write the difference, and answers with its exit status. recon-all's longitudinal way asks it whether two sessions have the same voxels.
- **`mri_seg_diff`** compares two volumes of labels and keeps what changed. Put back into a new segmentation, that saves a correction made by hand.
- **`mri_compile_edits`** looks through the five volumes a person may edit and gathers every edit in one.

```bash
larmorx freesurfer mri_diff nu.mgz norm.mgz --pix-only --ssd --rms --diff difference.mgz
```

How to read what follows: [how to read the evidence](/validation/#reading).

## Two volumes {#two-volumes}

{{ ev.example('freesurfer-volumes-compared', 'diff-ds000005') }}

## Two segmentations {#labels}

{{ ev.example('freesurfer-volumes-compared', 'segdiff-ds000005') }}

## Edits made by hand {#edits}

{{ ev.example('freesurfer-volumes-compared', 'edits-ds000005') }}

## The verdicts at a glance {#verdicts}

{{ ev.agreement('freesurfer-volumes-compared', 'mri-diff') }}

{{ ev.agreement('freesurfer-volumes-compared', 'mri-seg-diff') }}

{{ ev.agreement('freesurfer-volumes-compared', 'mri-compile-edits') }}

- **Bit-identical**: FreeSurfer's files, lines and exit status, every one, with `reproduce`; by default the same but for the corrections the program names.

A case is a group of command lines, up to several hundred, and counts as identical only when every line of the group is.

## Every case {#cases}

### mri_diff {#list-mri-diff}

{{ ev.cases('freesurfer-volumes-compared', 'mri-diff') }}

### mri_seg_diff {#list-mri-seg-diff}

{{ ev.cases('freesurfer-volumes-compared', 'mri-seg-diff') }}

### mri_compile_edits {#list-mri-compile-edits}

{{ ev.cases('freesurfer-volumes-compared', 'mri-compile-edits') }}

## Speed {#speed}

Nearly all of FreeSurfer's time goes into reading the volumes voxel by voxel and asking for each value again at every comparison. The clean rooms read two files at once where they may use several threads, and compare whole rows.

{{ ev.speed('freesurfer-volumes-compared') }}

## Corrections by default {#corrections}

The clean rooms correct FreeSurfer's defects by default (`fix`) and say so on standard error; `--upstream-defects reproduce` gives FreeSurfer's behaviour. Some of them ([the register](repo:docs/findings/upstream-defects.md) has every one):

- `mri_diff --no-absdiff` calls two volumes the same when the first is smaller everywhere (FS-2098). The clean room looks at the size of the difference;
- `mri_diff` of two morphs crashes when one cannot be read (FS-2101). The clean room says so and stops;
- `mri_seg_diff` does not ask whether its volumes have one size, and reads other memory where they have not (FS-1807). The clean room ends with an error.

## Known limits {#limits}

- The clean rooms are experimental: long random testing and more heads come in the final validation phase.
- The times are of one computer (16 cores) with nothing else to do: the least of five runs, or one run where FreeSurfer takes more than half a minute.

## History {#history}

- **2026-12-27**: the three clean rooms.
- **2026-12-28**: `mri_diff` reads its two volumes, or morphs, side by side.
- **2026-12-28**: this page.
