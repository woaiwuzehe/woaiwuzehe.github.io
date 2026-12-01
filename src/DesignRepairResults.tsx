import {useEffect, useState} from 'react';
import {siteUrl} from './site-paths';

type Group = 'base' | 'direct' | 'feedback-mixed';
type Score = {n: number; success: number; strict: number; cases_with_changes: number};
type Budget = {input: number; supervised: number; total: number; steps: number; selected: number; selectedTokens: number; validation: number};
type Box = [number, number, number, number];
type Figure = {group: 'original' | Exclude<Group, 'base'>; image: string; target: Box; anchor: Box | null; measure: string; success: boolean | null; operations: unknown; checker: unknown};
type Case = {id: string; title: string; request: string; expected: string; explanation: string; originalRequest: string;
  scope: string; target: string; anchor: string | null; crop: Box; figures: Figure[]};
export type Study = {n: number; rows: Record<Group, Score>; baseFences: number; cases: Case[];
  training: Record<Exclude<Group, 'base'>, Budget>; directSources: {procedural_direct: number};
  mixedSources: {procedural_direct: number; controlled: number; real_base_model: number};
  paired: {both_success: number; both_failure: number; fixed: number; regressed: number};
  tasks: Record<Group, Record<string, Score>>; strata: Record<Group, Record<string, Score>>};
export const studyAsset = (path: string) => siteUrl(`/designrepair/${path}`);
export const formatNumber = (number: number) => number.toLocaleString('en-US');
export const groups: Group[] = ['base', 'direct', 'feedback-mixed'];
const names = {base: 'Original NF4', direct: 'Direct SFT', 'feedback-mixed': 'Feedback-mixed SFT', original: 'Original'};

export function useStudy() {
  const [study, setStudy] = useState<Study | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    const request = new AbortController();
    fetch(studyAsset('designrepair-study.json'), {signal: request.signal}).then(response => {
      if (!response.ok) throw new Error('Study data unavailable');
      return response.json() as Promise<Study>;
    }).then(data => {
      if (data.n !== 119 || data.cases.length !== 3 || groups.some(group => data.rows[group].n !== data.n)) throw new Error('Incomplete study data');
      setStudy(data);
    }).catch(() => {if (!request.signal.aborted) setError(true);});
    return () => request.abort();
  }, []);
  return {study, error};
}

export function ResultsTable({data}: {data: Study}) {
  const delta = 100 * (data.rows['feedback-mixed'].success - data.rows.direct.success) / data.n;
  return <>
    <p>All three models received the same {data.n} held-out cases and one call per case. No checker feedback was given during inference. One case was excluded before inference because its screenshot review remained unresolved.</p>
    <div className="dr-table-wrap" tabIndex={0} role="region" aria-label="Frozen test results">
      <table><thead><tr><th scope="col">Model</th><th scope="col">Edits passed</th><th scope="col">Cases with protected changes</th><th scope="col">Valid bare JSON</th></tr></thead>
        <tbody>{groups.map(group => {
          const row = data.rows[group];
          return <tr key={group}><th scope="row">{names[group]}</th><td>{row.success}/{row.n} ({(100 * row.success / row.n).toFixed(1)}%)</td><td>{row.cases_with_changes}/{row.n}</td><td>{row.strict}/{row.n}</td></tr>;
        })}</tbody>
      </table>
    </div>
    <p>Feedback-mixed passed <strong>{delta.toFixed(1)} percentage points</strong> more cases than Direct. Both adapters had zero cases with observed changes to protected attributes. This metric counts an executed change to any attribute the request required keeping fixed.</p>
    <p className="dr-note">Task success requires the executed edit to satisfy the request and checker. That score can extract JSON from one lowercase <code>json</code> fence wrapping the entire response. The original NF4 used that fence in {data.baseFences}/{data.n} replies. {data.rows.base.success} passed after extraction, and zero met the separate bare-JSON requirement, which checks the operation schema without removing a wrapper.</p>
  </>;
}

function Outline({box, type}: {box: Box; type: 'target' | 'anchor'}) {
  return <rect x={box[0]} y={box[1]} width={box[2] - box[0]} height={box[3] - box[1]} className={`dr-outline dr-outline-${type}`} vectorEffect="non-scaling-stroke" />;
}

