---
title: recon-all, a whole head
kicker: Evidence · FreeSurfer
lede: >-
  `recon-all` turns one image of a head into the labels of its structures, the two surfaces of its cortex and their
  measures. The clean room (`larmorx`) does it in one call with programs of its own. With `reproduce` nine heads end at
  FreeSurfer 8.2.0's volumes, surfaces and regions, every number. By default one is done in 66 seconds on eight threads of
  a laptop, and ends as near to FreeSurfer as FreeSurfer does to itself where that is measured.
description: >-
  How LARMORX's clean room of FreeSurfer's recon-all compares with FreeSurfer 8.2.0 on whole heads, from the image to
  the last table: the structures, the white and the outer surface, the thickness and the regions of one head side by side,
  nine heads in numbers, FreeSurfer's own spread as the yardstick, a head that lies farther away and why, the times.
evidence: true
surface: true
cut: true
wide: true
---

<dl class="facts">
<dt>Port shown</dt><dd><ul class="ref-ports">
<li class="port port--clean-room"><span class="port-name">clean room</span> <code>larmorx</code> <span class="port-licence">Apache-2.0</span>: written from <a href="{{ repo('specs/recon-all.md') }}">specs/recon-all.md</a>, <a href="{{ repo('specs/recon-all-steps.md') }}">specs/recon-all-steps.md</a> and runs of FreeSurfer 8.2.0, without FreeSurfer's source</li>
</ul></dd>
<dt>Status</dt><dd>clean room <span class="status-tag status-tag--experimental">experimental</span></dd>
<dt>Records</dt><dd><a href="{{ repo('docs/validation/freesurfer-recon-all-clean-room.md') }}">the clean room's standard comparison</a> · <a href="{{ repo('validation/investigations/freesurfer-cleanroom-recon-all/README.md') }}">whole heads</a> · the replica (<code>larmorx-freesurfer</code>) has <a href="{{ repo('docs/validation/freesurfer-recon-all.md') }}">a record of its own</a></dd>
<dt>Reference</dt><dd>Every option: <a href="{{ repo('docs/api/freesurfer-recon-all.md') }}">recon-all in LARMORX</a> · the programs it runs: <a href="{{ link('/roadmap/freesurfer/') }}">FreeSurfer's roadmap</a></dd>
</dl>

## What is compared {#what-it-is}

recon-all is a script. For a head with one image it runs 47 programs in 192 steps, each on the files of the steps before it: the image is brought to voxels of 1 mm and its brightness evened, the skull taken away, an atlas laid on the head; then the white matter is found, a surface laid around it, moved to the two borders of the cortex, unfolded, and measured region by region.

Most of these programs have a page of their own here, where each step starts from FreeSurfer's files. This page asks the other question: where does a head end when every step starts from **LARMORX's own** files?

```bash
larmorx freesurfer recon-all -s sub-01 -i sub-01_T1w.nii.gz -all -no-v8 -openmp 8
```

**Two ways through a head.** With `--upstream-defects reproduce` every program works as FreeSurfer's does, and the head ends at FreeSurfer's own numbers. By default several programs go quicker ways and correct defects. One voxel with another label early on then moves a surface a little, and everything after it, so the head ends at other vertices, a little beside FreeSurfer's.

**How far is far?** FreeSurfer's own recorded runs end at the same numbers on one thread and on four. But change a hundredth of the image's voxels by one grey level, far less than the scanner's noise, and its surfaces end about 0.1 mm away. That distance is the yardstick of this page.

How to read what follows: [how to read the evidence](/validation/#reading).

## The structures {#structures}

First the image that goes in, then the structures each run names in it. The difference panel marks every voxel where the clean room's default has another label.

{{ ev.example('freesurfer-recon-all', 'volumes-ds000005') }}

## The surfaces of the cortex {#surfaces}

The hemisphere is painted with the thickness of its cortex; the regions and the folds are the other two paints. Below it the head is cut through the vertex you choose: the light lines are FreeSurfer's two surfaces, the orange dashes the clean room's.

{{ ev.example('freesurfer-recon-all', 'surfaces-ds000005') }}

## Nine heads {#heads}

{{ ev.table('freesurfer-recon-all', 'heads') }}

### A head that lies farther away {#farther}

{{ ev.example('freesurfer-recon-all', 'surfaces-ds000256') }}

## The script itself {#script}

What recon-all does by itself is to choose the steps, give each its command and its files, and keep records. That was compared apart, with small stand-ins in the place of the programs, call for call.

{{ ev.agreement('freesurfer-recon-all', 'recon-all') }}

- **Bit-identical**: FreeSurfer's exit status, messages, every program's call, every file and record, with `reproduce`; by default the same but for the corrections it names. A case is a group of calls and counts only when all of it is the same.

### Every case {#cases}

{{ ev.cases('freesurfer-recon-all', 'recon-all') }}

## Speed {#speed}

LARMORX's recon-all knows what each step reads and writes, so it runs side by side what does not wait for each other: the two hemispheres, the tables, the labels. The files are the same on any number of threads.

{{ ev.speed('freesurfer-recon-all') }}

{{ ev.table('freesurfer-recon-all', 'times') }}

{{ ev.table('freesurfer-recon-all', 'steps') }}

## Refused {#refused}

Before anything is written, with a message that names the program:

- FreeSurfer 8's own stream and its neural networks: `-no-v8` asks for the classic stream, which this page shows. `--implementation replica` runs them with an installed FreeSurfer.
- Flags whose programs have no clean room yet: FSL's motion correction of several images, `-deface`, `-gcut`, `-multistrip`, `-lgi`, `-conf2hires` and [a few more]({{ repo('docs/api/freesurfer-recon-all.md') }}).

## Known limits {#limits}

- The clean room is experimental: more heads come in the final validation phase.
- FreeSurfer's own spread is measured on one head. On the other heads the default's distance from FreeSurfer is stated, and stays open until the spread is measured there too.
- With `reproduce` one value of the tables is LARMORX's own: the estimated intracranial volume, from its own Talairach step. A head takes some minutes longer in this mode.
- The surfaces shown are the left ones; the table holds both.

## History {#history}

- **2026-12-29**: recon-all in one call, its steps side by side.
- **2026-12-30**: every flag; `mri_ca_register`'s quick way.
- **2027-01-01**: nine whole heads with `reproduce`, FreeSurfer's every number; the default's distances and times measured again; this page.
