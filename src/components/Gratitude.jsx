import React,{useLayoutEffect,useRef,useState} from 'react';
const angles=[-1.6,1.1,-.8,1.5,-1.2,.7,-1.4,1.2,-.6];
export default function Gratitude({notes=[]}){
 const board=useRef(null),wall=useRef(null);
 const [scale,setScale]=useState(1);
 useLayoutEffect(()=>{
  if(!board.current||!wall.current)return;
  const fit=()=>{const b=board.current,w=wall.current;if(!b||!w)return;const mobile=b.clientWidth<650;setScale(mobile?1:Math.min(1,b.clientHeight/Math.max(1,w.scrollHeight+12)))};
  const observer=new ResizeObserver(fit);observer.observe(board.current);observer.observe(wall.current);fit();document.fonts?.ready.then(fit);
  return()=>observer.disconnect();
 },[notes]);
 return <><div className="notes-heading"><p className="eyebrow" data-enter>One last thing</p><h2 data-enter>Thank you.</h2></div>{notes.length?<div className="notes-board" ref={board}><div className="notes-grid" ref={wall} style={{'--note-scale':scale}}>{notes.map((note,i)=><div className={'note-wrap '+(note.length>280?'long-note':note.length<100?'short-note':'')} key={i} style={{'--tilt':angles[i%angles.length]+'deg'}}><p data-enter className="sticky-note" tabIndex={0}>{note}</p></div>)}</div></div>:<p data-enter className="story">Gratitude messages to be added.</p>}</>
}