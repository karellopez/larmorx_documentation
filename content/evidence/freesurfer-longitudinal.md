---
title: The longitudinal steps
kicker: Evidence · FreeSurfer
lede: >-
  recon-all processes a person scanned several times from one template of all sessions. Three small programs serve that:
  one fuses the sessions' segmentations, one carries control points over, one adds a session to a finished template. Their
  clean rooms (`larmorx`) write FreeSurfer 8.2.0's files in every case compared.
description: >-
  How LARMORX's clean rooms of FreeSurfer's mri_fuse_segmentations, mri_map_cpdat and mri_add_new_tp compare with FreeSurfer
  8.2.0: one person's two sessions fused, two segmentations of a head fused in their colours over the brain, points
  carried to the template, a session added to it, every case of the records, and the times.
evidence: true
wide: true
---

<dl class="facts">
<dt>Port shown</dt><dd><ul class="ref-ports">
<li class="port port--clean-room"><span class="port-name">clean room</span> <code>larmorx</code> <span class="port-licence">Apache-2.0</span>: written from <a href="{{ repo('specs/freesurfer-longitudinal.md') }}">specs/freesurfer-longitudinal.md</a> and <a href="{{ repo('specs/freesurfer-small-scripts.md') }}">specs/freesurfer-small-scripts.md</a> and runs of FreeSurfer 8.2.0, without FreeSurfer's source</li>
</ul></dd>
<dt>Status</dt><dd>clean rooms <span class="status-tag status-tag--experimental">experimental</span></dd>
<dt>Records</dt><dd>standard comparison: <a href="{{ repo('docs/validation/freesurfer-small-volumes.md') }}">mri_fuse_segmentations and mri_add_new_tp</a> · <a href="{{ repo('docs/validation/freesurfer-small-transforms.md') }}">mri_map_cpdat</a> (FreeSurfer 8.2.0)</dd>
<dt>The replicas</dt><dd>in <code>larmorx-freesurfer</code>, under FreeSurfer's licence, with records of their own; not shown on this page</dd>
<dt>Reference</dt><dd>Where they stand in recon-all: <a href="{{ link('/roadmap/freesurfer/') }}">FreeSurfer's roadmap</a></dd>
</dl>

## What is compared {#what-it-is}

To see change, recon-all first makes a template from all sessions of a person, and then processes each session again, starting from it.

- **`mri_fuse_segmentations`** gives that second run its first segmentation: a vote of all sessions' labels.
- **`mri_map_cpdat`** carries control points, which a person set by hand in one session, to another space.
- **`mri_add_new_tp`** adds a session to a template that is finished, so that the others need not be processed again. It registers the new session, makes the template once more to see how far that moves it, and writes the transforms.

```bash
larmorx freesurfer mri_map_cpdat -in control.dat -out mapped.dat -lta session_to_base.lta
```

How to read what follows: [how to read the evidence](/validation/#reading).

## Two sessions fused {#fused}

recon-all's own call, on one person's two sessions:

{{ ev.table('freesurfer-longitudinal', 'recorded') }}

The same program on a head whose images may be shown:

{{ ev.example('freesurfer-longitudinal', 'fused-ds000005') }}

## Points carried over {#points}

{{ ev.table('freesurfer-longitudinal', 'points') }}

## A session added {#added}

{{ ev.table('freesurfer-longitudinal', 'added') }}

## The verdicts at a glance {#verdicts}

{{ ev.agreement('freesurfer-longitudinal', 'mri-fuse-segmentations') }}

{{ ev.agreement('freesurfer-longitudinal', 'mri-map-cpdat') }}

{{ ev.agreement('freesurfer-longitudinal', 'mri-add-new-tp') }}

- **Bit-identical**: FreeSurfer's files, lines and exit status, every one, with `reproduce`; by default the same but for the corrections the program names.

A case is a group of command lines, up to several hundred, and counts as identical only when every line of the group is.

## Every case {#cases}

### mri_fuse_segmentations {#list-mri-fuse-segmentations}

{{ ev.cases('freesurfer-longitudinal', 'mri-fuse-segmentations') }}

### mri_map_cpdat {#list-mri-map-cpdat}

{{ ev.cases('freesurfer-longitudinal', 'mri-map-cpdat') }}

### mri_add_new_tp {#list-mri-add-new-tp}

{{ ev.cases('freesurfer-longitudinal', 'mri-add-new-tp') }}

## Speed {#speed}

FreeSurfer brings each session's volumes into the template's space voxel by voxel, and weighs every session at every voxel. The clean room moves whole rows, and weighs the sessions only where their labels differ.

{{ ev.speed('freesurfer-longitudinal') }}

## Corrections by default {#corrections}

The clean rooms correct FreeSurfer's defects by default (`fix`) and say so on standard error; `--upstream-defects reproduce` gives FreeSurfer's behaviour. **None of them changes recon-all's files.** Some of them ([the register](repo:docs/findings/upstream-defects.md) has every one):

- `mri_fuse_segmentations` writes a label above 255 as 255, a part of the corpus callosum, when the volume holds bytes (FS-2095). The clean room writes whole numbers;
- `mri_map_cpdat -slf` takes points in the scanner's coordinates for points in the surfaces' (FS-2092). The clean room puts them where they belong;
- `mri_add_new_tp` adds the session's name to the list before its last step, so that a second try after a failure is refused (FS-2202). The clean room adds it last.

## Known limits {#limits}

- The clean rooms are experimental: long random testing and more heads come in the final validation phase.
- The times are of one computer (16 cores) with nothing else to do: the least of five runs, or one run where FreeSurfer takes more than half a minute.

## History {#history}

- **2026-12-27**: the three clean rooms.
- **2026-12-28**: `mri_fuse_segmentations` weighs the sessions only where their labels differ, and is some twelve times faster than before on recon-all's own call.
- **2026-12-28**: this page.
