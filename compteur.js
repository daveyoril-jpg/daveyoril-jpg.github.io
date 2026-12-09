(function(){
var U='https://script.google.com/macros/s/AKfycbxyIUuFpkoOgAW7bN9E_C5yEn04sG7B_Afrtfp68lNvC2pMbTw3LUuWsjrNAgp5rSeJ/exec';
function id(){try{var v=localStorage.getItem('lk_id');if(!/^[a-z0-9]{8,40}$/.test(v||'')){v='';var c='abcdefghijklmnopqrstuvwxyz0123456789';for(var i=0;i<20;i++)v+=c[Math.floor(Math.random()*36)];localStorage.setItem('lk_id',v)}return v}catch(e){return 'anon'+Math.random().toString(36).slice(2,12)}}
function send(ev){try{var b=ev+'|'+id();if(!(navigator.sendBeacon&&navigator.sendBeacon(U,b)))fetch(U,{method:'POST',mode:'no-cors',body:b,keepalive:true})}catch(e){}}
var dl=/telecharger|android/.test(location.pathname);
var ev=dl?'visite_telechargement':'visite_jeu';
try{if(!sessionStorage.getItem('lk_'+ev)){sessionStorage.setItem('lk_'+ev,'1');send(ev)}}catch(e){send(ev)}
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a.dl');if(a)send('clic_telecharger')},true);
})();
