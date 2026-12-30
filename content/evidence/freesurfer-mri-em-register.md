---
title: mri_em_register
kicker: Evidence · FreeSurfer
lede: >-
  `mri_em_register` lays a head on FreeSurfer's labelled atlas with one linear transform. Both ports, the replica
  (`larmorx-freesurfer`) and the clean room (`larmorx`), write FreeSurfer 8.2.0's transform, to the last digit of the
  file.
description: >-
  How LARMORX's two ports of FreeSurfer's mri_em_register, a replica and a clean room, compare with FreeSurfer 8.2.0:
  recon-all's two calls on real heads, the head before and after, the transforms in plain numbers; every case of both
  records with its verdict; the speed.
evidence: true
wide: true
---

<dl class="facts">
<dt>Ports</dt><dd><ul class="ref-ports">
<li class="port port--replica"><span class="port-name">replica</span> <code>larmorx-freesurfer</code> <span class="port-licence">FreeSurfer Software License: research use only</span>: translated from FreeSurfer 8.2.0's source; it runs as a separate program</li>
<li class="port port--clean-room"><span class="port-name">clean room</span> <code>larmorx</code> <span class="port-licence">Apache-2.0</span>: written from <a href="{{ repo('specs/mri_em_register.md') }}">specs/mri_em_register.md</a> and runs of FreeSurfer 8.2.0, without FreeSurfer's source</li>
</ul></dd>
<dt>Status</dt><dd>replica <span class="status-tag status-tag--experimental">experimental</span>; clean room <span class="status-tag status-tag--experimental">experimental</span></dd>
<dt>Records</dt><dd>the replica's: <a href="{{ repo('docs/validation/freesurfer-mri-em-register.md') }}">standard comparison</a> · the clean room's: <a href="{{ repo('docs/validation/freesurfer-mri-em-register-clean-room.md') }}">standard comparison</a> (both FreeSurfer 8.2.0)</dd>
<dt>Reference</dt><dd>What reads its output: <a href="{{ link('/evidence/freesurfer-mri-ca-normalize/') }}">mri_ca_normalize</a>, <a href="{{ link('/evidence/freesurfer-mri-ca-register/') }}">mri_ca_register</a> · where it stands in recon-all: <a href="{{ link('/roadmap/freesurfer/') }}">FreeSurfer's roadmap</a></dd>
</dl>

## What is compared {#what-it-is}

A head lies in the scanner as it is comfortable: nodding a little, turned a little, not quite in the middle. And heads have different sizes. Before FreeSurfer can look anything up in its atlas, the head has to lie as the atlas's does.

This program finds one transform for the whole head: twelve numbers that turn, move and stretch it. It takes some thousand points of the atlas where the structure is nearly certain and asks how well the head's brightness there fits. First it tries coarse steps over a wide range, then ever finer ones, and last it lets every point vote for the small correction that remains.

recon-all calls it twice a head: once with the skull, so that the skull can be taken off, and once for the brain alone, from which the labelling starts.

```bash
cd mri
larmorx freesurfer mri_em_register -uns 3 -mask brainmask.mgz nu.mgz \
  $FREESURFER_HOME/average/RB_all_2020-01-02.gca transforms/talairach.lta
```

Twelve numbers can be compared one by one. The question for both ports is: are they FreeSurfer's?

How to read what follows: [how to read the evidence](/validation/#reading).

## recon-all's call {#call}

The first difference panel is what the transform did to the head. Then follow the ports, whose panels are empty where every number is FreeSurfer's.

{{ ev.example('freesurfer-mri-em-register', 'affine-ds000005') }}

### A child {#child}

{{ ev.example('freesurfer-mri-em-register', 'affine-ds000228') }}

## Both calls on four heads {#transforms}

{{ ev.table('freesurfer-mri-em-register', 'transforms') }}

## The verdicts at a glance {#verdicts}

{{ ev.agreement('freesurfer-mri-em-register', 'replica') }}

{{ ev.agreement('freesurfer-mri-em-register', 'clean-room') }}

- **Bit-identical**: FreeSurfer's transform, files, lines and exit status, every one, with `reproduce`.
- **Rejected by both**: a call that cannot work. FreeSurfer stops with a message, and the port stops with the same.
- **Corrected by default**: a defect of FreeSurfer's changes the result, or it crashes; the case says which. With `reproduce` everything is FreeSurfer's.

## Every case {#cases}

{{ ev.cases('freesurfer-mri-em-register') }}

## Speed {#speed}

{{ ev.speed('freesurfer-mri-em-register') }}

{{ ev.table('freesurfer-mri-em-register', 'quiet') }}

## Known limits {#limits}

- Both ports are experimental: long random testing and more heads come in the final validation phase.

## History {#history}

- **2026-12-24**: the clean room, every option of the program.
- **2026-12-30**: this page.
