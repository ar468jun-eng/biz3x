import React,{useId,useMemo,useState} from "react";
import {countries} from "../data/countries.js";

export function countryFromValue(value){
 const raw=String(value||"");
 return countries.find(c=>c.code===raw) || countries.find(c=>raw.startsWith(c.name+" (")) || countries.find(c=>c.callingCode===raw) || null;
}
export function countryLabel(value){
 const c=countryFromValue(value);
 return c ? `${c.flag ? c.flag+" " : ""}${c.name} (${c.callingCode})` : "";
}
export default function CountrySearchSelect({value,onChange,id,label="Country and calling code",placeholder="Search country or calling code..."}) {
 const listId=useId();
 const selected=countryFromValue(value);
 const [query,setQuery]=useState("");
 const shown=query || (selected ? countryLabel(selected.code) : "");
 const options=useMemo(()=>countries.map(c=>({value:`${c.name} (${c.callingCode})`,country:c})),[]);
 const choose=(text)=>{
  setQuery(text);
  const match=options.find(o=>o.value.toLowerCase()===text.trim().toLowerCase()) ||
   countries.find(c=>c.name.toLowerCase()===text.trim().toLowerCase()||c.code.toLowerCase()===text.trim().toLowerCase()||c.callingCode===text.trim());
  if(match){onChange(match.country?.code||match.code);setQuery("");}
 };
 return <><input id={id} type="search" role="combobox" aria-label={label} aria-autocomplete="list" list={listId} autoComplete="off" value={shown} placeholder={placeholder} onChange={e=>choose(e.target.value)} onFocus={()=>setQuery("")} /><datalist id={listId}>{options.map(o=><option key={o.country.code} value={o.value}/>)}</datalist></>;
}
