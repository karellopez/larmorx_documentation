---
title: A session begun from its template
kicker: Evidence · FreeSurfer
lede: >-
  The scripts at the start of recon-all's longitudinal stream: rca-base-init averages a person's sessions into a template, rca-long-tp-init begins each session again from it, longmc brings the session's images into the template's space, and make_upright turns a head straight. The clean rooms (`larmorx`) write FreeSurfer 8.2.0's files, every number.
description: >-
  How LARMORX's clean rooms of FreeSurfer's rca-base-init, rca-long-tp-init, longmc and make_upright compare with FreeSurfer 8.2.0: a recorded session file by file, a head turned upright, every case of the record with its verdict, and times.
evidence: true
wide: true
---

<dl class="facts">
<dt>Port shown</dt><dd><ul class="ref-ports">
<li class="port port--clean-room"><span class="port-name">clean room</span> <code>larmorx</code> <span class="port-licence">Apache-2.0</span>: written from <a href="{{ repo('specs/freesurfer-small-scripts.md') }}">specs/freesurfer-small-scripts.md</a> and runs of FreeSurfer 8.2.0's scripts, which were never opened</li>
</ul></dd>
<dt>Status</dt><dd>clean rooms <span class="status-tag status-tag--experimental">experimental</span></dd>
<dt>Records</dt><dd>standard comparison: <a href="{{ repo('docs/validation/freesurfer-longitudinal-clean-room.md') }}">all four</a> (FreeSurfer 8.2.0)</dd>
<dt>The replicas</dt><dd>in <code>larmorx-freesurfer</code>, under FreeSurfer's licence, with records of their own: <a href="{{ repo('docs/validation/freesurfer-longitudinal.md') }}">all four</a>; not shown on this page</dd>
<dt>Reference</dt><dd>Where they stand in recon-all: <a href="{{ link('/roadmap/freesurfer/') }}">FreeSurfer's roadmap</a></dd>
</dl>

## What is compared {#what-it-is}

A person scanned twice should be compared with themselves, not with the noise of two separate analyses. recon-all's longitudinal stream makes a template from all sessions first, and starts each session again from it.

- **`rca-base-init`** registers the sessions to each other and averages them into the template.
- **`rca-long-tp-init`** begins a session's new analysis: it copies the template's brain, segmentation and surfaces, and calls `longmc`.
- **`longmc`** brings the session's images into the template's space; several runs are averaged on the way.
- **`make_upright`** registers a head to its own mirror image and goes half of the way.

```bash
larmorx --n-threads 4 freesurfer rca-base-init -base <template> -tp <session 1> -tp <session 2>
larmorx --n-threads 4 freesurfer rca-long-tp-init -long <session 1> <template>
```

The programs that these scripts start have records of their own; [the longitudinal steps](/evidence/freesurfer-longitudinal/) shows three of them.

How to read what follows: [how to read the evidence](/validation/#reading).

## A session, file by file {#session}

{{ ev.table('freesurfer-longitudinal-scripts', 'begun') }}

## A head turned upright {#upright}

{{ ev.example('freesurfer-longitudinal-scripts', 'upright-ds000005') }}

## The verdicts at a glance {#verdicts}

{{ ev.agreement('freesurfer-longitudinal-scripts', 'longitudinal-scripts') }}

- **Bit-identical**: FreeSurfer's files, lines and exit status, every one, with `reproduce`; by default the same but for the corrections the script names.

A case is a group of command lines, up to several hundred, or one step of recon-all on one head. It counts as identical only when every line and file of it is.

## Every case {#cases}

{{ ev.cases('freesurfer-longitudinal-scripts', 'longitudinal-scripts') }}

## Speed {#speed}

{{ ev.speed('freesurfer-longitudinal-scripts') }}

## Corrections by default {#corrections}

The clean rooms correct FreeSurfer's defects by default (`fix`) and say so on standard error; `--upstream-defects reproduce` gives FreeSurfer's behaviour. Some of them ([the register](repo:docs/findings/upstream-defects.md) has every one):

- `longmc` averages several runs in the order in which the file system lists them, so the same data can give another result on another disk (FS-2081). The clean room takes them by name;
- `make_upright` says that it is done where one of its programs failed (FS-2082);
- `rca-base-init` takes the template's name only before the sessions' (FS-2080).

## Known limits {#limits}

- The recorded head of this stream, OpenNeuro ds000114, states no licence, so this page shows numbers of it and no image.
- FreeSurfer's `rca-base-init` waits ten seconds after its warning about grids that differ. The clean room goes on at once.
- The clean rooms are experimental: long random testing and more heads come in the final validation phase.

## History {#history}

- **2026-12-28**: the four clean rooms.
- **2026-12-29**: this page.
