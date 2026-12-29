---
title: The surfaces registered to the average folds
kicker: Evidence · FreeSurfer
lede: >-
  Two of recon-all's scripts that place a head's cortex among other people's: rca-surfreg moves both hemispheres, as spheres, onto the average folding pattern, and label-cortex marks where the cortex is. The clean rooms (`larmorx`) need seconds where FreeSurfer 8.2.0 needs five to twelve minutes. Their label is FreeSurfer's; their registration lies as near to FreeSurfer's as its own runs lie to each other.
description: >-
  How LARMORX's clean rooms of FreeSurfer's rca-surfreg and label-cortex compare with FreeSurfer 8.2.0: the registered spheres of two heads that you can turn, beside FreeSurfer's own spread, the cortex's label, every case of the records with its verdict, and times.
evidence: true
surface: true
wide: true
---

<dl class="facts">
<dt>Port shown</dt><dd><ul class="ref-ports">
<li class="port port--clean-room"><span class="port-name">clean room</span> <code>larmorx</code> <span class="port-licence">Apache-2.0</span>: written from <a href="{{ repo('specs/rca-surfreg.md') }}">specs/rca-surfreg.md</a> and <a href="{{ repo('specs/freesurfer-mris-register.md') }}">specs/freesurfer-mris-register.md</a> and <a href="{{ repo('specs/label-cortex.md') }}">specs/label-cortex.md</a> and runs of FreeSurfer 8.2.0's scripts, which were never opened</li>
</ul></dd>
<dt>Status</dt><dd>clean rooms <span class="status-tag status-tag--experimental">experimental</span></dd>
<dt>Records</dt><dd>standard comparison: <a href="{{ repo('docs/validation/freesurfer-rca-surfreg-clean-room.md') }}">rca-surfreg</a> · <a href="{{ repo('docs/validation/freesurfer-label-cortex-clean-room.md') }}">label-cortex</a> · <a href="{{ repo('docs/validation/freesurfer-register.md') }}">mris_register, the program inside</a> (FreeSurfer 8.2.0)</dd>
<dt>The replicas</dt><dd>in <code>larmorx-freesurfer</code>, under FreeSurfer's licence, with records of their own: <a href="{{ repo('docs/validation/freesurfer-rca-surfreg.md') }}">rca-surfreg</a> · <a href="{{ repo('docs/validation/freesurfer-label-cortex.md') }}">label-cortex</a>; not shown on this page</dd>
<dt>Reference</dt><dd>Where they stand in recon-all: <a href="{{ link('/roadmap/freesurfer/') }}">FreeSurfer's roadmap</a></dd>
</dl>

## What is compared {#what-it-is}

- **`rca-surfreg`** runs `mris_register` on both hemispheres: each has been unfolded onto a sphere before, and now the sphere's folds are laid on the average folds of 40 brains. Every comparison between people on the surface rests on it, and so do the names of the regions.
- **`label-cortex`** marks the vertices that are cortex, and leaves out the part of the surface that runs through the middle of the brain.

```bash
larmorx --n-threads 4 freesurfer rca-surfreg --s <subject> --threads 4
larmorx freesurfer label-cortex --s <subject> --lh
```

The registration goes down a long slope in small steps, a hundred or more. Where it ends depends a little on everything before it: change the last bit of one in a hundred of the input's coordinates, and FreeSurfer's own answer moves by some tenths of a millimetre. The clean room goes down the same slope by default, but works out its sums in other, faster ways, and looks for the first turn from several places. So its sphere is not FreeSurfer's, and the question is whether it lies farther away than FreeSurfer's own runs do. With `--upstream-defects reproduce` it takes FreeSurfer's way, step by step, and the spheres are equal in every bit.

How to read what follows: [how to read the evidence](/validation/#reading).

## The registration {#registration}

Each panel shows the hemisphere as a sphere, painted with its folds. The maps below show how far apart two runs put each vertex: first the clean room and FreeSurfer, then FreeSurfer and itself.

{{ ev.example('freesurfer-surface-registration', 'surfreg-ds000005') }}

### A hemisphere with a glioma {#glioma}

{{ ev.example('freesurfer-surface-registration', 'surfreg-ds005003') }}

### Six heads {#heads}

{{ ev.table('freesurfer-surface-registration', 'heads') }}

## The label of the cortex {#label}

{{ ev.example('freesurfer-surface-registration', 'label-ds000005') }}

### The hemisphere with the glioma {#label-glioma}

{{ ev.example('freesurfer-surface-registration', 'label-ds005003') }}

## The verdicts at a glance {#verdicts}

{{ ev.agreement('freesurfer-surface-registration', 'rca-surfreg') }}

{{ ev.agreement('freesurfer-surface-registration', 'label-cortex') }}

- **Bit-identical**: FreeSurfer's files, lines and exit status, every one, with `reproduce`; by default the same but for the corrections the script names.
- A step of `rca-surfreg` by default counts when the log's lines are FreeSurfer's and the spheres lie within the limit of `mris_register`'s record: 2.89 mm on average, measured on FreeSurfer's own runs. Those with `reproduce` hold FreeSurfer's spheres, every bit.

A case is a group of command lines, up to several hundred, or one step of recon-all on one head. It counts as identical only when every line and file of it is.

## Every case {#cases}

### rca-surfreg {#list-rca-surfreg}

{{ ev.cases('freesurfer-surface-registration', 'rca-surfreg') }}

### label-cortex {#list-label-cortex}

{{ ev.cases('freesurfer-surface-registration', 'label-cortex') }}

## Speed {#speed}

Nearly all the time of `rca-surfreg` is `mris_register`'s. FreeSurfer averages the direction of each step over up to 16,384 rounds of neighbours, and works out the whole surface's energy more than a thousand times. The clean room puts a few larger rounds in the place of the many, gets the energy and the direction from one pass over the surface, and works on sixteen vertices at a time. A script in FreeSurfer also starts a program for each line it prints; here everything happens in one program.

{{ ev.speed('freesurfer-surface-registration') }}

## Corrections by default {#corrections}

The clean rooms correct FreeSurfer's defects by default (`fix`) and say so on standard error; `--upstream-defects reproduce` gives FreeSurfer's behaviour. **None of them changes recon-all's results here.** Some of them ([the register](repo:docs/findings/upstream-defects.md) has every one):

- a subject whose name holds `-help` or `-version` gets the help or the version instead of its registration (FS-1274). The clean rooms look at whole words;
- two blank lines in a file of expert options count as a program named twice, and the script ends (FS-1805).

## Known limits {#limits}

- `rca-surfreg --josa`, the registration by a neural network, waits for FreeSurfer 8's networks: the clean room says so and ends.
- `--debug` gives no trace of the shell's lines, as there is no shell.
- The clean rooms are experimental: long random testing and more heads come in the final validation phase.

## History {#history}

- **2026-12-27**: both clean rooms.
- **2026-12-29**: this page.
