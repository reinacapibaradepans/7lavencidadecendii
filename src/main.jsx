import React,{useState,useEffect,useCallback} from 'react';
import {createRoot} from 'react-dom/client';
import {Menu,X,UserRound,Snowflake,Settings2,Gift} from 'lucide-react';
import {Brand,Home,HomeSection,Footer,Mascot,nav,sections,goToSection,Link} from './ui.jsx';
import {Arcade} from './arcade.jsx';
import {Oracle,Customize} from './experiences.jsx';
import {Memes,Letters,Ranking,Admin} from './community.jsx';
import {Awards} from './awards.jsx';
import {Music} from './music.jsx';
import {levels,thresholds,fortune,gameMap} from './data.mjs';
import {officialAssets} from './official.mjs';
import './style.css';
import './winter.css';
import './village.css';
import './celestial.css';
import './immersive.css';
import './scene31.css';
import {Celestial} from './celestial.jsx';

const initial={revision:-1,profile:{alias:'',xp:0,records:{},stamps:[]},ranking:[],memes:[],letters:[],categories:[],nominees:[],people:[],questions:[],music:[],settings:{},myBallots:{},awardProfile:null,rosterReady:false,awardRoster:[],awardNominations:[],myVotes:{},winners:null,canSeeStandings:false,phase:'draft'};
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}};
const write=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));}catch{}};
const route=()=>location.hash==='#mapa'?['recorrido']:location.hash.startsWith('#/')?location.hash.slice(2).split('/'):[ 'inicio' ];
async function api(input){
  const result=await fetch('/api/community',input?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(input)}:undefined);
  const payload=await result.json().catch(()=>({}));
  if(!result.ok)throw Object.assign(new Error(payload.error??'Comunidad compartida pendiente de configuración.'),{code:payload.code});
  return payload;
}
const opening=['Preparando la chocolatada…','Encendiendo las luces…','Buscando a los voluntarios perdidos…','Envolviendo regalos…','Despertando al perrito…','Calentando la chocolatada…'];
function App(){
  const [[page,sub],setRoute]=useState(route);
  const [state,setState]=useState(initial),[online,setOnline]=useState(false),[loading,setLoading]=useState(true),[menu,setMenu]=useState(false),[profile,setProfile]=useState(false),[toast,setToast]=useState(''),[help,setHelp]=useState(null);
  const [email,setEmail]=useState('');
  const [passportError,setPassportError]=useState(''),[entering,setEntering]=useState(false),[emailSent,setEmailSent]=useState(false);
  const [reduce,setReduce]=useState(()=>read('motion',matchMedia('(prefers-reduced-motion: reduce)').matches));
  const passportDialog=React.useRef(null),afterPassport=React.useRef(null);
  useEffect(()=>{if(profile&&passportDialog.current&&!passportDialog.current.open)passportDialog.current.showModal();},[profile]);
  const [storm,setStorm]=useState(0);
  useEffect(()=>{setStorm(v=>v+1);},[page,sub,loading]);
  const [loadingMessage]=useState(()=>opening[Math.floor(Math.random()*opening.length)]);
  const refresh=useCallback(()=>api().then(next=>{setState(current=>next.revision>=current.revision?next:current);setOnline(true);}).catch(()=>{}),[]);
  useEffect(()=>{
    const change=()=>{setRoute(route());setMenu(false);setHelp(null);};
    window.addEventListener('hashchange',change);
    refresh().finally(()=>setLoading(false));
    const poll=setInterval(()=>{if(!document.hidden)void refresh();},16000);
    return()=>{clearInterval(poll);window.removeEventListener('hashchange',change);};
  },[refresh]);
  useEffect(()=>{document.documentElement.dataset.motion=reduce?'off':'on';write('motion',reduce);},[reduce]);
  useEffect(()=>{
    const frame=requestAnimationFrame(()=>{
      if(page==='admin'||(page==='arcade'&&Object.hasOwn(gameMap,sub))){window.scrollTo({top:0,behavior:'instant'});return;}
      window.scrollTo({top:0,behavior:'instant'});
    });
    return()=>cancelAnimationFrame(frame);
  },[page,sub,loading]);

  useEffect(()=>{if(!toast)return;const timer=setTimeout(()=>setToast(''),4300);return()=>clearTimeout(timer);},[toast]);
  const ask=useCallback(async(input,silent=false,onError)=>{
    try{const result=await api(input);if(result.profile)setState(current=>result.revision>=current.revision?result:current);return result;}
    catch(error){onError?.(error);if(!silent)setToast(error.message);return null;}
  },[]);
  const earn=useCallback(activity=>{if(state.profile.id)void ask({action:'activity',activity},true);},[state.profile.id,ask]);
  const openProfile=(forAwards=false,afterEntry=null)=>{
    afterPassport.current=afterEntry;
    setEmail('');
    setEmailSent(false);
    setPassportError('');
    setProfile(true);
  };
  const profileLabel=state.awardProfile?'Mi pasaporte':state.profile.alias||'Mi pasaporte';
  async function enterPassport(event){
    event.preventDefault();
    if(entering)return;
    setPassportError('');setEntering(true);setEmailSent(false);
    try{
      const supabaseUrl=import.meta.env.VITE_SUPABASE_URL;
      const supabaseAnonKey=import.meta.env.VITE_SUPABASE_ANON_KEY;
      if(!supabaseUrl||!supabaseAnonKey)throw new Error('El acceso por correo todavía no está configurado.');
      await api({action:'checkEmail',email:email.trim().toLowerCase()});
      const response=await fetch(supabaseUrl.replace(/\/$/,'')+'/auth/v1/otp?redirect_to='+encodeURIComponent(location.origin+'/'),{
        method:'POST',headers:{'Content-Type':'application/json',apikey:supabaseAnonKey},
        body:JSON.stringify({email:email.trim().toLowerCase(),create_user:true})
      });
      const payload=await response.json().catch(()=>({}));
      if(!response.ok)throw new Error(payload.msg||payload.message||payload.error_description||'No se pudo enviar el correo. Revisa la configuración de Supabase.');
      setEmailSent(true);setPassportError('Te enviamos un enlace de acceso. Revisa tu bandeja de entrada y spam.');
    }catch(error){setPassportError(error.message||'No se pudo enviar la invitación.');}
    finally{setEntering(false);}
  }
  useEffect(()=>{
    const hashParams=new URLSearchParams(location.hash.replace(/^#/,''));
    const accessToken=hashParams.get('access_token');
    if(!accessToken)return;
    history.replaceState(null,'',location.pathname+location.search);
    void ask({action:'emailLogin',accessToken},true,error=>setToast(error.message)).then(result=>{
      if(result){setProfile(false);setToast('¡Tu pasaporte CENDII está activado!');void refresh();}
    });
  },[ask,refresh]);
  const mode=!online?'Comunidad por configurar':state.demo?'Vista previa · modo de demostración':'';
  const settings={...state.settings,logo:state.settings.logo||officialAssets.logo,mascots:{...officialAssets.mascots,...state.settings.mascots}};
  const content={state:{...state,settings},ask,earn,online,openProfile,notify:setToast,sub,refresh};
  const selectedLevel=levels[thresholds.findLastIndex(n=>state.profile.xp>=n)];
  const components={arcade:Arcade,destino:Oracle,mascota:Customize,memes:Memes,cartitas:Letters,awards:Awards,ranking:Ranking};
  const Component=components[page];
  const cinematic=page==='inicio'||page==='recorrido';
  const main=page==='admin'?<Admin {...content}/>:Component?<div className={'celestial-activity activity-'+page}><div className="scene-snow" aria-hidden="true">{Array.from({length:55},(_,i)=><i key={i} style={{left:(i*73%101)+'%',animationDelay:-(i%13)+'s',animationDuration:(4+i%8)+'s',width:(2+i%5)+'px',height:(2+i%5)+'px'}}/>)}</div><div className="snow-transition" key={page} aria-hidden="true"/><div className="activity-return"><Link to="recorrido">← Volver a la estrella</Link><Link to="inicio">⌂ Portada</Link></div><Component {...content}/></div>:<Celestial page={page==='inicio'?'inicio':'recorrido'} settings={settings} earn={earn}/>;
  return <>
    <a className="skip" href="#main" onClick={e=>{e.preventDefault();const current=document.getElementById('main');current?.setAttribute('tabindex','-1');current?.focus();}}>Saltar al contenido</a>
    <header className={"header celestial-header "+(page!=='admin'?"cinematic-header":"")}><div className="header-inner wrap">
      <Link to="inicio" className="celestial-home-link" aria-label="Volver a la portada">✦ <span>CENDIIWISH</span></Link>
      <nav aria-label="Principal" className={menu?'primary-nav open':'primary-nav'}>
        {nav.map(([id,title,Icon])=><Link key={id} to={id} aria-current={page===id?'page':undefined}><Icon size={15}/>{title}</Link>)}
      </nav>
      <div className="header-actions">
        <button className="icon-btn motion-toggle" aria-pressed={reduce} aria-label="Reducir movimiento" title="Reducir movimiento" onClick={()=>setReduce(!reduce)}><Settings2 size={18}/></button>
        <button className="profile-trigger" aria-label={profileLabel} onClick={()=>openProfile()}><UserRound size={16}/><span>{profileLabel}</span></button>
        <button className="icon-btn mobile-menu" aria-expanded={menu} aria-label="Menú" onClick={()=>setMenu(!menu)}>{menu?<X size={23}/>:<Menu size={23}/>}</button>
      </div>
    </div></header>
    {main}<div key={storm} className="snow-curtain" aria-hidden="true">{Array.from({length:90},(_,i)=><i key={i} style={{left:(i*73.73%100)+'%', '--delay':(i%12*.035)+'s','--duration':(.85+i%7*.1)+'s','--size':(4+i%9)+'px','--drift':(i%2?110:-110)+'px'}}>❄</i>)}</div>
    <Footer settings={settings} mode={mode}/>
    <Music music={state.music} ask={ask} profile={state.profile} openProfile={openProfile}/>
    {!sub&&<div className="help-float">{help&&<div className="help-message"><button className="icon-btn" aria-label="Minimizar ayuda" onClick={()=>setHelp(null)}><X size={16}/></button><p>{help}</p><Link to="arcade">Ir al Arcade</Link></div>}
      <button className="help-trigger" aria-expanded={Boolean(help)} aria-label="Ayuda del pueblo" onClick={()=>setHelp(help?null:fortune[Math.floor(Math.random()*fortune.length)])}><Mascot settings={settings} variant="capa" fallback={<Gift size={21}/>}/></button></div>}
    {toast&&<div className="toast" role="status">{toast}</div>}
    {loading&&<div className="loading" role="status"><Mascot settings={settings} fallback={<Snowflake size={39}/>}/><strong>{loadingMessage}</strong><progress aria-label="Cargando"/></div>}
    {profile&&<dialog ref={passportDialog} className="profile-dialog" aria-labelledby="profile-title" onCancel={e=>{e.preventDefault();setProfile(false);}}>
      <button aria-label="Cerrar pasaporte" className="icon-btn dialog-close" onClick={()=>setProfile(false)}><X size={21}/></button>
      <span className="eyebrow"><Snowflake size={15}/> CENDII XP</span><h2 id="profile-title">Mi pasaporte</h2>
      {state.profile.id&&state.awardProfile? <>
        <p>{state.awardProfile.name}</p>
        <p className="passport-xp">{selectedLevel} · {state.profile.xp} XP</p>
        <div className="stamp-list">{state.profile.stamps.length?state.profile.stamps.map(s=><span key={s}>{s.replace('juego:','').replace('récord:','Récord · ')}</span>):<p>Tu primer sello te espera en el Arcade.</p>}</div>
        <div className="buttons"><button className="btn btn-outline" onClick={async()=>{if(await ask({action:'logout'}))setProfile(false);}}>Cerrar sesión</button></div>
      </>:<form className="stack-form" onSubmit={enterPassport}>
        <p>El pasaporte compartido se activa con tu correo autorizado. Te enviaremos un enlace personal para ingresar.</p>
        <label>Tu correo electrónico<input autoFocus type="email" value={email} required maxLength={254} autoComplete="email" placeholder="nombre@unsa.edu.pe" onChange={e=>{setEmail(e.target.value);setEmailSent(false);setPassportError('');}}/></label>
        {passportError&&<p className={emailSent?'success-message':'alert'} role="status">{passportError}</p>}
        <div className="buttons"><button className="btn btn-red" disabled={!online||entering||!email.trim()}>{entering?'Enviando…':'Enviar enlace de acceso'}</button></div>
        <small>Solo los correos incluidos en el padrón de CENDII podrán activar su pasaporte.</small>
      </form>}
    </dialog>}
  </>;
}
createRoot(document.getElementById('root')).render(<App/>);
