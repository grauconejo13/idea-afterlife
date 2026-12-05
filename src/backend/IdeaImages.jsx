import {useEffect,useState} from "react";
import {listImages,uploadImage,removeImage} from "./images";
export default function IdeaImages({idea}){
 const [files,setFiles]=useState([]),[error,setError]=useState(""),[busy,setBusy]=useState(false);
 useEffect(()=>{let active=true;listImages(idea).then(x=>{if(active)setFiles(x);}).catch(e=>{if(active)setError(e.message);});return()=>{active=false;};},[idea.id]);
 async function run(action){if(busy)return;setBusy(true);setError("");try{await action();setFiles(await listImages(idea));}catch(e){setError(e.message);}finally{setBusy(false);}}
 return <section><h3>Private image attachments</h3><p>JPEG, PNG or WebP, up to 5 MB. Images are not visible to public readers in this alpha.</p>
 <label>Add image<input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy||idea.visibility!=="draft"} onChange={e=>{const file=e.target.files?.[0];e.target.value="";if(file)run(()=>uploadImage(idea,file));}}/></label>
 <ul>{files.map(f=><li key={f.name}>{f.name} <button type="button" disabled={busy||idea.visibility!=="draft"} onClick={()=>run(()=>removeImage(idea,f.name))}>Remove</button></li>)}</ul><p role="status">{error}</p></section>;
}
