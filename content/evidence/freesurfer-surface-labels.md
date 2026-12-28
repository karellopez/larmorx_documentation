---
title: Labels on the cortex's surface
kicker: Evidence · FreeSurfer
lede: >-
  `mri_label2label` carries a label from one head's cortex to another's; `mris_label2annot` joins many labels into one
  file. Their clean rooms (`larmorx`) give FreeSurfer 8.2.0's files, every vertex and every number, in every call of
  recon-all compared, by default and when asked to reproduce it.
description: >-
  How LARMORX's clean rooms of FreeSurfer's mri_label2label and mris_label2annot compare with FreeSurfer 8.2.0:
  the label of the whole cortex, the visual cortex of an average brain found on a head, and fourteen areas joined into
  one annotation, on surfaces you can turn; every case of both records with its verdict; and the times.
evidence: true
surface: true
wide: true
---

<dl class="facts">
<dt>Port shown</dt><dd><ul class="ref-ports">
<li class="port port--clean-room"><span class="port-name">clean room</span> <code>larmorx</code> <span class="port-licence">Apache-2.0</span>: written from <a href="{{ repo('specs/mri_label2label.md') }}">specs/mri_label2label.md</a> and <a href="{{ repo('specs/mris_label2annot.md') }}">specs/mris_label2annot.md</a> and runs of FreeSurfer 8.2.0, without FreeSurfer's source</li>
</ul></dd>
<dt>Status</dt><dd>clean rooms <span class="status-tag status-tag--experimental">experimental</span></dd>
<dt>Records</dt><dd>standard comparison: <a href="{{ repo('docs/validation/freesurfer-label2label.md') }}">mri_label2label</a> · <a href="{{ repo('docs/validation/freesurfer-label2annot.md') }}">mris_label2annot</a> (FreeSurfer 8.2.0)</dd>
<dt>The replicas</dt><dd>in <code>larmorx-freesurfer</code>, under FreeSurfer's licence, with records of their own: <a href="{{ repo('docs/validation/freesurfer-mri-label2label.md') }}">mri_label2label</a> · <a href="{{ repo('docs/validation/freesurfer-mris-label2annot.md') }}">mris_label2annot</a>; not shown on this page</dd>
<dt>Reference</dt><dd>Where they stand in recon-all: <a href="{{ link('/roadmap/freesurfer/') }}">FreeSurfer's roadmap</a></dd>
</dl>

## What is compared {#what-it-is}

A label is a list of vertices, each with its place and one number. An annotation gives every vertex of a hemisphere one region, with a table of names and colours.

- **`mri_label2label`** moves a label between two heads whose surfaces were aligned as spheres. recon-all calls it 72 times a head, for the areas that FreeSurfer brings along on its average brain. It has a second use, `--label-cortex`: the label of everything that is cortex.
- **`mris_label2annot`** joins such labels into an annotation, six times a head. Where labels overlap, the one with the highest number keeps the vertex.

```bash
larmorx freesurfer mri_label2label --srcsubject fsaverage --srclabel lh.V1_exvivo.label --trgsubject <subject> --trglabel lh.V1_exvivo.label --hemi lh --regmethod surface
```

How to read what follows: [how to read the evidence](/validation/#reading).

## The label of the cortex {#cortex}

Every panel shows the same hemisphere and turns with the others. The first is the surface, painted with its folds; the others carry the label each program wrote. The last panel compares them: every vertex is the same.

{{ ev.example('freesurfer-surface-labels', 'cortex-ds000005') }}

## An area of the average brain on a head {#area}

{{ ev.example('freesurfer-surface-labels', 'v1-ds000005') }}

## Fourteen areas in one file {#annotation}

{{ ev.example('freesurfer-surface-labels', 'areas-ds000005') }}

### A hemisphere with a glioma {#glioma}

{{ ev.example('freesurfer-surface-labels', 'areas-ds005003') }}

## The verdicts at a glance {#verdicts}

{{ ev.agreement('freesurfer-surface-labels', 'mri-label2label') }}

{{ ev.agreement('freesurfer-surface-labels', 'mris-label2annot') }}

- **Bit-identical**: FreeSurfer's files, lines and exit status, every one, with `reproduce`; by default the same but for the corrections the program names.

A case is a group of command lines, up to several hundred, and counts as identical only when every line of the group is.

## Every case {#cases}

### mri_label2label {#list-mri-label2label}

{{ ev.cases('freesurfer-surface-labels', 'mri-label2label') }}

### mris_label2annot {#list-mris-label2annot}

{{ ev.cases('freesurfer-surface-labels', 'mris-label2annot') }}

## Speed {#speed}

FreeSurfer reads four surfaces for each label and looks for the nearest vertex of all of the target's 130,000. The clean room asks only for the vertices near the label. For the label of the cortex FreeSurfer looks at a window of voxels around every vertex.

{{ ev.speed('freesurfer-surface-labels') }}

## Corrections by default {#corrections}

The clean rooms correct FreeSurfer's defects by default (`fix`) and say so on standard error; `--upstream-defects reproduce` gives FreeSurfer's behaviour. **None of them changes recon-all's labels.** Some of them ([the register](repo:docs/findings/upstream-defects.md) has every one):

- `mri_label2label --to-scanner` reads its volume but leaves the label where it was (FS-1454). The clean room converts it, as the option's help says;
- when the target label cannot be written, FreeSurfer ends as if all went well (FS-1459). The clean room ends with an error;
- `mris_label2annot --dilate-into-unknown` dilates nothing with any of FreeSurfer's own tables of regions (FS-1944). The clean room dilates.

## Known limits {#limits}

- The clean rooms are experimental: long random testing and more heads come in the final validation phase.
- The times are of one computer (16 cores) with nothing else to do: the least of five runs, or one run where FreeSurfer takes more than half a minute.

## History {#history}

- **2026-12-27**: both clean rooms.
- **2026-12-28**: this page.
