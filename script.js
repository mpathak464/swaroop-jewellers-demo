"use strict";
const designs = {
  temple: ["Heritage Gold","A sculptural gold necklace and matching earrings inspired by temple jewellery. This visual is a design concept."],
  rings: ["Diamond Rings","An emerald-cut solitaire and a round cluster setting, shown side by side for contrast."],
  polki: ["The Bridal Edit","A polki-style choker with pearl drops and wedding-day styling in deep plum."],
  day: ["Everyday Gold","A fine chain and understated hoops for a lighter jewellery look."],
  jhumka: ["Signature Jhumkas","A close look at a gold jhumka with a tiered silhouette and delicate bead detail."],
  bangles: ["Gold Bangles","Sculpted bangles styled as a small, warm-toned stack."],
  "diamond-drops": ["Diamond Drops","Chandelier earrings with fine settings and a soft blush backdrop. A concept for evening wear."],
  kadas: ["Heirloom Kadas","Two carved gold cuffs with raised detailing, styled to show their profile."],
  pearls: ["Pearls in Bloom","Softly irregular cream pearls with a discreet clasp. A concept for understated occasion jewellery."],
  "stack-rings": ["Stackable Rings","A study in slim gold and diamond bands, designed to show how individual shapes can be combined."],
  "layer-chains": ["Layering Chains","Three different link styles with a small coin pendant. An illustration of lengths and textures you can layer."]
};
const cards=[...document.querySelectorAll(".card")], filters=[...document.querySelectorAll("[data-filter]")];
const dialog=document.querySelector("#product"), save=document.querySelector("#save-design"), list=document.querySelector("#saved-list");
const copy=document.querySelector("#copy-list"), status=document.querySelector("#copy-status");
let chosen=null, opener=null, saved=[];
try { const cached=JSON.parse(localStorage.getItem("swaroop-shortlist")||"[]"); if(Array.isArray(cached)) saved=[...new Set(cached.filter(k=>Object.hasOwn(designs,k)))]; } catch (_) {}
function filter(key){
 filters.forEach(b=>{const on=b.dataset.filter===key;b.classList.toggle("selected",on);b.setAttribute("aria-pressed",String(on));});
 let n=0; cards.forEach(c=>{c.hidden=key!=="all"&&!c.dataset.tags.split(" ").includes(key);if(!c.hidden)n++;});
 document.querySelector("#filter-status").textContent=n+(n===1?" design shown":" designs shown");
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

const campaigns=[
  {label:"Heritage",image:"01-jade-heritage",alt:"Woman in emerald silk wearing an intricately worked gold necklace",eyebrow:"THE HERITAGE EDIT",title:["Gold, with","a story to tell."],intro:"From the first pair of jhumkas to the necklace you’ll wear on your wedding day.",link:"Explore collections",filter:"all",theme:"heritage"},
  {label:"Diamonds",image:"02-blush-diamond",alt:"Woman in rose organza wearing a fine diamond necklace",eyebrow:"THE DIAMOND EDIT",title:["A little","more light."],intro:"Solitaire rings and fine diamond drops. Clean lines, with room for the stones to shine.",link:"Explore diamonds",filter:"diamond",theme:"diamond"},
  {label:"Festive",image:"06-indigo-festive",alt:"Woman in indigo silk wearing a detailed pair of gold jhumkas",eyebrow:"THE FESTIVE EDIT",title:["Dress for","the occasion."],intro:"Gold jhumkas, sculpted kadas and pieces to wear long after the celebrations.",link:"Explore gold",filter:"gold",theme:"festive"},
];
let campaign=0;
const hero=document.querySelector(".hero");
const heroImage=document.querySelector("#featured-photo");
const heroTitle=document.querySelector("#hero-title");
const heroLink=document.querySelector("#hero-link");
function showCampaign(index){
 campaign=(index+campaigns.length)%campaigns.length;
 const item=campaigns[campaign];
 hero.dataset.campaign=item.theme;
 heroImage.src="assets/"+item.image+".webp";
 heroImage.alt=item.alt;
 document.querySelector("#featured-eyebrow").textContent=item.eyebrow;
 heroTitle.firstChild.nodeValue=item.title[0];
 heroTitle.querySelector("i").textContent=item.title[1];
 document.querySelector("#featured-intro").textContent=item.intro;
 document.querySelector("#hero-link-label").textContent=item.link;
 document.querySelector("#campaign-count").textContent=String(campaign+1).padStart(2,"0")+" / 03";
 document.querySelector("#campaign-name").textContent=item.label;
}

const HERO_INTERVAL_MS = 2000;
const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
const autoplayButton = document.querySelector("#hero-autoplay");
const autoplayIcon = autoplayButton.querySelector("span");
const campaignCount = document.querySelector("#campaign-count");
let autoplayEnabled = !motion.matches;
let heroTimer = null;
function syncHeroAutoplay() {
  if (heroTimer !== null) window.clearInterval(heroTimer);
  heroTimer = null;
  if (autoplayEnabled && !document.hidden) {
    heroTimer = window.setInterval(() => showCampaign(campaign + 1), HERO_INTERVAL_MS);
  }
  autoplayButton.setAttribute("aria-label", autoplayEnabled ? "Pause automatic banner rotation" : "Play automatic banner rotation");
  autoplayIcon.textContent = autoplayEnabled ? "Ⅱ" : "▶";
  campaignCount.setAttribute("aria-live", autoplayEnabled ? "off" : "polite");
}
function stepHero(delta) {
  showCampaign(campaign + delta);
  syncHeroAutoplay();
}
document.querySelector("#previous-hero").addEventListener("click", () => stepHero(-1));
document.querySelector("#next-hero").addEventListener("click", () => stepHero(1));
autoplayButton.addEventListener("click", () => {
  autoplayEnabled = !autoplayEnabled;
  syncHeroAutoplay();
});
document.addEventListener("visibilitychange", syncHeroAutoplay);
if (typeof motion.addEventListener === "function") {
  motion.addEventListener("change", event => {
    if (event.matches) {
      autoplayEnabled = false;
      syncHeroAutoplay();
    }
  });
}
syncHeroAutoplay();
heroLink.addEventListener("click",()=>filter(campaigns[campaign].filter));
