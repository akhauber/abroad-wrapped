import React,{useState,useLayoutEffect,useRef} from 'react';
import {arc,pie} from 'd3-shape';
import {chartEnter} from '../animations';
const fmt=n=>new Intl.NumberFormat('en',{maximumFractionDigits:1}).format(n);
export default function PieChart({votes,colors}){
 const [active,setActive]=useState(-1),ref=useRef(null);
 const total=votes.reduce((s,v)=>s+v.count,0),selected=votes[active];
 const arcs=pie().sort(null).value(d=>d.count)(votes);
 const shape=arc().innerRadius(76).outerRadius(150).padAngle(votes.length>1?.018:0);
 useLayoutEffect(()=>chartEnter(ref.current),[]);
 if(!total)return <p>No votes yet.</p>;
 const focus=i=>()=>setActive(i),clear=()=>setActive(-1);
 return <div className="result-grid">
 <div className="chart" ref={ref}><svg viewBox="-178 -178 356 356" aria-label="Vote distribution">
 {arcs.map((a,i)=>{const [x,y]=shape.centroid(a),len=Math.hypot(x,y)||1;return <g className="arc-group" key={a.data.name} style={{transform:active===i?'translate('+x/len*10+'px,'+y/len*10+'px)':'none',opacity:active<0||active===i?1:.27}}><path className="arc" d={shape(a)} fill={colors[a.data.name]||'#777'} tabIndex={0} aria-label={a.data.name+': '+a.data.count+' votes'} onPointerEnter={focus(i)} onPointerLeave={clear} onFocus={focus(i)} onBlur={clear}/></g>})}</svg>
 <div className="chart-center"><strong>{selected?fmt(selected.count/total*100)+'%':total}</strong><span>{selected?selected.name:'votes cast'}</span></div></div>
 <div className="legend">{votes.map((v,i)=><button type="button" className={'legend-row '+(active===i?'active':'')} key={v.name} onPointerEnter={focus(i)} onPointerLeave={clear} onFocus={focus(i)} onBlur={clear} onClick={()=>setActive(a=>a===i?-1:i)}><i style={{background:colors[v.name]||'#777'}}/><span>{v.name}</span><small>{v.count} {v.count===1?'vote':'votes'}</small><b>{fmt(v.count/total*100)}%</b></button>)}</div></div>
}
