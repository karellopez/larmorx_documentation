---
title: mri_ca_normalize
kicker: Evidence · FreeSurfer
lede: >-
  `mri_ca_normalize` makes a head as bright as the heads FreeSurfer's atlas was made from, part by part, so that the
  atlas can read it. With `reproduce` both ports, the replica (`larmorx-freesurfer`) and the clean room (`larmorx`),
  give FreeSurfer 8.2.0's image, every voxel. By default both correct a slip in its choice of control points, and the
  page shows what that changes.
description: >-
  How LARMORX's two ports of FreeSurfer's mri_ca_normalize, a replica and a clean room, compare with FreeSurfer 8.2.0:
  recon-all's call on real heads, the brightness of each structure before and after, the control points, what the
  default's correction changes; every case of both records with its verdict; the speed.
evidence: true
wide: true
---

<dl class="facts">
<dt>Ports</dt><dd><ul class="ref-ports">
<li class="port port--replica"><span class="port-name">replica</span> <code>larmorx-freesurfer</code> <span class="port-licence">FreeSurfer Software License: research use only</span>: translated from FreeSurfer 8.2.0's source; it runs as a separate program</li>
<li class="port port--clean-room"><span class="port-name">clean room</span> <code>larmorx</code> <span class="port-licence">Apache-2.0</span>: written from <a href="{{ repo('specs/mri_ca_normalize.md') }}">specs/mri_ca_normalize.md</a> and runs of FreeSurfer 8.2.0, without FreeSurfer's source</li>
</ul></dd>
<dt>Status</dt><dd>replica <span class="status-tag status-tag--experimental">experimental</span>; clean room <span class="status-tag status-tag--experimental">experimental</span></dd>
<dt>Records</dt><dd>the replica's: <a href="{{ repo('docs/validation/freesurfer-mri-ca-normalize.md') }}">standard comparison</a> · the clean room's: <a href="{{ repo('docs/validation/freesurfer-mri-ca-normalize-clean-room.md') }}">standard comparison</a> (both FreeSurfer 8.2.0)</dd>
<dt>Reference</dt><dd>What reads its output: <a href="{{ link('/evidence/freesurfer-mri-ca-label/') }}">mri_ca_label</a> · where it stands in recon-all: <a href="{{ link('/roadmap/freesurfer/') }}">FreeSurfer's roadmap</a></dd>
</dl>

## What is compared {#what-it-is}

An MRI's numbers have no unit. The same white matter can be 90 in one scan and 140 in another, and brighter at the front of a head than at the back. An atlas that says "the putamen is about 80" is of use only once the head's numbers mean the same as the atlas's.

This program brings them there. It knows, roughly, where the atlas's structures lie in this head, and looks in the white matter of the cerebrum and the cerebellum and in the brain stem for voxels it is nearly certain about: the right place, the right brightness, nothing uneven around them. These are its control points. For each it works out what the head must be multiplied by to match the atlas, spreads that factor smoothly over the brain, and does it all again, three times in total.

recon-all calls it once a head, before the head is bent onto the atlas and its structures are labelled.

```bash
cd mri
larmorx freesurfer mri_ca_normalize -c ctrl_pts.mgz -mask brainmask.mgz nu.mgz \
  $FREESURFER_HOME/average/RB_all_2020-01-02.gca transforms/talairach.lta norm.mgz
```

The labels that follow depend on every voxel of the image it writes. So the question for both ports is: is every voxel FreeSurfer's?

How to read what follows: [how to read the evidence](/validation/#reading).

## recon-all's call {#call}

The first difference panel is what the program does to the head. Then follow the two ports with `reproduce`, and last their default, where every voxel that the correction changes is tinted.

{{ ev.example('freesurfer-mri-ca-normalize', 'norm-ds000005') }}

### A brain with a glioma {#glioma}

{{ ev.example('freesurfer-mri-ca-normalize', 'norm-ds005003') }}

## The correction {#correction}

Before FreeSurfer uses a control point it looks whether the voxels around it are alike. If they are not, it searches the neighbours for one whose surroundings are, and moves the point there. It finds the right neighbour and then writes down another: the step along one axis takes the number meant for another axis (FS-1461). The point lands on a voxel nobody has looked at.

The factors around such points come out a little different. In the adult above this changes 4 % of the brain's voxels, nearly all by 1; in the brain with the glioma, where few points are left on one side, 21 %. The default uses the neighbour that was found; `--upstream-defects reproduce` gives FreeSurfer's points and its image.

## recon-all's own calls, head by head {#heads}

{{ ev.table('freesurfer-mri-ca-normalize', 'heads') }}

## The verdicts at a glance {#verdicts}

{{ ev.agreement('freesurfer-mri-ca-normalize', 'replica') }}

{{ ev.agreement('freesurfer-mri-ca-normalize', 'clean-room') }}

- **Bit-identical**: FreeSurfer's files, lines and exit status, every one, with `reproduce`.
- **Rejected by both**: a call that cannot work. FreeSurfer stops with a message, and the port stops with the same.
- **Corrected by default**: the default changes the result, here by the control points above, or FreeSurfer crashes; with `reproduce` everything is FreeSurfer's.
- **Expected divergence**: FreeSurfer reads or writes memory it does not own. What it answers there is chance, so there is nothing to compare.

## Every case {#cases}

{{ ev.cases('freesurfer-mri-ca-normalize') }}

## Speed {#speed}

FreeSurfer uses one thread here, whatever it is given.

{{ ev.speed('freesurfer-mri-ca-normalize') }}

{{ ev.table('freesurfer-mri-ca-normalize', 'quiet') }}

## Known limits {#limits}

- Both ports are experimental: long random testing and more heads come in the final validation phase.
- The times in the chart are first estimates, taken on a machine busy with other work; the clean room's in the table under it are from a quiet one.

## History {#history}

- **2026-12-15**: the replica, every option; its first record.
- **2026-12-24**: the clean room, every option.
- **2026-12-27**: this page, with the replica's record made again on every recorded head, a longitudinal series included.
