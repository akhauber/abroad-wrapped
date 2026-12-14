import React,{useEffect,useLayoutEffect,useMemo,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import '@fontsource-variable/dm-sans';
import data from './data/results.json';
import content from './data/content.json';
import PieChart from './components/PieChart';
import Photo from './components/Photo';
import Gratitude from './components/Gratitude';
import {makeSlides} from './presentation/slides';
import {preload} from './presentation/assets';
import {asset} from './presentation/assets';
import {enter} from './animations';
import './style.css';
const palette=['#253d48','#a14d32','#838b68','#76634f','#22241f','#c18b81','#647e88','#a6a080','#635a72','#d0a570','#b7a58b'];
const colors={...Object.fromEntries(content.people.map((p,i)=>[p,palette[i%palette.length]])), 'Aidan & Spirit':'#253d48','Benson & Matt':'#838b68','Benson & Katherine':'#a14d32'};
const frames=makeSlides(data,content);
const fingerprint=JSON.stringify([data,content]);
let hash=0;for(let i=0;i<fingerprint.length;i++)hash=(Math.imul(31,hash)+fingerprint.charCodeAt(i))|0;
const storageKey='wrapped:'+hash;
function getSaved(){try{const n=Number(localStorage.getItem(storageKey));return Number.isInteger(n)&&n>=0&&n<frames.length?n:0}catch{return 0}}
const fullscreen=()=>{try{const action=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();action?.catch(()=>{})}catch{}};
function App(){
 const [assets,setAssets]=useState(null),[progress,setProgress]=useState([0,0]),[index,setIndex]=useState(0),[saved,setSaved]=useState(getSaved),[muted,setMuted]=useState(false),[nav,setNav]=useState(false),[replay,setReplay]=useState(0),[audioAvailable,setAudioAvailable]=useState(false);
 const stage=useRef(null),audio=useRef(null),navRef=useRef(null),tap=useRef(null);
 const s=frames[index],url=p=>p?(assets?.urls.get(p)||asset(p)):'';
 const go=n=>setIndex(Math.max(0,Math.min(frames.length-1,n)));
 const tapStart=e=>{tap.current=null;if(nav||e.pointerType!=='touch'||!e.isPrimary||e.target.closest?.('button,input,a,textarea,select,[tabindex],.chart,.legend,.notes-grid,.story-panel,.text-layout,.favorite-list'))return;tap.current={x:e.clientX,y:e.clientY,id:e.pointerId}};
 const tapEnd=e=>{const t=tap.current;tap.current=null;if(!t||t.id!==e.pointerId||nav||Math.abs(e.clientX-t.x)>12||Math.abs(e.clientY-t.y)>12)return;if(window.getSelection()?.toString())return;const bounds=e.currentTarget.getBoundingClientRect();go(index+(e.clientX<bounds.left+bounds.width/2?-1:1))};
 useEffect(()=>{let mounted=true;preload(content,(a,b)=>{if(mounted)setProgress([a,b])}).then(result=>{if(mounted)setAssets(result)});return()=>{mounted=false;audio.current?.pause()}},[]);
 const soundtrack=content.music[s.chapter]||content.music.default;
 const playAudio=()=>{const player=audio.current;if(!player||!soundtrack)return;player.muted=false;player.volume=.55;player.play().then(()=>{setAudioAvailable(true);setMuted(false)}).catch(()=>setAudioAvailable(false))};
 useEffect(()=>{
  const unlock=()=>{if(audio.current?.paused)playAudio()};
  window.addEventListener('pointerdown',unlock,{once:true});window.addEventListener('keydown',unlock,{once:true});
  return()=>{window.removeEventListener('pointerdown',unlock);window.removeEventListener('keydown',unlock)};
 },[]);
 const toggleAudio=()=>{if(!audioAvailable||audio.current?.paused){playAudio();return}setMuted(v=>!v)};
 useEffect(()=>{try{localStorage.setItem(storageKey,String(index))}catch{}setSaved(index)},[index]);
 useEffect(()=>{if(audio.current)audio.current.muted=muted},[muted]);
 useEffect(()=>{if(nav)navRef.current?.focus()},[nav]);
 useEffect(()=>{
  const handler=e=>{
   if(e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;
   if(e.key==='Escape'){setNav(false);return}
   if(nav)return;
   if(e.target instanceof HTMLElement&&(e.target.matches('input,textarea,select,[contenteditable=true]')))return;
   if(['Space','ArrowRight','ArrowLeft'].includes(e.code)){e.preventDefault();if(e.target instanceof HTMLElement&&e.target.matches('button'))e.target.blur();go(index+(e.code==='ArrowLeft'?-1:1));return}
   if(e.key.toLowerCase()==='f')fullscreen();if(e.key.toLowerCase()==='m'){e.preventDefault();toggleAudio()};
   if(e.key.toLowerCase()==='g'){e.preventDefault();setNav(true)}
   if(e.key.toLowerCase()==='r')setReplay(v=>v+1);
  };
  window.addEventListener('keydown',handler);return()=>window.removeEventListener('keydown',handler)
 },[index,nav,audioAvailable]);
 useLayoutEffect(()=>enter(stage.current,s.kind),[index,replay]);
 const wins=s.votes?.filter(v=>v.count>0&&v.count===s.votes[0]?.count)||[];
 const distinct=frames.filter(f=>!f.reveal).length;
 return <main className={'stage '+s.tone}>
 {soundtrack&&<audio ref={audio} src={asset(soundtrack)} preload="auto" loop onError={()=>setAudioAvailable(false)} onPlaying={()=>setAudioAvailable(true)}/>}
 <header><span>ABROAD WRAPPED / 2026</span><span>{s.chapter.toUpperCase()}</span></header>
 <section key={index+':'+replay} ref={stage} onPointerDown={tapStart} onPointerUp={tapEnd} onPointerCancel={()=>{tap.current=null}} className={'slide '+s.kind+(s.reveal?' revealed':'')}>
 {s.kind==='intro'&&<><p data-enter className="eyebrow">London / Autumn 2026</p><h1 data-enter className="hero">Abroad<br/>Wrapped<span>.</span></h1><div className="intro-bottom" data-enter><strong>2026</strong><p>{content.opening}</p></div></>}
 {s.kind==='chapter'&&<h1 data-enter className="hero">{s.title}</h1>}
 {s.kind==='stat'&&<><p data-enter className="eyebrow">Abroad by the numbers</p><div data-enter className="number">{s.value??'—'}</div><h2 data-enter>{s.label}.</h2>{s.note&&<p data-enter className="quiet" style={{fontSize:'clamp(12px,1.4vw,18px)'}}>{s.note}</p>}{s.value==null&&<p data-enter className="quiet">Statistic to be added</p>}</>}
 {s.kind==='award'&&<><p data-enter className="eyebrow">The superlatives</p><h2 data-enter className={s.reveal?'question compact result-question':'question'}>{s.question}</h2>{s.reveal?<div className="award-results"><div className="winner-headline" data-enter><div className="winner-portraits">{wins.map(v=><figure key={v.name} className={"winner-portrait"+(v.name.includes(" & ")?" couple-portrait":"")}>{v.name.includes(" & ")&&!content.portraits[v.name]?<div className="couple-images">{v.name.split(" & ").map(name=><Photo key={name} url={url(content.portraits[name])} label={name}/>)}</div>:<Photo url={url(content.portraits[v.name])} label={v.name}/>}<figcaption style={{color:colors[v.name]}}>{v.name}</figcaption></figure>)}</div></div><div className="award-breakdown"><PieChart votes={s.votes} colors={colors}/></div></div>:<p data-enter className="quiet">Make your predictions.</p>}</>}
 {s.kind==='favorite'&&<><h2 data-enter className="question compact">{s.question}</h2><div className="favorite-list">{s.votes.length?s.votes.map((v,i)=><div data-enter key={v.name}><span>{String(i+1).padStart(2,'0')}</span><strong>{v.name}</strong><span>{v.count} {v.count===1?'vote':'votes'}</span></div>):<p>No responses yet.</p>}</div></>}
 {s.kind==='moment'&&<div className="moment-grid">{s.photos?.length>1?<div className="moment-photo-pair">{s.photos.map((photo,i)=><Photo key={photo} url={url(photo)} label={"Moment photo "+(i+1)}/>)}</div>:<Photo url={url(s.photo||s.photos?.[0])} label="Moment photo"/>}<div className="story-panel"><p data-enter className="eyebrow">Moment {String(s.rank).padStart(2,'0')}</p><h2 data-enter>{s.title}.</h2><p data-enter className="story">{s.story}</p></div></div>}
 {s.kind==='otherMoments'&&<><h2 data-enter className="other-moments-title">{s.title}</h2><div className="memory-scatter">{s.notes.map((note,i)=><div data-enter className="memory-slip" key={i} style={{'--tilt':[-3,2,-1,3,-2,1][i%6]+'deg'}}>{note}</div>)}</div></>}
 {s.kind==='text'&&<div className="text-layout"><h2 data-enter>{s.title}</h2><p data-enter className="story">{s.text}</p>{s.photo&&<Photo url={url(s.photo)}/>}</div>}
 {s.kind==='favoritePhotos'&&<div className="favorite-photo-grid">{s.photos.map(p=><figure className="favorite-photo-item" data-enter key={p.name}><figcaption>{p.name}</figcaption><Photo url={url(p.photo)} label="Photo to be added"/></figure>)}</div>}
 {s.kind==='gratitude'&&<Gratitude notes={s.notes}/>}
 {s.kind==='end'&&<><h1 className="hero" data-enter>{content.closing}</h1><p className="eyebrow" data-enter>London / 2026</p></>}
 </section>
 <footer><div className="timeline"><input type="range" min={0} max={frames.length-1} step={1} value={index} aria-label="Jump to presentation slide" aria-valuetext={s.chapter+' — '+(s.question||s.title||s.label||s.kind)+(s.reveal?' — results':'')} onChange={e=>go(Number(e.target.value))} onPointerUp={e=>e.currentTarget.blur()} style={{'--played':100*index/Math.max(1,frames.length-1)+'%'}}/><div className="timeline-markers" aria-hidden="true">{frames.map((f,i)=>i===0||frames[i-1].chapter!==f.chapter?<span key={i} style={{left:100*i/Math.max(1,frames.length-1)+'%'}}/>:null)}</div></div><div className="controls"><span>{String(s.id+1).padStart(2,'0')} / {distinct}</span><button className="direction-arrow" aria-label="Previous slide" title="Previous slide" disabled={index===0} onClick={()=>go(index-1)}>←</button><button className="direction-arrow" aria-label={s.kind==='award'&&!s.reveal?'Reveal results':'Next slide'} title={s.kind==='award'&&!s.reveal?'Reveal results':'Next slide'} disabled={index===frames.length-1} onClick={()=>go(index+1)}>→</button><button onClick={toggleAudio}>{!audioAvailable?'Enable audio':muted?'Unmute':'Mute'}</button><button onClick={fullscreen}>Fullscreen</button><button onClick={()=>setNav(true)}>Slides</button>{index===frames.length-1&&<button onClick={()=>go(0)}>Replay</button>}</div></footer>
 {nav&&<div className="overlay" onClick={()=>setNav(false)}><div className="navigator" role="dialog" aria-modal="true" aria-label="Slide navigator" tabIndex={-1} ref={navRef} onClick={e=>e.stopPropagation()}><div className="nav-head"><h2>Go to slide</h2><button onClick={()=>setNav(false)}>Close</button></div>{frames.map((f,i)=>!f.reveal&&<button key={i} onClick={()=>{go(i);setNav(false)}}><span>{String(f.id+1).padStart(2,'0')}</span>{f.question||f.title||f.label||f.chapter}</button>)}</div></div>}
 </main>
}
createRoot(document.getElementById('root')).render(<App/>);
