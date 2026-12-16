// Submit drafts only after the author gives consent. The personal Telegram link stays in this tab.
function createWorkshopSubmission({instance,cleanup,announce}) {
  const {t} = atlasLanguage;
  const service="https://agep-consultations.agep.workers.dev/workshop/";
  const sitekey="0x4AAAAAAGtZBM_BVNguwbRp";
  let widget,proof="",closed=false,epoch=0,timeout;
  const label=document.createElement("small");
  const retry=document.createElement("button");
  const box=document.createElement("div");
  instance.className="cm-challenge";
  label.setAttribute("role","status");
  retry.type="button";retry.textContent=t("Повторить проверку");
  retry.className="cm-link";
  retry.onclick=refresh;
  instance.append(label,box,retry);

  function prepare(){
    if(window.turnstile)return Promise.resolve();
    if(!window.atlasChallenge)window.atlasChallenge=new Promise((resolve,reject)=>{
      const tag=document.createElement("script");
      tag.src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      tag.async=true;
      tag.onload=()=>window.turnstile?resolve():reject();
      tag.onerror=()=>{tag.remove();reject();};
      document.head.append(tag);
    }).catch(()=>{window.atlasChallenge=null;throw Error("turnstile");});
    return window.atlasChallenge;
  }
  function release(){
    clearTimeout(timeout);
    if(widget!==undefined)window.turnstile.remove(widget);
    widget=undefined;
    proof="";
  }
  async function refresh(){
    if(closed)return;
    const ticket=++epoch;
    release();
    label.textContent=t("Проверка перед отправкой…");
    retry.hidden=true;
    const failed=()=>{
      if(closed||ticket!==epoch)return;
      clearTimeout(timeout);proof="";
      label.textContent=t("Проверка не завершилась.");
      retry.hidden=false;
    };
    timeout=setTimeout(failed,35000);
    try{
      await prepare();
      if(closed||ticket!==epoch)return;
      widget=turnstile.render(box,{sitekey,action:"atlas_workshop",language:atlasLanguage.lang,theme:"dark",
        size:instance.clientWidth<305?"compact":"flexible",appearance:"interaction-only",
        "response-field":false,retry:"never","before-interactive-callback":()=>{
          if(closed||ticket!==epoch)return;
          clearTimeout(timeout);box.scrollIntoView({block:"nearest"});
        },
        callback:value=>{
          if(ticket!==epoch||closed)return;
          clearTimeout(timeout);proof=value;label.textContent="";retry.hidden=true;
        },
        "expired-callback":()=>{if(ticket===epoch)refresh();},
        "timeout-callback":failed,"error-callback":()=>{failed();return true;}
      });
    }catch{failed();}
  }
  cleanup.push(()=>{closed=true;epoch++;release();});
  refresh();

  async function post(path,data,bin=false){
    const r=await fetch(service+path,{method:"POST",redirect:"error",credentials:"omit",cache:"no-store",
      signal:AbortSignal.timeout(30000),headers:{"Content-Type":bin?"application/octet-stream":"application/json"},
      body:bin?data:JSON.stringify(data)});
    if(!r.ok)throw Error(String(r.status));
    const result=await r.json();
    if(result.ok!==true)throw Error("server");
    return result;
  }
  return {
    ready:()=>Boolean(proof),
    async send(d){
      const challenge=proof; proof="";
      try{
        const {kind,target,related,text,author,consent,files}=d;
        const payload={kind,target,related,text,author,consent,files:[]};
        if(kind==="new"){
          for(const k of ["when","online","where","coords","people","before","after","title"])payload[k]=d[k];
          payload.when=String(d.when||"");
        }
        for(const f of files){
          announce(t("Готовлю вложения…"));
          const bytes=await crypto.subtle.digest("SHA-256",await f.arrayBuffer());
          const sha256=Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,"0")).join("");
          payload.files.push({name:f.name,type:f.type,size:f.size,sha256});
        }
        const version=JSON.stringify(payload);
        if(draftIds.get(d.key)?.version!==version)draftIds.set(d.key,{
          version,id:crypto.randomUUID(),
          claim:Array.from(crypto.getRandomValues(new Uint8Array(24)),x=>x.toString(16).padStart(2,"0")).join("")
        });
        const {id,claim}=draftIds.get(d.key);
        announce(t("Готовлю предложение…"));
        let ack=await post("submit",{id,claim,proposal:payload,challenge});
        if(!ack.ready){
          const size=files.reduce((n,f)=>n+f.size,0);
          let sent=0;
          for(let i=0;i<files.length;i++){
            const f=files[i];
            for(let offset=0;offset<f.size;offset+=262144){
              const blob=f.slice(offset,offset+262144);
              await post("upload/"+id+"/"+i+"/"+offset/262144,blob,true);
              sent+=blob.size;
              announce(t("Вложения · ")+Math.round(sent*100/size)+"%");
            }
          }
          ack=await post("complete/"+id,{claim});
        }
        if(ack.ready!==true)throw Error("server");
        draftIds.delete(d.key);
        return {id,confirmed:ack.confirmed,expires:ack.expires,
          url:"https://t.me/agep_bot?start=ag_"+claim,
          check:()=>post("confirmation/"+id,{claim})};
      }catch(e){
        if(e.message==="410")draftIds.delete(d.key);
        refresh();
        throw e;
      }
    }
  };
}
const draftIds=new WeakMap();
