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

export default function CountrySearchSelect({value,onChange,id,label="Search country and calling code",placeholder="Type a country or dial code…"}) {
 const listId=useId();
 const selected=countryFromValue(value);
 const [query,setQuery]=useState("");
 const [open,setOpen]=useState(false);
 const [activeIndex,setActiveIndex]=useState(0);
 const filtered=useMemo(()=>{
  const q=query.trim().toLowerCase();
  const matches=!q?countries:countries.filter(c=>c.name.toLowerCase().includes(q)||c.callingCode.includes(q)||c.code.toLowerCase()===q);
  return matches.slice(0,80);
 },[query]);
 const choose=(country)=>{
  onChange(country.code);
  setQuery("");
  setOpen(false);
  setActiveIndex(0);
 };
 const handleKeyDown=e=>{
  if(e.key==="ArrowDown"){e.preventDefault();setOpen(true);setActiveIndex(i=>Math.min(i+1,filtered.length-1));}
  else if(e.key==="ArrowUp"){e.preventDefault();setOpen(true);setActiveIndex(i=>Math.max(0,i-1));}
  else if(e.key==="Enter"&&open&&filtered[activeIndex]){e.preventDefault();choose(filtered[activeIndex]);}
  else if(e.key==="Escape"){setOpen(false);setQuery("");}
 };
 return <div className="country-search-select">
  <input id={id} type="text" role="combobox" aria-label={label} aria-autocomplete="list" aria-expanded={open} aria-controls={listId} aria-activedescendant={open&&filtered[activeIndex]?`${listId}-${filtered[activeIndex].code}`:undefined} autoComplete="off" value={open?query:countryLabel(selected?.code||"")} placeholder={placeholder} onFocus={()=>{setQuery("");setOpen(true);setActiveIndex(0);}} onChange={e=>{setQuery(e.target.value);setOpen(true);setActiveIndex(0);}} onKeyDown={handleKeyDown}/>
  {open&&<div className="country-search-options" id={listId} role="listbox">
   {filtered.length?filtered.map((country,index)=><button type="button" role="option" aria-selected={value===country.code} id={`${listId}-${country.code}`} className={index===activeIndex?"country-search-option is-active":"country-search-option"} key={country.code} onMouseEnter={()=>setActiveIndex(index)} onMouseDown={e=>e.preventDefault()} onClick={()=>choose(country)}>
    <span className="country-option-name">{country.flag} {country.name}</span><span className="country-option-code">{country.callingCode}</span>
   </button>):<div className="country-search-empty">No matching country. Try a country name or calling code.</div>}
  </div>}
 </div>;
}
