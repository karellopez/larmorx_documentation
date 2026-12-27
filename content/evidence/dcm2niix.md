---
title: dcm2niix
kicker: Evidence · dcm2niix
lede: >-
  `dcm2niix` turns the scanner's files into images: DICOM, Philips' PAR/REC and ECAT 7 become
  NIfTI, NRRD, MGH or JNIfTI files with BIDS sidecars and gradient tables. LARMORX's port is a
  replica of dcm2niix v1.0.20241211, the version in FreeSurfer 8.2.0, with every option. In
  `reproduce` it gives the program's files and lines, byte for byte, in every one of its record's
  139 cases; the 49 public validation sets of the program's authors are among them. Its
  default, `fix`, corrects 129 defects, each named when it changes something: slices at a wrong
  place, series that are not converted, times that are lost.
description: >-
  How LARMORX's replica of dcm2niix compares with dcm2niix v1.0.20241211: a phantom's EPI mosaic
  voxel by voxel, a CT phantom under a tilted gantry and a Philips PAR/REC phantom whose right
  answers are known, every header field and sidecar key, what is complete item by item, and every
  case of the record with its verdict.
evidence: true
wide: true
---

<dl class="facts">
<dt>Ports</dt><dd><ul class="ref-ports">
<li class="port port--replica"><span class="port-name">replica</span> <code>larmorx</code> <span class="port-licence">Apache-2.0</span>: translated from dcm2niix v1.0.20241211's source (BSD 3-Clause, with the notices of the pieces inside it: CharLS, OpenJPEG, miniz, cJSON); crate <code>larmorx-dcm2niix</code></li>
</ul></dd>
<dt>Status</dt><dd>replica <span class="status-tag status-tag--plain">experimental</span>, from the next release</dd>
<dt>Records</dt><dd><a href="{{ repo('docs/validation/dcm2niix.md') }}">standard comparison</a> (dcm2niix v1.0.20241211) · <a href="{{ repo('docs/completeness/dcm2niix.md') }}">what is complete</a> · findings <a href="{{ repo('docs/findings/dcm2niix-headers.md') }}">headers</a>, <a href="{{ repo('docs/findings/dcm2niix-series.md') }}">series</a>, <a href="{{ repo('docs/findings/dcm2niix-foreign.md') }}">PAR/REC, ECAT 7 and coded images</a></dd>
<dt>Reference</dt><dd>API page <a href="{{ repo('docs/api/dcm2niix.md') }}">dcm2niix</a> · <a href="{{ repo('docs/dcm2niix.md') }}">the port, piece by piece</a></dd>
</dl>

## What is compared {#what-it-is}

A scanner writes one file for each slice, each volume or each series, in its maker's own way. dcm2niix finds the files that belong together, puts every slice at its place and writes what the files tell of the acquisition into a BIDS sidecar. Most neuroimaging data has passed through it.

The replica runs beside the program on the same folders with the same options, and everything is compared: the exit status, every line printed, every byte of every image, sidecar and gradient table. dcm2niix is built from its own release (GCC 14.3) with the decoders its own releases have, OpenJPEG for JPEG 2000 and CharLS for JPEG-LS. A second run of the program with other memory tells which of its answers hang on memory it never set; only those are left out.

```bash
larmorx dcm2niix -f %p_%s -z y -o nifti dicom
```

```python
import larmorx as lx

for one in lx.dcm2niix("dicom", "nifti", name="%p_%s", compress=True):
    print(one.path, one.sidecar["RepetitionTime"])
```

