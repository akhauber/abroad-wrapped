const base=import.meta.env.BASE_URL;
export const asset=p=>p?base+p.replace(/^\//,''):'';
export async function preload(content,onProgress){
 const images=[...(content.favoritePhotos||[]).map(p=>p.photo),...Object.values(content.portraits||{}),...content.moments.flatMap(m=>[m.photo,...(m.photos||[])]),...(content.gratitude||[]).map(g=>g.photo),...(content.extraResponses||[]).map(g=>g.photo)];
 const paths=[...new Set([...images,...Object.values(content.music||{})].filter(Boolean))];
 const urls=new Map(),failed=[];let done=0;
 for(let i=0;i<paths.length;i+=4){
  await Promise.all(paths.slice(i,i+4).map(async p=>{
   try{
    if(/^(https?:|data:|\/\/)/i.test(p))throw Error('Use local assets');
    const res=await fetch(asset(p),{signal:AbortSignal.timeout(20000)});
    if(!res.ok)throw Error('Not found');
    const blob=await res.blob();
    if(blob.size>60_000_000)throw Error('File too large');
    if(images.includes(p)&&!blob.type.startsWith('image/'))throw Error('Invalid image');
    if(!images.includes(p)&&!blob.type.startsWith('audio/')&&!/\.(mp3|wav|ogg|m4a|aac|flac)$/i.test(p))throw Error('Invalid audio');
    urls.set(p,URL.createObjectURL(blob));
   }catch{failed.push(p)}finally{onProgress?.(++done,paths.length)}
  }));
 }
 return {urls,failed,total:paths.length};
}
