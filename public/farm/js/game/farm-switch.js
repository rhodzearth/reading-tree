// ===== SECOND FARMS: buy a farm, switch between farms =====
var FARM_PRICE_WF = 3000;
function farmNo(){return window.FARM_ACTIVE||1}
function canBuyFarm(){return (S.sz||8)>=120 && (S.fc||1)===(S.fno||1)}
function shutDlg(){$("dlg").style.display="none"}

function buyFarmDlg(){
  var dlg=$("dlg"),next=(S.fc||1)+1;
  if((S.wf||0)<FARM_PRICE_WF){toast("A new farm costs "+FARM_PRICE_WF+" white fruits. You have "+(S.wf||0)+".");return}
  $("dlgBody").innerHTML="<div style='font-size:38px;line-height:1'>\uD83C\uDFE1</div><div class='dtitle'>Buy new farm land?</div>"+
    "<div class='dsub'>Your farm is 120 x 120. Farm "+next+" costs <b>"+FARM_PRICE_WF+" white fruits</b>. It shares your barn with your other farms. Coins, level and neighbors are shared with your other farms.</div>"+
    "<div class='dbtns'><button class='btn alt' id='dNo'>No</button><button class='btn ok' id='dYes'>Yes</button></div>";
  dlg.style.display="flex";
  $("dNo").onclick=shutDlg;
  dlg.onclick=function(ev){if(ev.target===dlg)shutDlg()};
  $("dYes").onclick=function(){
    shutDlg();
    busyShow("Buying new farm...");
    flush(function(){
      call("farmBuySecond",[TOKEN],function(s){
        setState(s);
        switchFarm(s.fc||next);
      },function(m){busyHide();toast(m)});
    });
  };
}

function switchFarm(no){
  if(no>(S.fc||1)) return;
  flush(function(){
    if(Q.length||busy){toast("Still saving your farm. Wait a moment, then switch again.");return}
    window.FARM_ACTIVE=no;
    try{localStorage.setItem("farmActive_"+TOKEN.slice(-12),String(no))}catch(e){}
    busyShow("Opening farm "+no+"...");
    call("farmState",[TOKEN],function(s){
      busyHide();setState(s);
      $("field")._pan=[0,0];$("field")._z=1;$("field")._kabs=0;fitAll();
      toast("\uD83C\uDFE1 Farm "+no+(no===1?" (main)":""));
    },function(m){busyHide();toast(m)});
  });
}

function farmSwitchDlg(){
  var dlg=$("dlg"),n=S.fc||1,rows="",i;
  for(i=1;i<=n;i++){
    rows+="<div class='drow'><button class='btn "+(i===farmNo()?"":"alt")+"' data-f='"+i+"' style='width:100%'>\uD83C\uDFE1 Farm "+i+(i===1?" (main)":"")+(i===farmNo()?" \u2713":"")+"</button></div>";
  }
  $("dlgBody").innerHTML="<div class='dtitle'>Your farms</div><div class='dsub'>All your farms share coins, level, white fruits and the barn.</div>"+rows+
    "<div class='dbtns'><button class='btn alt' id='dNo'>Close</button></div>";
  dlg.style.display="flex";
  $("dNo").onclick=shutDlg;
  dlg.onclick=function(ev){if(ev.target===dlg)shutDlg()};
  [].forEach.call(dlg.querySelectorAll("[data-f]"),function(b){
    b.onclick=function(){shutDlg();var no=Number(b.dataset.f);if(no!==farmNo())switchFarm(no)};
  });
}

$("farmSwBtn").onclick=farmSwitchDlg;

// keep the farm switch button's label up to date after every state change
var _setStateMain=setState;
setState=function(s){_setStateMain(s);$("farmSwBtn").textContent="\uD83C\uDFE1 "+farmNo()+"/"+(S.fc||1)};