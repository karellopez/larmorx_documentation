---
title: Values between images and the cortex
kicker: Evidence · FreeSurfer
lede: >-
  `mri_vol2surf` reads an image on the cortex, `mri_surf2surf` carries values from one cortex to another and smooths them,
  `mri_label2vol` turns the cortex's regions into voxels. Their clean rooms (`larmorx`) give FreeSurfer 8.2.0's files,
  every number, on whole functional series as fMRIPrep samples them.
description: >-
  How LARMORX's clean rooms of FreeSurfer's mri_vol2surf, mri_surf2surf and mri_label2vol compare with FreeSurfer 8.2.0: a
  functional series of 240 volumes read on the cortex, thickness smoothed along it, one head's folds on another's cortex,
  regions as voxels of a functional image, two ways of reading an image that the clean room corrects, every case, first times.
evidence: true
surface: true
cut: true
wide: true
---

<dl class="facts">
<dt>Port shown</dt><dd><ul class="ref-ports">
<li class="port port--clean-room"><span class="port-name">clean room</span> <code>larmorx</code> <span class="port-licence">Apache-2.0</span>: written from <a href="{{ repo('specs/mri_vol2surf.md') }}">specs/mri_vol2surf.md</a>, <a href="{{ repo('specs/mri_surf2surf.md') }}">specs/mri_surf2surf.md</a> and <a href="{{ repo('specs/mri_label2vol.md') }}">specs/mri_label2vol.md</a> and runs of FreeSurfer 8.2.0, without FreeSurfer's source</li>
</ul></dd>
<dt>Status</dt><dd>clean rooms <span class="status-tag status-tag--experimental">experimental</span></dd>
<dt>Records</dt><dd>standard comparison: <a href="{{ repo('docs/validation/freesurfer-vol2surf.md') }}">mri_vol2surf</a> · <a href="{{ repo('docs/validation/freesurfer-surf2surf.md') }}">mri_surf2surf</a> · <a href="{{ repo('docs/validation/freesurfer-label2vol.md') }}">mri_label2vol</a> (FreeSurfer 8.2.0)</dd>
<dt>Reference</dt><dd>Where they stand: <a href="{{ link('/roadmap/freesurfer/') }}">FreeSurfer's roadmap</a></dd>
</dl>

## What is compared {#what-it-is}

The cortex is a folded sheet. In a volume two points a few millimetres apart may lie on opposite banks of a fold, centimetres apart along the sheet; on a surface neighbours are neighbours. These programs go back and forth between the two.

- **`mri_vol2surf`** reads an image at every vertex: on the white surface, at a part of the cortex's depth, or as the mean over the depth.
- **`mri_surf2surf`** carries values from one head's vertices to another's, whose surfaces were aligned as spheres, and smooths them along the surface.
- **`mri_label2vol`** goes the other way: which voxels of an image does a region of the cortex fill?

```bash
larmorx freesurfer mri_vol2surf --mov <series> --regheader <subject> --hemi lh --interp trilinear --projfrac-avg 0 1 0.2 --o lh.series.mgh
```

How to read what follows: [how to read the evidence](/validation/#reading).

## A functional series on the cortex {#series}

{{ ev.example('freesurfer-image-surface', 'series-ds000005') }}

## Thickness, smoothed along the cortex {#smoothing}

{{ ev.example('freesurfer-image-surface', 'thickness-ds000005') }}

## From one head to another {#mapping}

{{ ev.example('freesurfer-image-surface', 'sulc-to-ds002422') }}

## Regions as voxels {#regions}

{{ ev.example('freesurfer-image-surface', 'regions-ds000005') }}

## Where the clean room corrects FreeSurfer {#corrected}

Two of the ways to read an image between its voxels go wrong in FreeSurfer. fMRIPrep uses neither.

{{ ev.table('freesurfer-image-surface', 'interpolation') }}

## The verdicts at a glance {#verdicts}

{{ ev.agreement('freesurfer-image-surface', 'mri-vol2surf') }}

{{ ev.agreement('freesurfer-image-surface', 'mri-surf2surf') }}

{{ ev.agreement('freesurfer-image-surface', 'mri-label2vol') }}

- **Bit-identical**: FreeSurfer's files, lines and exit status, every one, with `reproduce`; by default the same but for the corrections the program names.

A case is a group of command lines, up to several hundred, and counts as identical only when every line of the group is.

## Every case {#cases}

### mri_vol2surf {#list-mri-vol2surf}

{{ ev.cases('freesurfer-image-surface', 'mri-vol2surf') }}

### mri_surf2surf {#list-mri-surf2surf}

{{ ev.cases('freesurfer-image-surface', 'mri-surf2surf') }}

### mri_label2vol {#list-mri-label2vol}

{{ ev.cases('freesurfer-image-surface', 'mri-label2vol') }}

## Speed {#speed}

FreeSurfer reads the whole series into memory before it looks at the first vertex. The clean room lets the series go by, several pieces of the compressed file at a time, and keeps only the voxels that the cortex touches.

{{ ev.speed('freesurfer-image-surface') }}

{{ ev.table('freesurfer-image-surface', 'times') }}

## Known limits {#limits}

- The clean rooms are experimental: long random testing and more heads come in the final validation phase.
- The times are first estimates, taken on a machine busy with other work.

## History {#history}

- **2026-12-25** to **2026-12-27**: the three clean rooms.
- **2026-12-29**: this page.
