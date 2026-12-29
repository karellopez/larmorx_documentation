---
title: mris_place_surface
kicker: Evidence · FreeSurfer
lede: >-
  `mris_place_surface` draws the two borders of the cortex: the white surface, between white matter and cortex, and the
  pial surface, between cortex and the fluid around the brain. Both ports, the replica (`larmorx-freesurfer`) and the
  clean room (`larmorx`), give FreeSurfer 8.2.0's surfaces in every call of recon-all compared, every coordinate of
  every vertex.
description: >-
  How LARMORX's two ports of FreeSurfer's mris_place_surface, a replica and a clean room, compare with FreeSurfer 8.2.0:
  the white and the pial surface of real hemispheres, on meshes you can turn and in the image they were placed in, cut
  through any vertex; every case of both records with its verdict; the speed.
evidence: true
surface: true
cut: true
wide: true
---

<dl class="facts">
<dt>Ports</dt><dd><ul class="ref-ports">
<li class="port port--replica"><span class="port-name">replica</span> <code>larmorx-freesurfer</code> <span class="port-licence">FreeSurfer Software License: research use only</span>: translated from FreeSurfer 8.2.0's source; it runs as a separate program</li>
<li class="port port--clean-room"><span class="port-name">clean room</span> <code>larmorx</code> <span class="port-licence">Apache-2.0</span>: written from <a href="{{ repo('specs/mris_place_surface.md') }}">specs/mris_place_surface.md</a> and runs of FreeSurfer 8.2.0, without FreeSurfer's source</li>
</ul></dd>
<dt>Status</dt><dd>replica <span class="status-tag status-tag--experimental">experimental</span>; clean room <span class="status-tag status-tag--experimental">experimental</span></dd>
<dt>Records</dt><dd>the replica's: <a href="{{ repo('docs/validation/freesurfer-mris-place-surface.md') }}">standard comparison</a> · the clean room's: <a href="{{ repo('docs/validation/freesurfer-place.md') }}">standard comparison</a> (both FreeSurfer 8.2.0)</dd>
<dt>Reference</dt><dd>Every option: <a href="{{ repo('docs/api/freesurfer-mris-place-surface.md') }}">mris_place_surface in the API</a> · where it stands in recon-all: <a href="{{ link('/roadmap/freesurfer/') }}">FreeSurfer's roadmap</a></dd>
</dl>

## What is compared {#what-it-is}

Everything FreeSurfer says about the cortex (its thickness, its area, its volume) is measured between two surfaces. This program places both.

It starts from a surface that is nearly right and looks, from every vertex, along the line that crosses the cortex: where does the image fall from the white matter's brightness to the cortex's, and where from the cortex's to the dark of the fluid? Then it moves all vertices towards those places in many small steps, while other forces keep the surface smooth, keep its triangles even and stop it from passing through itself.

recon-all calls it three times for each hemisphere: for a first white surface, for the white surface once the regions of the cortex are known, and for the pial surface. With a T2-weighted or a FLAIR image there is a fourth call, which corrects the pial surface on that image. In between, the same program measures the finished surfaces: their curvature, their areas and the distance between them, the thickness.

```bash
cd mri
larmorx freesurfer mris_place_surface --adgws-in ../surf/autodet.gw.stats.lh.dat --wm wm.mgz --invol brain.finalsurfs.mgz \
  --lh --i ../surf/lh.orig --o ../surf/lh.white.preaparc --white --seg aseg.presurf.mgz --nsmooth 5
```

Every step depends on the one before, so a difference in a last digit grows. When one last digit of the image is changed, FreeSurfer's own pial surface moves by 0.14 mm on average. That is why the ports are held to equality: is every coordinate FreeSurfer's?

How to read what follows: [how to read the evidence](/validation/#reading).

## The pial surface {#pial}

The panels show the same hemisphere and turn together. Below them the image is cut through the vertex you have marked, in three directions, with the surfaces' lines on it: yellow the white surface the program started from, and one line for the three programs' pial surfaces. FreeSurfer's is the wide light one; the ports' are dashes inside it.

{{ ev.example('freesurfer-mris-place-surface', 'pial-ds000005') }}

## The first white surface {#white}

{{ ev.example('freesurfer-mris-place-surface', 'white-ds000005') }}

## The pial surface on a T2-weighted image {#t2}

Switch the image between *T2* and *T1* below the panels: the lines stay, and what each of the two images shows at the cortex's edge can be compared.

{{ ev.example('freesurfer-mris-place-surface', 't2-ds000256') }}

## recon-all's own calls, head by head {#heads}

{{ ev.table('freesurfer-mris-place-surface', 'heads') }}

## The verdicts at a glance {#verdicts}

{{ ev.agreement('freesurfer-mris-place-surface', 'replica') }}

{{ ev.agreement('freesurfer-mris-place-surface', 'clean-room') }}

- **Bit-identical**: FreeSurfer's files, lines and exit status, every one.
- **Rejected by both**: a call that cannot work. FreeSurfer stops with a message, and the port stops with the same.
- **Corrected by default**: a call that crashes FreeSurfer, or that makes it read memory it does not own. The port ends the same way when asked to (`reproduce`); by default it says what is wrong, or goes on where it can.

A case of the clean room's record is a group of command lines, up to 150, and counts as identical only when every line of the group is.

## Every case {#cases}

{{ ev.cases('freesurfer-mris-place-surface') }}

## Speed {#speed}

This is where recon-all spends much of its time: 9 to 14 minutes a head for these calls on a quiet machine, and more than two hours with a T2. Most of it goes into one question, asked for every vertex at every step: would this move make the surface pass through itself? The clean room knows from the triangles' boxes which of them could meet before anything moves, works out what becomes of a vertex from those that move before it, on any thread, and reads the image along each vertex's line once. The six placements of a head take it 34 seconds on one thread and 7 on eight.

{{ ev.speed('freesurfer-mris-place-surface') }}

{{ ev.table('freesurfer-mris-place-surface', 'quiet') }}

## Corrections by default {#corrections}

Both ports correct FreeSurfer's defects by default (`fix`) and say so on standard error; `--upstream-defects reproduce` gives FreeSurfer's behaviour. **None of them changes a surface of recon-all's calls here.** Some of them ([the API page](repo:docs/api/freesurfer-mris-place-surface.md) has every one):

- `--repulse` and `--surf-repulse` are printed and then not used: the white surface is placed with 5 and 0 whatever was given (FS-1866). The ports use the weights given;
- `--white_border_low` has no effect in FreeSurfer (FS-1555). In the ports it has;
- `--first-peak-d2` can give another surface from run to run, because FreeSurfer looks one place past the end of a list (FS-1552). The ports do not depend on what lies there;
- without `--invol`, `--lh` or `--rh` FreeSurfer crashes (FS-1559). The ports name what is missing.

## Known limits {#limits}

- Both ports are experimental: long random testing and more heads come in the final validation phase.
- Both ports have every option. `--debug-vertex`, which prints what happens at one vertex, was never compared with FreeSurfer's program: with it, that program can print its licence file. The clean room takes the option and prints nothing about the vertex.
- The times in the chart are first estimates, taken on a machine busy with other work; those in the table under it are both programs' on a quiet one.

## History {#history}

- **2026-12-24**: the replica, every option; its first record.
- **2026-12-25**: the clean room.
- **2026-12-27**: this page, with the replica's record made again on every recorded head, a longitudinal series included.
- **2026-12-29**: both programs' times on a quiet machine, on the same numbers of threads; the clean room's last options and file formats.
