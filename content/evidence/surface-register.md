---
title: Surface registration
kicker: Evidence · LARMORX's own
lede: >-
  To compare people's brains on the cortical surface, each person's folds are laid on those of a standard. fMRIPrep
  uses MSM for it, a program whose licence and patents keep it out of LARMORX. `lx.surface.register` is LARMORX's own method in its
  place: it takes one to three seconds a hemisphere instead of half an hour. This page sets it beside MSM and FreeSurfer's
  registration on people who were never used to tune it, with what is better, what is not, and what nobody can say.
description: >-
  LARMORX's own registration of cortical surfaces beside MSM and FreeSurfer's: five people's and fifty people's results on a
  surface to turn, parcels drawn by hand, function during a film, distortion, lesions, memory and time.
evidence: true
surfaces: true
wide: true
---

<dl class="facts">
<dt>Kind</dt><dd>LARMORX's own method (<code>larmorx</code>, Apache-2.0): it copies no program, so nothing here is a port and no result is "the same as the original's"</dd>
<dt>Status</dt><dd><span class="status-tag status-tag--experimental">experimental</span></dd>
<dt>Record</dt><dd><a href="{{ repo('docs/validation/surface-register.md') }}">surface-register</a> · every experiment and the programs that made them: <a href="{{ repo('validation/investigations/surface-registration/README.md') }}">the bench</a></dd>
<dt>Reference</dt><dd>API page <a href="{{ repo('docs/api/surface-register.md') }}">surface-register</a> · <a href="{{ repo('docs/msm-patents.md') }}">why not MSM</a></dd>
</dl>

## What it does {#what-it-is}

FreeSurfer draws each half of a person's cortex on a sphere. The registration moves that sphere over a standard one (fsLR's, which CIFTI files use) until the person's sulci lie on the standard's. Two things are weighed against each other: how well the folds agree, and how much each small piece of cortex is stretched for it.

```bash
larmorx surface register --sphere lh.sphere --map lh.sulc --reference fsLR --out lh.fslr.surf.gii
```

```python
import larmorx as lx

done = lx.surface.register("lh.sphere", "lh.sulc", reference="fsLR", distortion="gentle", n_threads=4)
done.agreement, done.area_mean        # how well the folds agree, how much was stretched
```

It has two settings. **Gentle** stretches about as much as MSM does with fMRIPrep's settings; **moderate**, the default, stretches half as much again and lays the folds closer. The [API page](repo:docs/api/surface-register.md) says when to take which.

## In short {#in-short}

- **Against MSM** (gentle, six people chosen by number): ahead in the parcels drawn by hand, in the folds and in where a point lies in the head, at the same amount of stretching; behind in nothing by more than twice the standard error.
- **Against FreeSurfer's registration** there is no single winner. FreeSurfer is ahead in the parcels drawn by hand and in thickness; LARMORX is ahead in where a point lies in the head and stretches the cortex half as much, or less.
- **Function hardly tells them apart**: the differences are a fifth to a third of what registering at all brings.
- **Around a lesion** LARMORX, given a mask, lays the cortex nearer to its place than MSM in all eight lesions tried (5.0 mm off in the first 10 mm against 6.4 mm), and than FreeSurfer's registration in six of the eight. What FreeSurfer's sphere does to the cortex around a large hole, none of them undoes.

{{ ev.strip('surface-register', 'six') }}

## See it on one person {#adult}

Each panel is the same average surface. What changes is which piece of the person's cortex each registration lays at each place.

{{ ev.surface('surface-register', 'adult') }}

Take *Area changed* to see what the agreement costs: FreeSurfer's registration doubles and halves whole gyri, MSM and *gentle* spread small changes, *moderate* lies between.

## A child {#child}

{{ ev.surface('surface-register', 'child') }}

## Fifty people's parcels, drawn by hand {#parcels}

If two brains are laid on each other rightly, the same parcel lies at the same place in both. A rater drew 31 parcels on each of these people's own surfaces ([Mindboggle-101](https://osf.io/nhtur)); no registration saw them.

{{ ev.surface('surface-register', 'parcels') }}

This judge leans to FreeSurfer: the rater began from FreeSurfer's automatic parcels, and 87 % of the vertices still have them. Where the rater changed the parcel, two people's parcels differ on 12.5 % of the cortex after LARMORX's registration and on 13.1 % after FreeSurfer's; where the rater kept it, on 3.3 % and 1.4 %. So all of FreeSurfer's lead lies where the parcels are its own, and this judge cannot say which of the two is ahead.

## The numbers {#numbers}

{{ ev.table('surface-register', 'six') }}

{{ ev.table('surface-register', 'six-less') }}

{{ ev.table('surface-register', 'fifty') }}

{{ ev.table('surface-register', 'fifty-less') }}

Forty more people (children, people over 60, 1.5 T and 7 T scanners, brain tumours) are in [the record](repo:docs/validation/surface-register.md), with each number's spread. No triangle is turned over in LARMORX's result on any of these people, but for one surface that FreeSurfer left with 146 handles; FreeSurfer and MSM turn a few over in most people.

## Function {#function}

{{ ev.table('surface-register', 'function') }}

## Lesions {#lesions}

A stroke, a tumour or a resection takes folds away, and what is left misleads every registration. With `lx.surface.lesion_weight` (`--lesion` on the command line) a mask drawn on the person's image takes the cortex it touches out of the fit.

{{ ev.surface('surface-register', 'lesion') }}

{{ ev.table('surface-register', 'lesions') }}

{{ ev.surface('surface-register', 'tumour') }}

{{ ev.table('surface-register', 'tumours') }}

## Memory and time {#speed}

{{ ev.table('surface-register', 'cost') }}

LARMORX's result has the same bits for every number of threads. A finer last mesh (`finest=7`) takes twice the time and 330 MB, and changed no number that was measured.

## Random testing {#random-testing}

There is no original to agree with, so random testing checks what must hold for any input: nothing turned over; the same bits on any number of threads; the same place when the sphere arrives turned, when its vertices come in another order, or when the map has another gain and offset; a known answer found again; files and command line equal to the Python function; and thirty-eight kinds of wrong input, each refused in words or warned of. The [record](repo:docs/validation/surface-register.md) has the trial's numbers.

## What is not shown {#limits}

- No hand-drawn parcels exist here that did not begin from FreeSurfer's.
- MSM ran on seventeen of the ninety people, because each run takes half an hour.
- No infant, no animal, and no surface that another program than FreeSurfer drew.
- The method aligns the sulcal depth. Myelin or function as in MSMAll were not tried.
