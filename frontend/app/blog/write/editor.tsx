"use client";

import { useEffect, useState, type FormEvent } from "react";

const endpoint = "/api/v1/auth/blog/submissions";
type Submission = {title:string; status:string; submitted_at:number};

export function Editor() {
  const [posts,setPosts] = useState<Submission[]>();
  const [message,setMessage] = useState("Checking membership…");
  const [busy,setBusy] = useState(false);

  useEffect(()=>{
    const controller = new AbortController();
    fetch(endpoint,{cache:"no-store",signal:controller.signal}).then(async response=>{
      if (response.status===403) return setMessage("Your account needs an active publishing membership.");
      if (!response.ok) throw Error();
      const rows = await response.json();
      if (!Array.isArray(rows)) throw Error();
      setPosts(rows);
      setMessage("");
    }).catch(()=>{if (!controller.signal.aborted) setMessage("Submissions are unavailable. Try again later.");});
    return ()=>controller.abort();
  },[]);

  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const title = String(data.get("title")).trim();
    const body = String(data.get("body")).trim();
    if (!title || body.length<20) return setMessage("Enter a title and at least 20 characters of article text.");
    setBusy(true);
    setMessage("Submitting…");
    try {
      const response = await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({title,body})});
      if (response.status===401 || response.status===403) return setMessage("Check your session and membership. Your text is still here.");
      if (response.status!==201) throw Error();
      setPosts(previous=>[{title,status:"pending",submitted_at:Math.floor(Date.now()/1000)},...(previous ?? [])].slice(0,20));
      form.reset();
      setMessage("Submitted for editorial review.");
    } catch { setMessage("Could not confirm submission. Copy your text and check your recent posts before retrying."); }
    finally { setBusy(false); }
  }

  return <>
    {posts && <form className="grid gap-4" onSubmit={submit}>
      <p>Do not include private account information. Your text goes to the editorial team. If approved, your title and article will be public under the byline Community contributor.</p>
      <label>Title<input disabled={busy} required maxLength={160} className="mt-1 block w-full rounded-lg border p-3" name="title"/></label>
      <label>Article<textarea disabled={busy} required minLength={20} maxLength={12000} name="body" rows={12}
        className="mt-1 block w-full rounded-lg border p-3"/></label>
      <button disabled={busy} className="rounded-xl bg-[var(--green)] p-3 text-white">Submit for review</button>
    </form>}
    <p role="status" className="my-3">{message}</p>
    {posts && posts.length>0 && <><h2 className="font-semibold">Recent submissions</h2>
      <ul>{posts.map((post,i)=><li key={i} className="border-t py-3">{post.title} · {post.status} · {new Date(post.submitted_at*1000).toISOString().slice(0,10)}</li>)}</ul></>}
  </>;
}
