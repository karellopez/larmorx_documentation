---
title: An image brought onto a head
kicker: Evidence · FreeSurfer
lede: >-
  `bbregister` finds where a functional or T2-weighted image lies in a person's head by the border between white and grey
  matter; `mri_segreg` does its search and `tkregister2_cmdl` rewrites registrations. Their clean rooms (`larmorx`) give
  FreeSurfer 8.2.0's registrations, files and lines, every digit, in every call of fMRIPrep and sMRIPrep compared.
description: >-
  How LARMORX's clean rooms of FreeSurfer's bbregister, mri_segreg and tkregister2_cmdl compare with FreeSurfer 8.2.0: a
  functional and a T2-weighted image registered to their heads, the border drawn on the images before and after, the cost at
  every vertex, every case of the three records with its verdict; first times.
evidence: true
surface: true
cut: true
wide: true
---

<dl class="facts">
<dt>Port shown</dt><dd><ul class="ref-ports">
<li class="port port--clean-room"><span class="port-name">clean room</span> <code>larmorx</code> <span class="port-licence">Apache-2.0</span>: written from <a href="{{ repo('specs/bbregister.md') }}">specs/bbregister.md</a>, <a href="{{ repo('specs/mri_segreg.md') }}">specs/mri_segreg.md</a> and <a href="{{ repo('specs/tkregister2_cmdl.md') }}">specs/tkregister2_cmdl.md</a> and runs of FreeSurfer 8.2.0, without FreeSurfer's source</li>
</ul></dd>
<dt>Status</dt><dd>clean rooms <span class="status-tag status-tag--experimental">experimental</span></dd>
<dt>Records</dt><dd>standard comparison: <a href="{{ repo('docs/validation/freesurfer-bbr.md') }}">bbregister</a> · <a href="{{ repo('docs/validation/freesurfer-segreg.md') }}">mri_segreg</a> · <a href="{{ repo('docs/validation/freesurfer-tkreg.md') }}">tkregister2_cmdl</a> (FreeSurfer 8.2.0)</dd>
<dt>Reference</dt><dd>Where they stand: <a href="{{ link('/roadmap/freesurfer/') }}">FreeSurfer's roadmap</a></dd>
</dl>

## What is compared {#what-it-is}

fMRIPrep needs to know where a functional series lies in the head before it can carry its values onto the cortex. A functional image is coarse and bent, and two whole images can look alike a millimetre or two apart. The border of the white matter is sharper: FreeSurfer knows it from the anatomical image, and in a functional image the grey matter outside it is brighter than the white matter inside.

- **`bbregister`** is the script fMRIPrep and sMRIPrep call. It begins with a coarse registration of the two images (`mri_coreg`), then searches twice along the border, first with every hundredth vertex, then with every one.
- **`mri_segreg`** is that search: it reads the image just inside and just outside the border at each vertex, turns the step in brightness into a cost, and moves the image until the mean cost is smallest.
- **`tkregister2_cmdl`** writes a registration in the forms other programs read.

```bash
larmorx freesurfer bbregister --s <subject> --mov <image> --t2 --6 --init-coreg --reg out.dat --lta out.lta
```

How to read what follows: [how to read the evidence](/validation/#reading).

## A functional image {#functional}

The left hemisphere is painted with the cost of each vertex: light where the border is in its place, dark where the brightness steps the wrong way. Below it, the image is cut through the vertex you choose. The thin yellow line is where the search began, the light line FreeSurfer's result, the dashes the clean room's.

{{ ev.example('freesurfer-registration', 'bold-ds000005') }}

## A T2-weighted image {#t2w}

{{ ev.example('freesurfer-registration', 't2w-ds000256') }}

## Where the search begins {#starts}

The search along the border only goes downhill: it finds the border when it begins within a few millimetres of it. The table begins it in four ways on the functional image above.

{{ ev.table('freesurfer-registration', 'starts') }}

## The result in other forms {#forms}

FreeSurfer keeps a registration as a matrix between the two images' surface coordinates. `tkregister2_cmdl` writes it in the forms that other programs read; the script ends by asking it for the first of these.

{{ ev.table('freesurfer-registration', 'forms') }}

## The verdicts at a glance {#verdicts}

{{ ev.agreement('freesurfer-registration', 'bbregister') }}

{{ ev.agreement('freesurfer-registration', 'mri-segreg') }}

{{ ev.agreement('freesurfer-registration', 'tkregister2-cmdl') }}

- **Bit-identical**: FreeSurfer's files, lines and exit status, every one, with `reproduce`; by default the same but for the corrections the program names.

A case is a group of command lines, up to several hundred, or a whole run on a recorded head, and counts as identical only when all of it is.

## Every case {#cases}

### bbregister {#list-bbregister}

{{ ev.cases('freesurfer-registration', 'bbregister') }}

### mri_segreg {#list-mri-segreg}

{{ ev.cases('freesurfer-registration', 'mri-segreg') }}

### tkregister2_cmdl {#list-tkregister2-cmdl}

{{ ev.cases('freesurfer-registration', 'tkregister2-cmdl') }}

## Speed {#speed}

The search reads the image at the same 240,000 vertices hundreds of times. The clean room keeps their points close together in memory, reads and weighs sixteen vertices side by side, and shares them among the threads; the sums run in FreeSurfer's order, because their last digits steer the search.

{{ ev.speed('freesurfer-registration') }}

{{ ev.table('freesurfer-registration', 'times') }}

## Corrections by default {#corrections}

The clean rooms correct FreeSurfer's defects by default (`fix`) and say so on standard error; `--upstream-defects reproduce` gives FreeSurfer's behaviour. **None of them changes a registration of fMRIPrep's or sMRIPrep's calls.** Some of them ([the register](repo:docs/findings/upstream-defects.md) has every one):

- `mri_segreg --out-reg <file>.lta` names the two volumes the wrong way round, so a program that reads the file mirrors the image (FS-2024). The clean room names them rightly.
- `bbregister --target-volume` with `--fslmat` writes FSL's matrix for the wrong volume (FS-2353). The clean room writes it for the target.

## Known limits {#limits}

- The clean rooms are experimental: long random testing and more heads come in the final validation phase.
- The times are first estimates, taken on a machine busy with other work.

## History {#history}

- **2026-12-25**: the three clean rooms.
- **2026-12-29**: this page.
