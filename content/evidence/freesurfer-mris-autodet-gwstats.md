---
title: mris_autodet_gwstats
kicker: Evidence · FreeSurfer
lede: >-
  `mris_autodet_gwstats` finds out how bright white matter and cortex are in a head, and from that the limits between
  which the surfaces of the cortex will be looked for. Both ports, the replica (`larmorx-freesurfer`) and the clean room
  (`larmorx`), write FreeSurfer 8.2.0's file, byte for byte, in every call of recon-all compared.
description: >-
  How LARMORX's two ports of FreeSurfer's mris_autodet_gwstats, a replica and a clean room, compare with FreeSurfer
  8.2.0: where the brightness limits of a head come from, the limits of four heads, every case of both records with its
  verdict, the speed.
evidence: true
wide: true
---

<dl class="facts">
<dt>Ports</dt><dd><ul class="ref-ports">
<li class="port port--replica"><span class="port-name">replica</span> <code>larmorx-freesurfer</code> <span class="port-licence">FreeSurfer Software License: research use only</span>: translated from FreeSurfer 8.2.0's source; it runs as a separate program</li>
<li class="port port--clean-room"><span class="port-name">clean room</span> <code>larmorx</code> <span class="port-licence">Apache-2.0</span>: written from <a href="{{ repo('specs/mris_autodet_gwstats.md') }}">specs/mris_autodet_gwstats.md</a> and runs of FreeSurfer 8.2.0, without FreeSurfer's source</li>
</ul></dd>
<dt>Status</dt><dd>replica <span class="status-tag status-tag--experimental">experimental</span>; clean room <span class="status-tag status-tag--experimental">experimental</span></dd>
<dt>Records</dt><dd>the replica's: <a href="{{ repo('docs/validation/freesurfer-mris-autodet-gwstats.md') }}">standard comparison</a> · the clean room's: <a href="{{ repo('docs/validation/freesurfer-gwstats.md') }}">standard comparison</a> (both FreeSurfer 8.2.0)</dd>
<dt>Reference</dt><dd>Every option: <a href="{{ repo('docs/api/freesurfer-mris-autodet-gwstats.md') }}">mris_autodet_gwstats in the API</a> · the program that uses the numbers: <a href="{{ link('/evidence/freesurfer-mris-place-surface/') }}">mris_place_surface</a> · where it stands in recon-all: <a href="{{ link('/roadmap/freesurfer/') }}">FreeSurfer's roadmap</a></dd>
</dl>

## What is compared {#what-it-is}

The next program of recon-all looks for the borders of the cortex in the image: where does the brightness fall from white matter to cortex, and from cortex to fluid? For that it has to know what is bright and what is dark in this head. In an adult's scan white matter is about 100 and cortex about 65; in a child's the two lie closer together, because the white matter is still ripening.

This program measures it. It takes a first, rough surface around the white matter and reads the image one millimetre inside it and one millimetre outside, at every vertex. The brightness found most often inside is the white matter's, the one found most often outside the cortex's. From these two and from how much each spreads it works out ten limits: no brighter than this, no darker than that.

recon-all calls it once for each hemisphere. The result is a small text file.

```bash
cd mri
larmorx freesurfer mris_autodet_gwstats --o ../surf/autodet.gw.stats.lh.dat --i brain.finalsurfs.mgz --wm wm.mgz \
  --surf ../surf/lh.orig.premesh
```

Every surface of the head depends on these numbers. The question for both ports is: is the file FreeSurfer's, byte for byte?

How to read what follows: [how to read the evidence](/validation/#reading).

## Where the numbers come from {#brightness}

{{ ev.lines('freesurfer-mris-autodet-gwstats', 'brightness') }}

## The limits, head by head {#limits-table}

{{ ev.table('freesurfer-mris-autodet-gwstats', 'limits') }}

## recon-all's own calls, head by head {#heads}

{{ ev.table('freesurfer-mris-autodet-gwstats', 'heads') }}

## The verdicts at a glance {#verdicts}

{{ ev.agreement('freesurfer-mris-autodet-gwstats', 'replica') }}

{{ ev.agreement('freesurfer-mris-autodet-gwstats', 'clean-room') }}

- **Bit-identical**: FreeSurfer's file, lines and exit status, every one.
- **Rejected by both**: a call that cannot work. FreeSurfer stops with a message, and the port stops with the same.

A case of the clean room's record is a group of command lines and counts as identical only when every line of the group is.

## Every case {#cases}

{{ ev.cases('freesurfer-mris-autodet-gwstats') }}

## Speed {#speed}

Two seconds or three, most of them for reading the two volumes and the surface.

{{ ev.speed('freesurfer-mris-autodet-gwstats') }}

{{ ev.table('freesurfer-mris-autodet-gwstats', 'quiet') }}

## Corrections by default {#corrections}

Both ports correct FreeSurfer's defects by default (`fix`) and say so on standard error; `--upstream-defects reproduce` gives FreeSurfer's behaviour. **None of them changes recon-all's numbers.** Some of them ([the register](repo:docs/findings/upstream-defects.md) has every one):

- an image whose values are all above 10,000, or that holds no number at a vertex, makes FreeSurfer count in memory it does not own (FS-1600). The ports leave those vertices out;
- when the file cannot be written, FreeSurfer still ends as if all went well (FS-1603), so a script goes on without it. The ports end with an error.

## Known limits {#limits}

- Both ports are experimental: long random testing and more heads come in the final validation phase.
- The times in the chart are first estimates, taken on a machine busy with other work; those in the table under it are both programs' on a quiet one.

## History {#history}

- **2026-12-22**: the replica, every option; its first record.
- **2026-12-25**: the clean room, every option.
- **2026-12-27**: this page, with the replica's record made again on every recorded head, a longitudinal series included.
- **2026-12-29**: both programs' times on a quiet machine, on the same numbers of threads.
