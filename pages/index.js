import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { MessageCircle, Search } from "lucide-react";

const TREILLIS = "#3c4726";
const CREAM = "#faf6ef";
const WARM = "#f5ede0";
const EARTH = "#8b6340";

const PRODUCT_COLORS = {
  "Banane plantain": { bg:"#f7e8c0", emoji:"🍌" },
  "Ananas": { bg:"#fde8c0", emoji:"🍍" },
  "Poulet fermier": { bg:"#f0e0d0", emoji:"🐔" },
  "Manioc": { bg:"#f0e8d0", emoji:"🌾" },
  "Tomate": { bg:"#fde0d0", emoji:"🍅" },
  "Igname": { bg:"#ede0c8", emoji:"🍠" },
  "Oeufs frais": { bg:"#fdf0d0", emoji:"🥚" },
  "Cacao": { bg:"#e8d8c0", emoji:"🍫" },
  "Cafe": { bg:"#e0d0c0", emoji:"☕" },
  "Mais": { bg:"#f8ecc0", emoji:"🌽" },
  "Mil": { bg:"#f0e8c0", emoji:"🌾" },
  "Arachide": { bg:"#f5e0c0", emoji:"🥜" },
  "Mouton": { bg:"#ece8e0", emoji:"🐑" },
  "Orange": { bg:"#fde8c0", emoji:"🍊" },
};

function avg(r) {
  if (!r || !r.length) return null;
  return (r.reduce((a,b)=>a+b,0)/r.length).toFixed(1);
}

function waLink(l) {
  const phone = (l.producer_phone||"").replace(/\D/g,"");
  const msg = "Bonjour " + l.producer_name + ", je vous contacte via Agridirect pour votre annonce " + l.product + " (" + l.qty + " " + l.unit + ") a " + l.ville + ", " + l.pays + ". Est-ce disponible ?";
  return "https://wa.me/" + phone + "?text=" + encodeURIComponent(msg);
}

