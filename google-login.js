/* China Trip Google OAuth bridge, load AFTER app-v8.js */
(()=>{'use strict';
const BASE='https://ijqcahjvljhlkubyxygq.supabase.co';
const KEY='sb_publishable_KPP1QhUXxrfjiDUfKg7ZZQ_bd9nuWkg';
const HOME='https://francescofdamico-ai.github.io/CHINA-TRIP-2026/';
const STORAGE='china-trip-auth-token';
const allowed=new Set(['2502b629-eb16-40d2-a6cd-907014af931f','bb6655ab-c0ad-41cc-a775-1f2736379231','68221743-4c7e-478b-8926-be549b9c2af6','84599a9c-306d-4f21-8279-30523f016171','9c6fc2aa-0f84-45ac-b915-a33d43db52a2']);
const box=document.getElementById('loginbox');
if(box){const b=document.createElement('button');b.type='button';b.className='button full';b.textContent='Continua con Google';b.style.marginBottom='15px';box.prepend(b);b.onclick=()=>{const state=crypto.randomUUID();sessionStorage.setItem('china-google-state',state);const url=new URL(BASE+'/auth/v1/authorize');url.searchParams.set('provider','google');url.searchParams.set('redirect_to',HOME);url.searchParams.set('state',state);location.assign(url.toString())};}
const params=new URLSearchParams(location.hash.slice(1));const access=params.get('access_token');const error=params.get('error_description')||params.get('error');
if(error||access){history.replaceState(null,'',location.pathname+location.search);}
if(error){alert('Accesso Google non riuscito: '+error);return;}
if(!access)return;
(async()=>{try{
const headers={apikey:KEY,Authorization:'Bearer '+access};
const r=await fetch(BASE+'/auth/v1/user',{headers});if(!r.ok)throw Error('Sessione Google non valida');const u=await r.json();
if(!allowed.has(u.id))throw Error('Questo account Google non corrisponde a uno dei cinque UID autorizzati. Non concedere accesso tramite la sola email: occorre collegare l’identità Google all’utente Supabase esistente.');
const m=await fetch(BASE+'/rest/v1/trip_members?select=user_id&user_id=eq.'+encodeURIComponent(u.id),{headers});if(!m.ok)throw Error('Impossibile verificare le autorizzazioni');const rows=await m.json();if(!Array.isArray(rows)||!rows.some(x=>x.user_id===u.id))throw Error('Account non presente tra i membri autorizzati');
sessionStorage.setItem(STORAGE,JSON.stringify({token:access,user:u}));location.reload();
}catch(e){sessionStorage.removeItem(STORAGE);alert(e.message);}}
)();
})();
