---
title: fslregister
kicker: Evidence · FreeSurfer
lede: >-
  FreeSurfer's script that registers any volume to a subject's anatomy with FSL's FLIRT. The clean room (`larmorx`) needs no FSL: by default it runs LARMORX's own FLIRT, which ends a fraction of a millimetre from where FreeSurfer 8.2.0's copy of the program does. With `reproduce` it starts the same programs as FreeSurfer's script, and every byte is the same.
description: >-
  How LARMORX's clean room of FreeSurfer's fslregister compares with FreeSurfer 8.2.0: a BOLD image laid on the head by both, how far apart the registrations lie, FreeSurfer's own spread beside them, every case of the record with its verdict, and times.
evidence: true
wide: true
---

<dl class="facts">
<dt>Port shown</dt><dd><ul class="ref-ports">
<li class="port port--clean-room"><span class="port-name">clean room</span> <code>larmorx</code> <span class="port-licence">Apache-2.0</span>: written from <a href="{{ repo('specs/fslregister.md') }}">specs/fslregister.md</a> and runs of FreeSurfer 8.2.0's scripts, which were never opened</li>
</ul></dd>
<dt>Status</dt><dd>clean rooms <span class="status-tag status-tag--experimental">experimental</span></dd>
<dt>Records</dt><dd>standard comparison: <a href="{{ repo('docs/validation/freesurfer-fslregister-clean-room.md') }}">fslregister and mni152reg</a> (FreeSurfer 8.2.0)</dd>
<dt>The replicas</dt><dd>in <code>larmorx-freesurfer</code>, under FreeSurfer's licence, with records of their own: <a href="{{ repo('docs/validation/freesurfer-fslregister.md') }}">fslregister and mni152reg</a>; not shown on this page</dd>
<dt>Reference</dt><dd>Where they stand in recon-all: <a href="{{ link('/roadmap/freesurfer/') }}">FreeSurfer's roadmap</a></dd>
</dl>

## What is compared {#what-it-is}

`fslregister` prepares two images, asks FLIRT how to lay one on the other, and writes the answer in FreeSurfer's formats. `mni152reg`, a small script beside it, does the same for FSL's standard brain. recon-all calls neither; `bbregister` starts from it when asked (`--init-fsl`).

```bash
larmorx --n-threads 4 freesurfer fslregister --s <subject> --mov bold.nii.gz --reg bold.dat --lta bold.lta
```

[LARMORX's FLIRT](/evidence/fsl-flirt/) is a clean room with a page of its own. This page asks what a user of the script asks: does the image end up in the same place?

How to read what follows: [how to read the evidence](/validation/#reading).

## A BOLD image on the head {#bold}

{{ ev.example('freesurfer-fslregister', 'bold-ds000005') }}

FLIRT can stop in the wrong place, and two versions of it need not stop in the same one. Of 274 calls drawn at random on small, noisy images, 11 registrations by default lay more than 2 mm from FreeSurfer's, two of them 86 mm: FLIRT had left the head upside down in one program and not in the other. By FSL's own measure the clean room's answer was the better one both times. With `reproduce` all 274 were FreeSurfer's.

## The verdicts at a glance {#verdicts}

{{ ev.agreement('freesurfer-fslregister', 'fslregister') }}

- **Bit-identical**: FreeSurfer's files, lines and exit status, every one, with `reproduce`; by default the same but for the corrections the script names.
- Two groups of the record judge the default by distance: a recorded head within 0.5 mm on average with 6 parameters and 1 mm with 12, small made images within 2 mm.

A case is a group of command lines, up to several hundred, or one step of recon-all on one head. It counts as identical only when every line and file of it is.

## Every case {#cases}

{{ ev.cases('freesurfer-fslregister', 'fslregister') }}

## Speed {#speed}

FLIRT takes most of the time, and FSL's runs on one thread. LARMORX's shares the work among threads, with the same answer for any number of them.

{{ ev.speed('freesurfer-fslregister') }}

## Corrections by default {#corrections}

The clean rooms correct FreeSurfer's defects by default (`fix`) and say so on standard error; `--upstream-defects reproduce` gives FreeSurfer's behaviour. Some of them ([the register](repo:docs/findings/upstream-defects.md) has every one):

- `fslregister` looks for a left-right reversal in the subject's name instead of the registration, so `sub-01` always warns (FS-2234);
- `--bbr-no-mask` has no effect, and a `--bbr` that fails goes unnoticed (FS-2235);
- `--betmov` without the user's FSL goes on with the whole head, not only the brain (FS-2236).

## Known limits {#limits}

- LARMORX's FLIRT stops at a slightly worse fit than FreeSurfer's copy of the program in this example, by FLIRT's own measure: a cost of 0.0860 against 0.0858 with 6 parameters, 0.0823 against 0.0807 with 12.
- `mni152reg` needs FSL's standard brain, which has terms of its own and is not fetched.
- `--verbose` is compared in the specification's tables alone.
- The clean room is experimental: long random testing and more heads come in the final validation phase.

## History {#history}

- **2026-12-28**: both clean rooms.
- **2026-12-29**: this page.