How to read what follows: [how to read the evidence](/validation/#reading).

### Its port {#ports}

dcm2niix comes under the BSD 3-Clause licence, so the replica is in `larmorx` itself: `pip install larmorx` brings it, on Linux, macOS and Windows, with nothing else to install. A clean room is planned with those of the other programs under such licences ([roadmap](/roadmap/)).

## The verdicts at a glance {#verdicts}

{{ ev.agreement('dcm2niix', 'port') }}

Each case is a public set, or many made folders, with one set of options. The made series are drawn from a seed: scanners of nine makers, with odd, missing and damaged elements. The verdict is that of `reproduce`; what the default changes is shown below.

## A phantom's mosaic, tile by tile {#mosaic}

Where nothing is wrong, nothing differs: neither in `reproduce` nor by default.

{{ ev.example('dcm2niix', 'mosaic') }}

## A deliberate correction: a CT phantom under a tilted gantry {#tilted-ct}

Two of the default's corrections on real files whose right answer the files themselves tell.

{{ ev.example('dcm2niix', 'tilted-ct') }}

## A deliberate correction: Philips PAR/REC slices called by the wrong name {#par-coronal}

{{ ev.example('dcm2niix', 'par-coronal') }}

## Right by the files themselves {#truth}

Being the program's equal says nothing about being right. So the default is also held to the files, with readers that are neither dcm2niix nor LARMORX.

{{ ev.table('dcm2niix', 'truth') }}

## What is complete {#complete}

Every option with each of its values, every code of a file's name, every transfer syntax DICOM lists for images, every form of voxels, version of PAR file and type of ECAT 7 file, and every format it writes has a row of its own in [the table of what is complete](repo:docs/completeness/dcm2niix.md). A syntax the program refuses counts as complete where the replica refuses it with the same words.

{{ ev.table('dcm2niix', 'complete') }}

## Every case {#cases}

Each case of the record, with its verdict and what was counted. Search, filter by category or verdict (or select a segment of the chart above), sort by a column; `#case=<name>` links to one.

{{ ev.cases('dcm2niix') }}

## Speed {#speed}

No benchmark report yet; it will be made on a quiet machine ([next steps](repo:docs/next-steps.md)).

## Corrections by default {#corrections}

By default the replica corrects the program's defects and names each one that changes something; `--upstream-defects reproduce` gives the program's own files ([the register](repo:docs/findings/upstream-defects.md), DCM-01 to DCM-129). The ones met most often:

- **Places**: slices of a tilted gantry (DCM-47, DCM-55), PAR files whose slices are called by another direction's name or hold a part of a stack (DCM-109, DCM-110), a survey of several directions as one image (DCM-111).
- **Series lost**: PAR files with several b-values and dynamic scans (DCM-108), more than 26 images of one name (DCM-124), compressed images that lie in several pieces of their file (DCM-125).
- **Times**: the repetition time of a PAR file's volumes (DCM-104), slice times read from the time of day with too few digits (DCM-78), the frames of an ECAT 7 file (DCM-122).
- **Names**: accents and other letters (DCM-100, DCM-101), names cut after their fifth word in PAR files (DCM-106).

What is questionable but meant so stays, and is written down with its reason: the [findings](repo:docs/findings/dcm2niix-series.md) list these behaviours.

## Random testing {#random-testing}

Random testing draws folders of made series, Philips, ECAT 7 and compressed files among them, and calls of the command, and runs both programs ([how random testing works](repo:docs/validation/difftest.md)). A run of half an hour on 2026-12-25 drew 19,227 cases and found no fault of the replica; in seven the program's own answer hangs on memory it never set, or on the sign of a number that is none. What earlier runs found was mended or registered, and is kept as comparison cases ("random testing's permanent cases" above).

## Known limits {#limits}

`dcm2niibatch`, a second program that reads its jobs from a YAML file, is not ported. High-throughput JPEG 2000, JPEG XL and video in DICOM are refused, as dcm2niix refuses them. Damaged JPEG 2000 files may be read by the replica where OpenJPEG refuses them. `-u`, which asks GitHub for a newer release, answers that LARMORX never asks the internet.

## The data {#data}

The two public series are phantoms from the validation sets of dcm2niix's authors: [dcm_qa](https://github.com/neurolabusc/dcm_qa), copyright 2018 Chris Rorden and Michael Harms, and [dcm_qa_ct](https://github.com/neurolabusc/dcm_qa_ct), copyright 2019 Chris Rorden, both under the [BSD 2-Clause licence](/static/evidence/LICENSE-dcm-qa.txt). The images are shown as the programs converted them, without their edges of air or placed on one grid where the example says so. The third is a formula. No image on this page shows a person.

## History {#history}

- **2026-12-24:** the replica's record made: DICOM files with every option, the formats it writes and the Python function.
- **2026-12-25:** Philips PAR/REC, ECAT 7, JPEG 2000 and JPEG-LS; the table of what is complete; this page.
