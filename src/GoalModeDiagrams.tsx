const source='https://github.com/woaiwuzehe/goal-mode/blob/f6956db02bf2d83da14a152967bd0d5fb6e219c5/';
function Arrow({label,mobileLabel=label,vertical=false}:{label:string;mobileLabel?:string;vertical?:boolean}){
 return <div className={`gm-connection${vertical?' gm-connection-vertical':''}`}><span className="gm-desktop-flow">{label}</span><span className="gm-mobile-flow">{mobileLabel}</span><svg viewBox="0 0 100 28" aria-hidden="true"><path d="M2 7H96M89 2L96 7 89 12M98 21H4M11 16L4 21 11 26" fill="none" stroke="currentColor" strokeWidth="1.5"/></svg></div>;
}
export function GoalModeArchitecture(){
 return <>
  <div className="gm-architecture" role="group" aria-label="Goal Mode system architecture">
   <div className="gm-arch-cli gm-arch-node"><span className="gm-label">USER / CLI</span><h3>Set and revise a goal</h3><p>Start · pause · edit · resume · clear</p></div>
   <div className="gm-arch-control"><Arrow vertical label="Goal + controls ↓ · status ↑"/></div>
   <div className="gm-arch-tools gm-arch-node"><span className="gm-label">TOOLS EXECUTE</span><h3>Workspace tools</h3><p><code>list · read · search<br/>diff · write · test</code></p></div>
   <div className="gm-arch-dispatch"><Arrow label="Results → · dispatch ←" mobileLabel="Runtime ↔ tools: dispatch / results"/></div>
   <div className="gm-arch-runtime gm-arch-node"><span className="gm-label">RUNTIME AUTHORIZES</span><h3>Session execution loop</h3><p>Goal state · dispatch authority · shared budget</p><div className="gm-completion-gate"><strong>Completion check</strong><p>Current evidence + review citations → continue or complete</p></div></div>
   <div className="gm-arch-request"><Arrow label="Request → · proposal ←" mobileLabel="Runtime ↔ model: request / proposal"/></div>
   <div className="gm-arch-model gm-arch-node"><span className="gm-label">MODEL PROPOSES</span><h3>Configured language model</h3><p>Tool actions and turn-ending requests.</p><p className="gm-meta">Review: same model, fresh read-only context.</p></div>
   <div className="gm-arch-files-edge"><Arrow vertical label="Read / write / run tests" mobileLabel="Tools ↔ files: read / write / test"/></div>
   <div className="gm-arch-ledger-edge"><Arrow vertical label="Record results ↓ · check freshness ↑" mobileLabel="Runtime ↔ ledger: record / validate"/></div>
   <div className="gm-arch-files gm-arch-node"><h3>Project files</h3><p>Actual file changes and a fixed unittest subprocess.</p></div>
   <div className="gm-arch-ledger gm-arch-node"><h3>Evidence ledger</h3><p>Tool results bound to tracked file contents. Failed or stale results cannot verify completion.</p></div>
  </div>
  <ol className="gm-design-notes"><li><strong>Keep authority in the runtime.</strong> Model output proposes an action; the current goal determines whether it may be dispatched. <a href={`${source}src/session.py#L394`} target="_blank" rel="noopener noreferrer">Execution loop ↗</a></li><li><strong>Separate work from its check.</strong> A fresh read-only context examines the diff, but the runtime still validates the cited evidence. <a href={`${source}src/session.py#L355`} target="_blank" rel="noopener noreferrer">Completion rules ↗</a></li><li><strong>Use observable results.</strong> Tools change real files and return results; the ledger binds those results to content, rather than a model's claim. <a href={`${source}src/workspace.py#L91`} target="_blank" rel="noopener noreferrer">Tool implementation ↗</a></li></ol>
 </>;
}
export function GoalModeChecks(){
 return <div className="gm-check-grid">
  <article><h3>Keep working on the revised goal</h3><ol className="gm-state-flow"><li>A model request is running for the old goal.</li><li>The user edits the active goal.</li><li>The old reply returns.</li><li>The runtime rejects further dispatch from that reply.</li><li>The active goal is reassessed after the in-flight boundary.</li></ol><p className="gm-meta">Pause and clear stop later dispatch. They cannot undo a tool already running; paused or completed goals need an explicit resume.</p></article>
  <article><h3>Check the code that exists now</h3><ol className="gm-state-flow"><li>Tests pass for the current files.</li><li>A tracked file changes.</li><li>The earlier pass no longer verifies these contents.</li><li>Run tests on the changed code.</li><li>Review current evidence before accepting completion.</li></ol><p className="gm-meta">This covers tracked contents at checkpoints, not every possible external change. The record below demonstrates a rejection, not an autonomous repair.</p></article>
 </div>;
}