function Card({ l, onRate }) {
  const a = avg(l.ratings);
  const c = PRODUCT_COLORS[l.product] || { bg:"#e8e4dc", emoji:"🌿" };
  const [hover, setHover] = useState(0);
  const [rated, setRated] = useState(false);
  const [open, setOpen] = useState(false);

  return (
    <div style={{ background:"white", borderRadius:20, overflow:"hidden", boxShadow:"0 2px 12px rgba(60,71,38,0.10)", border:"1.5px solid #e8e4d8", marginBottom:16 }}>
      <div style={{ position:"relative", background:c.bg, height:160, display:"flex", alignItems:"center", justifyContent:"center" }}>
        {l.photo_url
          ? <img src={l.photo_url} alt={l.product} style={{ width:"100%", height:"100%", objectFit:"cover" }} />
          : <span style={{ fontSize:72 }}>{c.emoji}</span>
        }
        <div style={{ position:"absolute", top:10, left:12 }}>
          <span style={{ background: l.type==="culture" ? TREILLIS : EARTH, color:"white", fontSize:11, fontWeight:700, padding:"3px 10px", borderRadius:999 }}>
            {l.type==="culture" ? "🌾 Culture" : "🐔 Elevage"}
          </span>
        </div>
        {a && <span style={{ position:"absolute", top:10, right:12, background:"rgba(255,255,255,0.92)", fontSize:12, fontWeight:700, padding:"3px 10px", borderRadius:999 }}>⭐ {a}</span>}
        <span style={{ position:"absolute", bottom:10, right:12, background:"rgba(255,255,255,0.85)", fontSize:11, padding:"2px 8px", borderRadius:999, color:"#6b5c48", fontWeight:600 }}>
          🌍 {l.pays}
        </span>
      </div>

      <div style={{ padding:"14px 16px 16px" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
          <div>
            <h3 style={{ margin:0, fontSize:20, fontFamily:"Georgia, serif", fontWeight:800, color:"#2a2218" }}>{l.product}</h3>
            <p style={{ margin:"2px 0 0", fontSize:13, color:"#9c8570" }}>{l.qty} {l.unit} disponibles</p>
          </div>
          <div style={{ textAlign:"right" }}>
            <p style={{ margin:0, fontSize:15, fontWeight:700, color:"#4a5a2a" }}>
              {Number(l.price_min).toLocaleString("fr-FR")}–{Number(l.price_max).toLocaleString("fr-FR")}
            </p>
            <p style={{ margin:0, fontSize:11, color:"#b0a090" }}>/ {l.price_unit}</p>
          </div>
        </div>

        <div style={{ display:"flex", alignItems:"center", gap:8, margin:"10px 0" }}>
          <div style={{ flex:1, height:1, background:"#d4cfc6" }} />
          <span style={{ fontSize:12, color:"#b5a88a" }}>🍃</span>
          <div style={{ flex:1, height:1, background:"#d4cfc6" }} />
        </div>

        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <div>
            <p style={{ margin:0, fontSize:14, fontWeight:600, color:"#3a3025" }}>{l.producer_name}</p>
            <p style={{ margin:"2px 0 0", fontSize:12, color:"#9c8570" }}>📍 {l.ville}, {l.pays}</p>
          </div>
          <a href={waLink(l)} target="_blank" rel="noopener noreferrer"
            style={{ display:"flex", alignItems:"center", gap:6, background:TREILLIS, color:"white", fontSize:13, fontWeight:600, padding:"9px 16px", borderRadius:12, textDecoration:"none" }}>
            Contacter
          </a>
        </div>

        {!rated && (
          <button onClick={()=>setOpen(v=>!v)}
            style={{ marginTop:10, background:"none", border:"none", color:"#9c8570", fontSize:12, textDecoration:"underline", cursor:"pointer", width:"100%", textAlign:"center" }}>
            Evaluer la transaction
          </button>
        )}
        {open && !rated && (
          <div style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:8, background:WARM, borderRadius:12, padding:10, marginTop:8 }}>
            <span style={{ fontSize:12, color:"#9c8570" }}>Note :</span>
            {[1,2,3,4,5].map(n=>(
              <span key={n}
                onClick={()=>{ onRate(l.id, l.ratings||[], n); setRated(true); setOpen(false); }}
                onMouseEnter={()=>setHover(n)} onMouseLeave={()=>setHover(0)}
                style={{ fontSize:20, cursor:"pointer", color: n<=hover ? "#dd8b3a" : "#d6d3d1" }}>★</span>
            ))}
          </div>
        )}
        {rated && <p style={{ textAlign:"center", color:TREILLIS, fontSize:12, marginTop:8 }}>Merci ✓</p>}
      </div>
    </div>
  );
}

