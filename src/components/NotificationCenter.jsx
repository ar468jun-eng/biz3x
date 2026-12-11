import React,{useCallback,useEffect,useState} from "react";
import {Bell,CheckCheck,MessageSquare,ExternalLink} from "lucide-react";
import {supabase} from "../lib/supabase";

const when=value=>{const date=new Date(value);return Number.isNaN(date.getTime())?"":date.toLocaleString([], {month:"short",day:"numeric",hour:"numeric",minute:"2-digit"});};

export default function NotificationCenter({user,onOpenRfq}){
 const [items,setItems]=useState([]);
 const [open,setOpen]=useState(false);
 const [loading,setLoading]=useState(false);
 const [error,setError]=useState("");
 const unread=items.filter(item=>!item.read_at).length;

 const load=useCallback(async()=>{
  if(!user?.id||!supabase)return;
  setLoading(true);
  const {data,error:queryError}=await supabase.from("rfq_notifications")
   .select("id,rfq_id,message_id,notification_type,created_at,read_at,rfq:client_rfqs!rfq_notifications_rfq_id_fkey(rfq_number,project_name),message:client_rfq_messages!rfq_notifications_message_id_fkey(message,sender_role)")
   .eq("recipient_id",user.id).order("created_at",{ascending:false}).limit(30);
  if(queryError)setError(queryError.message);
  else{setItems(data||[]);setError("");}
  setLoading(false);
 },[user?.id]);

 useEffect(()=>{
  if(!user?.id||!supabase)return undefined;
  load();
  const channel=supabase.channel("rfq-notifications-"+user.id)
   .on("postgres_changes",{event:"INSERT",schema:"public",table:"rfq_notifications",filter:"recipient_id=eq."+user.id},()=>load())
   .subscribe();
  return()=>{supabase.removeChannel(channel);};
 },[user?.id,load]);

 const markAllRead=async()=>{
  if(!unread)return;
  const now=new Date().toISOString();
  const {error:writeError}=await supabase.from("rfq_notifications").update({read_at:now}).eq("recipient_id",user.id).is("read_at",null);
  if(writeError){setError(writeError.message);return;}
  setItems(current=>current.map(item=>item.read_at?item:{...item,read_at:now}));
 };
 const openItem=async item=>{
  if(!item.read_at){
   const now=new Date().toISOString();
   const {error:writeError}=await supabase.from("rfq_notifications").update({read_at:now}).eq("id",item.id).eq("recipient_id",user.id);
   if(writeError){setError(writeError.message);return;}
   setItems(current=>current.map(row=>row.id===item.id?{...row,read_at:now}:row));
  }
  setOpen(false);
  onOpenRfq?.(item.rfq_id);
 };

 return <div className="biz-notification-wrap">
  <button type="button" className="biz-notification-trigger" aria-label={unread?unread+" unread notifications":"Notifications"} aria-expanded={open} onClick={()=>{setOpen(value=>!value);if(!open)load();}}>
   <Bell size={18}/>{unread>0&&<span className="biz-notification-count">{unread>99?"99+":unread}</span>}
  </button>
  {open&&<><button className="biz-notification-dismiss" aria-label="Close notifications" onClick={()=>setOpen(false)}/><section className="biz-notification-popover" aria-label="Notifications">
   <div className="biz-notification-title"><div><strong>Notifications</strong><small>{unread?unread+" unread":"You're all caught up"}</small></div><button type="button" onClick={markAllRead} disabled={!unread}><CheckCheck size={14}/> Mark all read</button></div>
   {error&&<p className="biz-notification-error">{error}</p>}
   <div className="biz-notification-list">
    {loading&&!items.length&&<p className="biz-notification-empty">Loading notifications…</p>}
    {!loading&&!items.length&&<p className="biz-notification-empty">No notifications yet. New RFQ messages will appear here.</p>}
    {items.map(item=><button type="button" className={"biz-notification-item"+(!item.read_at?" unread":"")} key={item.id} onClick={()=>openItem(item)}>
      <span className="biz-notification-icon"><MessageSquare size={16}/></span>
      <span className="biz-notification-copy"><strong>{item.message?.sender_role==="client"?"New client message":"New Biz3X reply"}</strong><span>{item.rfq?.rfq_number||"RFQ"} · {item.rfq?.project_name||"Service request"}</span><small>{item.message?.message||"Open this RFQ to view the new message."}</small><time>{when(item.created_at)}</time></span>
      {!item.read_at&&<i/>}
    </button>)}
   </div>
   <button type="button" className="biz-notification-footer" onClick={()=>{setOpen(false);onOpenRfq?.(null);}}>Open RFQ Centre <ExternalLink size={13}/></button>
  </section></>}
 </div>;
}
