// BUY MANY: buy a quantity of one market item, then keep it in the barn or place it one by one.
var BM_MAX=100; // keep equal to the limit in actions/shop.ts
function buyManyDlg(it){
 if(PEND)return;
 if(it.out&&outLocked()){toast(outLockMsg());return}
 if(S.level<it.lvl){toast(it.name+" unlocks at level "+it.lvl);return}
 var max=Math.min(BM_MAX,it.cost>0?Math.floor(S.coins/it.cost):BM_MAX);
 if(max<1){toast(it.name+" costs "+it.cost+" coins. You have "+S.coins+".");return}
 var w=document.createElement("div");
 w.style.cssText="position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center";
 w.innerHTML="<div style='background:#fff;color:#222;border-radius:14px;padding:16px;width:280px;max-width:90%;text-align:center'>"+
  "<b class='bmT'></b><div style='margin:12px 0'><button class='btn bmL'>&minus;</button> "+
  "<input class='bmQ' type='number' inputmode='numeric' value='1' min='1' style='width:70px;font-size:18px;text-align:center'> "+
  "<button class='btn bmP'>+</button></div><div class='bmC'></div>"+
  "<button class='btn bmB' style='width:100%;margin-top:10px'>&#127969; Store all in Barn</button>"+
  "<button class='btn bmF' style='width:100%;margin-top:8px'>&#128205; Place one by one</button>"+
  "<button class='btn alt bmX' style='width:100%;margin-top:8px'>Cancel</button></div>";
 function q(c){return w.querySelector(c)}
 var inp=q(".bmQ");
 function num(){return Math.max(1,Math.min(max,parseInt(inp.value,10)||1))}
 function show(){q(".bmC").textContent="Total: "+(num()*it.cost)+" coins (max "+max+")"}
 q(".bmT").textContent=it.icon+" "+it.name;
 q(".bmL").onclick=function(){inp.value=Math.max(1,num()-1);show()};
 q(".bmP").onclick=function(){inp.value=Math.min(max,num()+1);show()};
 inp.oninput=show;inp.onchange=function(){inp.value=num();show()};
 q(".bmX").onclick=function(){w.remove()};
 q(".bmB").onclick=function(){var n=num();w.remove();buyManyDo(it,n,false)};
 q(".bmF").onclick=function(){var n=num();w.remove();buyManyDo(it,n,true)};
 show();document.body.appendChild(w)}

function buyManyDo(it,n,place){
 if(S.coins<it.cost*n){toast("Not enough coins.");return}
 var ids=[],base="d"+Date.now().toString(36),k,o;
 for(k=0;k<n;k++){
  o={id:base+k.toString(36)+Math.floor(Math.random()*46656).toString(36),k:it.id,c:0,r:0,s:1};
  if(it.fruit)o.t=nowT();
  ids.push(o.id);S.dc.push(o)}
 S.coins-=it.cost*n;
 send("farmBuyMany",[TOKEN,it.id,ids]); // ONE saved action for all items
 paint();
 if(!place){$("mCoins").textContent="\uD83E\uDE99 "+S.coins;toast("\u2705 "+n+" x "+it.name+" added to barn");return}
 $("mkt").style.display="none";BUYING=0;
 setEdit0(true);
 PLACING={t:"d",id:ids[0]};
 editUI();drawAll();
 toast("Tap a tile to place each one. The rest stay in your barn.")}
