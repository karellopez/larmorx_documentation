---
title: Contrast and volume at every vertex
kicker: Evidence · FreeSurfer
lede: >-
  Two of recon-all's scripts that write a number at every vertex of the cortex: pctsurfcon the contrast between white and grey matter, vertexvol the volume. The clean rooms (`larmorx`) give FreeSurfer 8.2.0's maps and tables in every step of recon-all compared.
description: >-
  How LARMORX's clean rooms of FreeSurfer's pctsurfcon and vertexvol compare with FreeSurfer 8.2.0: the maps on hemispheres you can turn, one with a glioma, the table by region, six heads, every case of the records with its verdict, and times.
evidence: true
surface: true
wide: true
---

<dl class="facts">
<dt>Port shown</dt><dd><ul class="ref-ports">
<li class="port port--clean-room"><span class="port-name">clean room</span> <code>larmorx</code> <span class="port-licence">Apache-2.0</span>: written from <a href="{{ repo('specs/pctsurfcon.md') }}">specs/pctsurfcon.md</a> and <a href="{{ repo('specs/vertexvol.md') }}">specs/vertexvol.md</a> and runs of FreeSurfer 8.2.0's scripts, which were never opened</li>
</ul></dd>
<dt>Status</dt><dd>clean rooms <span class="status-tag status-tag--experimental">experimental</span></dd>
<dt>Records</dt><dd>standard comparison: <a href="{{ repo('docs/validation/freesurfer-pctsurfcon-clean-room.md') }}">pctsurfcon</a> · <a href="{{ repo('docs/validation/freesurfer-vertexvol-clean-room.md') }}">vertexvol</a> (FreeSurfer 8.2.0)</dd>
<dt>The replicas</dt><dd>in <code>larmorx-freesurfer</code>, under FreeSurfer's licence, with records of their own: <a href="{{ repo('docs/validation/freesurfer-pctsurfcon.md') }}">pctsurfcon</a> · <a href="{{ repo('docs/validation/freesurfer-vertexvol.md') }}">vertexvol</a>; not shown on this page</dd>
<dt>Reference</dt><dd>Where they stand in recon-all: <a href="{{ link('/roadmap/freesurfer/') }}">FreeSurfer's roadmap</a></dd>
</dl>

## What is compared {#what-it-is}

- **`pctsurfcon`** reads the T1-weighted image on both sides of the cortex's inner border and writes the contrast in percent, with a table by region. It is a measure of the image's quality, and of the myelin in the cortex.
- **`vertexvol`** gives each vertex its share of the tissue between the two surfaces. The older way, area times thickness, is still there (`--no-th3`).

```bash
larmorx freesurfer pctsurfcon --s <subject> --lh-only
larmorx freesurfer vertexvol --s <subject> --lh --th3
```

How to read what follows: [how to read the evidence](/validation/#reading).

## The contrast {#contrast}

{{ ev.example('freesurfer-contrast-volume', 'contrast-ds000005') }}

### Around a glioma {#glioma}

{{ ev.example('freesurfer-contrast-volume', 'contrast-ds005003') }}

## The volume {#volume}

{{ ev.example('freesurfer-contrast-volume', 'volume-ds000005') }}

## Six heads {#heads}

{{ ev.table('freesurfer-contrast-volume', 'heads') }}

## The verdicts at a glance {#verdicts}

{{ ev.agreement('freesurfer-contrast-volume', 'pctsurfcon') }}

{{ ev.agreement('freesurfer-contrast-volume', 'vertexvol') }}

- **Bit-identical**: FreeSurfer's files, lines and exit status, every one, with `reproduce`; by default the same but for the corrections the script names.

A case is a group of command lines, up to several hundred, or one step of recon-all on one head. It counts as identical only when every line and file of it is.

## Every case {#cases}

### pctsurfcon {#list-pctsurfcon}

{{ ev.cases('freesurfer-contrast-volume', 'pctsurfcon') }}

### vertexvol {#list-vertexvol}

{{ ev.cases('freesurfer-contrast-volume', 'vertexvol') }}

## Speed {#speed}

Both scripts start a handful of programs in FreeSurfer, and each reads its surfaces and volumes anew. Here the same steps are functions of one program.

{{ ev.speed('freesurfer-contrast-volume') }}

## Corrections by default {#corrections}

The clean rooms correct FreeSurfer's defects by default (`fix`) and say so on standard error; `--upstream-defects reproduce` gives FreeSurfer's behaviour. **None of them changes recon-all's maps.** Some of them ([the register](repo:docs/findings/upstream-defects.md) has every one):

- `vertexvol --no-th3` adds the ending of `FS_GII` twice to its file's name (FS-1977);
- `vertexvol` with a relative `SUBJECTS_DIR` looks for the subject from the subject's own folder (FS-1976);
- `vertexvol --th3 --o` with a whole path asks for that path inside the subject's folder, and fails (FS-2464).

## Known limits {#limits}

- `--debug` gives no trace of the shell's lines, as there is no shell.
- The clean rooms are experimental: long random testing and more heads come in the final validation phase.

## History {#history}

- **2026-12-28**: both clean rooms.
- **2026-12-29**: this page.
