---
title: mris_expand
kicker: Evidence · FreeSurfer
lede: >-
  `mris_expand` moves a surface of the cortex outwards: by a part of the cortex's thickness, or by millimetres.
  sMRIPrep, and so fMRIPrep, makes the surface in the middle of the cortex with it. The clean room (`larmorx`) gives
  FreeSurfer 8.2.0's surface on every head compared, every coordinate of every vertex.
description: >-
  How LARMORX's clean room of FreeSurfer's mris_expand compares with FreeSurfer 8.2.0: the surface in the middle of the
  cortex of two heads and a surface moved outwards by 2 mm, on meshes you can turn and in the image, cut through any
  vertex; every case of its record with its verdict; the speed.
evidence: true
surface: true
cut: true
wide: true
---

<dl class="facts">
<dt>Port shown</dt><dd><ul class="ref-ports">
<li class="port port--clean-room"><span class="port-name">clean room</span> <code>larmorx</code> <span class="port-licence">Apache-2.0</span>: written from <a href="{{ repo('specs/mris_expand.md') }}">specs/mris_expand.md</a> and runs of FreeSurfer 8.2.0, without FreeSurfer's source</li>
</ul></dd>
<dt>Status</dt><dd>clean room <span class="status-tag status-tag--experimental">experimental</span></dd>
<dt>Record</dt><dd><a href="{{ repo('docs/validation/freesurfer-expand.md') }}">standard comparison</a> (FreeSurfer 8.2.0)</dd>
<dt>The replica</dt><dd>in <code>larmorx-freesurfer</code>, under FreeSurfer's licence, with <a href="{{ repo('docs/validation/freesurfer-mris-expand.md') }}">a record of its own</a>: the same surfaces on seven hemispheres, <a href="#heads">in the table below</a></dd>
<dt>Reference</dt><dd>Every option: <a href="{{ repo('docs/api/freesurfer-mris-expand.md') }}">mris_expand in the API</a></dd>
</dl>

## What is compared {#what-it-is}

FreeSurfer draws the cortex as two surfaces, one on its inner border and one on its outer. Data that come from the cortex itself, such as the signal of functional MRI, are best shown on a third one between them. Nothing in the image marks that place, so it is worked out from the two: from each vertex of the inner surface, half of the way out.

Two things make this more than an average of two positions:

- **Which outer point belongs to a vertex?** The program looks for the choice that makes neighbouring lines from the inner to the outer surface run side by side. It moves the vertices over the sphere that the surface was unfolded on until no move helps any more. In the end nearly every vertex keeps the point it had.
- **The surface must not pass through itself.** Every vertex goes its way in some two hundred small steps, one vertex after the other, and a step that would push a triangle through another is not taken.

```bash
larmorx freesurfer mris_expand -thickness lh.white 0.5 lh.midthickness
```

Without `-thickness` the number is a distance in millimetres, the same for every vertex.

FreeSurfer's result depends on the order in which the vertices move and on the last digit of every step. The clean room works out the same moves in another order, near vertices together and on several threads, and is held to equality: is every coordinate FreeSurfer's?

How to read what follows: [how to read the evidence](/validation/#reading).

## The surface in the middle of the cortex {#middle}

The panels show the same hemisphere and turn together. Below them the image is cut through the vertex you have marked, in three directions: yellow the white surface, green the pial one, and between them one line for both programs' middle surfaces. FreeSurfer's is the wide light one, the clean room's are the dashes in it.

{{ ev.example('freesurfer-mris-expand', 'middle-ds000005') }}

## By a distance in millimetres {#distance}

{{ ev.example('freesurfer-mris-expand', 'distance-ds000005') }}

## A head with a tumour {#glioma}

{{ ev.example('freesurfer-mris-expand', 'middle-ds005003') }}

## sMRIPrep's call, head by head {#heads}

{{ ev.table('freesurfer-mris-expand', 'heads') }}

## The verdicts at a glance {#verdicts}

{{ ev.agreement('freesurfer-mris-expand', 'mris-expand') }}

- **Bit-identical**: FreeSurfer's files, lines and exit status, every one, with `reproduce`; by default the same but for the corrections the program names.

A case is a group of command lines, up to 80, and counts only when every line of the group is the same.

## Every case {#cases}

{{ ev.cases('freesurfer-mris-expand') }}

## Speed {#speed}

FreeSurfer spends most of its time on two questions: in which triangle of the sphere does a point lie, and would this step push the surface through itself? The clean room starts the first from the triangle the point was in before, which is nearly always still the right one. For the second it finds, for all triangles at once, the few that could meet in a step, and tests only those.

{{ ev.speed('freesurfer-mris-expand') }}

## Corrections by default {#corrections}

The clean room corrects FreeSurfer's defects by default (`fix`) and says so on standard error; `--upstream-defects reproduce` gives FreeSurfer's behaviour. **None of them changes the surfaces on this page.** Some of them ([the API page](repo:docs/api/freesurfer-mris-expand.md) has every one):

- With `-label` and a share of the thickness FreeSurfer moves the whole surface and not the label alone (FS-2059). By default only the label's vertices move.
- Without a sphere beside the surface FreeSurfer goes on, and its surface ends millimetres from where it belongs, with exit status 0 (FS-2380). The clean room says that the sphere is missing.
- FreeSurfer ends with status 0 when it could not write its surface (FS-2064). The clean room ends with status 1.
- A few vertices' outer points are read from points already moved (FS-2067), a matter of 0.00001 mm. This one is kept in both modes, and named.

## Known limits {#limits}

- It is experimental: long random testing and more heads come in the final validation phase.
- The times are first estimates, taken on a machine busy with other work.
- `-v` and `-w`, which print what happens at one vertex and write the surface while it moves, were never compared with FreeSurfer's program: with such an option it can print its licence file.

## History {#history}

- **2026-12-23**: the replica.
- **2026-12-27**: the clean room, every option; its first record.
- **2026-12-29**: this page.
