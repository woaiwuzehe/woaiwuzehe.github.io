import {useEffect, useState} from 'react';
import {ProjectOpening} from './ProjectOpening';
import {CaseComparisons, ResultsTable, TrainingTable, studyAsset, useStudy} from './DesignRepairResults';
import './designrepair.css';

type HistoryRow = {method: string; cases: number; strict_json: number; success?: number; fence_success?: number; final_success?: number};
type HistoryCase = {id: string; label: string; request: string; kind: 'model' | 'reference'; operations: unknown;
  assets: Record<'before_svg' | 'after_svg' | 'before_png' | 'after_png', string>};
type History = {cases: HistoryCase[]; baseline: HistoryRow[]; smoke: HistoryRow[]};
const source = 'https://github.com/woaiwuzehe/designrepair';
const commit = `${source}/blob/15e379c5991a0ad8793a4e5619a2dbfe560706fe`;

function DevelopmentHistory() {
  const [history, setHistory] = useState<History | null>(null);
  const [selected, setSelected] = useState(0);
  const [format, setFormat] = useState<'svg' | 'png'>('png');
  const [error, setError] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    fetch(studyAsset('designrepair-preview.json'), {signal: controller.signal}).then(response => {
      if (!response.ok) throw new Error('History unavailable');
      return response.json() as Promise<History>;
    }).then(setHistory).catch(() => {if (!controller.signal.aborted) setError(true);});
    return () => controller.abort();
  }, []);
  const item = history?.cases[selected];
  return <details className="dr-history"><summary>Development history</summary>
    <p>The 20-case BF16 prompt comparison and the six-case NF4 smoke run used development data. They checked prompting and adapter loading under different conditions from the held-out test.</p>
    {history && item ? <>
      <div className="dr-table-wrap" tabIndex={0} role="region" aria-label="Development results"><table>
        <caption>Early checks on development cases</caption><thead><tr><th scope="col">Run</th><th scope="col">Bare JSON</th><th scope="col">First round passed</th><th scope="col">Up to two rounds</th></tr></thead>
        <tbody>{[...history.baseline.map(row => ({...row, title: `BF16 · ${row.method}`})), ...history.smoke.map(row => ({...row, title: `NF4 smoke · ${row.method}`}))].map(row => <tr key={row.title}><th scope="row">{row.title}</th><td>{row.strict_json}/{row.cases}</td><td>{row.fence_success ?? row.success}/{row.cases}</td><td>{row.final_success === undefined ? '—' : `${row.final_success}/${row.cases}`}</td></tr>)}</tbody>
      </table></div>
      <h3>Four saved development cases</h3>
      <div className="dr-case-controls dr-interactive" role="group" aria-label="Select a development case">{history.cases.map((entry, index) => <button type="button" key={entry.id} className="system-button" aria-pressed={index === selected} onClick={() => setSelected(index)}>{entry.label}</button>)}</div>
      <p className="dr-source">{item.kind === 'reference' ? 'Environment reference solution' : 'Saved Direct smoke adapter output'}</p><p>{item.request}</p>
      <div className="dr-format dr-interactive" role="group" aria-label="Development preview format"><button className="system-button" aria-pressed={format === 'svg'} onClick={() => setFormat('svg')}>SVG</button><button className="system-button" aria-pressed={format === 'png'} onClick={() => setFormat('png')}>Rendered PNG</button></div>
      <div className="dr-previews">{(['before', 'after'] as const).map(side => <figure key={side}><figcaption>{side === 'before' ? 'Before' : 'After'}</figcaption><img src={studyAsset(item.assets[`${side}_${format}`])} width="320" height="240" alt={`${item.label} ${side}`} /></figure>)}</div>
      <details><summary>Development operations</summary><pre>{JSON.stringify(item.operations, null, 2)}</pre></details>
    </> : <p role="status">{error ? 'Development snapshot unavailable.' : 'Loading development history…'}</p>}
  </details>;
}

