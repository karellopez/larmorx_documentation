---
title: mris_convert
kicker: Evidence · FreeSurfer
lede: >-
  `mris_convert` writes a surface, and what lies on it, in another format. The surfaces of a head that fMRIPrep hands on,
  and the maps of their folds and thickness, come out of its calls. The clean room (`larmorx`) gives FreeSurfer 8.2.0's files, every number
  and every word but the date.
description: >-
  How LARMORX's clean room of FreeSurfer's mris_convert compares with FreeSurfer 8.2.0: the conversions sMRIPrep makes for
  fMRIPrep's derivatives, regions and labels in GIFTI files, sixteen kinds of conversion of one surface with their
  verdicts, every case of the record, and the times.
evidence: true
surface: true
wide: true
---

<dl class="facts">
<dt>Port shown</dt><dd><ul class="ref-ports">
<li class="port port--clean-room"><span class="port-name">clean room</span> <code>larmorx</code> <span class="port-licence">Apache-2.0</span>: written from <a href="{{ repo('specs/mris_convert.md') }}">specs/mris_convert.md</a> and runs of FreeSurfer 8.2.0, without FreeSurfer's source</li>
</ul></dd>
<dt>Status</dt><dd>clean room <span class="status-tag status-tag--experimental">experimental</span></dd>
<dt>Records</dt><dd>standard comparison: <a href="{{ repo('docs/validation/freesurfer-surface-convert.md') }}">mris_convert</a> (FreeSurfer 8.2.0)</dd>
<dt>The replica</dt><dd>in <code>larmorx-freesurfer</code>, under FreeSurfer's licence, with a record of its own: <a href="{{ repo('docs/validation/freesurfer-mris-convert.md') }}">mris_convert</a>; not shown on this page</dd>
<dt>Reference</dt><dd>Where it stands in recon-all: <a href="{{ link('/roadmap/freesurfer/') }}">FreeSurfer's roadmap</a></dd>
</dl>

## What is compared {#what-it-is}

FreeSurfer keeps surfaces, values and regions in formats of its own. `mris_convert` translates between them and GIFTI, VTK, STL, plain text and volumes. On the way it can move a surface into the scanner's coordinates, make it finer, cut a piece out, join two, or measure it.

sMRIPrep, the part of fMRIPrep that prepares the anatomy, calls it for each surface and each map of its results. recon-all's `vertexvol` calls it for the volume at each vertex.

```bash
larmorx freesurfer mris_convert --to-scanner lh.white lh.white.surf.gii
```

How to read what follows: [how to read the evidence](/validation/#reading).

## A surface in the scanner's coordinates {#surface}

The first panel is the input; the others show what each program wrote, each drawn from its own coordinates.

{{ ev.example('freesurfer-mris-convert', 'scanner-ds000005') }}

## Regions with their names and colours {#regions}

{{ ev.example('freesurfer-mris-convert', 'regions-ds000005') }}

## Sixteen conversions {#calls}

{{ ev.table('freesurfer-mris-convert', 'calls') }}

## The verdicts at a glance {#verdicts}

{{ ev.agreement('freesurfer-mris-convert', 'mris-convert') }}

- **Bit-identical**: FreeSurfer's files, lines and exit status, every one, with `reproduce`; by default the same but for the corrections the program names.

A case is a group of command lines, up to several hundred, and counts as identical only when every line of the group is.

## Every case {#cases}

{{ ev.cases('freesurfer-mris-convert', 'mris-convert') }}

## Speed {#speed}

FreeSurfer reads a surface, finds every vertex's neighbours and measures the whole before it writes anything. The clean room does that only where the output needs it. What is left of a GIFTI file's time is the packing of its numbers.

{{ ev.speed('freesurfer-mris-convert') }}

## Corrections by default {#corrections}

The clean room corrects FreeSurfer's defects by default (`fix`) and says so on standard error; `--upstream-defects reproduce` gives FreeSurfer's behaviour. **None of them changes sMRIPrep's or recon-all's files.** Some of them ([the register](repo:docs/findings/upstream-defects.md) has every one):

- `-c` with a map that cannot be read writes zeros and ends as if all went well (FS-1963). The clean room ends with an error;
- `--combinesurfs` into a FreeSurfer surface file uses an old format that loses faces when it is read again (FS-2462). The clean room writes the usual one;
- the normals (`-n`, an STL file) are those of the surface before it was moved (FS-2448). The clean room writes those of the surface in the file.

## Known limits {#limits}

- The clean room is experimental: long random testing and more heads come in the final validation phase.
- The times are of one computer (16 cores) with nothing else to do: the least of five runs, or one run where FreeSurfer takes more than half a minute.

## History {#history}

- **2026-12-27**: the clean room.
- **2026-12-28**: this page.
