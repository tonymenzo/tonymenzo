---
layout: default
parent: Code
title: Archaeology
nav_order: 1
---
# **Archaeology**
{: .fw-700}

A layer-by-layer history of the repositories on my [Code]({{ '/docs/code' | relative_url }}) page. Each band is the code from one release, which thins as later work replaces it. Plots are generated with [trowel](https://github.com/tonymenzo/trowel).

<div class="strata-bar">
  <div class="strata-key"><span><i class="me"></i>Me</span><span><i class="others"></i>Collaborators</span></div>
</div>

## **Agentic Infrastructure**
{: .fw-700 .section-heading}

<div id="strata-ai"></div>

## **Phenomenology & Machine Learning**
{: .fw-700 .section-heading}

<div id="strata-pml"></div>

## **Tutorials**
{: .fw-700 .section-heading}

<div id="strata-tut"></div>

<link href="https://fonts.googleapis.com/css2?family=Orbitron:wght@900&display=swap" rel="stylesheet">
<style>
  .strata-bar { display: flex; justify-content: center; align-items: center; gap: 2rem; flex-wrap: wrap; margin: 1rem 0 .5rem; }
  .strata-key { display: flex; gap: 1.25rem; font-size: .85rem; }
  .strata-key span { display: inline-flex; align-items: center; gap: .45rem; }
  .strata-key i { width: 11px; height: 11px; display: inline-block; }
  .strata-key i.me { background: #000; }
  .strata-key i.others { background: #a3acb1; }

  .section-heading { border: 1px solid black; padding: 0.4em 0.75em; display: block; text-align: center; }
  .main-content .section-heading { margin: 2.5rem 0 1.5rem; }
  .strata-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(320px, 100%), 1fr)); gap: 1.5rem 2rem; }
  .strata-repo { display: flex; flex-direction: column; min-width: 0; }
  .strata-repo > div:last-child { margin-top: auto; }
  .strata-head { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: .35rem; }
  .strata-name { font-family: "Orbitron", sans-serif; font-weight: 900; font-size: .95rem; }
  .strata-name a { color: inherit; text-decoration: none; }
  .strata-name a:hover { text-decoration: underline; }
  .strata-span { font-size: .8rem; color: #5c6b73; white-space: nowrap; }
  .strata-desc { font-size: .8rem; color: #5c6b73; margin: -.25rem 0 .4rem; }
  .strata-repo svg { display: block; }
  .strata-repo svg text { font-size: 11px; fill: #5c6b73; font-variant-numeric: tabular-nums; }
  .strata-repo svg text.gl { fill: #111; }
  .strata-tip { position: fixed; pointer-events: none; background: #fff; border: 1px solid #000; padding: .4rem .55rem;
    font-size: .8rem; line-height: 1.4; max-width: 300px; z-index: 100; font-variant-numeric: tabular-nums; }
  .strata-tip .m { color: #5c6b73; }
</style>

<script src="{{ '/assets/js/strata.js' | relative_url }}"></script>
<script>
  const AI = 'strata-ai', PML = 'strata-pml', TUT = 'strata-tut';
  Strata.mount({
    src: "{{ '/assets/archaeology/strata.json' | relative_url }}",
    repos: {
      'heptapod':        {into: AI, title: 'HEPTAPOD', desc: 'HEP Toolkit for Agentic Planning, Orchestration, and Deployment'},
      'phenomaton':      {into: AI, title: 'Phenomaton', desc: 'Engine for Autonomous Particle Phenomenology'},
      'hylo':            {into: AI, title: 'hylo', desc: 'Agentic Functional Programming'},
      'tooltrace':       {into: AI, title: 'tooltrace', desc: 'Provenance Traces of Agent Runs'},
      'toolbench':       {into: AI, title: 'toolbench', desc: 'Benchmarking Agentic Tools and Harnesses'},
      'hepbench':        {into: AI, title: 'HEPBench', desc: 'Agentic Benchmarks for High Energy Physics'},
      'toolbase':        {into: AI, title: 'toolbase', desc: 'Package Manager for Agent Toolkits'},
      'orchestral-core': {into: AI, title: 'Orchestral', view: 'month', url: 'https://github.com/orchestralAI/orchestral-ai', desc: 'Provider-Agnostic Agent Harness'},
      'mlhad':           {into: PML, title: 'MLHAD', desc: 'Machine Learning for Hadronization'},
      'RSA':             {into: PML, title: 'RSA', desc: 'Rejection Sampling with Autodifferentiation'},
      'emd4cpv':         {into: PML, title: 'EMD4CPV', desc: "Earth Mover's Distance for CP Violation"},
      'MuonConverter':   {into: PML, desc: 'EFT tower for \u03bc \u2192 e conversion'},
      'mcgen-tutorials': {into: TUT, title: 'MCgen', desc: 'Monte Carlo Event Generation Tutorials'}
    }
  });
</script>
