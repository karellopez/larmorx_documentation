---
title: mri_pretess
kicker: Evidence · FreeSurfer
lede: >-
  `mri_pretess` adds a few hundred voxels to the white matter so that a surface can be laid around it. Both ports, the
  replica (`larmorx-freesurfer`) and the clean room (`larmorx`), give FreeSurfer 8.2.0's volumes in every call of
  recon-all compared, every voxel.
description: >-
  How LARMORX's two ports of FreeSurfer's mri_pretess, a replica and a clean room, compare with FreeSurfer 8.2.0: the
  voxels that are added on real heads and why, every case of both records with its verdict, the speed.
evidence: true
wide: true
---

<dl class="facts">
<dt>Ports</dt><dd><ul class="ref-ports">
<li class="port port--replica"><span class="port-name">replica</span> <code>larmorx-freesurfer</code> <span class="port-licence">FreeSurfer Software License: research use only</span>: translated from FreeSurfer 8.2.0's source; it runs as a separate program</li>
<li class="port port--clean-room"><span class="port-name">clean room</span> <code>larmorx</code> <span class="port-licence">Apache-2.0</span>: written from <a href="{{ repo('specs/mri_pretess.md') }}">specs/mri_pretess.md</a> and runs of FreeSurfer 8.2.0, without FreeSurfer's source</li>
</ul></dd>
<dt>Status</dt><dd>replica <span class="status-tag status-tag--experimental">experimental</span>; clean room <span class="status-tag status-tag--experimental">experimental</span></dd>
<dt>Records</dt><dd>the replica's: <a href="{{ repo('docs/validation/freesurfer-mri-pretess.md') }}">standard comparison</a> · the clean room's: <a href="{{ repo('docs/validation/freesurfer-pretess.md') }}">standard comparison</a> (both FreeSurfer 8.2.0)</dd>
<dt>Reference</dt><dd>Every option: <a href="{{ repo('docs/api/freesurfer-mri-pretess.md') }}">mri_pretess in the API</a> · the programs around it: <a href="{{ link('/evidence/freesurfer-mri-edit-wm-with-aseg/') }}">mri_edit_wm_with_aseg</a>, <a href="{{ link('/evidence/freesurfer-mri-fill/') }}">mri_fill</a> · where it stands in recon-all: <a href="{{ link('/roadmap/freesurfer/') }}">FreeSurfer's roadmap</a></dd>
</dl>

## What is compared {#what-it-is}

FreeSurfer makes its first surface of the cortex from voxels: it lays a sheet around the white matter, along the voxels' sides. For that no two voxels may touch only at an edge or only at a corner, like two squares of one colour on a chessboard. There the sheet would meet itself, and everything that follows needs a sheet that does not.

This program looks for such places and closes them. Of the voxels that lie beside one, it takes the brighter, which is more likely to be white matter, and adds it. That can make a new such place next to it, so it looks again, until there is none left.

recon-all calls it three times: once for the white matter as a whole, and once for each half right before that half's surface is made.

```bash
cd mri
larmorx freesurfer mri_pretess wm.asegedit.mgz wm norm.mgz wm.mgz
larmorx freesurfer mri_pretess filled.mgz 255 norm.mgz filled-pretess255.mgz
```

One voxel more or less gives another surface, with another number of vertices, and from there on nothing would be the same. So the question for both ports is: is every voxel FreeSurfer's?

How to read what follows: [how to read the evidence](/validation/#reading).

## The white matter, before and after {#white-matter}

{{ ev.example('freesurfer-mri-pretess', 'wm-ds000228') }}

## One half, before its surface is made {#half}

{{ ev.example('freesurfer-mri-pretess', 'left-ds000005') }}

## recon-all's own calls, head by head {#heads}

{{ ev.table('freesurfer-mri-pretess', 'heads') }}

## The verdicts at a glance {#verdicts}

{{ ev.agreement('freesurfer-mri-pretess', 'replica') }}

{{ ev.agreement('freesurfer-mri-pretess', 'clean-room') }}

- **Bit-identical**: FreeSurfer's files, lines and exit status, every one.
- **Rejected by both**: a call that cannot work. FreeSurfer stops with a message, and the port stops with the same.
- **Expected divergence**: a call on which FreeSurfer writes into memory it does not own. What it answers there is chance, so there is nothing to compare.

A case of the clean room's record is a group of command lines and counts as identical only when every line of the group is.

## Every case {#cases}

{{ ev.cases('freesurfer-mri-pretess') }}

## Speed {#speed}

A second or two in FreeSurfer, most of it for reading and writing the volumes.

{{ ev.speed('freesurfer-mri-pretess') }}

{{ ev.table('freesurfer-mri-pretess', 'quiet') }}

## Corrections by default {#corrections}

Both ports correct FreeSurfer's defects by default (`fix`) and say so on standard error; `--upstream-defects reproduce` gives FreeSurfer's behaviour. **None of them changes recon-all's volumes.** Some of them ([the register](repo:docs/findings/upstream-defects.md) has every one):

- a label above 255 is looked for in a volume of bytes, never found, and the program ends as if all went well (FS-1282). The ports say so and stop;
- when the volume cannot be written, FreeSurfer still ends with status 0 (FS-1285), so a script goes on without it. The ports end with an error.

## Known limits {#limits}

- Both ports are experimental: long random testing and more heads come in the final validation phase.
- The times in the chart are first estimates, taken on a machine busy with other work; the clean room's in the table under it are from a quiet one.

## History {#history}

- **2026-11-24**: the replica, every option; its first record.
- **2026-12-23**: the clean room, every option.
- **2026-12-27**: this page, with the replica's record made again on every recorded head, a longitudinal series included.
