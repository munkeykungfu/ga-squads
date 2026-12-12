// Official Bandai errata for printed cards (English cards only). Hand-written: card rescans don't touch it.
// Add an entry when Bandai publish a correction; put their errata picture in img/errata/ and in sw.js CORE.
// carddata.js always holds the corrected card, so these notes explain where the printed card differs.
// items: t = what is corrected, d = the correction (HTML, [Keyword] tags allowed), ab = weapon or ability name to mark CORRECTED.
var ER={
 "DX01-U09A":{img:"img/errata/dx01-u09a.jpg",items:[
  {t:"Vengeful Echo",d:"No Energy cost. Ignore the [Energy 1] printed on the back of the card.",ab:"Vengeful Echo"},
  {t:"Illustrator",d:"The credit should read Chifuyu Yukishiro."}]},
 "DX01-U02":{img:"img/errata/dx01-u02.jpg",items:[
  {t:"Beam Rifle",d:"The After Attack Roll timing icon should be green, like every other After Attack Roll. Shown on the Rules side.",ab:"Beam Rifle"}]},
 "DX01-T20":{img:"img/errata/dx01-t20.jpg",items:[
  {t:"Card number",d:"The card number should read DX01-T20 (printed as DX01-T020)."}]}
};
(function(){
var WARN='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2 1 21h22L12 2zm-1 7h2l-.3 6h-1.4L11 9zm0 8h2v2h-2v-2z"/></svg>';
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function tx(s){return esc(s).replace(/\[([^\]]+)\]/g,function(m,k){return '<span class="kw'+(/^Energy/.test(k)?" en":"")+'">'+k+'</span>'})}
function get(k){return ER[k]}
function tag(k){return ER[k]?'<span class="erT">'+WARN+'Errata</span>':""}
function box(k){var e=ER[k];if(!e)return"";
 return '<div class="erBox" role="note"><h4>'+tag(k)+' Bandai have corrected this card</h4><ol>'
  +e.items.map(function(i){return '<li><b>'+esc(i.t)+':</b> '+tx(i.d)+'</li>'}).join("")+'</ol>'
  +(e.img?'<p class="erAct"><button type="button" class="sm" data-er="img" aria-pressed="false">See Bandai’s errata image</button></p>':"")
  +'<p class="mute">Official errata, English cards only. The details below already use the corrected card.</p></div>'}
// names of weapons and abilities to mark CORRECTED
function marks(k){var e=ER[k];return e?e.items.map(function(i){return i.ab}).filter(Boolean):[]}
window.ERR={get:get,tag:tag,box:box,marks:marks,words:function(k){return ER[k]?"errata":""}};
})();
