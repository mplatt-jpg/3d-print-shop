(async function(){
  function b64ToBytes(s){
    const bin=atob(s); const u=new Uint8Array(bin.length);
    for(let i=0;i<bin.length;i++) u[i]=bin.charCodeAt(i);
    return u;
  }
  try {
    const bytes=b64ToBytes((window.__PF_CHUNKS||[]).join(''));
    const ds=new DecompressionStream('gzip');
    const stream=new Blob([bytes]).stream().pipeThrough(ds);
    const text=await new Response(stream).text();
    (0,eval)(text);
  } catch(e) {
    console.error(e);
    document.body.insertAdjacentHTML('afterbegin','<p style="color:#f87171;padding:1rem">App failed to load.</p>');
  }
})();
