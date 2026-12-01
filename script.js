(function(){
var reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
document.addEventListener('click',function(e){
  var link=e.target.closest('a[href]');
  if(!link||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||link.target||link.hasAttribute('download'))return;
  var destination=new URL(link.href,location.href);
  if(destination.origin!==location.origin||destination.pathname===location.pathname||! /\.html?$/i.test(destination.pathname))return;
  e.preventDefault();
  if(reduce){location.assign(destination.href);return}
  document.documentElement.classList.add('page-leaving');
  setTimeout(function(){location.assign(destination.href)},360);
});
/* huruf nama bergelombang */
var nm=document.getElementById('name');
if(nm){var idx=0;'Fajar Satria'.split(' ').forEach(function(w){var s=document.createElement('span');s.className='w';w.split('').forEach(function(c){var l=document.createElement('span');l.textContent=c;l.style.setProperty('--i',idx++);s.appendChild(l)});nm.appendChild(s)})}
document.querySelectorAll('.bar i').forEach(function(b){b.style.width=b.dataset.w+'%'});
/* filter proyek */
var filters=document.getElementById('filters');if(filters)filters.addEventListener('click',function(e){
  var b=e.target.closest('button');if(!b)return;
  this.querySelectorAll('button').forEach(function(x){x.classList.toggle('on',x===b)});
  document.querySelectorAll('.card').forEach(function(c){c.classList.toggle('hide',b.dataset.f!=='all'&&c.dataset.c!==b.dataset.f)});
});
/* tilt kartu */
document.querySelectorAll('.card').forEach(function(c){
  c.addEventListener('mousemove',function(e){if(reduce)return;var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.transform='perspective(700px) rotateY('+x*14+'deg) rotateX('+(-y*14)+'deg) translateY(-6px)'});
  c.addEventListener('mouseleave',function(){c.style.transform=''});
});
/* riak pada tombol */
document.addEventListener('click',function(e){
  var t=e.target.closest('.btn,.mail');if(!t)return;
  var r=t.getBoundingClientRect(),s=Math.max(r.width,r.height),d=document.createElement('span');
  d.className='rip';d.style.cssText='width:'+s+'px;height:'+s+'px;left:'+(e.clientX-r.left-s/2)+'px;top:'+(e.clientY-r.top-s/2)+'px';
  t.appendChild(d);setTimeout(function(){d.remove()},700);
});
/* salin email */
var toast=document.getElementById('toast');
var toastTimer;
function say(m,duration){toast.textContent=m;toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(function(){toast.classList.remove('show')},duration||2000)}
var mail=document.getElementById('mail');if(mail)mail.addEventListener('click',function(){
  var t=this.textContent;
  try{navigator.clipboard.writeText(t).then(function(){say('Email disalin')},function(){say('Salin manual: '+t)})}catch(e){say('Salin manual: '+t)}
});
var contactForm=document.getElementById('contact-form');
if(contactForm)contactForm.addEventListener('submit',function(e){
  e.preventDefault();
  var message=document.getElementById('contact-message').value.trim();
  if(!message){say('Tulis pesanmu dulu');document.getElementById('contact-message').focus();return}
  var name=document.getElementById('contact-name').value.trim();
  var text=(name?'Halo, saya '+name+'.\n\n':'Halo!\n\n')+message;
  var destination='https://wa.me/6287720477183?text='+encodeURIComponent(text);
  window.open(destination,'_blank','noopener,noreferrer');
});
if(document.getElementById('feedback-form')){
/* kritik dan saran ke email */
var kind='Kritik';
var nameInput=document.getElementById('fn'),anonymousInput=document.getElementById('anonymous');
anonymousInput.addEventListener('change',function(){nameInput.disabled=this.checked});
nameInput.disabled=anonymousInput.checked;
document.getElementById('seg').addEventListener('click',function(e){
  var b=e.target.closest('button');if(!b)return;kind=b.dataset.t;
  this.querySelectorAll('button').forEach(function(x){x.classList.toggle('on',x===b)});
});
function compose(){
  var n=anonymousInput.checked?'':nameInput.value.trim(),m=document.getElementById('fm').value.trim();
  if(!m){say('Tulis pesanmu dulu');document.getElementById('fm').focus();return null}
  return{to:'fajaredztdr@gmail.com',subj:kind+' untuk portofolio Fajar Satria',name:n,message:m,body:'Pengirim: '+(n||'Anonim')+'\n\n'+m};
}
var feedbackForm=document.getElementById('feedback-form');
feedbackForm.addEventListener('submit',function(e){
  e.preventDefault();
  var c=compose();if(!c)return;
  var button=document.getElementById('send');
  button.disabled=true;
  say('Mengirim pesan...');
  var payload={_subject:c.subj,_captcha:'false',message:c.body};
  if(c.name)payload.name=c.name;
  fetch('https://formsubmit.co/ajax/'+encodeURIComponent(c.to),{
    method:'POST',
    headers:{'Content-Type':'application/json','Accept':'application/json'},
    body:JSON.stringify(payload)
  }).then(function(response){
    return response.json().then(function(result){
    if(!response.ok||!(result.success===true||result.success==='true')){
      var detail=result.message||'Layanan email menolak pesan (HTTP '+response.status+').';
      if(/needs activation|activate form/i.test(detail)){
        detail='FormSubmit belum diaktifkan. Pemilik situs perlu membuka email dari FormSubmit dan mengeklik tautan aktivasi.';
      }
      throw new Error(detail);
    }
      say('Pesan diterima layanan email. Jika ini pengiriman pertama, verifikasi alamat penerima melalui email FormSubmit.',6000);
      feedbackForm.reset();
      nameInput.disabled=false;
    });
  }).catch(function(error){
    say('Pesan gagal dikirim: '+(error.message||'periksa koneksi dan coba lagi.'),6000);
  }).then(function(){
    button.disabled=false;
  });
});
document.getElementById('cp').addEventListener('click',function(){
  var c=compose();if(!c)return;
  try{navigator.clipboard.writeText('Kepada: '+c.to+'\nSubjek: '+c.subj+'\n\n'+c.body).then(function(){say('Pesan disalin')},function(){say('Gagal menyalin')})}catch(e){say('Gagal menyalin')}
});
}
/* gelembung */
var cv=document.getElementById('bubbles'),cx=cv.getContext('2d'),W,H,bs=[];
function size(){var d=devicePixelRatio||1;W=cv.width=innerWidth*d;H=cv.height=innerHeight*d;cx.setTransform(d,0,0,d,0,0)}
size();addEventListener('resize',size);
function mk(x,y,fast){return{x:x,y:y,r:4+Math.random()*(fast?12:22),v:.4+Math.random()*(fast?1.6:1.1),p:Math.random()*6.3,a:.25+Math.random()*.35}}
for(var i=0;i<36;i++)bs.push(mk(Math.random()*innerWidth,Math.random()*innerHeight));
function burst(x,y,n){for(var i=0;i<n;i++)bs.push(mk(x+(Math.random()-.5)*50,y+(Math.random()-.5)*30,true))}
addEventListener('pointerdown',function(e){burst(e.clientX,e.clientY,9)});
var lm=0;addEventListener('pointermove',function(e){var t=Date.now();if(t-lm>140){lm=t;burst(e.clientX,e.clientY,1)}});
function tick(){
  cx.clearRect(0,0,innerWidth,innerHeight);
  for(var i=bs.length-1;i>=0;i--){var b=bs[i];b.y-=b.v;b.p+=.03;b.x+=Math.sin(b.p)*.5;
    if(b.y<-30){if(i<36){b.y=innerHeight+30;b.x=Math.random()*innerWidth}else{bs.splice(i,1);continue}}
    cx.beginPath();cx.arc(b.x,b.y,b.r,0,6.283);cx.fillStyle='rgba(232,253,255,'+b.a*.35+')';cx.fill();
    cx.lineWidth=2;cx.strokeStyle='rgba(232,253,255,'+(b.a+.25)+')';cx.stroke();
    cx.beginPath();cx.arc(b.x-b.r*.35,b.y-b.r*.35,b.r*.2,0,6.283);cx.fillStyle='rgba(255,255,255,.8)';cx.fill();
  }
  requestAnimationFrame(tick);
}
if(!reduce)tick();
})();
