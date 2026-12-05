import {request,getSession} from "./client";
const fields=["title","summary","category","status","story","stalled","lessons","remains","last_wish","permission","restrictions","attribution","rights_confirmed"];
function payload(values){return Object.fromEntries(fields.filter(k=>Object.hasOwn(values,k)).map(k=>[k,values[k]]));}
function own(){const id=getSession()?.user?.id;if(!id)throw new Error("Sign in first");return id;}
export function listOwn(){return request("/rest/v1/ideas?owner_id=eq."+encodeURIComponent(own())+"&order=updated_at.desc");}
export function listPublished(){return request("/rest/v1/ideas?visibility=eq.published&order=created_at.desc&select=*,creator_profiles(display_name)",{auth:false});}
export async function saveDraft(values,id){
  const path="/rest/v1/ideas"+(id?"?id=eq."+encodeURIComponent(id):"");
  own();const rows=await request(path,{method:id?"PATCH":"POST",body:payload(values),headers:{Prefer:"return=representation"}});
  if(rows?.length!==1)throw new Error("Idea not saved");return rows[0];
}
export async function setVisibility(id,visibility){
  own();if(!["draft","published"].includes(visibility))throw new Error("Invalid visibility");
  const rows=await request("/rest/v1/ideas?id=eq."+encodeURIComponent(id),{method:"PATCH",body:{visibility},headers:{Prefer:"return=representation"}});
  if(rows?.length!==1)throw new Error("Idea not updated");return rows[0];
}
