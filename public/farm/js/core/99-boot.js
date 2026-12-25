function bootLoad(){FCOV.to(30);call("farmState",[TOKEN],function(s){FCOV.to(90);picPreloadAll(function(f){FCOV.to(90+Math.round(9*f))},function(){try{setState(s);$("main").style.display=""}catch(e){busy=false;FCOV.done();toast("Page problem: "+(e&&e.message?e.message:e));return}FCOV.done();if(Q.length)kick()})},function(m){FCOV.fail(m)})}
if(!TOKEN)showMsg("Please log in to the Reading Tree first, then open Reading Farm from Settings > Games.");else{FCOV.to(10);
 try{Q=JSON.parse(localStorage.getItem(QK)||"[]")||[]}catch(e){Q=[]}
 bootLoad()}