export function DesignRepair() {
  const {study, error} = useStudy();
  const unavailable = <p role="status">{error ? 'Frozen study data unavailable.' : 'Loading frozen study data…'}</p>;
  return <article className="designrepair">
    <ProjectOpening slug="project-01" heroClass="dr-hero" labelClass="dr-label" subtitleClass="dr-subtitle" subtitle="Training a model to make precise SVG edits.">
      <section className="dr-section dr-overview"><p className="dr-label">01</p><h2 id="dr-overview">Overview</h2>
        <p>I tested whether training on checker feedback and corrections helps a model make precise edits to SVG code.</p>
        <p>An SVG describes shapes in text. In the alignment example below, changing the target rectangle’s <code>y</code> from <code>45</code> to <code>60</code> moves its top edge down to match the reference rectangle’s top edge.</p>
        {study && <p>In this single-seed study on procedurally generated SVG tasks, <strong>Feedback-mixed passed {study.rows['feedback-mixed'].success} of {study.n} edits, compared with {study.rows.direct.success} for Direct</strong>. The complete training runs used nearly the same total number of non-padding tokens.</p>}
      </section>
    </ProjectOpening>
    <section className="dr-section"><p className="dr-label">02</p><h2 id="dr-results">Results</h2>{study ? <ResultsTable data={study} /> : unavailable}</section>
    <section className="dr-section"><p className="dr-label">03</p><h2 id="dr-cases">Case comparisons</h2>{study ? <CaseComparisons cases={study.cases} /> : unavailable}</section>
    <section className="dr-section"><p className="dr-label">04</p><h2 id="dr-training">Training and evaluation</h2>
      <div className="dr-methods dr-pipelines"><div><h3>Training</h3>
        <p><strong>Direct.</strong> {study?.directSources.procedural_direct ?? 'Validated'} successful edit examples.</p>
        <ol className="dr-flow" aria-label="Direct training example"><li>SVG + request</li><li>Validated edit</li></ol>
        <p><strong>Feedback-mixed.</strong> {study ? `${study.mixedSources.procedural_direct} direct edits plus ${study.mixedSources.controlled + study.mixedSources.real_base_model} corrections (${study.mixedSources.controlled} controlled errors and ${study.mixedSources.real_base_model} actual model failures).` : 'Direct edits and correction examples.'}</p>
        <ol className="dr-flow" aria-label="Correction training example"><li>Failed edit + executed state</li><li>Checker feedback</li><li>Validated correction</li></ol>
      </div><div><h3>Held-out test</h3><ol className="dr-flow" aria-label="Single-call test pipeline"><li>SVG code + request</li><li>One JSON response</li><li>Execute</li><li>Score</li></ol>
        <p>The model sees SVG text and outputs structured operations. Renders show the saved execution for people. The formal test ends at scoring.</p>
      </div></div>
      <dl className="dr-setup"><div><dt>Base and adapters</dt><dd>Qwen2.5-Coder-1.5B-Instruct · NF4 QLoRA</dd></div><div><dt>v2 data</dt><dd>1,000 training cases, 80 for checkpoint selection, 120 frozen test cases (119 scored). Case families stay within a split. “Seen” layouts share a recipe with training.</dd></div><div><dt>Test settings</dt><dd>Same Optimized prompt, greedy decoding and one call per case across all three groups.</dd></div></dl>
      {study && <TrainingTable data={study} />}
      <p className="dr-note">Validation first maximized successful edits, then preferred fewer protected-change cases, then the earlier step. The complete runs and the selected checkpoints have separate token counts above.</p>
      <h3>My contribution</h3><p>I built the executable SVG environment and checker, generated and split the data, ran adapter training and evaluated saved outputs under the frozen protocol. I reviewed cases as the author and kept the programmatic evaluator audit separate.</p>
    </section>
    <section className="dr-section"><p className="dr-label">05</p><h2 id="dr-limits">Limits and reproducibility</h2>
      {study && <><h3>Where the scores differed</h3><p>Across paired cases, both adapters passed {study.paired.both_success} and both failed {study.paired.both_failure}. Feedback-mixed alone passed {study.paired.fixed}; Direct alone passed {study.paired.regressed}.</p>
        <p>Feedback-mixed passed {study.tasks['feedback-mixed'].compound.success}/{study.tasks['feedback-mixed'].compound.n} compound edits versus Direct’s {study.tasks.direct.compound.success}/{study.tasks.direct.compound.n}. On unseen edit combinations the scores were {study.strata['feedback-mixed'].unseen_combination.success}/{study.strata['feedback-mixed'].unseen_combination.n} and {study.strata.direct.unseen_combination.success}/{study.strata.direct.unseen_combination.n}. Both passed {study.strata.direct.unseen_layout.success}/{study.strata.direct.unseen_layout.n} on unseen layout recipes. Direct passed {study.tasks.direct.bounds.success}/{study.tasks.direct.bounds.n} canvas-boundary edits and Feedback-mixed passed {study.tasks['feedback-mixed'].bounds.success}/{study.tasks['feedback-mixed'].bounds.n}.</p></>}
      <ul><li>One training seed and a procedural test set with simple SVG primitives and a limited edit grammar.</li><li>The generator and checker share geometry assumptions. The evaluator audit checked representative alternatives and did not exhaust every legal edit.</li><li>The full runs had similar total token counts. Their supervised tokens, sample mix, optimizer steps and selected-checkpoint exposures differed.</li></ul>
      <p>Author review covered the five human checks for the 80 validation and 119 scored test cases. The remaining test case was marked unresolved for screenshot-to-measurement agreement and excluded before inference. The separate evaluator audit found no disagreements in the checks it ran.</p>
      <nav className="dr-resources" aria-label="Research resources"><a href={source}>Code</a><a href={studyAsset('study-report.html')}>Full report</a><a href={`${commit}/results/comparison.json`}>Evaluation data</a><a href={`${commit}#install-and-verify`}>Reproduce</a></nav>
      <DevelopmentHistory />
    </section>
  </article>;
}
