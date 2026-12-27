---
title: mri_segment
kicker: Evidence · FreeSurfer
lede: >-
  `mri_segment` finds the white matter of a normalised brain, by its brightness and by the shape of what is bright.
  Both ports, the replica (`larmorx-freesurfer`) and the clean room (`larmorx`), give FreeSurfer 8.2.0's volume in
  every call of recon-all compared, every voxel, by default as well as when asked to reproduce it.
description: >-
  How LARMORX's two ports of FreeSurfer's mri_segment, a replica and a clean room, compare with FreeSurfer 8.2.0:
  recon-all's call on an adult, a child and a brain with a glioma, beside a plain threshold that shows what the
  program's other steps do, structure by structure; every case of both records with its verdict; the speed.
evidence: true
wide: true
---

<dl class="facts">
<dt>Ports</dt><dd><ul class="ref-ports">
<li class="port port--replica"><span class="port-name">replica</span> <code>larmorx-freesurfer</code> <span class="port-licence">FreeSurfer Software License: research use only</span>: translated from FreeSurfer 8.2.0's source; it runs as a separate program</li>
<li class="port port--clean-room"><span class="port-name">clean room</span> <code>larmorx</code> <span class="port-licence">Apache-2.0</span>: written from <a href="{{ repo('specs/mri_segment.md') }}">specs/mri_segment.md</a> and runs of FreeSurfer 8.2.0, without FreeSurfer's source</li>
</ul></dd>
<dt>Status</dt><dd>replica <span class="status-tag status-tag--experimental">experimental</span>; clean room <span class="status-tag status-tag--experimental">experimental</span></dd>
<dt>Records</dt><dd>the replica's: <a href="{{ repo('docs/validation/freesurfer-mri-segment.md') }}">standard comparison</a> · the clean room's: <a href="{{ repo('docs/validation/freesurfer-segment.md') }}">standard comparison</a> (both FreeSurfer 8.2.0)</dd>
<dt>Reference</dt><dd>API page <a href="{{ repo('docs/api/freesurfer-mri-segment.md') }}">mri_segment</a> · where it stands in recon-all: <a href="{{ link('/roadmap/freesurfer/') }}">FreeSurfer's roadmap</a></dd>
</dl>

## What is compared {#what-it-is}

recon-all wraps the cortex's inner surface around the white matter, so it first needs to know which voxels are white matter. By this step the brain has been normalised: white matter lies near 110 everywhere, grey matter near 70.

A single threshold is not enough. Where the cortex is thin, or where a voxel holds some of both tissues, brightness alone does not say on which side of the border it lies. The program therefore works in steps:

- it measures how bright the two tissues are in this head, and takes two limits from that. Brighter than the upper one is white matter, darker than the lower one is not;
- what lies between is compared with the voxels around it: first with the histogram of a cube of 13 mm, then with the flat sheet through the voxel along which the brightness changes least, for the cortex and the white matter's branches are sheets;
- voxels at the border are decided once more by the two tissues beside them, and the ones where the brightness rises away from the white matter are taken out;
- strands one voxel wide are removed, thin sheets of white matter are thickened, and voxels that meet only at an edge or a corner are joined.

By this step recon-all has labelled the brain's structures, but this program does not look at the labels, so its result still has holes and pieces that do not belong. The next program, [`mri_edit_wm_with_aseg`](/evidence/freesurfer-mri-edit-wm-with-aseg/), mends those with the labels.

```bash
larmorx freesurfer mri_segment -wsizemm 13 -mprage antsdn.brain.mgz wm.seg.mgz
```

```python
import larmorx as lx

wm = lx.freesurfer.mri_segment("antsdn.brain.mgz", scan="mprage", window_mm=13)
```

How to read what follows: [how to read the evidence](/validation/#reading).

## recon-all's call {#call}

The second panel is not a program's answer. It is the brain cut at the lower of the head's two limits, and stands there to show what the program does beyond that. The first difference panel, *FreeSurfer − one threshold*, holds just this: blue where bright voxels are left out, apricot where darker ones are taken in. The next two show each port less FreeSurfer.

{{ ev.example('freesurfer-mri-segment', 'segment-ds000005') }}

### A child {#child}

{{ ev.example('freesurfer-mri-segment', 'segment-ds000228') }}

### A brain with a glioma {#glioma}

{{ ev.example('freesurfer-mri-segment', 'segment-ds005003') }}

## recon-all's own calls, head by head {#heads}

{{ ev.table('freesurfer-mri-segment', 'heads') }}

## The verdicts at a glance {#verdicts}

{{ ev.agreement('freesurfer-mri-segment', 'replica') }}

{{ ev.agreement('freesurfer-mri-segment', 'clean-room') }}

- **Bit-identical**: FreeSurfer's files, lines and exit status, every one, with `reproduce`.
- **Rejected by both**: a call that cannot work. FreeSurfer stops with a message, and the port stops with the same.
- **Expected divergence**: a made-up volume or setting on which FreeSurfer reads or writes memory it does not own. Its answer is no answer to compare.

A case of the clean room's record is a group of command lines, up to several hundred, and counts as identical only when every line of the group is.

## Every case {#cases}

{{ ev.cases('freesurfer-mri-segment') }}

## Speed {#speed}

FreeSurfer spends most of its time on the doubtful voxels: around each of some 390,000 it makes the histogram of the cube anew. In the clean room the cube slides from one voxel to the next, and only what enters and leaves is counted. The replica does FreeSurfer's operations, on several threads, and passes over what is empty.

{{ ev.speed('freesurfer-mri-segment') }}

{{ ev.table('freesurfer-mri-segment', 'quiet') }}

## Corrections by default {#corrections}

Both ports correct FreeSurfer's defects by default (`fix`) and say so on standard error; `--upstream-defects reproduce` gives FreeSurfer's behaviour. None of them changes a call of recon-all. They matter for unusual ones ([the register](repo:docs/findings/upstream-defects.md) has every one):

- `-b` reads its number from the option's own name, so the smoothing is always 0 (FS-1220). The ports take the number given;
- `-seg` reads `aseg.presurf.mgz` of the working folder whatever file it names (FS-1221). The ports read the file named;
- `-fillv` crashes where it finds no ventricle (FS-1227). The ports add nothing;
- some widths and lengths of the sheet write past the program's memory (FS-1216 to FS-1218). The ports refuse them;
- when the volume cannot be written, FreeSurfer ends as if all went well (FS-1226). The ports end with an error.

## Known limits {#limits}

- Both ports are experimental: long random testing and more heads come in the final validation phase.
- The times in the chart are first estimates, taken on a machine busy with other work; the clean room's in the table under it are from a quiet one.

## History {#history}

- **2026-11-24**: the replica, every option; its first record.
- **2026-12-23**: the clean room.
- **2026-12-25**: the replica made faster, the same volume.
- **2026-12-27**: this page, with the replica's record made again on every recorded head.
