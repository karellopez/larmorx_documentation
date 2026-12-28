---
title: Transforms put together
kicker: Evidence · FreeSurfer
lede: >-
  Four small programs that turn transforms round, multiply them, rewrite them and check them. Their clean rooms
  (`larmorx`) write FreeSurfer 8.2.0's numbers, digit for digit, in every case compared.
description: >-
  How LARMORX's clean rooms of FreeSurfer's mri_concatenate_lta, mri_matrix_multiply, avi2talxfm and talairach_afd compare
  with FreeSurfer 8.2.0: the transforms of one person's two sessions, a head's way to Talairach space, the check of ten
  recorded heads, every case of the record, and the times.
evidence: true
wide: true
---

<dl class="facts">
<dt>Port shown</dt><dd><ul class="ref-ports">
<li class="port port--clean-room"><span class="port-name">clean room</span> <code>larmorx</code> <span class="port-licence">Apache-2.0</span>: written from <a href="{{ repo('specs/freesurfer-longitudinal.md') }}">specs/freesurfer-longitudinal.md</a> and <a href="{{ repo('specs/freesurfer-classic-small.md') }}">specs/freesurfer-classic-small.md</a> and runs of FreeSurfer 8.2.0, without FreeSurfer's source</li>
</ul></dd>
<dt>Status</dt><dd>clean rooms <span class="status-tag status-tag--experimental">experimental</span></dd>
<dt>Records</dt><dd>standard comparison: <a href="{{ repo('docs/validation/freesurfer-small-transforms.md') }}">the four programs, with one other</a> (FreeSurfer 8.2.0)</dd>
<dt>The replicas</dt><dd>in <code>larmorx-freesurfer</code>, under FreeSurfer's licence, with records of their own; not shown on this page</dd>
<dt>Reference</dt><dd>Where they stand in recon-all: <a href="{{ link('/roadmap/freesurfer/') }}">FreeSurfer's roadmap</a></dd>
</dl>

## What is compared {#what-it-is}

A linear transform is a table of four rows and four columns that moves points from one image to another.

- **`mri_concatenate_lta`** turns one round, or joins two into one. recon-all's longitudinal way calls it for the way back from a person's template to each session.
- **`mri_matrix_multiply`** multiplies any number of them, in several formats.
- **`avi2talxfm`** rewrites a transform between voxels as one between millimetres. recon-all's Talairach registration ends with it.
- **`talairach_afd`** says how likely a head's way to Talairach space is, measured on heads that were checked by eye. recon-all stops when the answer is too low.

```bash
larmorx freesurfer mri_concatenate_lta -invert1 session_to_base.lta identity.nofile base_to_session.lta
```

How to read what follows: [how to read the evidence](/validation/#reading).

## Turned round and put together {#concatenated}

{{ ev.table('freesurfer-transforms', 'concatenated') }}

## Multiplied and rewritten {#products}

{{ ev.table('freesurfer-transforms', 'products') }}

## Checked {#checked}

The last row is a transform that turns the head upside down, to show an answer that stops recon-all.

{{ ev.table('freesurfer-transforms', 'checked') }}

## The verdicts at a glance {#verdicts}

{{ ev.agreement('freesurfer-transforms', 'mri-concatenate-lta') }}

{{ ev.agreement('freesurfer-transforms', 'mri-matrix-multiply') }}

{{ ev.agreement('freesurfer-transforms', 'avi2talxfm') }}

{{ ev.agreement('freesurfer-transforms', 'talairach-afd') }}

- **Bit-identical**: FreeSurfer's files, lines and exit status, every one, with `reproduce`; by default the same but for the corrections the program names.

A case is a group of command lines, up to several hundred, and counts as identical only when every line of the group is.

## Every case {#cases}

### mri_concatenate_lta {#list-mri-concatenate-lta}

{{ ev.cases('freesurfer-transforms', 'mri-concatenate-lta') }}

### mri_matrix_multiply {#list-mri-matrix-multiply}

{{ ev.cases('freesurfer-transforms', 'mri-matrix-multiply') }}

### avi2talxfm {#list-avi2talxfm}

{{ ev.cases('freesurfer-transforms', 'avi2talxfm') }}

### talairach_afd {#list-talairach-afd}

{{ ev.cases('freesurfer-transforms', 'talairach-afd') }}

## Speed {#speed}

These programs take a tenth of a second or less; most of it is starting.

{{ ev.speed('freesurfer-transforms') }}

## Corrections by default {#corrections}

The clean rooms correct FreeSurfer's defects by default (`fix`) and say so on standard error; `--upstream-defects reproduce` gives FreeSurfer's behaviour. **None of them changes recon-all's transforms.** Some of them ([the register](repo:docs/findings/upstream-defects.md) has every one):

- `mri_matrix_multiply` loses the translations of the matrices before an `.xfm` file, which has no fourth row (FS-1675). The clean room adds the row;
- a file that does not hold a whole matrix gets the missing numbers from the one read before it (FS-1678). The clean room ends with an error;
- `mri_concatenate_lta` crashes on a transform that cannot be read (FS-2086). The clean room says which file and stops.

## Known limits {#limits}

- The clean rooms are experimental: long random testing and more heads come in the final validation phase.
- `mri_matrix_multiply -v` and `talairach_afd -V`, which print more, are written from the specification and compared with nothing.
- The times are of one computer (16 cores) with nothing else to do: the least of five runs, or one run where FreeSurfer takes more than half a minute.

## History {#history}

- **2026-12-27**: the four clean rooms.
- **2026-12-28**: this page.
