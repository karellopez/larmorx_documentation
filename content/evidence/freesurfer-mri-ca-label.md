---
title: mri_ca_label
kicker: Evidence · FreeSurfer
lede: >-
  `mri_ca_label` gives every voxel of the brain the name of a structure: hippocampus, thalamus, ventricle, cortex and some
  forty more. Both ports, the replica (`larmorx-freesurfer`) and the clean room (`larmorx`), give FreeSurfer 8.2.0's label
  at every voxel in every call of recon-all compared; what takes FreeSurfer 20 minutes and more, the clean room does in
  a few seconds.
description: >-
  How LARMORX's two ports of FreeSurfer's mri_ca_label, a replica and a clean room, compare with FreeSurfer 8.2.0:
  recon-all's segmentation of real heads in FreeSurfer's own colours, voxel by voxel, a head with a glioma among them; the
  structures' sizes; every case of both records with its verdict; the speed.
evidence: true
wide: true
---

<dl class="facts">
<dt>Ports</dt><dd><ul class="ref-ports">
<li class="port port--replica"><span class="port-name">replica</span> <code>larmorx-freesurfer</code> <span class="port-licence">FreeSurfer Software License: research use only</span>: translated from FreeSurfer 8.2.0's source; it runs as a separate program</li>
<li class="port port--clean-room"><span class="port-name">clean room</span> <code>larmorx</code> <span class="port-licence">Apache-2.0</span>: written from <a href="{{ repo('specs/mri_ca_label.md') }}">specs/mri_ca_label.md</a> and runs of FreeSurfer 8.2.0, without FreeSurfer's source</li>
</ul></dd>
<dt>Status</dt><dd>replica <span class="status-tag status-tag--experimental">experimental</span>; clean room <span class="status-tag status-tag--experimental">experimental</span></dd>
<dt>Records</dt><dd>the replica's: <a href="{{ repo('docs/validation/freesurfer-mri-ca-label.md') }}">standard comparison</a> · the clean room's: <a href="{{ repo('docs/validation/freesurfer-mri-ca-label-clean-room.md') }}">standard comparison</a> (both FreeSurfer 8.2.0)</dd>
<dt>Reference</dt><dd>Every option: <a href="{{ repo('docs/api/freesurfer-mri-ca-label.md') }}">mri_ca_label in the API</a> · where it stands in recon-all: <a href="{{ link('/roadmap/freesurfer/') }}">FreeSurfer's roadmap</a></dd>
</dl>

## What is compared {#what-it-is}

Two structures of the brain can be equally bright on an MRI and lie side by side. To tell them apart one has to know the anatomy. This program has it from an atlas: a set of heads labelled by hand, from which it knows for every place which structures were found there and how often, how bright each one was, and which others lay beside it.

The program before this one has bent the atlas onto the head. Now every voxel gets the structure that is likeliest by the three things together. As the likeliest label of a voxel depends on its neighbours' labels, and theirs on its own, the program goes over the brain again and again, in a random order drawn from a fixed seed, until no label changes any more. Then it applies rules a person would apply too: a stray voxel of hippocampus inside the white matter is taken out, a thin wall between two ventricles is kept.

recon-all's classic stream calls it once a head. The volumes of the structures that studies report start from its output, and so does everything that needs to know where the ventricles, the cerebellum or the brain stem are.

```bash
cd mri
larmorx freesurfer mri_ca_label -relabel_unlikely 9 .3 -prior 0.5 -align norm.mgz transforms/talairach.m3z \
  $FREESURFER_HOME/average/RB_all_2020-01-02.gca aseg.auto_noCCseg.mgz
```

A label is right or wrong: there is no small difference between 17 (hippocampus) and 18 (amygdala). So the question for both ports is: is the label FreeSurfer's, at every voxel?

How to read what follows: [how to read the evidence](/validation/#reading).

## recon-all's call, in the head {#call}

Each structure is drawn over the brain in FreeSurfer's own colour. Select a point, and the line below the panels names its label in every program's file.

{{ ev.example('freesurfer-mri-ca-label', 'label-ds000005') }}

### A child of three and a half years {#child}

{{ ev.example('freesurfer-mri-ca-label', 'label-ds000228') }}

### A brain with a glioma {#glioma}

{{ ev.example('freesurfer-mri-ca-label', 'label-ds005003') }}

## The structures' sizes {#sizes}

{{ ev.table('freesurfer-mri-ca-label', 'sizes') }}

## recon-all's own calls, head by head {#heads}

{{ ev.table('freesurfer-mri-ca-label', 'heads') }}

The clean room's record goes further on six of these heads. It compares the labels after every single step of the method, repeats the call with inputs changed in a last digit, and with thirteen other ways from the atlas to each head: FreeSurfer's labels every time.

## The verdicts at a glance {#verdicts}

{{ ev.agreement('freesurfer-mri-ca-label', 'replica') }}

{{ ev.agreement('freesurfer-mri-ca-label', 'clean-room') }}

- **Bit-identical**: FreeSurfer's files, lines and exit status, every one.
- **Rejected by both**: a call that cannot work. FreeSurfer stops with a message, and the port stops with the same.
- **Corrected by default**: a call on which FreeSurfer crashes, or where a defect of it would change the result. With `reproduce` the port ends as FreeSurfer does; by default it gives the corrected result and says so.

## Every case {#cases}

{{ ev.cases('freesurfer-mri-ca-label') }}

## Speed {#speed}

It is one of the longest programs of recon-all's classic stream, and FreeSurfer runs it on one thread whatever it is given: 20 to 35 minutes a head. The labels depend on the order in which the voxels are visited, a random one drawn from a fixed seed, so both ports keep that order; the time is saved in what is computed at each visit. The labels are the same on any number of threads.

{{ ev.speed('freesurfer-mri-ca-label') }}

{{ ev.table('freesurfer-mri-ca-label', 'quiet') }}

## Corrections by default {#corrections}

Both ports correct FreeSurfer's defects by default (`fix`) and say so on standard error; `--upstream-defects reproduce` gives FreeSurfer's behaviour. **None of them changes a label of recon-all's calls.** Some of them ([the register](repo:docs/findings/upstream-defects.md) has every one):

- `-tl`, the option for a temporal lobe's atlas, always crashes in FreeSurfer (FS-1440). In the ports it works;
- the option for focal dysplasias (`-fcd`) gives every dark spot in the white matter the left side's label, and looks for white matter where there is none (FS-1427, FS-1428). In the ports each side keeps its own;
- a segmentation given for the white matter is read as bytes whatever its numbers are (FS-1426). The ports read its own values.

## Known limits {#limits}

- Both ports are experimental: long random testing and more heads come in the final validation phase.
- That a port gives FreeSurfer's labels says nothing about the labels being right. On a head with a tumour they are not, and the ports repeat that.
- The times in the chart are first estimates, taken on a machine busy with other work; the clean room's in the table under it are from a quiet one.

## History {#history}

- **2026-12-23**: the replica, every option; its first record.
- **2026-12-25**: the clean room, every option.
- **2026-12-27**: this page, with the replica's record made again on every recorded head.
