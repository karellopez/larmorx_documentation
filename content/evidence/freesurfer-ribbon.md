---
title: The cortex and its regions as volumes
kicker: Evidence · FreeSurfer
lede: >-
  `mris_volmask` marks the voxels between the two surfaces of the cortex; `mri_surf2volseg` names each of them after
  its region. Their clean rooms (`larmorx`) give FreeSurfer 8.2.0's volumes, every voxel, in every call of recon-all
  compared, by default and when asked to reproduce it.
description: >-
  How LARMORX's clean rooms of FreeSurfer's mris_volmask and mri_surf2volseg compare with FreeSurfer 8.2.0: recon-all's
  calls on an adult and on a brain with a glioma, the ribbon and the regions in their colours over the brain, every
  case of both records with its verdict, and the times.
evidence: true
wide: true
---

<dl class="facts">
<dt>Port shown</dt><dd><ul class="ref-ports">
<li class="port port--clean-room"><span class="port-name">clean room</span> <code>larmorx</code> <span class="port-licence">Apache-2.0</span>: written from <a href="{{ repo('specs/mris_volmask.md') }}">specs/mris_volmask.md</a> and <a href="{{ repo('specs/mri_surf2volseg.md') }}">specs/mri_surf2volseg.md</a> and runs of FreeSurfer 8.2.0, without FreeSurfer's source</li>
</ul></dd>
<dt>Status</dt><dd>clean rooms <span class="status-tag status-tag--experimental">experimental</span></dd>
<dt>Records</dt><dd>standard comparison: <a href="{{ repo('docs/validation/freesurfer-volmask.md') }}">mris_volmask</a> · <a href="{{ repo('docs/validation/freesurfer-surf2volseg.md') }}">mri_surf2volseg</a> (FreeSurfer 8.2.0)</dd>
<dt>The replicas</dt><dd>in <code>larmorx-freesurfer</code>, under FreeSurfer's licence, with records of their own: <a href="{{ repo('docs/validation/freesurfer-mris-volmask.md') }}">mris_volmask</a> · <a href="{{ repo('docs/validation/freesurfer-mri-surf2volseg.md') }}">mri_surf2volseg</a>; not shown on this page</dd>
<dt>Reference</dt><dd>Where they stand in recon-all: <a href="{{ link('/roadmap/freesurfer/') }}">FreeSurfer's roadmap</a></dd>
</dl>

## What is compared {#what-it-is}

By this point recon-all has two surfaces around each hemisphere: the white surface, between white matter and cortex, and the pial surface, around the cortex. Most of what people do next needs volumes again.

- **`mris_volmask`** gives each voxel a side: inside the white surface, between the two surfaces, or outside. What lies between them is the cortex's ribbon. recon-all calls it once a head.
- **`mri_surf2volseg`** goes on from there, in five calls. The first corrects the labels of the volume by the ribbon. The next three name each voxel of the cortex after its region, in three ways of dividing the cortex. The last names the white matter below each region.

fMRIPrep takes two of these volumes over into its results: `aseg.mgz`, corrected by the first call, and `aparc+aseg.mgz`.

```bash
larmorx freesurfer mris_volmask --aseg_name aseg.presurf --label_left_white 2 --label_left_ribbon 3 --label_right_white 41 --label_right_ribbon 42 --save_ribbon <subject>
```

How to read what follows: [how to read the evidence](/validation/#reading).

## The ribbon {#ribbon}

Each panel shows the volume over the brain: the cortex red on the left and blue on the right, the white matter pale. The last panel compares the clean room with FreeSurfer: no voxel differs.

{{ ev.example('freesurfer-ribbon', 'ribbon-ds000005') }}

### A brain with a glioma {#glioma}

{{ ev.example('freesurfer-ribbon', 'ribbon-ds005003') }}

## The regions of the cortex {#regions}

The colours are those of FreeSurfer's own table. Select a voxel to read its label and name in each volume.

{{ ev.example('freesurfer-ribbon', 'aparc-ds000005') }}

## The white matter below them {#white-matter}

{{ ev.example('freesurfer-ribbon', 'wmparc-ds005003') }}

## The verdicts at a glance {#verdicts}

{{ ev.agreement('freesurfer-ribbon', 'mris-volmask') }}

{{ ev.agreement('freesurfer-ribbon', 'mri-surf2volseg') }}

- **Bit-identical**: FreeSurfer's files, lines and exit status, every one, with `reproduce`; by default the same but for the corrections the program names.

A case is a group of command lines, up to several hundred, and counts as identical only when every line of the group is.

## Every case {#cases}

### mris_volmask {#list-mris-volmask}

{{ ev.cases('freesurfer-ribbon', 'mris-volmask') }}

### mri_surf2volseg {#list-mri-surf2volseg}

{{ ev.cases('freesurfer-ribbon', 'mri-surf2volseg') }}

## Speed {#speed}

FreeSurfer measures the distance of every voxel to the surfaces, 16.7 million of them, and then follows a line through all faces for some 45,000 voxels a surface. In the clean room each face marks the voxels beside it. The other voxels fall into groups, and one question answers for a whole group.

For the regions FreeSurfer looks at every vertex within 16 mm of a voxel. The clean room keeps the vertices in small cubes, looks from the nearest outwards, and begins with what the neighbouring voxel found.

{{ ev.speed('freesurfer-ribbon') }}

## Corrections by default {#corrections}

The clean rooms correct FreeSurfer's defects by default (`fix`) and say so on standard error; `--upstream-defects reproduce` gives FreeSurfer's behaviour. **None of them changes recon-all's volumes.** Some of them ([the register](repo:docs/findings/upstream-defects.md) has every one):

- `mris_volmask --rh-only` crashes FreeSurfer when it writes the result (FS-1698). The clean room makes and writes the mask;
- `mri_surf2volseg` always says that it relabelled 0 voxels (FS-1950). The clean room counts them;
- when the volume cannot be written, both programs end as if all went well (FS-1901, FS-1948). The clean rooms end with an error.

## Known limits {#limits}

- The clean rooms are experimental: long random testing and more heads come in the final validation phase.
- `mri_surf2volseg --debug` and `--crs-test`, which print what happens to one voxel, are written from the specification and compared with nothing.
- The times are of one computer (16 cores) with nothing else to do: the least of five runs, or one run where FreeSurfer takes more than half a minute.

## History {#history}

- **2026-12-25**: `mris_volmask`'s clean room.
- **2026-12-27**: `mri_surf2volseg`'s.
- **2026-12-28**: this page.
