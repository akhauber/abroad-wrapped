export function makeSlides(data,c){
 const slides=[];
 const add=(kind,chapter,tone,fields={})=>slides.push({kind,chapter,tone,...fields});
 const chapter=(name,tone,title)=>add('chapter',name,tone,{title});
 add('intro','Introduction','sand');
 chapter('By the numbers','ink','By the numbers.');
 c.stats.forEach((s,i)=>add('stat','By the numbers',i%2?'olive':'sand',s));
 chapter('Superlatives','rust','The superlatives.');
 data.awards.forEach((a,i)=>add('award','Superlatives',i%3===0?'ivory':'sand',a));
 chapter('Favorites','olive','The favorites.');
 data.favorites.forEach(a=>add('favorite','Favorites','sand',a));
 (c.extraResponses||[]).forEach(a=>add('text','Favorites','ivory',a));
 chapter('Top five moments','ink','Five moments.');
 [...c.moments].sort((a,b)=>b.rank-a.rank).forEach(m=>add('moment','Top five moments','sand',m));
 chapter('Camera roll','olive','The camera roll.');
 const photos=c.gallery.length?c.gallery:['','',''];
 for(let i=0;i<photos.length;i+=3)add('gallery','Camera roll','ivory',{photos:photos.slice(i,i+3)});
 chapter('One last thing','ink','One last thing.');
 (c.gratitude.length?c.gratitude:[{text:'Gratitude messages to be added.'}]).forEach(g=>add('text','One last thing','sand',{title:g.name||'Thank you.',...g}));
 add('bookends','One last thing','sand');add('end','One last thing','ink');
 return slides.flatMap((s,i)=>s.kind==='award'?[{...s,id:i,reveal:false},{...s,id:i,reveal:true}]:[{...s,id:i}])
}
