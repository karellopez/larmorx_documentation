---
title: Measures of the finished surfaces
kicker: Evidence · FreeSurfer
lede: >-
  Four programs that turn finished surfaces into numbers: how much the sphere stretches the cortex, what the average
  brain looks like from one head's vertices, how sharply the surface bends, and the brain's volumes. Asked to reproduce
  it, their clean rooms (`larmorx`) give FreeSurfer 8.2.0's numbers, every bit, in every call of recon-all compared. By
  default two of them round their angles correctly, which changes last digits.
description: >-
  How LARMORX's clean rooms of FreeSurfer's mris_jacobian, mrisp_paint, mris_curvature_stats and mri_brainvol_stats
  compare with FreeSurfer 8.2.0: recon-all's calls on surfaces you can turn, where the default's last digits come from,
  the brain's volumes of three heads, every case of the records with its verdict, and the times.
evidence: true
surface: true
wide: true
---

<dl class="facts">
<dt>Port shown</dt><dd><ul class="ref-ports">
<li class="port port--clean-room"><span class="port-name">clean room</span> <code>larmorx</code> <span class="port-licence">Apache-2.0</span>: written from <a href="{{ repo('specs/mris_jacobian.md') }}">specs/mris_jacobian.md</a> and <a href="{{ repo('specs/mrisp_paint.md') }}">specs/mrisp_paint.md</a> and <a href="{{ repo('specs/mris_curvature_stats.md') }}">specs/mris_curvature_stats.md</a> and <a href="{{ repo('specs/mri_brainvol_stats.md') }}">specs/mri_brainvol_stats.md</a> and runs of FreeSurfer 8.2.0, without FreeSurfer's source</li>
</ul></dd>
<dt>Status</dt><dd>clean rooms <span class="status-tag status-tag--experimental">experimental</span></dd>
<dt>Records</dt><dd>standard comparison: <a href="{{ repo('docs/validation/freesurfer-jacobian.md') }}">mris_jacobian</a> · <a href="{{ repo('docs/validation/freesurfer-paint.md') }}">mrisp_paint</a> · <a href="{{ repo('docs/validation/freesurfer-curvature-stats.md') }}">mris_curvature_stats</a> · <a href="{{ repo('docs/validation/freesurfer-brainvol-stats.md') }}">mri_brainvol_stats</a> (FreeSurfer 8.2.0)</dd>
<dt>The replicas</dt><dd>in <code>larmorx-freesurfer</code>, under FreeSurfer's licence, with records of their own: <a href="{{ repo('docs/validation/freesurfer-mris-jacobian.md') }}">mris_jacobian</a> · <a href="{{ repo('docs/validation/freesurfer-mrisp-paint.md') }}">mrisp_paint</a> · <a href="{{ repo('docs/validation/freesurfer-mris-curvature-stats.md') }}">mris_curvature_stats</a> · <a href="{{ repo('docs/validation/freesurfer-mri-brainvol-stats.md') }}">mri_brainvol_stats</a>; not shown on this page</dd>
<dt>Reference</dt><dd>Where they stand in recon-all: <a href="{{ link('/roadmap/freesurfer/') }}">FreeSurfer's roadmap</a></dd>
</dl>

## What is compared {#what-it-is}

- **`mris_jacobian`** divides each vertex's area on the registered sphere by its area on the folded surface.
- **`mrisp_paint`** looks up each vertex in the atlas, a picture of the average folding pattern wrapped around the sphere.
- **`mris_curvature_stats`** makes eight maps of how the surface bends, and a table with their averages.
- **`mri_brainvol_stats`** counts and adds up the volumes that head the tables of FreeSurfer's results: the brain, the cortex, the white matter, the ventricles.

```bash
larmorx freesurfer mris_jacobian lh.white.preaparc lh.sphere.reg lh.jacobian_white
```

`mrisp_paint` and `mris_curvature_stats` ask the C library for angles in single precision. The library does not always return the nearest number, so FreeSurfer's results depend on it in their last digits. The clean rooms round correctly by default, the same on every computer, and use the library's numbers with `--upstream-defects reproduce`. To show that nothing else differs, the examples run FreeSurfer's own program a second time, unchanged, with a library that rounds correctly.

How to read what follows: [how to read the evidence](/validation/#reading).

## How much the sphere stretches the cortex {#jacobian}

{{ ev.example('freesurfer-surface-measures', 'jacobian-ds000005') }}

## The average brain, seen from one head {#paint}

{{ ev.example('freesurfer-surface-measures', 'paint-ds000005') }}

## How the surface bends {#bending}

{{ ev.example('freesurfer-surface-measures', 'curvature-ds000005') }}

## The brain's volumes {#volumes}

{{ ev.table('freesurfer-surface-measures', 'brainvol') }}

## The verdicts at a glance {#verdicts}

{{ ev.agreement('freesurfer-surface-measures', 'mris-jacobian') }}

{{ ev.agreement('freesurfer-surface-measures', 'mrisp-paint') }}

{{ ev.agreement('freesurfer-surface-measures', 'mris-curvature-stats') }}

{{ ev.agreement('freesurfer-surface-measures', 'mri-brainvol-stats') }}

- **Bit-identical**: FreeSurfer's files, lines and exit status, every one, with `reproduce`; by default the same but for the corrections the program names.
- The records judge the default by its distance from FreeSurfer where the angles' rounding shows: at most some millionths for `mrisp_paint`.

A case is a group of command lines, up to several hundred, and counts as identical only when every line of the group is.

## Every case {#cases}

### mris_jacobian {#list-mris-jacobian}

{{ ev.cases('freesurfer-surface-measures', 'mris-jacobian') }}

### mrisp_paint {#list-mrisp-paint}

{{ ev.cases('freesurfer-surface-measures', 'mrisp-paint') }}

### mris_curvature_stats {#list-mris-curvature-stats}

{{ ev.cases('freesurfer-surface-measures', 'mris-curvature-stats') }}

### mri_brainvol_stats {#list-mri-brainvol-stats}

{{ ev.cases('freesurfer-surface-measures', 'mri-brainvol-stats') }}

## Speed {#speed}

The programs are short, and most of FreeSurfer's time goes into reading a surface and preparing what the measure does not need. The clean rooms read what they use. In `mris_curvature_stats` the curvatures themselves take the time.

{{ ev.speed('freesurfer-surface-measures') }}

## Corrections by default {#corrections}

The clean rooms correct FreeSurfer's defects by default (`fix`) and say so on standard error; `--upstream-defects reproduce` gives FreeSurfer's behaviour. **None of them changes recon-all's numbers.** Some of them ([the register](repo:docs/findings/upstream-defects.md) has every one):

- `mrisp_paint -variance` with a value computed from the surface always stops with a failed check (FS-1618). The clean room computes it;
- `mris_curvature_stats -b`, the width of a histogram's bars, has no effect (FS-1624). The clean room uses it;
- three of the programs end as if all went well when their file cannot be written (FS-1611, FS-1620, FS-1631). The clean rooms end with an error.

## Known limits {#limits}

- The clean rooms are experimental: long random testing and more heads come in the final validation phase.
- The times are of one computer (16 cores) with nothing else to do: the least of five runs, or one run where FreeSurfer takes more than half a minute.

## History {#history}

- **2026-12-27**: the four clean rooms.
- **2026-12-28**: this page.
