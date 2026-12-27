---
title: mri_normalize
kicker: Evidence · FreeSurfer
lede: >-
  `mri_normalize` gives a head one brightness: after it, white matter is 110 everywhere, whatever the
  scanner's shading was. recon-all runs it twice for every person, and places the cortex's surfaces on
  its result. Both ports, the replica (`larmorx-freesurfer`) and the clean room (`larmorx`), give the
  images FreeSurfer 8.2.0 wrote in its own runs of recon-all, every voxel, on every head compared: the
  replica in all 27 calls of 13 runs, the clean room in the 24 it can run so far.
description: >-
  How LARMORX's two ports of FreeSurfer's mri_normalize, a replica and a clean room, compare with
  FreeSurfer 8.2.0: recon-all's calls on an adult, a child, a brain with a glioma and a T2-weighted scan,
  each with its input, FreeSurfer's output, both ports' outputs and what the program changed; every
  case of both records with its verdict; the speed.
evidence: true
wide: true
---

<dl class="facts">
<dt>Ports</dt><dd><ul class="ref-ports">
<li class="port port--replica"><span class="port-name">replica</span> <code>larmorx-freesurfer</code> <span class="port-licence">FreeSurfer Software License: research use only</span>: translated from FreeSurfer 8.2.0's source; it runs as a separate program</li>
<li class="port port--clean-room"><span class="port-name">clean room</span> <code>larmorx</code> <span class="port-licence">Apache-2.0</span>: written from <a href="{{ repo('specs/mri_normalize.md') }}">specs/mri_normalize.md</a> and runs of FreeSurfer 8.2.0, without FreeSurfer's source</li>
</ul></dd>
<dt>Status</dt><dd>replica <span class="status-tag status-tag--experimental">experimental</span>; clean room <span class="status-tag status-tag--experimental">experimental</span></dd>
<dt>Records</dt><dd>the replica's: <a href="{{ repo('docs/validation/freesurfer-mri-normalize.md') }}">standard comparison</a> · the clean room's: <a href="{{ repo('docs/validation/freesurfer-normalize.md') }}">standard comparison</a> (both FreeSurfer 8.2.0)</dd>
<dt>Reference</dt><dd>API page <a href="{{ repo('docs/api/freesurfer-mri-normalize.md') }}">mri_normalize</a> · where it stands in recon-all: <a href="{{ link('/roadmap/freesurfer/') }}">FreeSurfer's roadmap</a></dd>
</dl>

## What is compared {#what-it-is}

A scanner sees one tissue brighter in some places than in others: near its coils, for example. `mri_normalize` takes that shading out in four steps:

- it finds voxels that are surely white matter: the *control points*. On the whole head it judges by the brightness around each voxel; once the brain's structures are labelled, it takes them from the labels;
- each control point gives a factor, the one that makes it 110;
- the factors are spread over the head, from each control point to the voxels around it, and smoothed;
- the head is multiplied by them.

recon-all calls it twice for every person. The first call turns `nu.mgz` into `T1.mgz`, the whole head. The second, after the brain's structures are labelled, turns `norm.mgz` into `brain.mgz`, on which the cortex's surfaces are placed. With a T2-weighted scan (`-T2pial`) there is a third.

FreeSurfer's images on this page are the ones it wrote in its own runs of recon-all, on real people's published scans. Each port was then given the same step: the same files, the same arguments.

```bash
larmorx freesurfer mri_normalize -g 1 -seed 1234 -mprage nu.mgz T1.mgz
larmorx freesurfer mri_normalize -seed 1234 -mprage -aseg aseg.presurf.mgz -mask brainmask.mgz norm.mgz brain.mgz
```

```python
import larmorx as lx

t1 = lx.freesurfer.mri_normalize("nu.mgz", scan="mprage", max_gradient=1)
```

How to read what follows: [how to read the evidence](/validation/#reading).

## The verdicts at a glance {#verdicts}

The question for both ports is the same: do they give FreeSurfer's exit status, its lines and its files, byte for byte?

{{ ev.agreement('freesurfer-mri-normalize', 'replica') }}

{{ ev.agreement('freesurfer-mri-normalize', 'clean-room') }}

- **Bit-identical**: FreeSurfer's files, lines and exit status, every one.
- **Rejected by both**: a call that cannot work. FreeSurfer stops with a message, and the port stops with the same.
- **Expected divergence**, 41 of the replica's cases, all made-up volumes: in 35, FreeSurfer's files and exit status are the same, and one line it prints holds a number read from memory it does not own; in 6, FreeSurfer crashes. The replica names the defect.

A case of the clean room's record is a group of command lines, up to several hundred, and counts as identical only when every line of the group is.

## recon-all's own calls, head by head {#heads}

{{ ev.table('freesurfer-mri-normalize', 'heads') }}

## The whole head: the first call {#first-call}

The panels start with the input, then show what each program wrote. The first difference panel, *its output − its input*, shows what the program changed: apricot where it made the head brighter. The next two show each port less FreeSurfer: they are empty, because no voxel differs.

{{ ev.example('freesurfer-mri-normalize', 't1-ds000005') }}

### A child of three and a half years {#child}

{{ ev.example('freesurfer-mri-normalize', 't1-ds000228') }}

## The brain, with its segmentation: the second call {#second-call}

{{ ev.example('freesurfer-mri-normalize', 'brain-ds000005') }}

### A brain with a glioma {#glioma}

{{ ev.example('freesurfer-mri-normalize', 'brain-ds005003') }}

## A T2-weighted scan: the third call {#t2}

{{ ev.example('freesurfer-mri-normalize', 't2-ds000256') }}

## Every case {#cases}

Every case of the two records, with what it tests, its command line, each port's verdict and the reason. Search, filter by category or verdict, or select a segment of a chart above.

{{ ev.cases('freesurfer-mri-normalize') }}

## Speed {#speed}

The replica does FreeSurfer's work step by step, on several threads. The clean room was built for speed: it works only where the head is, spreads the factors layer by layer in pieces that fit the processor's cache, and looks at 64 voxels at once.

{{ ev.speed('freesurfer-mri-normalize') }}

{{ ev.table('freesurfer-mri-normalize', 'quiet') }}

## Corrections by default {#corrections}

Both ports correct FreeSurfer's defects by default (`fix`) and say so on standard error; `--upstream-defects reproduce` gives FreeSurfer's behaviour. **None of them changes a voxel of recon-all's calls above.** They matter for unusual calls ([the register](repo:docs/findings/upstream-defects.md) has every one):

- on a scan that shows only part of the head, FreeSurfer's first step takes brightness peaks from places of its table it never filled (FS-590, FS-600). The ports use only the peaks that were found. On ds000005's head cut to seven partial views the default and `reproduce` gave the same image;
- the search for control points gives up when its last round has just found enough (FS-599), or never ends when too few voxels qualify (FS-598). The ports keep what was found, or stop with a message;
- an option without its value crashes FreeSurfer (FS-1016). The ports name the option and stop.

## Known limits {#limits}

- Both ports are experimental: long random testing and the full data panel come in the final validation phase.
- The clean room does not have `-surface` and `-interior` yet, which the T2 call needs. It says so and stops.
- The times in the chart are first estimates, taken on a machine busy with other work; the clean room's in the table under it are from a quiet one.

## History {#history}

- **2026-11-21**: the replica, every option; its first record.
- **2026-12-23**: the clean room.
- **2026-12-24**: this page, the first of FreeSurfer's evidence pages, with the replica's record made again.
