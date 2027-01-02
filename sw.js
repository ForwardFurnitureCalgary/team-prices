/* alerts-d29: shows a reminder (fixes still open, or no post up on a work day). It gets only a count, reads no price, and keeps no copy of the page. */
"use strict";
var S=self.registration.scope;
function box(){return caches.open("ff-alert")}
function put(k,v){return box().then(function(c){return c.put(S+"_"+k,new Response(String(v)))}).catch(function(){})}
function get(k){return box().then(function(c){return c.match(S+"_"+k)}).then(function(r){return r?r.text():""}).catch(function(){return""})}
self.addEventListener("install",function(){self.skipWaiting()});
self.addEventListener("activate",function(e){e.waitUntil(self.clients.claim())});
self.addEventListener("push",function(e){
 var n=0,p=0;try{var j=e.data.json();n=Math.max(0,Math.min(99,Math.floor(Number(j.n))||0));p=j.p?1:0}catch(_){}
 /* always shown, whatever came in: an iPhone switches reminders off when a push shows nothing */
 var go=n?"fix":p?"todo":"",t=n?(n===1?"1 ad still needs fixing":n+" ads still need fixing"):p?"No post up yet today":"FF Prices",
  b=n?(p?"And no post up yet today. Tap to get it done.":"Tap to see "+(n===1?"it.":"them.")):p?"Pick a piece, post it, tap Posted.":"Test reminder. Reminders work on this phone.";
 var show=self.registration.showNotification(t,{body:b,tag:go?"todo":"test",renotify:true,icon:S+"icon-192.png",data:{go:go}});
 e.waitUntil(Promise.all([show,go?put("open",n).then(function(){try{if(n&&self.navigator.setAppBadge)self.navigator.setAppBadge(n).catch(function(){})}catch(_){}return put("go",go)}):0]))});
self.addEventListener("notificationclick",function(e){
 var go=(e.notification.data||{}).go;e.notification.close();
 e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(function(L){
  var c=L.filter(function(x){return x.url.indexOf(S)===0})[0];
  if(c){if(go)c.postMessage({go:go});return c.focus().catch(function(){})}
  return self.clients.openWindow(S+(go?"#/"+go:""))}))});
