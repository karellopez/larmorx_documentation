---
title: mris_curvature
kicker: Evidence · FreeSurfer
lede: >-
  `mris_curvature` measures how the cortex's surface bends at every vertex. Both ports, the replica
  (`larmorx-freesurfer`) and the clean room (`larmorx`), give FreeSurfer 8.2.0's two files, the mean and the
  Gaussian curvature, in every call of recon-all compared: every value of every vertex.
description: >-
  How LARMORX's two ports of FreeSurfer's mris_curvature, a replica and a clean room, compare with FreeSurfer
  8.2.0: recon-all's calls on the white surface and on the inflated one, of an adult, a child and a brain with a
  glioma, on surfaces you can turn; every case of both records with its verdict; the speed.
evidence: true
surface: true
wide: true
---

<dl class="facts">
<dt>Ports</dt><dd><ul class="ref-ports">
<li class="port port--replica"><span class="port-name">replica</span> <code>larmorx-freesurfer</code> <span class="port-licence">FreeSurfer Software License: research use only</span>: translated from FreeSurfer 8.2.0's source; it runs as a separate program</li>
<li class="port port--clean-room"><span class="port-name">clean room</span> <code>larmorx</code> <span class="port-licence">Apache-2.0</span>: written from <a href="{{ repo('specs/mris_curvature.md') }}">specs/mris_curvature.md</a> and runs of FreeSurfer 8.2.0, without FreeSurfer's source</li>
</ul></dd>
<dt>Status</dt><dd>replica <span class="status-tag status-tag--experimental">experimental</span>; clean room <span class="status-tag status-tag--experimental">experimental</span></dd>
<dt>Records</dt><dd>the replica's: <a href="{{ repo('docs/validation/freesurfer-mris-curvature.md') }}">standard comparison</a> · the clean room's: <a href="{{ repo('docs/validation/freesurfer-curvature.md') }}">standard comparison</a> (both FreeSurfer 8.2.0)</dd>
<dt>Reference</dt><dd>Where it stands in recon-all: <a href="{{ link('/roadmap/freesurfer/') }}">FreeSurfer's roadmap</a> · what makes the inflated surface: <a href="{{ link('/evidence/freesurfer-mris-inflate/') }}">mris_inflate</a></dd>
</dl>

## What is compared {#what-it-is}

Which way does the cortex bend here, and how sharply? `mris_curvature` answers for every vertex. It looks at the vertices around it, finds the bent sheet that fits them best, and reads two numbers from that sheet:

- the **mean curvature** (`.H`): above zero in a valley, below zero on a ridge, near zero on a wall;
- the **Gaussian curvature** (`.K`): above zero where the surface is a cap or a cup, below zero where it is a saddle.

recon-all calls it twice for each hemisphere. The first call measures the white surface, in millimetres. The second one measures the *inflated* surface, where only the large shapes are left, and turns the values into standard deviations from the average, so that one brain can be compared with another. The registration to the average brain starts from that map.

The second call has to look farther than a vertex's next neighbours. It draws ten of the vertices at each of ten distances, at random but from a fixed seed (`-seed 1234`). FreeSurfer therefore gives the same files every time, and a port gives them only if it draws the same numbers.

```bash
larmorx freesurfer mris_curvature -w -seed 1234 lh.white.preaparc
larmorx freesurfer mris_curvature -seed 1234 -thresh .999 -n -a 5 -w -distances 10 10 lh.inflated
```

How to read what follows: [how to read the evidence](/validation/#reading).

## The white surface {#white}

Every panel shows the same hemisphere and turns with the others. The first is the input, painted with its folds; the others carry the curvature each program wrote. The last panels compare each port with FreeSurfer: every value is the same. *Compared: Gaussian curvature* does the same for the second file, *Painted with* shows it.

{{ ev.example('freesurfer-mris-curvature', 'white-ds000005') }}

### A child of three and a half years {#child}

{{ ev.example('freesurfer-mris-curvature', 'white-ds000228') }}

## The inflated surface {#inflated}

{{ ev.example('freesurfer-mris-curvature', 'inflated-ds000005') }}

### A hemisphere with a glioma {#glioma}

{{ ev.example('freesurfer-mris-curvature', 'inflated-ds005003') }}

## recon-all's own calls, head by head {#heads}

{{ ev.table('freesurfer-mris-curvature', 'heads') }}

## The verdicts at a glance {#verdicts}

{{ ev.agreement('freesurfer-mris-curvature', 'replica') }}

{{ ev.agreement('freesurfer-mris-curvature', 'clean-room') }}

- **Bit-identical**: FreeSurfer's files, lines and exit status, every one.
- **Rejected by both**: a call that cannot work. FreeSurfer stops with a message, and the port stops with the same.

A case of the clean room's record is a group of command lines, up to several hundred, and counts as identical only when every line of the group is.

## Every case {#cases}

{{ ev.cases('freesurfer-mris-curvature') }}

## Speed {#speed}

Most of FreeSurfer's time in the second call goes into walking outwards from every vertex, ring by ring, to find the vertices at each distance. The replica walks with lists that fit the processor's cache and fits the sheets on several threads. In the clean room little is left but the random draws, which have to follow one after the other.

{{ ev.speed('freesurfer-mris-curvature') }}

{{ ev.table('freesurfer-mris-curvature', 'quiet') }}

## Corrections by default {#corrections}

Both ports correct FreeSurfer's defects by default (`fix`) and say so on standard error; `--upstream-defects reproduce` gives FreeSurfer's behaviour. **None of them changes recon-all's files.** Some of them ([the register](repo:docs/findings/upstream-defects.md) has every one):

- when the Gaussian curvature cannot be written, FreeSurfer goes on and ends as if all went well (FS-1607). The ports end with an error;
- an option without its value crashes FreeSurfer (FS-1608). The ports name the option and stop;
- `-param` with a file that cannot be read crashes FreeSurfer (FS-1622). The replica says which file and stops.

## Known limits {#limits}

- Both ports are experimental: long random testing and more heads come in the final validation phase.
- The times in the chart are first estimates, taken on a machine busy with other work; those in the table under it are both programs' on a quiet one.

## History {#history}

- **2026-12-22**: the replica, every option; its first record.
- **2026-12-25**: the clean room; this page, with the replica's record made again on a seventh head.
- **2026-12-26**: the clean room has every option: patches, values on the sphere and the `-curvs` maps too.
- **2026-12-29**: both programs' times on a quiet machine, on the same numbers of threads.
