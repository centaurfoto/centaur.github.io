(()=>{
"use strict";
const KEY="centaur_ads_measurement_v2", LEGACY="centaur_ads_measurement_v1", SESSION="centaur_ads_contact_journey";
const TAG="AW-435208673", EVENT=TAG+"/vlpOCKmKpswdEOGDw88B", TTL=30*60*1000;
const LANDING="/glamour-fotozas-budapest/";
const path=location.pathname;
const isLanding=path===LANDING||path===LANDING+"index.html";
const isHome=path==="/"||path==="/index.html";
const isContact=path==="/contact.html";
if(!isLanding&&!isHome&&!isContact)return;
const banner=document.getElementById("centaur-measurement");
const prefs=document.getElementById("centaur-measurement-settings");
const reject=document.getElementById("centaur-measurement-reject");
const accept=document.getElementById("centaur-measurement-accept");
if(!banner||!prefs||!reject||!accept)return;
const getChoice=()=>{
  try{
    const v=localStorage.getItem(KEY);
    if(v==="granted"||v==="denied")return v;
    if(localStorage.getItem(LEGACY)==="denied")return "denied";
  }catch(_){}
  return null;
};
let choice=getChoice(), loaded=false;
const deny={ad_storage:"denied",analytics_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"};
const grant={...deny,ad_storage:"granted",ad_user_data:"granted"};
const active=()=>{
  if(isLanding)return true;
  try{return Number(sessionStorage.getItem(SESSION))>Date.now();}catch(_){return false;}
};
function start(){
  if(loaded||choice!=="granted"||!active())return;
  loaded=true;
  if(isLanding)try{sessionStorage.setItem(SESSION,String(Date.now()+TTL));}catch(_){}
  window.dataLayer=window.dataLayer||[];
  window.gtag=window.gtag||function(){window.dataLayer.push(arguments);};
  gtag("consent","default",deny);
  gtag("consent","update",grant);
  gtag("js",new Date());
  gtag("config",TAG,{allow_ad_personalization_signals:false,send_page_view:false,cookie_domain:"none",cookie_path:"/",cookie_prefix:"_centaur_ads"});
  const script=document.createElement("script");
  script.async=true;
  script.src="https://www.googletagmanager.com/gtag/js?id="+TAG;
  document.head.appendChild(script);
}
function display(open){
  banner.hidden=!open;
  prefs.setAttribute("aria-expanded",String(open));
}
function clearCookies(){
  for(const entry of document.cookie.split(";")){
    const key=entry.trim().split("=")[0];
    if(/^_centaur_ads_[A-Za-z0-9_]+$/.test(key))
      document.cookie=key+"=; Max-Age=0; Path=/; Secure; SameSite=Lax";
    if(isLanding&&/^_gcl_[A-Za-z0-9_]+$/.test(key))
      document.cookie=key+"=; Max-Age=0; Path="+LANDING+"; Secure; SameSite=Lax";
  }
}
function stop(reload){
  try{sessionStorage.removeItem(SESSION);}catch(_){}
  if(loaded)gtag("consent","update",deny);
  clearCookies();
  if(loaded&&reload)location.reload();
}
function choose(next){
  const wasGranted=choice==="granted";
  choice=next;
  let stored=false;
  try{localStorage.setItem(KEY,next);stored=true;}catch(_){}
  display(false);
  prefs.focus();
  if(next==="granted")start();
  else if(wasGranted||loaded)stop(stored);
}
prefs.hidden=!isLanding&&choice!=="granted"&&!active();
prefs.addEventListener("click",()=>{const open=banner.hidden;display(open);if(open)reject.focus();});
accept.addEventListener("click",()=>choose("granted"));
reject.addEventListener("click",()=>choose("denied"));
display(isLanding&&choice===null);
start();
window.addEventListener("storage",event=>{
  if(event.key!==KEY&&event.key!==null)return;
  choice=getChoice();
  if(choice!=="granted")stop(true);
  else start();
});
let last=-Infinity;
document.addEventListener("click",event=>{
  if(event.defaultPrevented||!loaded||choice!=="granted"||!active())return;
  const selector=isLanding?'#idopont a[href^="tel:"],#idopont a[href^="mailto:"]':isHome?'#kapcsolat a[href^="tel:"],#kapcsolat a[href^="mailto:"]':'a[href^="tel:"],a[href^="mailto:"]';
  const link=event.target.closest?.(selector);
  if(!link)return;
  const href=link.getAttribute("href");
  if(href!=="tel:+36305572999"&&!/^mailto:centaurfoto@gmail\.com(?:\?|$)/i.test(href))return;
  const now=Date.now();
  if(now-last<1200)return;
  last=now;
  gtag("event","conversion",{send_to:EVENT,value:0,currency:"HUF"});
});
})();