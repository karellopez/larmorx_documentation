---
title: mri_ca_register
kicker: Evidence · FreeSurfer
lede: >-
  `mri_ca_register` bends FreeSurfer's labelled atlas onto a head, node by node. With `reproduce` both ports, the
  replica (`larmorx-freesurfer`) and the clean room (`larmorx`), give FreeSurfer 8.2.0's morph. By default the clean
  room goes a quicker way, and its morphs lie as near to FreeSurfer's as FreeSurfer's own lie to each other.
description: >-
  How LARMORX's two ports of FreeSurfer's mri_ca_register, a replica and a clean room, compare with FreeSurfer 8.2.0:
  recon-all's call on real heads, how far the nodes move and how far apart the morphs lie, FreeSurfer's own spread as
  the yardstick, seven registrations of each of six heads, large ventricles; every case of both records with its
  verdict; the speed.
evidence: true
wide: true
---

<dl class="facts">
<dt>Ports</dt><dd><ul class="ref-ports">
<li class="port port--replica"><span class="port-name">replica</span> <code>larmorx-freesurfer</code> <span class="port-licence">FreeSurfer Software License: research use only</span>: translated from FreeSurfer 8.2.0's source; it runs as a separate program</li>
<li class="port port--clean-room"><span class="port-name">clean room</span> <code>larmorx</code> <span class="port-licence">Apache-2.0</span>: written from <a href="{{ repo('specs/freesurfer-mri-ca-register.md') }}">specs/freesurfer-mri-ca-register.md</a> and runs of FreeSurfer 8.2.0, without FreeSurfer's source</li>
</ul></dd>
<dt>Status</dt><dd>replica <span class="status-tag status-tag--experimental">experimental</span>; clean room <span class="status-tag status-tag--experimental">experimental</span></dd>
<dt>Records</dt><dd>the replica's: <a href="{{ repo('docs/validation/freesurfer-mri-ca-register.md') }}">standard comparison</a> · the clean room's: <a href="{{ repo('docs/validation/freesurfer-mri-ca-register-clean-room.md') }}">standard comparison</a> (both FreeSurfer 8.2.0)</dd>
<dt>Reference</dt><dd>What it starts from: <a href="{{ link('/evidence/freesurfer-mri-em-register/') }}">mri_em_register</a> · what reads its output: <a href="{{ link('/evidence/freesurfer-mri-ca-label/') }}">mri_ca_label</a> · where it stands in recon-all: <a href="{{ link('/roadmap/freesurfer/') }}">FreeSurfer's roadmap</a></dd>
</dl>

## What is compared {#what-it-is}

FreeSurfer's atlas says, for every point of an average head, which structures are found there and how bright each is. To read it for one head, one has to know which point of the atlas belongs to which point of that head. A linear transform gives the first answer: it turns and stretches the head as a whole. But no two brains have the same shape, and a hippocampus that lies 5 mm off gets the wrong labels.

This program finds the rest of the way. It holds a grid of about two million nodes over the atlas, 2 mm apart, and moves each of them in the head, a little at a time, some 500 times. A node is drawn to where the head is as bright as the atlas expects, its neighbours hold it back, and no node may pass another. The result, the morph, is a place in the head for every node.

recon-all calls it once a head, and every subcortical label follows from it. It is the longest step of the whole stream.

```bash
cd mri
larmorx --n-threads 4 freesurfer mri_ca_register -nobigventricles -T transforms/talairach.lta -align-after \
  -mask brainmask.mgz norm.mgz $FREESURFER_HOME/average/RB_all_2020-01-02.gca transforms/talairach.m3z
```

How to read what follows: [how to read the evidence](/validation/#reading).

## Two ways to one morph {#two-ways}

How far a step goes is decided by sums over all two million nodes, and at the end by their last digits. If one digit differs, the next step is a little longer or shorter, and 400 steps later the two morphs lie some tenths of a millimetre apart. FreeSurfer's own do: change a quarter of a head's voxels by one unit, less than the scanner's noise, and its morph moves by that much. No answer among these is better than another.

So the clean room has two ways. With `--upstream-defects reproduce` it makes every sum and every rounding as FreeSurfer makes them, and the morph is FreeSurfer's, bit for bit. By default it makes the same sums the fast way. Then the question is not whether the morph is the same, but whether it lies inside FreeSurfer's own spread.

## recon-all's call {#call}

The first difference panel is what the morph changed, beside the linear transform alone. The second is the yardstick: FreeSurfer against itself. Then follow the clean room's default and the two ports with `reproduce`. The second output shows how far each node moved, in millimetres.

{{ ev.example('freesurfer-mri-ca-register', 'morph-ds000005') }}

### A head with large ventricles {#ventricles}

{{ ev.example('freesurfer-mri-ca-register', 'morph-ds002422') }}

## Six heads, seven times each {#trial}

{{ ev.table('freesurfer-mri-ca-register', 'trial') }}

## With -bigventricles {#bigventricles}

An option for heads like the second one looks for the ventricles first and lays the atlas's on them. With it even two runs of FreeSurfer's program that differ in the seventh digit of one number of the linear transform end some tenths of a millimetre apart. The curves show the distances between every two runs: if the clean room did something else than FreeSurfer, the pairs with one of each would lie to the right of both others.

{{ ev.lines('freesurfer-mri-ca-register', 'ventricles') }}

## The verdicts at a glance {#verdicts}

{{ ev.agreement('freesurfer-mri-ca-register', 'replica') }}

{{ ev.agreement('freesurfer-mri-ca-register', 'clean-room') }}

- **Bit-identical**: FreeSurfer's morph, files, lines and exit status, every one, with `reproduce`.
- **Within the original's own variability**: whole registrations by default, inside the limits set before the first trial.
- **Rejected by both**: a call that cannot work. FreeSurfer stops with a message, and the port stops with the same.
- **Corrected by default**: a defect of FreeSurfer's changes the result, or it crashes; the case says which. With `reproduce` everything is FreeSurfer's.

## Every case {#cases}

{{ ev.cases('freesurfer-mri-ca-register') }}

## Speed {#speed}

{{ ev.speed('freesurfer-mri-ca-register') }}

{{ ev.table('freesurfer-mri-ca-register', 'quiet') }}

## Known limits {#limits}

- Both ports are experimental: long random testing and more heads come in the final validation phase.
- In 2 of 42 whole registrations the clean room's `reproduce` parts from FreeSurfer late in the run.
- The times under the chart are of the clean room as it was on 2026-12-28; the quick way came two days later.

## History {#history}

- **2026-12-22**: the clean room in `larmorx`, recon-all's calls.
- **2026-12-27**: every option of the program.
- **2026-12-29**: FreeSurfer's morph to the last bit in 40 of 42 whole registrations.
- **2026-12-30**: the quick way by default; this page.
