import {useState} from "react";
import {signIn,register,signOut,saveProfile,getSession} from "./client";
export default function Account({onSessionChange}) {
  const [session,setSession]=useState(getSession);
  const [busy,setBusy]=useState(false),[message,setMessage]=useState("");
  async function run(action) {
    if(busy)return; setBusy(true);setMessage("");
    try {await action();} catch(e){setMessage(e.message);} finally {setSession(getSession());onSessionChange?.();setBusy(false);}
  }
  return <section className="section"><h1>Creator account</h1>
    {session ? <>
      <p>Signed in as {session.user.email}</p>
      <form onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);run(async()=>{await saveProfile(f.get("displayName"));setMessage("Profile saved.");});}}>
        <label>Public display name<input name="displayName" required maxLength={80}/></label>
        <button disabled={busy}>Save profile</button>
      </form>
      <button disabled={busy} onClick={()=>run(signOut)}>Sign out</button>
    </> : <form onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);const signup=e.nativeEvent.submitter?.value==="signup";run(async()=>{if(signup){await register(f.get("email"),f.get("password"));setMessage("Check your email to confirm your account, then sign in.");}else await signIn(f.get("email"),f.get("password"));});}}>
      <label>Email<input name="email" type="email" required autoComplete="email"/></label>
      <label>Password<input name="password" type="password" required minLength={8} autoComplete="current-password"/></label>
      <button disabled={busy} value="login">Sign in</button><button disabled={busy} value="signup">Register</button>
    </form>}
    <p role="status">{message}</p><p>Sessions are memory-only in this alpha. Reloading requires sign-in again.</p>
  </section>;
}