export default function Home() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [view, setView] = useState("buyer");
  const [cat, setCat] = useState("all");
  const [search, setSearch] = useState("");
  const [paysFilter, setPaysFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [toast, setToast] = useState("");
  const [uploading, setUploading] = useState(false);
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [form, setForm] = useState({
    type:"culture", product:"", qty:"", unit:"kg",
    priceMin:"", priceMax:"", priceUnit:"",
    pays:"", ville:"", producerName:"", producerPhone:"",
  });

  async function loadListings() {
    setLoading(true);
    const { data, error } = await supabase.from("listings").select("*").order("created_at", { ascending:false });
    if (error) {
      setErrorMsg("Impossible de charger les annonces.");
    } else {
      setListings(data||[]);
      setErrorMsg("");
    }
    setLoading(false);
  }

  useEffect(()=>{ loadListings(); },[]);

  async function handleRate(id, currentRatings, stars) {
    const next = [...currentRatings, stars];
    const { error } = await supabase.from("listings").update({ ratings:next }).eq("id",id);
    if (!error) setListings(prev=>prev.map(l=>l.id===id?{...l,ratings:next}:l));
  }

  function handlePhotoSelect(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (file.size > 3*1024*1024) {
      setToast("Photo trop lourde (max 3 Mo)");
      setTimeout(()=>setToast(""),2500);
      return;
    }
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.product||!form.qty||!form.priceMin||!form.pays||!form.ville||!form.producerName||!form.producerPhone) return;
    if (!photoFile) {
      setToast("Une photo est obligatoire");
      setTimeout(()=>setToast(""),2500);
      return;
    }
    setUploading(true);
    const ext = photoFile.name.split(".").pop();
    const path = Date.now() + "." + ext;
    const { error:uploadError } = await supabase.storage.from("listings-photos").upload(path, photoFile);
    setUploading(false);
    if (uploadError) {
      setToast("Erreur photo");
      setTimeout(()=>setToast(""),2500);
      return;
    }
    const { data:urlData } = supabase.storage.from("listings-photos").getPublicUrl(path);
    const { error } = await supabase.from("listings").insert({
      type:form.type, product:form.product, qty:form.qty, unit:form.unit,
      price_min:Number(form.priceMin), price_max:Number(form.priceMax||form.priceMin),
      price_unit:form.priceUnit||form.unit,
      pays:form.pays, ville:form.ville,
      producer_name:form.producerName, producer_phone:form.producerPhone,
      photo_url:urlData.publicUrl, ratings:[],
    });
    if (!error) {
      setForm({ type:"culture", product:"", qty:"", unit:"kg", priceMin:"", priceMax:"", priceUnit:"", pays:"", ville:"", producerName:"", producerPhone:"" });
      setPhotoFile(null); setPhotoPreview(""); setShowForm(false);
      setToast("Annonce publiee ✓");
      setTimeout(()=>setToast(""),2500);
      loadListings();
    } else {
      setToast("Erreur publication");
      setTimeout(()=>setToast(""),2500);
    }
  }

  const allPays = [...new Set(listings.map(l=>l.pays).filter(Boolean))].sort();
  const filtered = listings
    .filter(l=>cat==="all"||l.type===cat)
    .filter(l=>paysFilter==="all"||l.pays===paysFilter)
    .filter(l=>search.trim()===""?true:(l.product+" "+l.producer_name+" "+l.ville+" "+l.pays).toLowerCase().includes(search.toLowerCase()));

  return (
    <div style={{ minHeight:"100vh", background:CREAM, fontFamily:"Arial, sans-serif" }}>
      <div style={{ background:TREILLIS, padding:"28px 20px 40px", borderRadius:"0 0 32px 32px" }}>
        <div style={{ maxWidth:540, margin:"0 auto" }}>
          <h1 style={{ margin:"0 0 4px", fontSize:38, fontWeight:800, color:"white" }}>Agridirect</h1>
          <p style={{ margin:"0 0 12px", color:"#dee3c9", fontSize:13 }}>Du producteur a l'acheteur, partout dans le monde.</p>
          <div style={{ display:"inline-flex", alignItems:"center", gap:6, background:"rgba(255,255,255,0.10)", border:"1px solid rgba(255,255,255,0.15)", borderRadius:999, padding:"5px 12px", marginBottom:16 }}>
            <span>🌍</span><span style={{ fontSize:11, color:"#c7cfa8" }}>Marketplace agricole mondial</span>
          </div>
          <div style={{ display:"flex", gap:6, background:"rgba(0,0,0,0.18)", borderRadius:16, padding:5 }}>
            {[{k:"buyer",label:"🧺 J'achete"},{k:"producer",label:"🌱 Je vends"}].map(({k,label})=>(
              <button key={k} onClick={()=>setView(k)}
                style={{ flex:1, padding:"10px 0", borderRadius:11, border:"none", fontWeight:600, fontSize:14, cursor:"pointer",
                  background:view===k?"white":"transparent", color:view===k?TREILLIS:"#dee3c9" }}>
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div style={{ maxWidth:540, margin:"0 auto", padding:"0 16px" }}>
        {view==="producer" ? (
          <div style={{ background:"white", borderRadius:20, padding:20, marginTop:-16, boxShadow:"0 2px 12px rgba(60,71,38,0.10)", border:"1.5px solid #e8e4d8" }}>
            <button onClick={()=>setShowForm(v=>!v)}
              style={{ width:"100%", background:showForm?"#e8e4d8":TREILLIS, color:showForm?"#3a3025":"white", border:"none", borderRadius:12, padding:"12px 24px", fontWeight:600, fontSize:14, cursor:"pointer", marginBottom:showForm?16:0 }}>
              {showForm?"Annuler":"+ Publier une annonce"}
            </button>
            {showForm && (
              <form onSubmit={handleSubmit} style={{ display:"flex", flexDirection:"column", gap:10 }}>
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
                  {["culture","elevage"].map(t=>(
                    <button key={t} type="button" onClick={()=>setForm(f=>({...f,type:t}))}
                      style={{ padding:"8px", borderRadius:10, border:"1.5px solid", fontWeight:600, fontSize:13, cursor:"pointer",
                        background:form.type===t?TREILLIS:"transparent", color:form.type===t?"white":"#6b5c48", borderColor:form.type===t?TREILLIS:"#d4cfc6" }}>
                      {t==="culture"?"🌾 Culture":"🐔 Elevage"}
                    </button>
                  ))}
                </div>
                <input placeholder="Produit (ex: Banane, Cacao...)" value={form.product} onChange={e=>setForm(f=>({...f,product:e.target.value}))} required style={{ padding:"9px 12px", borderRadius:10, border:"1.5px solid #d4cfc6", fontSize:13 }} />
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
                  <input placeholder="Quantite" value={form.qty} onChange={e=>setForm(f=>({...f,qty:e.target.value}))} required style={{ padding:"9px 12px", borderRadius:10, border:"1.5px solid #d4cfc6", fontSize:13 }} />
                  <input placeholder="Unite (kg, sacs...)" value={form.unit} onChange={e=>setForm(f=>({...f,unit:e.target.value}))} style={{ padding:"9px 12px", borderRadius:10, border:"1.5px solid #d4cfc6", fontSize:13 }} />
                </div>
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:8 }}>
                  <input placeholder="Prix min" type="number" value={form.priceMin} onChange={e=>setForm(f=>({...f,priceMin:e.target.value}))} required style={{ padding:"9px 12px", borderRadius:10, border:"1.5px solid #d4cfc6", fontSize:13 }} />
                  <input placeholder="Prix max" type="number" value={form.priceMax} onChange={e=>setForm(f=>({...f,priceMax:e.target.value}))} style={{ padding:"9px 12px", borderRadius:10, border:"1.5px solid #d4cfc6", fontSize:13 }} />
                  <input placeholder="Devise" value={form.priceUnit} onChange={e=>setForm(f=>({...f,priceUnit:e.target.value}))} style={{ padding:"9px 12px", borderRadius:10, border:"1.5px solid #d4cfc6", fontSize:13 }} />
                </div>
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
                  <input placeholder="🌍 Pays" value={form.pays} onChange={e=>setForm(f=>({...f,pays:e.target.value}))} required style={{ padding:"9px 12px", borderRadius:10, border:"1.5px solid #d4cfc6", fontSize:13 }} />
                  <input placeholder="📍 Ville" value={form.ville} onChange={e=>setForm(f=>({...f,ville:e.target.value}))} required style={{ padding:"9px 12px", borderRadius:10, border:"1.5px solid #d4cfc6", fontSize:13 }} />
                </div>
                <input placeholder="Votre nom" value={form.producerName} onChange={e=>setForm(f=>({...f,producerName:e.target.value}))} required style={{ padding:"9px 12px", borderRadius:10, border:"1.5px solid #d4cfc6", fontSize:13 }} />
                <input placeholder="WhatsApp (+225...)" value={form.producerPhone} onChange={e=>setForm(f=>({...f,producerPhone:e.target.value}))} required style={{ padding:"9px 12px", borderRadius:10, border:"1.5px solid #d4cfc6", fontSize:13 }} />
                <div>
                  <p style={{ margin:"0 0 6px", fontSize:12, color:"#9c8570", fontWeight:600 }}>📸 Photo (obligatoire)</p>
                  <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                    <div style={{ width:56, height:56, borderRadius:10, background:WARM, overflow:"hidden", flexShrink:0, display:"flex", alignItems:"center", justifyContent:"center", fontSize:24 }}>
                      {photoPreview?<img src={photoPreview} alt="" style={{ width:"100%", height:"100%", objectFit:"cover" }} />:"📷"}
                    </div>
                    <label style={{ flex:1, border:"1.5px dashed #d4cfc6", borderRadius:10, padding:"10px", fontSize:12, textAlign:"center", cursor:"pointer", color:"#9c8570", background:WARM }}>
                      {photoPreview?"Changer":"Choisir une photo"}
                      <input type="file" accept="image/*" onChange={handlePhotoSelect} style={{ display:"none" }} />
                    </label>
                  </div>
                </div>
                <button type="submit" disabled={uploading}
                  style={{ background:TREILLIS, color:"white", border:"none", borderRadius:12, padding:"12px", fontWeight:600, fontSize:14, cursor:"pointer", opacity:uploading?0.6:1 }}>
                  {uploading?"Envoi...":"Publier l'annonce"}
                </button>
              </form>
            )}
          </div>
        ) : (
          <>
            <div style={{ background:"white", borderRadius:16, padding:12, marginTop:-16, boxShadow:"0 2px 8px rgba(60,71,38,0.08)", border:"1.5px solid #e8e4d8", marginBottom:16 }}>
              <div style={{ display:"flex", alignItems:"center", gap:8, background:WARM, borderRadius:10, padding:"8px 12px" }}>
                <span>🔍</span>
                <input placeholder="Rechercher un produit, pays..." value={search} onChange={e=>setSearch(e.target.value)}
                  style={{ flex:1, fontSize:13, border:"none", outline:"none", background:"transparent", color:"#3a3025" }} />
              </div>
              <div style={{ display:"flex", gap:8, marginTop:10, flexWrap:"wrap" }}>
                {[{k:"all",l:"Tout voir"},{k:"culture",l:"🌾 Cultures"},{k:"elevage",l:"🐔 Elevage"}].map(({k,l})=>(
                  <button key={k} onClick={()=>setCat(k)}
                    style={{ padding:"6px 14px", borderRadius:999, fontSize:12, fontWeight:600, border:"1.5px solid", cursor:"pointer",
                      background:cat===k?TREILLIS:"transparent", color:cat===k?"white":"#6b5c48", borderColor:cat===k?TREILLIS:"#d4cfc6" }}>
                    {l}
                  </button>
                ))}
              </div>
              <div style={{ marginTop:10, position:"relative" }}>
                <select value={paysFilter} onChange={e=>setPaysFilter(e.target.value)}
                  style={{ width:"100%", padding:"8px 32px 8px 12px", borderRadius:10, border:"1.5px solid #d4cfc6", fontSize:12, fontWeight:600, color:"#6b5c48", background:WARM, appearance:"none", cursor:"pointer", outline:"none" }}>
                  <option value="all">🌍 Tous les pays</option>
                  {allPays.map(p=><option key={p} value={p}>{p}</option>)}
                </select>
                <span style={{ position:"absolute", right:12, top:"50%", transform:"translateY(-50%)", pointerEvents:"none", color:"#9c8570" }}>▾</span>
              </div>
            </div>

            <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:12 }}>
              <div style={{ flex:1, height:1, background:"#d4cfc6" }} />
              <span style={{ fontSize:12, color:"#9c8570", fontWeight:600 }}>{filtered.length} annonce{filtered.length>1?"s":""}</span>
              <div style={{ flex:1, height:1, background:"#d4cfc6" }} />
            </div>

            {loading
              ? <p style={{ textAlign:"center", color:"#9c8570", padding:"40px 0" }}>Chargement...</p>
              : errorMsg
                ? <p style={{ textAlign:"center", color:"#b91c1c", padding:"40px 0", fontSize:13 }}>{errorMsg}</p>
                : filtered.length===0
                  ? <p style={{ textAlign:"center", color:"#9c8570", padding:"40px 0" }}>Aucune annonce trouvee.</p>
                  : filtered.map(l=><Card key={l.id} l={l} onRate={handleRate} />)
            }
          </>
        )}
      </div>

      {toast && (
        <div style={{ position:"fixed", bottom:16, left:"50%", transform:"translateX(-50%)", background:TREILLIS, color:"white", padding:"10px 20px", borderRadius:999, fontSize:14, fontWeight:600 }}>
          {toast}
        </div>
      )}
    </div>
  );
}
