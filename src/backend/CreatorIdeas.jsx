import IdeaImages from "./IdeaImages";
import {useEffect,useState} from "react";
import {listOwn,saveDraft,setVisibility,listPublished} from "./ideas";
import {categories,permissionModes} from "../data/sampleIdeas";
const empty={title:"",summary:"",category:"",status:"",story:"",stalled:"",lessons:"",remains:"",last_wish:"",permission:"",restrictions:"",attribution:"",rights_confirmed:false};
export function CreatorIdeas(){
 const [rows,setRows]=useState([]),[draft,setDraft]=useState(empty),[busy,setBusy]=useState(false),[message,setMessage]=useState("");
 useEffect(()=>{let active=true;listOwn().then(x=>{if(active)setRows(x);}).catch(e=>{if(active)setMessage(e.message);});return()=>{active=false;};},[]);
 function field(k,v){setDraft(d=>({...d,[k]:v}));}
 async function run(action){if(busy)return;setBusy(true);setMessage("");try{const row=await action();setDraft(row);setRows(old=>[row,...old.filter(x=>x.id!==row.id)]);setMessage("Saved.");}catch(e){setMessage(e.message);}finally{setBusy(false);}}
 return <section className="section"><h2>Your ideas</h2><button disabled={busy} onClick={()=>setDraft(empty)}>New draft</button><ul>{rows.map(row=><li key={row.id}><button disabled={busy} onClick={()=>setDraft(row)}>{row.title||"Untitled"} ({row.visibility})</button></li>)}</ul>
 <form onSubmit={e=>{e.preventDefault();run(()=>saveDraft({...draft,category:draft.category||null,status:draft.status||null,permission:draft.permission||null},draft.id));}}>
 <fieldset disabled={busy}><legend>{draft.visibility==="published"?"Edit published idea":"Edit private draft"}</legend>
 {["title","summary","story","stalled","lessons","remains","last_wish","restrictions","attribution"].map(k=><label key={k}>{k.replaceAll("_"," ")}<textarea value={draft[k]||""} onChange={e=>field(k,e.target.value)}/></label>)}
 {[["category",categories.slice(1)],["status",["Unrealized","Paused","Abandoned","Almost made","Prototype failed"]],["permission",permissionModes]].map(([k,options])=><label key={k}>{k}<select value={draft[k]||""} onChange={e=>field(k,e.target.value)}><option value="">Choose one</option>{options.map(o=><option key={o}>{o}</option>)}</select></label>)}
 <label><input type="checkbox" checked={draft.rights_confirmed} onChange={e=>field("rights_confirmed",e.target.checked)}/>I have rights to share this material.</label>
 <button>Save changes</button>
 </fieldset></form>
 {draft.id&&<button disabled={busy} onClick={()=>run(async()=>{if(draft.visibility==="published")return setVisibility(draft.id,"draft");const saved=await saveDraft(draft,draft.id);return setVisibility(saved.id,"published");})}>{draft.visibility==="published"?"Unpublish":"Publish this idea publicly"}</button>}
 {draft.id&&<IdeaImages key={draft.id} idea={draft}/>}<p role="status">{message}</p></section>;
}
export function PublishedIdeas({revision}){
 const [rows,setRows]=useState([]),[error,setError]=useState("");
 useEffect(()=>{let active=true;listPublished().then(x=>{if(active){setRows(x);setError("");}}).catch(e=>{if(active)setError(e.message);});return()=>{active=false;};},[revision]);
 return <section className="section"><h2>Live published ideas</h2>{error&&<p role="alert">{error}</p>}{rows.map(row=><article key={row.id}><h3>{row.title}</h3><p>{row.summary}</p><p>{row.creator_profiles?.display_name} · {row.permission}</p><details><summary>Read story</summary><p>{row.story}</p><p>{row.stalled}</p><p>{row.lessons}</p><p>{row.last_wish}</p><p>{row.remains}</p><p>{row.restrictions}</p><p>{row.attribution}</p></details></article>)}</section>;
}
