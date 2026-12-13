import React,{useState} from 'react';
export default function Photo({url,label='Photo to be added',className=''}){const [failed,setFailed]=useState(false);return <div className={'photo '+className} data-enter>{url&&!failed?<img src={url} alt={label} onError={()=>setFailed(true)}/>:<span>{label}</span>}</div>}
