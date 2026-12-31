export const instant = false;
export default async function EditListingPage({ params }: { params: Promise<{ id: string }> }) {
 const { id } = await params;
 return <main style={{minHeight:"100svh",display:"grid",placeItems:"center",padding:24,background:"#E9F8EE",color:"#103B5D"}}>
  <section style={{background:"#fff",border:"1px solid #d6e8dc",borderRadius:24,padding:32,maxWidth:520,textAlign:"center"}}>
   <h1 style={{fontSize:26,fontWeight:800}}>Edit listing</h1><p>Listing editor for ID: {id}</p><p>Connect this route to your existing listing edit form.</p>
  </section>
 </main>;
}
