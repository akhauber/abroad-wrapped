import {animate,stagger} from 'animejs';
export const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export function enter(root,kind){
 if(!root||reduced())return ()=>{};
 const nodes=root.querySelectorAll('[data-enter]');
 if(!nodes.length)return ()=>{};
 const a=animate(nodes,{opacity:[0,1],translateY:[kind==='intro'?70:24,0],delay:stagger(75),duration:kind==='intro'?850:620,ease:'outExpo'});
 const image=root.querySelectorAll('.photo img');
 const b=image.length?animate(image,{scale:[1.045,1],duration:1300,ease:'outQuad'}):null;
 return ()=>{a.cancel();b?.cancel()};
}
export function chartEnter(el){
 if(reduced()||!el)return ()=>{};
 const a=animate(el.querySelectorAll('.arc'),{opacity:[0,1],scale:[.85,1],delay:stagger(65),duration:650,ease:'outExpo'});
 return ()=>a.cancel();
}
