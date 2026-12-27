---
title: mri_edit_wm_with_aseg
kicker: Evidence · FreeSurfer
lede: >-
  `mri_edit_wm_with_aseg` corrects the white matter found by brightness with what the labels know: it fills the
  ventricles and the deep grey nuclei, and takes out the cerebellum. Both ports, the replica
  (`larmorx-freesurfer`) and the clean room (`larmorx`), give FreeSurfer 8.2.0's volume in every call of
  recon-all compared, every voxel, when asked to reproduce it; by default they also correct a slip of FreeSurfer's
  that misplaces a few voxels of the hippocampus and the amygdala (1 to 19 in 10 of 13 runs).
description: >-
  How LARMORX's two ports of FreeSurfer's mri_edit_wm_with_aseg, a replica and a clean room, compare with
  FreeSurfer 8.2.0: recon-all's calls on an adult, a child and a brain with a glioma, in both of FreeSurfer's
  streams, with what the program changed, structure by structure, and where the default corrects it; every
  case of both records with its verdict; the speed.
evidence: true
wide: true
---

<dl class="facts">
<dt>Ports</dt><dd><ul class="ref-ports">
<li class="port port--replica"><span class="port-name">replica</span> <code>larmorx-freesurfer</code> <span class="port-licence">FreeSurfer Software License: research use only</span>: translated from FreeSurfer 8.2.0's source; it runs as a separate program</li>
<li class="port port--clean-room"><span class="port-name">clean room</span> <code>larmorx</code> <span class="port-licence">Apache-2.0</span>: written from <a href="{{ repo('specs/mri_edit_wm_with_aseg.md') }}">specs/mri_edit_wm_with_aseg.md</a> and runs of FreeSurfer 8.2.0, without FreeSurfer's source</li>
</ul></dd>
<dt>Status</dt><dd>replica <span class="status-tag status-tag--experimental">experimental</span>; clean room <span class="status-tag status-tag--experimental">experimental</span></dd>
<dt>Records</dt><dd>the replica's: <a href="{{ repo('docs/validation/freesurfer-mri-edit-wm-with-aseg.md') }}">standard comparison</a> · the clean room's: <a href="{{ repo('docs/validation/freesurfer-edit-wm.md') }}">standard comparison</a> (both FreeSurfer 8.2.0)</dd>
<dt>Reference</dt><dd>API page <a href="{{ repo('docs/api/freesurfer-mri-edit-wm-with-aseg.md') }}">mri_edit_wm_with_aseg</a> · where it stands in recon-all: <a href="{{ link('/roadmap/freesurfer/') }}">FreeSurfer's roadmap</a></dd>
</dl>

## What is compared {#what-it-is}

recon-all wraps the cortex's inner surface around the white matter. That surface must be one closed sheet around each hemisphere, so everything inside it has to count as white matter, whatever it really is.

`mri_segment` finds the white matter by its brightness. That leaves two kinds of mistakes: holes where the ventricles and the deep grey nuclei lie, and pieces that do not belong, like the cerebellum's white matter. By this point recon-all has labelled the brain's structures, and `mri_edit_wm_with_aseg` uses the labels:

- it turns on the voxels of the ventricles, of the deep grey nuclei and of dark spots in the white matter. They get the value 250, so that one can tell them from white matter found by brightness (about 80 to 110);
- it turns off the cerebellum, the optic chiasm and whatever lies outside the brain's structures;
- it tidies the border around the hippocampus, the amygdala and the ventricles, voxel by voxel, by a list of rules.

FreeSurfer 8's stream gives it more to do: the white matter of the entorhinal cortex, found by a network, and the junction of amygdala and cortex.

```bash
larmorx freesurfer mri_edit_wm_with_aseg -keep-in wm.seg.mgz brain.mgz aseg.presurf.mgz wm.asegedit.mgz
```

```python
import larmorx as lx

wm = lx.freesurfer.mri_edit_wm_with_aseg("wm.seg.mgz", "brain.mgz", "aseg.presurf.mgz", keep_in=True)
```

