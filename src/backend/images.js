import {request,getSession} from "./client";
const types={"image/jpeg":"jpg","image/png":"png","image/webp":"webp"};
function prefix(idea){const owner=getSession()?.user?.id;if(!owner||idea.owner_id!==owner||!idea.id)throw new Error("Save your own draft first");return owner+"/"+idea.id;}
export async function listImages(idea){return request("/storage/v1/object/list/idea-images",{method:"POST",body:{prefix:prefix(idea)+"/",limit:100,offset:0}});}
export async function uploadImage(idea,file){
 if(idea.visibility!=="draft")throw new Error("Unpublish before changing images");
 if(!types[file.type]||file.size===0||file.size>5242880)throw new Error("Choose a JPEG, PNG or WebP up to 5 MB");
 const name=crypto.randomUUID()+"."+types[file.type];
 await request("/storage/v1/object/idea-images/"+prefix(idea)+"/"+name,{method:"POST",body:file,headers:{"Content-Type":file.type,"x-upsert":"false"}});
 return name;
}
export async function removeImage(idea,name){
 if(idea.visibility!=="draft")throw new Error("Unpublish before changing images");
 if(!/^[a-f0-9-]{36}\.(jpg|png|webp)$/.test(name))throw new Error("Invalid image name");
 return request("/storage/v1/object/idea-images",{method:"DELETE",body:{prefixes:[prefix(idea)+"/"+name]}});
}
