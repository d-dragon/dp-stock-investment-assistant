import './w2.css'
export type W2State='W2c'|'W2d'|'W2e'|'W2f'|'W2g'
const rows=[['vietstock-vcb-export.xlsx','Vietstock','09:42'],['HOSE daily VCB prices.csv','HOSE','09:30'],['VCB foreign flow Q3.pdf','Vietstock','09:30']]
export function W2Shell({state}:{state:W2State}){
 return <div className="w2">
  <header className="w2-z2"><strong>dp Stock Assistant</strong>
   <div className="w2-picker"><label>Symbol <input aria-label="Symbol picker" defaultValue={state==='W2c'?'VC':'VCB · Vietcombank'} /></label>
   {state==='W2c'&&<div className="w2-suggest" role="listbox" aria-label="Symbol suggestions">
     <button role="option" aria-selected="true"><b>VCB</b><span>Vietcombank</span><span>HOSE</span></button>
     <button role="option" aria-selected="false"><b>VCG</b><span>Vinaconex</span><span>HOSE</span></button>
     <button role="option" aria-selected="false"><b>VNINDEX</b><span>Index</span></button></div>}</div>
   <span>Track · Research Sandbox</span><span>Stage · Insights</span><b>Workspace</b><span>Market Watch</span>
   <span style={{marginLeft:'auto'}}>Search ⌘K</span></header>
  <div className="w2-row">
   <aside className="w2-z1" aria-label="Tracks">Tracks<p>A · Research Sandbox</p><p>B · Execution Portfolio</p><p>LIFECYCLE</p><p>1 Insights</p><p>2 Thesis</p><p>3 Decision</p><p>4 Portfolio</p></aside>
   <main className="w2-z3"><div>VCB · HOSE 24.10 +2.77%</div>
    <div className="w2-chart">Docked chart · EOD provenance · Tham chiếu / Trần / Sàn: not available</div>
    <div className="w2-tabs" role="tablist"><button role="tab" aria-selected={state!=='W2g'}>Evidence</button><button role="tab" aria-selected={state==='W2g'}>Insights</button>
    </div><button>+ Add evidence</button><div></div>
    {state==='W2d'&&<p>No evidence yet for VCB · HOSE</p>}
    {(state==='W2e'||state==='W2f')&&<table className="w2-evidence"><tbody>{rows.map(r=><tr key={r[0]}><td>{r[0]}</td><td>{r[1]}</td><td>{r[2]}</td><td>✓</td></tr>)}</tbody></table>}
    {state==='W2g'&&<div className="w2-cards">{[['Price','24.10 +2.77%'],['Liquidity','18.6M'],['Foreign flow','+48.2B VND'],['Room ngoại còn lại','45.28%']].map(k=><div className="w2-kpi" key={k[0]}><div>{k[0]}</div><strong>{k[1]}</strong><p>Source · Observed 22 Dec 2026</p></div>)}</div>}
   </main>
   <aside className="w2-z4">AI companion<p>VCB phiên mẫu đang quanh giá tham chiếu.</p></aside>
  </div>
  {state==='W2e'&&<div className="w2-dialog"><div className="w2-card" role="dialog" aria-label="Add evidence"><h2>Add evidence · VCB · HOSE</h2><p>Manual · File · Link + metadata</p><p>JSON, CSV or XLSX · one file per submission</p><p>vietstock-vcb-export.xlsx · Declared source: User upload</p><p className="w2-warn">One-shot submission — cannot be edited, no resubmit or retry in this flow</p><button>Back</button> <button>Submit evidence</button></div></div>}
  {state==='W2f'&&<div className="w2-dialog"><div className="w2-card" role="dialog" aria-label="Approve source"><h2>Approve source · VCB · HOSE</h2><p>Source outside approved list. This submission only. Validation has not run yet.</p><button>Reject</button> <button>Approve source</button></div></div>}
 </div>}