One of the rules around the hippocampus has a slip (FS-1237): where it finds a gap on one side of a voxel, FreeSurfer fills the voxel on the other side. Both ports fill the gap by default and say so; with `--upstream-defects reproduce` they do as FreeSurfer does. So each port has two answers on this page, and only the second is meant to be FreeSurfer's.

How to read what follows: [how to read the evidence](/validation/#reading).

## recon-all's call {#call}

Each panel shows a white-matter volume drawn over the brain: first the input, then what each program made of it. The first difference panel, *its output − its input*, shows what the program changed: apricot where it turned voxels on, blue where it turned them off. The next two show each port's default less FreeSurfer.

{{ ev.example('freesurfer-mri-edit-wm-with-aseg', 'edit-ds000005') }}

### A brain with a glioma {#glioma}

{{ ev.example('freesurfer-mri-edit-wm-with-aseg', 'edit-ds005003') }}

## Where the default differs {#correction}

{{ ev.example('freesurfer-mri-edit-wm-with-aseg', 'correct-ds000256') }}

## FreeSurfer 8's stream {#v8}

{{ ev.example('freesurfer-mri-edit-wm-with-aseg', 'v8-ds000005') }}

## recon-all's own calls, head by head {#heads}

{{ ev.table('freesurfer-mri-edit-wm-with-aseg', 'heads') }}

## The verdicts at a glance {#verdicts}

{{ ev.agreement('freesurfer-mri-edit-wm-with-aseg', 'replica') }}

{{ ev.agreement('freesurfer-mri-edit-wm-with-aseg', 'clean-room') }}

- **Bit-identical**: FreeSurfer's files, lines and exit status, every one, with `reproduce`.
- **Deliberate correction**: the same with `reproduce`; the default's volume holds the voxels of FS-1237 where they belong.
- **Rejected by both**: a call that cannot work. FreeSurfer stops with a message, and the port stops with the same.
- **Expected divergence**: a made-up volume on which FreeSurfer reads or writes memory it does not own. Its answer is no answer to compare.

A case of the clean room's record is a group of command lines, up to several hundred, and counts as identical only when every line of the group is.

## Every case {#cases}

{{ ev.cases('freesurfer-mri-edit-wm-with-aseg') }}

## Speed {#speed}

FreeSurfer asks its questions about each voxel's surroundings at every voxel, in ten passes over the volume. The replica does the same operations. In the clean room each label is a set with one bit a voxel, so what depends on the labels alone is worked out for 64 voxels at a time, and only the voxels where a rule may act are looked at one by one.

{{ ev.speed('freesurfer-mri-edit-wm-with-aseg') }}

{{ ev.table('freesurfer-mri-edit-wm-with-aseg', 'quiet') }}

## Corrections by default {#corrections}

Both ports correct FreeSurfer's defects by default (`fix`) and say so on standard error; `--upstream-defects reproduce` gives FreeSurfer's behaviour. One of them reaches recon-all's calls:

- **FS-1237**, the slip described above: 1 to 19 of about 450,000 white-matter voxels, at the hippocampus and the amygdala, in 10 of the 13 runs of recon-all compared.

The others matter for unusual calls ([the register](repo:docs/findings/upstream-defects.md) has every one):

- `-keep-hailvcp` reads its two values and then takes them for file names (FS-1238). The ports take the values;
- an option without its values crashes FreeSurfer (FS-1239). The ports name the option and stop;
- when the volume cannot be written, FreeSurfer ends as if all went well (FS-1240). The ports end with an error.

## Known limits {#limits}

- Both ports are experimental: long random testing and more heads come in the final validation phase.
- Whether the corrected voxels move the cortex's surfaces has not been measured.
- The times in the chart are first estimates, taken on a machine busy with other work; the clean room's in the table under it are from a quiet one.

## History {#history}

- **2026-11-24**: the replica, every option; its first record.
- **2026-12-23**: the clean room.
- **2026-12-25**: this page, with the replica's record made again on a seventh head.
