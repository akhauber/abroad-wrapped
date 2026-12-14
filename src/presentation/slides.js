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
 chapter('Top 5 moments','ink','Top 5 moments');
 [...c.moments].sort((a,b)=>b.rank-a.rank).forEach(m=>add('moment','Top 5 moments','sand',m));
 if(c.otherMoments?.length)add('otherMoments','Top 5 moments','ivory',{title:'And everything in between.',notes:c.otherMoments});
 chapter('Favorite photos','olive','Our favorite photos.');
 const favoritePhotos=c.favoritePhotos||[];
 for(let i=0;i<favoritePhotos.length;i+=3)add('favoritePhotos','Favorite photos','sand',{title:'Favorite photos '+(Math.floor(i/3)+1),photos:favoritePhotos.slice(i,i+3)});
 chapter('One last thing','ink','One last thing.');
 const notes=data.gratitude?.length?data.gratitude:(c.gratitude||[]).map(g=>g.text).filter(Boolean);
 add('gratitude','One last thing','sand',{title:'A little gratitude.',notes});
 add('end','One last thing','ink');
 return slides.flatMap((s,i)=>s.kind==='award'?[{...s,id:i,reveal:false},{...s,id:i,reveal:true}]:[{...s,id:i}])
}
