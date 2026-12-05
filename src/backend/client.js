// Native fetch adapter; no privileged keys or external runtime dependency.
const url = (import.meta.env.VITE_SUPABASE_URL || "").replace(/\/$/, "");
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || "";
export const configured = Boolean(url && key);
let session = null;
export function setSession(value) { session = value; }
export function getSession() { return session; }
export async function request(path, {method="GET", body, headers={}, auth=true}={}) {
  if (!configured) throw new Error("Backend is not configured");
  const response = await fetch(url + path, {method, headers: {
    apikey:key, Authorization:"Bearer " + (auth && session?.access_token || key),
    ...(body === undefined || body instanceof Blob ? {} : {"Content-Type":"application/json"}),
    ...headers
  }, body:body === undefined ? undefined : body instanceof Blob ? body : JSON.stringify(body)});
  if (!response.ok) throw new Error("Request failed (" + response.status + ")");
  const content = await response.text();
  return content ? JSON.parse(content) : null;
}
export async function signIn(email,password) {
  const result = await request("/auth/v1/token?grant_type=password",{method:"POST",body:{email,password},auth:false});
  setSession(result); return result;
}
export async function register(email,password) {
  // Require email confirmation; do not auto-store signup response.
  await request("/auth/v1/signup",{method:"POST",body:{email,password},auth:false});
}
export async function signOut() {
  try { if(session) await request("/auth/v1/logout",{method:"POST"}); }
  finally { setSession(null); }
}
export async function saveProfile(displayName) {
  const id = session?.user?.id;
  if(!id) throw new Error("Sign in first");
  return request("/rest/v1/creator_profiles?on_conflict=id",{method:"POST",headers:{Prefer:"resolution=merge-duplicates,return=minimal"},body:{id,display_name:displayName.trim()}});
}