export function CaseComparisons({cases}: {cases: Case[]}) {
  const [selected, setSelected] = useState(0);
  const [panel, setPanel] = useState(0);
  const [full, setFull] = useState(false);
  const item = cases[selected];
  const view = full ? [0, 0, 320, 240] : item.crop;
  return <>
    <p>I reviewed the paired outcomes and picked three saved edits with visible, measurable differences: one mixed-only success, one Direct-only success and one shared failure. The controls browse stored outputs.</p>
    <div className="dr-case-controls dr-interactive" role="group" aria-label="Select a test case">{cases.map((entry, index) => <button type="button" className="system-button" key={entry.id} aria-pressed={index === selected} onClick={() => {setSelected(index); setPanel(0);}}>{entry.title}</button>)}</div>
    <div className="dr-comparison" key={item.id}>
      <header><h3>{item.title}</h3><p>{item.request}</p></header>
      <div className="dr-comparison-controls dr-interactive">
        <div className="dr-mobile-panels" role="group" aria-label="Choose a comparison panel">{item.figures.map((figure, index) => <button type="button" key={figure.group} className="system-button" aria-pressed={panel === index} onClick={() => setPanel(index)}>{names[figure.group]}</button>)}</div>
        <button type="button" className="system-button" aria-pressed={full} onClick={() => setFull(!full)}>{full ? 'Focus on edit' : 'Show full canvas'}</button>
      </div>
      <p className="dr-note dr-overlay-key"><span className="dr-key-target">Target</span>{item.anchor && <span className="dr-key-anchor">Anchor</span>}<span>Display outlines</span></p>
      <div className="dr-comparison-grid">{item.figures.map((figure, index) => <figure key={figure.group} data-active={index === panel}>
        <figcaption>{names[figure.group]}{figure.success !== null && <span>{figure.success ? 'Passed' : 'Failed'}</span>}</figcaption>
        <svg role="img" aria-label={`${names[figure.group]}. ${figure.measure}`} viewBox={view.join(' ')}>
          <image href={studyAsset(figure.image)} width="320" height="240" />
          <Outline box={figure.target} type="target" />{figure.anchor && <Outline box={figure.anchor} type="anchor" />}
        </svg>
        <p className="dr-note dr-measure">{figure.measure}</p>
      </figure>)}</div>
      <p className="dr-case-explanation">{item.explanation}</p><p className="dr-note">{item.expected}</p>
      <details><summary>Case ID, operations and checker details</summary><p><code>{item.id}</code> · {item.scope.replaceAll('_', ' ')}</p><p>{item.originalRequest}</p><p>Target <code>{item.target}</code>{item.anchor && <> · anchor <code>{item.anchor}</code></>}</p>
        {item.figures.filter(figure => figure.group !== 'original').map(figure => <div key={figure.group}><h4>{names[figure.group]}</h4><pre>{JSON.stringify({operations: figure.operations, checker: figure.checker}, null, 2)}</pre></div>)}
      </details>
    </div>
  </>;
}

export function TrainingTable({data}: {data: Study}) {
  return <div className="dr-table-wrap" tabIndex={0} role="region" aria-label="Training budget and checkpoint selection">
    <table><thead><tr><th scope="col">Run or checkpoint</th><th scope="col">Direct SFT</th><th scope="col">Feedback-mixed SFT</th></tr></thead>
      <tbody>{([
        ['Input tokens', 'input'], ['Supervised tokens', 'supervised'], ['Total non-padding tokens', 'total'], ['Optimizer steps', 'steps'],
        ['Selected checkpoint step', 'selected'], ['Tokens at selected checkpoint', 'selectedTokens'], ['Validation edits passed', 'validation'],
      ] as [string, keyof Budget][]).map(([label, key]) => <tr key={key}><th scope="row">{label}</th>{(['direct', 'feedback-mixed'] as const).map(group => <td key={group}>{formatNumber(data.training[group][key])}{key === 'validation' ? '/80' : ''}</td>)}</tr>)}</tbody>
    </table>
  </div>;
}
