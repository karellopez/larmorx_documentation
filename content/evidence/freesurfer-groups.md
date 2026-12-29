---
title: Many heads on one cortex
kicker: Evidence · FreeSurfer
lede: >-
  `mris_preproc` brings the measures of many heads onto one common cortex, `mri_surfcluster` finds the clusters of vertices
  that stand out in a map and says how likely they are by chance. Their clean rooms (`larmorx`) give FreeSurfer 8.2.0's
  maps, tables and lines, every number, in every case compared.
description: >-
  How LARMORX's clean rooms of FreeSurfer's mris_preproc and mri_surfcluster compare with FreeSurfer 8.2.0: the thickness of
  five recorded heads on one head's cortex, the clusters of a map made from it with their sizes, places and chances, every
  case of both records with its verdict; first times.
evidence: true
surface: true
wide: true
---

<dl class="facts">
<dt>Port shown</dt><dd><ul class="ref-ports">
<li class="port port--clean-room"><span class="port-name">clean room</span> <code>larmorx</code> <span class="port-licence">Apache-2.0</span>: written from <a href="{{ repo('specs/mris_preproc.md') }}">specs/mris_preproc.md</a> and <a href="{{ repo('specs/mri_surfcluster.md') }}">specs/mri_surfcluster.md</a> and runs of FreeSurfer 8.2.0, without FreeSurfer's source</li>
</ul></dd>
<dt>Status</dt><dd>clean rooms <span class="status-tag status-tag--experimental">experimental</span></dd>
<dt>Records</dt><dd>standard comparison: <a href="{{ repo('docs/validation/freesurfer-preproc.md') }}">mris_preproc</a> · <a href="{{ repo('docs/validation/freesurfer-surfcluster.md') }}">mri_surfcluster</a> (FreeSurfer 8.2.0)</dd>
<dt>Reference</dt><dd>Where they stand: <a href="{{ link('/roadmap/freesurfer/') }}">FreeSurfer's roadmap</a></dd>
</dl>

## What is compared {#what-it-is}

A study of the cortex compares heads vertex by vertex, so every head's map must first lie on the same surface.

- **`mris_preproc`** is a script: for each head it carries a measure (thickness, area, volume, or a functional image) to a common head, then puts the maps into one file and smooths them. recon-all's option `-qcache` runs it for every measure.
- **`mri_surfcluster`** looks through a map of significance: vertices beyond a threshold that touch each other are a cluster. It lists each one with its size, its highest vertex, the region it lies in, and the chance of a cluster so large on a surface so smooth.

```bash
larmorx freesurfer mris_preproc --s <head> --s <head> --target fsaverage --hemi lh --meas thickness --fwhm 10 --out lh.thickness.mgh
```

How to read what follows: [how to read the evidence](/validation/#reading).

## Five heads on one cortex {#group}

The panels show one hemisphere, the common head's, and turn together. FreeSurfer's average head, the usual target, stays out of the picture; the program treats every target alike.

{{ ev.example('freesurfer-groups', 'thickness-five') }}

## Clusters {#clusters}

{{ ev.example('freesurfer-groups', 'clusters-five') }}

## The verdicts at a glance {#verdicts}

{{ ev.agreement('freesurfer-groups', 'mris-preproc') }}

{{ ev.agreement('freesurfer-groups', 'mri-surfcluster') }}

- **Bit-identical**: FreeSurfer's files, lines and exit status, every one, with `reproduce`; by default the same but for the corrections the program names.

A case is a group of command lines, up to several hundred, and counts as identical only when every line of the group is.

## Every case {#cases}

### mris_preproc {#list-mris-preproc}

{{ ev.cases('freesurfer-groups', 'mris-preproc') }}

### mri_surfcluster {#list-mri-surfcluster}

{{ ev.cases('freesurfer-groups', 'mri-surfcluster') }}

## Speed {#speed}

FreeSurfer's script starts a program for each head, one after the other, and each reads the common head again. The clean room starts no program: it reads the common head once and works on several heads at a time. For the clusters FreeSurfer goes from vertex to neighbour; the clean room goes once through the faces.

{{ ev.speed('freesurfer-groups') }}

{{ ev.table('freesurfer-groups', 'times') }}

## Corrections by default {#corrections}

The clean rooms correct FreeSurfer's defects by default (`fix`) and say so on standard error; `--upstream-defects reproduce` gives FreeSurfer's behaviour. Some of them ([the register](repo:docs/findings/upstream-defects.md) has every one):

- `mris_preproc --tmpdir <folder>` removes that folder at its end with everything that was in it before (FS-2396). The clean room removes its own files and keeps a folder that was there.
- `mris_preproc --projfrac-avg` has no effect: the image is read on the white surface (FS-2395). The clean room reads it over the depth asked for.
- `mris_preproc --cache-out-update` makes every map again, or none (FS-2397). The clean room makes only the maps that are missing, as the option's help says.

## Known limits {#limits}

- The clean rooms are experimental: long random testing and more heads come in the final validation phase.
- The times are first estimates, taken on a machine busy with other work.

## History {#history}

- **2026-12-27**: both clean rooms.
- **2026-12-29**: this page.
