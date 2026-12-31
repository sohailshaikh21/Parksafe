 "use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./HostListings.module.css";
import { createClient } from "@/lib/supabase/client";

type Status = "live" | "paused" | "pending_review" | "draft" | "rejected";
type Listing = { id: string; title: string; address: string; area: string; city: string; category: string; parking_type: string; status: Status; total_slots: number; vehicle_types: string[] | null; price_per_hour_paise?: number | null; photoUrl?: string; rating?: number | null; reviewCount?: number };
type Filter = "Live" | "Paused" | "Pending review";
function Icon({ name, size = 22 }: { name: string; size?: number }) {
 const p = {width:size,height:size,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round" as const,strokeLinejoin:"round" as const,"aria-hidden":true as const};
 switch(name) {
 case "back": return <svg {...p}><path d="M19 12H5m7 7-7-7 7-7"/></svg>;
 case "bell": return <svg {...p}><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></svg>;
 case "store": return <svg {...p}><path d="M3 10h18l-1.5-6h-15L3 10Zm2 0v10h14V10M9 20v-6h6v6"/></svg>;
 case "home": return <svg {...p}><path d="m3 10 9-7 9 7v10h-6v-7H9v7H3z"/></svg>;
 case "check": return <svg {...p}><path d="m5 12 4 4L19 6"/></svg>;
 case "pause": return <svg {...p}><path d="M8 5v14M16 5v14"/></svg>;
 case "clock": return <svg {...p}><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>;
 case "pin": return <svg {...p}><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>;
 case "star": return <svg {...p} fill="currentColor" stroke="none"><path d="m12 2.5 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9L12 2.5Z"/></svg>;
 case "car": return <svg {...p}><path d="m5 11 1.5-4h11L19 11l2 2v5h-2v-2H5v2H3v-5l2-2Zm1.5 0h11"/><circle cx="7" cy="17" r="1.5"/><circle cx="17" cy="17" r="1.5"/></svg>;
 case "edit": return <svg {...p}><path d="m4 16-.8 4.8L8 20 19.5 8.5a2.1 2.1 0 0 0-3-3L5 17m9.5-10.5 3 3"/></svg>;
 case "plus": return <svg {...p}><path d="M12 5v14M5 12h14"/></svg>;
 default: return null;
 }}
const label = (s: Status) => s === "pending_review" || s === "draft" || s === "rejected" ? "Pending review" : s.charAt(0).toUpperCase()+s.slice(1);
export default function HostListings() {
 const router = useRouter();
 const [listings,setListings] = useState<Listing[]>([]);
 const [filter,setFilter] = useState<Filter>("Live");
 const [loading,setLoading] = useState(true);
 const [busyId,setBusyId] = useState<string|null>(null);
 const [error,setError] = useState("");
 const load = useCallback(async () => {
  try {
   const supabase = createClient();
   const {data:auth,error:authError} = await supabase.auth.getUser();
   if (authError || !auth.user) { router.replace("/login?next=/host/listings"); return; }
   const {data,error:queryError} = await supabase.from("listings").select("id,title,address,area,city,category,parking_type,status,total_slots,vehicle_types,price_per_hour_paise").eq("host_id",auth.user.id).order("created_at",{ascending:false});
   if (queryError) throw queryError;
   const rows = (data || []) as Listing[];
   const photos: Record<string,string> = {}, reviews: Record<string,{sum:number,count:number}> = {};
   if (rows.length) {
    const ids = rows.map(x=>x.id);
    const {data:photoRows} = await supabase.from("listing_photos").select("listing_id,photo_path").in("listing_id",ids).order("sort_order",{ascending:true});
    for (const photo of photoRows || []) if (!photos[photo.listing_id] && photo.photo_path) photos[photo.listing_id] = supabase.storage.from("listing-photos").getPublicUrl(photo.photo_path).data.publicUrl;
    const {data:reviewRows,error:reviewError} = await supabase.from("reviews").select("listing_id,rating").in("listing_id",ids);
    if (!reviewError) for (const r of reviewRows || []) { const v=reviews[r.listing_id] || {sum:0,count:0}; v.sum += Number(r.rating)||0; v.count++; reviews[r.listing_id]=v; }
   }
   setListings(rows.map(x=>({...x,title:x.title||x.address||"Parking listing",photoUrl:photos[x.id],rating:reviews[x.id]?.count ? reviews[x.id].sum/reviews[x.id].count : null,reviewCount:reviews[x.id]?.count||0})));
  } catch(e) { console.error(e); setError("Unable to load listings. Please refresh and try again."); }
  finally { setLoading(false); }
 },[router]);
 useEffect(()=>{
  const timer=window.setTimeout(()=>{void load();},0);
  return ()=>window.clearTimeout(timer);
 },[load]);
 const counts = useMemo(()=>({Live:listings.filter(x=>x.status==="live").length,Paused:listings.filter(x=>x.status==="paused").length,"Pending review":listings.filter(x=>x.status==="pending_review"||x.status==="draft"||x.status==="rejected").length}),[listings]);
 const visible = useMemo(()=>filter==="Live" ? listings.filter(x=>x.status==="live") : filter==="Paused" ? listings.filter(x=>x.status==="paused") : listings.filter(x=>x.status==="pending_review"||x.status==="draft"||x.status==="rejected"),[filter,listings]);
 async function toggle(x:Listing) {
  if(x.status!=="live"&&x.status!=="paused") return;
  setBusyId(x.id);
  try {
   const supabase=createClient(); const {data:auth}=await supabase.auth.getUser();
   if(!auth.user){router.replace("/login?next=/host/listings");return;}
   const next:Status=x.status==="live"?"paused":"live";
   const {error:e}=await supabase.from("listings").update({status:next,updated_at:new Date().toISOString()}).eq("id",x.id).eq("host_id",auth.user.id);
   if(e) throw e;
   setListings(old=>old.map(y=>y.id===x.id?{...y,status:next}:y));
  } catch(e) {console.error(e);setError("Could not update listing status. Please try again.");}
  finally {setBusyId(null);}
 }
 return <main className={styles.stage}><section className={styles.phone} aria-label="ParkEasy host listings">
  <header className={styles.header}>
   <button className={styles.iconButton} aria-label="Back" onClick={()=>router.back()}><Icon name="back" size={48}/></button>
   <div className={styles.brand}><span className={styles.pinLogo}><b>P</b></span><span>ParkEasy</span></div>
   <button className={styles.iconButton} aria-label="Notifications" onClick={()=>router.push("/notifications")}><Icon name="bell" size={42}/></button>
  </header>
  <h1 className={styles.heading}>Host Listings</h1>
  <nav className={styles.filters}>{(["Live","Paused","Pending review"] as Filter[]).map(f=><button key={f} onClick={()=>setFilter(f)} className={`${styles.filterPill} ${filter===f?styles.filterActive:""}`}>{f} ({counts[f]})</button>)}</nav>
  {error&&<p className={styles.error}>{error}</p>}
  <div className={styles.listingArea}>
   {loading?<div className={styles.emptyState}>Loading your listings…</div>:visible.length===0?<div className={styles.emptyState}><Icon name="car" size={42}/><strong>No {filter.toLowerCase()} listings yet</strong><span>Your parking spaces will appear here.</span><button onClick={()=>router.push("/host/onboarding/parking")}>Add listing</button></div>:visible.map(x=>{
    const commercial=x.parking_type?.toLowerCase()==="commercial";
    const statusClass=x.status==="live"?styles.live:x.status==="paused"?styles.paused:styles.pending;
    return <article className={styles.card} key={x.id}>
     <div className={styles.photoWrap}>{x.photoUrl?<img className={styles.photo} src={x.photoUrl} alt="Parking location"/>:<div className={styles.photoFallback}><Icon name="car" size={46}/></div>}</div>
     <div className={styles.cardContent}>
      <div className={styles.topLine}><span className={`${styles.typeBadge} ${commercial?styles.commercial:styles.rental}`}><Icon name={commercial?"store":"home"} size={19}/>{commercial?"Commercial":"Rental"}</span><span className={`${styles.statusBadge} ${statusClass}`}>{x.status==="live"?<Icon name="check" size={18}/>:x.status==="paused"?<Icon name="pause" size={18}/>:<Icon name="clock" size={18}/ >}{label(x.status)}</span></div>
      <h2 className={styles.listingTitle}>{x.title}</h2>
      <div className={styles.metaLine}><Icon name="pin" size={23}/><span>{x.category?x.category.charAt(0).toUpperCase()+x.category.slice(1):"Parking"}</span></div>
      <div className={styles.metaLine}><Icon name="star" size={23}/><span>{x.reviewCount?`${x.rating?.toFixed(1)} (${x.reviewCount.toLocaleString()} reviews)`:"New"}</span></div>
      <div className={styles.cardFooter}><div className={styles.slots}><Icon name="car" size={30}/><span>{Number(x.total_slots)||0} / {Number(x.total_slots)||0} slots</span></div><div className={styles.actions}>{(x.status==="live"||x.status==="paused")&&<button className={`${styles.toggle} ${x.status==="live"?styles.toggleOn:""}`} disabled={busyId===x.id} aria-label={x.status==="live"?"Pause listing":"Resume listing"} onClick={()=>void toggle(x)}><span/></button>}<button className={styles.editButton} onClick={()=>router.push(`/host/listings/${x.id}/edit`)}><Icon name="edit" size={22}/>Edit</button></div></div>
     </div>
    </article>;
   })}
  </div>
  <button className={styles.addButton} onClick={()=>router.push("/host/onboarding/parking")}><Icon name="plus" size={36}/>Add listing</button>
  <div className={styles.waves} aria-hidden="true"><span/><span/><span/></div>
 </section></main>;
}
