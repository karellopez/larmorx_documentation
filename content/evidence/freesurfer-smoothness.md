---
title: How smooth an image is
kicker: Evidence · FreeSurfer
lede: >-
  `mri_fwhm` measures how smooth an image is and makes it smoother. Its clean room (`larmorx`) gives FreeSurfer 8.2.0's
  numbers and images, every digit, on whole functional series, and corrects one mistake that spoils every value when a
  mask was saved with another voxel size.
description: >-
  How LARMORX's clean room of FreeSurfer's mri_fwhm compares with FreeSurfer 8.2.0: a functional image smoothed within the
  brain, a mask saved with another voxel size and how an old result can be tested for it, the smoothness of three functional
  series, every case of the record with its verdict; first times.
evidence: true
wide: true
---

<dl class="facts">
<dt>Port shown</dt><dd><ul class="ref-ports">
<li class="port port--clean-room"><span class="port-name">clean room</span> <code>larmorx</code> <span class="port-licence">Apache-2.0</span>: written from <a href="{{ repo('specs/mri_fwhm.md') }}">specs/mri_fwhm.md</a> and runs of FreeSurfer 8.2.0, without FreeSurfer's source</li>
</ul></dd>
<dt>Status</dt><dd>clean room <span class="status-tag status-tag--experimental">experimental</span></dd>
<dt>Record</dt><dd>standard comparison: <a href="{{ repo('docs/validation/freesurfer-fwhm.md') }}">mri_fwhm</a> (FreeSurfer 8.2.0)</dd>
<dt>Reference</dt><dd>Where it stands: <a href="{{ link('/roadmap/freesurfer/') }}">FreeSurfer's roadmap</a></dd>
</dl>

## What is compared {#what-it-is}

Neighbouring voxels of an image resemble each other, because of the scanner, the head and every step of processing. How much they do decides how large a cluster must be before it means something. The program measures it as the width of a Gaussian, along each axis. It also smooths: by a width along each axis or over time, by a median, or as far as an image needs to reach a wanted width.

FreeSurfer's `bbregister --fwhm` smooths with it, and a correction for many comparisons needs the width that it measures.

```bash
larmorx freesurfer mri_fwhm --i <series> --mask <brain> --detrend 2 --sum report.txt
```

How to read what follows: [how to read the evidence](/validation/#reading).

## An image smoothed {#smoothed}

{{ ev.example('freesurfer-smoothness', 'smoothed-ds000005') }}

## A mask with another voxel size {#mask}

{{ ev.example('freesurfer-smoothness', 'mask-ds000005') }}

### Does an old result have it? {#test}

If `mri_info --res` shows another voxel size for the mask than for the image, every value of the result is wrong. To see by how much, smooth a volume of ones with the same mask and width: inside the mask every voxel must come out as 1.

{{ ev.table('freesurfer-smoothness', 'ones') }}

## Smoothness measured {#measured}

{{ ev.table('freesurfer-smoothness', 'measured') }}

## The verdicts at a glance {#verdicts}

{{ ev.agreement('freesurfer-smoothness', 'mri-fwhm') }}

- **Bit-identical**: FreeSurfer's files, lines and exit status, every one, with `reproduce`; by default the same but for the corrections the program names.

A case is a group of command lines, up to several hundred, and counts as identical only when every line of the group is.

## Every case {#cases}

{{ ev.cases('freesurfer-smoothness', 'mri-fwhm') }}

## Speed {#speed}

FreeSurfer multiplies every line of voxels by a whole matrix. The clean room moves one row of it along the line, only as far as its weights are not 0, does 64 voxels side by side, and works in the box around the mask alone.

{{ ev.speed('freesurfer-smoothness') }}

{{ ev.table('freesurfer-smoothness', 'times') }}

## Known limits {#limits}

- The clean room is experimental: long random testing and more heads come in the final validation phase.
- The times are first estimates, taken on a machine busy with other work.

## History {#history}

- **2026-12-28**: the clean room.
- **2026-12-29**: this page.
