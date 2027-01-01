(()=>{
"use strict";
const KEY="centaur_ads_measurement_v3", LEGACY="centaur_ads_measurement_v2", SESSION="centaur_ads_contact_journey_v3";
const GA_KEY="centaur_analytics_measurement_v1", GA="G-T3EGN6T044";
const TAG="AW-435208673", EVENT=TAG+"/vlpOCKmKpswdEOGDw88B", TTL=30*60*1000;
const LANDING="/glamour-fotozas-budapest/";
const path=location.pathname;
const isLanding=path===LANDING||path===LANDING+"index.html";
const isHome=path==="/"||path==="/index.html";
const isContact=path==="/contact.html";
if(!isLanding&&!isHome&&!isContact)return;
// A marked homepage or Contact sitelink can be the first ad landing page.
const hasAdMarker=["gclid","gbraid","wbraid"].some(key=>{
  const value=new URLSearchParams(location.search).get(key);
  return value!==null&&/^[A-Za-z0-9_-]{1,250}$/.test(value);
});
const adsEntry=isLanding||((isHome||isContact)&&hasAdMarker);
const banner=document.getElementById("centaur-measurement");
const prefs=document.getElementById("centaur-measurement-settings");
const reject=document.getElementById("centaur-measurement-reject");
const accept=document.getElementById("centaur-measurement-accept");
const adsBox=document.getElementById("centaur-measurement-ads");
const analyticsBox=document.getElementById("centaur-measurement-analytics");
if(!banner||!prefs||!reject||!accept||!adsBox||!analyticsBox)return;
const getAnalytics=()=>{
  try{
    const v=localStorage.getItem(GA_KEY);
    if(v==="granted"||v==="denied")return v;
  }catch(_){}
  return null;
};
const getChoice=()=>{
  try{
    const v=localStorage.getItem(KEY);
    if(v==="granted"||v==="denied")return v;
    if(localStorage.getItem(LEGACY)==="denied"||localStorage.getItem("centaur_ads_measurement_v1")==="denied")return "denied";
  }catch(_){}
  return null;
};
let choice=getChoice(), analytics=getAnalytics(), loaded=false, gaLoaded=false, tagLoaded=false;
window["ga-disable-"+GA]=analytics!=="granted";
const deny={ad_storage:"denied",analytics_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"};
const active=()=>{
  if(adsEntry)return true;
  try{return Number(sessionStorage.getItem(SESSION))>Date.now();}catch(_){return false;}
};
function gaLocation(ads){
  const u=new URL(isLanding?LANDING:isHome?"/":"/contact.html",location.origin);
  if(ads){
    const params=new URLSearchParams(location.search);
    for(const k of ["gclid","gbraid","wbraid"]){
      const v=params.get(k);
      if(v&&/^[A-Za-z0-9_-]{1,250}$/.test(v))u.searchParams.set(k,v);
    }
  }
  return u.href;
}
function gaReferrer(){
  try{
    const u=new URL(document.referrer);
    return /^(https?:)$/.test(u.protocol)?u.origin+"/":"";
  }catch(_){return "";}
}
function start(){
  const ads=choice==="granted"&&active();
  const ga=analytics==="granted";
  if(!ads&&!ga)return;
  window.dataLayer=window.dataLayer||[];
  window.gtag=window.gtag||function(){window.dataLayer.push(arguments);};
  if(!tagLoaded)gtag("consent","default",deny);
  gtag("consent","update",{
    ...deny,
    ad_storage:ads?"granted":"denied",
    ad_user_data:ads?"granted":"denied",
    analytics_storage:ga?"granted":"denied"
  });
  if(!tagLoaded)gtag("js",new Date());
  if(ads&&!loaded){
    loaded=true;
    if(adsEntry)try{sessionStorage.setItem(SESSION,String(Date.now()+TTL));}catch(_){}
    gtag("config",TAG,{allow_ad_personalization_signals:false,send_page_view:false,cookie_domain:"none",cookie_path:"/",cookie_prefix:"_centaur_ads"});
  }
  if(ga&&!gaLoaded){
    gaLoaded=true;
    window["ga-disable-"+GA]=false;
    gtag("config",GA,{
      allow_google_signals:false,allow_ad_personalization_signals:false,
      cookie_domain:"none",cookie_path:"/",cookie_prefix:"_centaur_ga",cookie_expires:7776000,
      page_location:gaLocation(ads),page_referrer:gaReferrer()
    });
  }
  if(!tagLoaded){
    tagLoaded=true;
    const script=document.createElement("script");
    script.async=true;
    script.src="https://www.googletagmanager.com/gtag/js?id="+(ads?TAG:GA);
    document.head.appendChild(script);
  }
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
function clearAnalyticsCookies(){
  for(const entry of document.cookie.split(";")){
    const key=entry.trim().split("=")[0];
    if(/^_centaur_ga_[A-Za-z0-9_]+$/.test(key))
      document.cookie=key+"=; Max-Age=0; Path=/; Secure; SameSite=Lax";
  }
}
function apply(nextAds,nextGA,stored){
  const revokeAds=choice==="granted"&&nextAds!=="granted";
  const revokeGA=analytics==="granted"&&nextGA!=="granted";
  choice=nextAds;
  analytics=nextGA;
  window["ga-disable-"+GA]=analytics!=="granted";
  if(revokeAds){
    try{sessionStorage.removeItem(SESSION);}catch(_){}
    clearCookies();
  }
  if(revokeGA)clearAnalyticsCookies();
  if((revokeAds&&loaded)||(revokeGA&&gaLoaded)){
    if(stored){
      location.reload();
      return;
    }
    const ads=choice==="granted"&&active();
    gtag("consent","update",{
      ...deny,ad_storage:ads?"granted":"denied",ad_user_data:ads?"granted":"denied",
      analytics_storage:analytics==="granted"?"granted":"denied"
    });
  }
  start();
}
function syncInputs(){
  adsBox.checked=choice==="granted";
  analyticsBox.checked=analytics==="granted";
}
function choose(nextAds,nextGA){
  let stored=false;
  try{
    localStorage.setItem(KEY,nextAds);
    localStorage.setItem(GA_KEY,nextGA);
    stored=true;
  }catch(_){}
  display(false);
  prefs.focus();
  apply(nextAds,nextGA,stored);
  syncInputs();
}
prefs.hidden=false;
prefs.addEventListener("click",()=>{
  const open=banner.hidden;
  if(open)syncInputs();
  display(open);
  if(open)analyticsBox.focus();
});
accept.addEventListener("click",()=>choose(adsBox.checked?"granted":"denied",analyticsBox.checked?"granted":"denied"));
reject.addEventListener("click",()=>choose("denied","denied"));
syncInputs();
display(analytics===null||(adsEntry&&choice===null));
start();
window.addEventListener("storage",event=>{
  if(event.key!==KEY&&event.key!==GA_KEY&&event.key!==null)return;
  apply(getChoice(),getAnalytics(),true);
  syncInputs();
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