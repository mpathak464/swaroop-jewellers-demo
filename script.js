"use strict";
const designs = {
  temple: ["Heritage Gold","A sculptural gold necklace and matching earrings inspired by temple jewellery. This visual is a design concept."],
  rings: ["Diamond Rings","An emerald-cut solitaire and a round cluster setting, shown side by side for contrast."],
  polki: ["The Bridal Edit","A polki-style choker with pearl drops and wedding-day styling in deep plum."],
  day: ["Everyday Gold","A fine chain and understated hoops for a lighter jewellery look."],
  jhumka: ["Signature Jhumkas","A close look at a gold jhumka with a tiered silhouette and delicate bead detail."],
  bangles: ["Gold Bangles","Sculpted bangles styled as a small, warm-toned stack."]
};
const cards=[...document.querySelectorAll(".card")], filters=[...document.querySelectorAll("[data-filter]")];
const dialog=document.querySelector("#product"), save=document.querySelector("#save-design"), list=document.querySelector("#saved-list");
const copy=document.querySelector("#copy-list"), status=document.querySelector("#copy-status");
let chosen=null, opener=null, saved=[];
try { const cached=JSON.parse(localStorage.getItem("swaroop-shortlist")||"[]"); if(Array.isArray(cached)) saved=[...new Set(cached.filter(k=>Object.hasOwn(designs,k)))]; } catch (_) {}
function filter(key){
 filters.forEach(b=>{const on=b.dataset.filter===key;b.classList.toggle("selected",on);b.setAttribute("aria-pressed",String(on));});
 let n=0; cards.forEach(c=>{c.hidden=key!=="all"&&!c.dataset.tags.split(" ").includes(key);if(!c.hidden)n++;});
 document.querySelector("#filter-status").textContent=n+" designs shown";
}
function render(){
 try { localStorage.setItem("swaroop-shortlist",JSON.stringify(saved)); } catch (_) {}
 document.querySelector("#saved-count").textContent=saved.length;
 list.replaceChildren();
 if(!saved.length){const li=document.createElement("li");li.className="empty";li.textContent="No saved designs yet. Open a design to save it here.";list.append(li);}
 saved.forEach(key=>{
  const li=document.createElement("li"),label=document.createElement("span"),button=document.createElement("button");
  label.textContent=designs[key][0]; button.type="button";button.textContent="Remove";button.setAttribute("aria-label","Remove "+designs[key][0]+" from shortlist");
  button.onclick=()=>{saved=saved.filter(x=>x!==key);render();(list.querySelector("button")||document.querySelector(".favourites")).focus();};
  li.append(label,button);list.append(li);
 });
 copy.disabled=!saved.length;
 if(chosen){const on=saved.includes(chosen);save.setAttribute("aria-pressed",String(on));save.textContent=on?"Remove from shortlist":"Save design";}
}
function openDesign(button){
 chosen=button.dataset.id; opener=button;
 const source=button.querySelector("img"), image=document.querySelector("#product-image");
 image.src=source.getAttribute("src");image.alt=source.alt;
 document.querySelector("#product-title").textContent=designs[chosen][0];
 document.querySelector("#product-description").textContent=designs[chosen][1];
 document.querySelector("#save-status").textContent="";
 render();dialog.showModal();
}
filters.forEach(b=>b.addEventListener("click",()=>filter(b.dataset.filter)));
document.querySelectorAll("[data-jump-filter]").forEach(a=>a.addEventListener("click",()=>filter(a.dataset.jumpFilter)));
document.querySelectorAll(".design").forEach(b=>b.addEventListener("click",()=>openDesign(b)));
document.querySelector("#close-product").addEventListener("click",()=>dialog.close());
dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close();});
dialog.addEventListener("close",()=>{opener?.focus();chosen=null;});
save.addEventListener("click",()=>{if(!chosen)return;const remove=saved.includes(chosen);saved=remove?saved.filter(x=>x!==chosen):[...saved,chosen];render();document.querySelector("#save-status").textContent=remove?"Design removed.":"Design saved.";});
copy.addEventListener("click",async()=>{const txt="Swaroop Jewellers shortlist: "+saved.map(key=>designs[key][0]).join(", ");try{await navigator.clipboard.writeText(txt);status.textContent="Shortlist copied.";}catch(_){status.textContent=txt;}});
render();
