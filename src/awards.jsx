import React,{useEffect,useId,useState} from 'react';
import {Check,Mail,Sparkles,Trophy,UserRound,Vote,Lock,RefreshCw,ImagePlus} from 'lucide-react';
import {Panel} from './ui.jsx';
import {loadImage} from './upload.mjs';
import {categories as defaultCategories} from './data.mjs';
import './awards-vote.css';

export const awardPhase={draft:'Votación por abrir',open:'Votación abierta',closed:'Votación cerrada',revealed:'Ganadores revelados'};
const personLabel=person=>person.distinction?person.name+' · '+person.distinction:person.name;
const normalize=value=>value.normalize('NFD').replace(/\p{M}/gu,'').toLocaleLowerCase('es');
const decorations=['mitten','gamepad','gift','bell','snowman','crystal','tree'];
const accents=['#a62b3d','#244d84','#26664e','#80511f','#624482','#116582','#973753'];
const awardArtKey=value=>normalize(value).replace(/\bchow\b/g,'show').replace(/\breyna\b/g,'reina').trim();
const awardArtByTitle=new Map(defaultCategories.map(c=>[awardArtKey(c.title),c.art]));
const awardArt=category=>awardArtByTitle.get(awardArtKey(category.title))??'/assets/scene/awards-guide.webp';
const hints={ship:'Escribe la pareja, por ejemplo: Ana + Luis. Vale hetero, homo y lo que surja.',team:'Escribe el nombre del equipo que se lleva tu voto.'};

function PersonPicker({roster,value,onChange,disabled}){
  const name=useId();
  const [filter,setFilter]=useState('');
  const tokens=normalize(filter).trim().split(/\s+/).filter(Boolean);
  const matching=roster.filter(person=>person.id===value||tokens.every(token=>normalize(personLabel(person)).includes(token)));
  return <div className="vote-picker">
    <label>Buscar en el padrón<input type="search" placeholder="Nombre o apellido" value={filter} disabled={disabled} onChange={event=>setFilter(event.target.value)}/></label>
    <fieldset className="vote-people" disabled={disabled}><legend>¿Quién se lleva tu voto?</legend>
      {matching.map(person=><label key={person.id} data-selected={person.id===value}><input type="radio" name={name} checked={person.id===value} onChange={()=>onChange(person.id)}/><UserRound size={15} aria-hidden="true"/><span>{personLabel(person)}</span></label>)}
      {!matching.length&&<small role="status">No hay coincidencias en el padrón.</small>}
    </fieldset>
  </div>;
}
function Extras({reason,setReason,photo,setPhoto,setError,disabled}){
  const [uploading,setUploading]=useState(false);
  async function upload(event){
    const input=event.currentTarget;
    setUploading(true);setPhoto('');setError('');
    try{setPhoto(await loadImage(input.files[0]));}
    catch(error){input.value='';setError(error.message);}
    finally{setUploading(false);}
  }
  return <details className="vote-extras">
    <summary><ImagePlus size={15}/> Añadir un porqué o una foto <small>(opcional)</small></summary>
    <label>¿Por qué lo/la votas?<textarea rows="2" maxLength={200} value={reason} disabled={disabled} placeholder="Cuéntanos el motivo, si quieres" onChange={event=>setReason(event.target.value)}/></label>
    <label className="photo-drop">Foto o evidencia · opcional<input type="file" accept="image/png,image/jpeg,image/webp" disabled={disabled||uploading} onChange={upload}/></label>
    {photo&&<img className="admin-preview" src={photo} alt="Vista previa de la foto"/>}
  </details>;
}
function VoteCard({category,index,state,ask,notify,openProfile}){
  const [member,setMember]=useState(''),[text,setText]=useState(''),[reason,setReason]=useState(''),[photo,setPhoto]=useState('');
  const [message,setMessage]=useState(''),[busy,setBusy]=useState(false),[celebrate,setCelebrate]=useState(false),[revealed,setRevealed]=useState(false);
  const identity=state.awardProfile;
  const kind=category.kind??'person';
  const free=kind!=='person';
  const mine=state.myVotes?.[category.id];
  const winner=state.winners?.[category.id];
  const ready=free?text.trim().length>=2:Boolean(member);
  async function vote(event){
    event.preventDefault();
    if(busy||!ready)return;
    setBusy(true);setMessage('');
    const input={action:'ballot',category:category.id,...(free?{text}:{member}),reason,photo};
    const result=await ask(input,true,error=>setMessage(error.message));
    setBusy(false);
    if(result){notify('¡Tu voto quedó guardado!');setCelebrate(true);setTimeout(()=>setCelebrate(false),1600);}
  }
  const artwork=awardArt(category);
  return <article className="award-card" style={{'--award-accent':accents[index%accents.length]}}>
    {celebrate&&<div className="vote-stars" aria-hidden="true">{Array.from({length:12},(_,i)=><b key={i} style={{'--angle':i*30+'deg'}}>✦</b>)}</div>}
    <header className="award-card-top">
      <span className="award-seal"><Trophy size={12}/> Categoría {index+1}</span>
      <img className="award-card-sticker" src={artwork} alt="" width="240" height="240" loading="lazy" decoding="async"/>
      <h2>{category.title.replace(/\bchow\b/i,'show').replace(/\breyna\b/i,'reina')}</h2>
    </header>
    {state.phase==='revealed'?(identity?(revealed?<div className="award-reveal"><Trophy size={34}/><strong>{winner?.labels?.join(' y ')||'Sin votos válidos'}</strong>{winner?.votes>0&&<p>{winner.votes} {winner.votes===1?'voto':'votos'} por ganador</p>}</div>:
      <button className="btn btn-gold" onClick={()=>setRevealed(true)}><Mail size={18}/> Abrir el sobre</button>):
      <button className="btn btn-outline" onClick={()=>openProfile(true)}>Abrir mi pasaporte</button>):
    <div className="award-card-body">
      {!identity?<button className="btn btn-outline" onClick={()=>openProfile(true)}><UserRound size={16}/> Entrar con mi nombre para votar</button>:
       mine?<p className="vote-stamp" role="status"><Check size={17}/> Tu voto: <strong>{mine}</strong></p>:
       state.phase==='open'?<form className="stack-form vote-form" onSubmit={vote}>
        {free&&<label>{kind==='ship'?'¿Qué ship te gusta?':'¿Qué team se lo merece?'}<input value={text} maxLength={80} required placeholder={kind==='ship'?'Ej. Ana + Luis':'Nombre del equipo'} onChange={event=>setText(event.target.value)}/><small>{hints[kind]}</small></label>}
          {!free&&<PersonPicker roster={state.awardRoster} value={member} onChange={setMember} disabled={busy}/>}
          <Extras reason={reason} setReason={setReason} photo={photo} setPhoto={setPhoto} setError={setMessage} disabled={busy}/>
        {message&&<p role="alert" className="alert">{message}</p>}
        <button className="btn btn-red" disabled={!ready||busy}><Vote size={16}/> Confirmar voto</button>
      </form>:<p>{state.phase==='draft'?'La votación todavía no abre.':'La votación ha cerrado.'}</p>}
    </div>}
  </article>;
}

export function StandingsList({data}){
  if(!data)return null;
  return <div className="standings">
    <p className="standings-count"><Sparkles size={15}/> {data.voters} de {data.roster} integrantes ya votaron</p>
    <div className="standings-grid">{data.categories.map(category=>{
      const top=category.entries[0]?.votes||1;
      return <section key={category.id} className="standings-card">
        <h3>{category.title}</h3>
        {category.entries.length?<>
          <p className="standings-leader"><Trophy size={14}/> {category.leaders.length>1?'Empate: ':'Va ganando: '}<strong>{category.leaders.join(' · ')}</strong></p>
          <ol>{category.entries.slice(0,5).map(entry=><li key={entry.key}><span>{entry.label}</span><b>{entry.votes}</b><i style={{width:Math.max(6,entry.votes/top*100)+'%'}}/>
            {(entry.reasons.length>0||entry.photos.length>0)&&<details><summary>{entry.reasons.length} motivo(s){entry.photos.length>0&&' · '+entry.photos.length+' foto(s)'}</summary>
              {entry.reasons.map((reason,i)=><p key={i}>“{reason}”</p>)}
              <div className="standings-photos">{entry.photos.map(src=><img key={src} src={src} alt="Foto enviada por un votante" loading="lazy"/>)}</div></details>}
          </li>)}</ol></>:<p className="standings-empty">Aún sin votos.</p>}
      </section>;
    })}</div>
  </div>;
}
function StandingsPanel({state,ask}){
  const [code,setCode]=useState(()=>{try{return sessionStorage.getItem('resultsCode')??'';}catch{return '';}});
  const [data,setData]=useState(null),[error,setError]=useState(''),[loading,setLoading]=useState(false);
  async function load(value=code,quiet=false){
    if(!value)return;
    if(!quiet)setLoading(true);
    const result=await ask({action:'standings',code:value},true,e=>{setError(e.message);setData(null);});
    if(!quiet)setLoading(false);
    if(result?.standings){setData(result.standings);setError('');try{sessionStorage.setItem('resultsCode',value);}catch{}}
  }
  useEffect(()=>{
    if(!data)return;
    const timer=setInterval(()=>{if(!document.hidden)void load(code,true);},20000);
    return()=>clearInterval(timer);
  },[data,code]);
  return <section className="standings-panel" aria-labelledby="standings-title">
    <h2 id="standings-title"><Lock size={18}/> Panel privado · cómo van las categorías</h2>
    <p>Solo lo ven las personas autorizadas. El resto del equipo no ve quién va ganando.</p>
    {!data?<form className="stack-form" onSubmit={event=>{event.preventDefault();void load();}}>
      <label>Código de resultados<input type="password" value={code} required onChange={event=>setCode(event.target.value)} autoComplete="off"/></label>
      {error&&<p role="alert" className="alert">{error}</p>}
      <button className="btn btn-navy" disabled={loading}><Lock size={16}/> Ver resultados</button>
    </form>:<>
      <button className="btn btn-outline" onClick={()=>load()} disabled={loading}><RefreshCw size={16}/> Actualizar</button>
      <StandingsList data={data}/>
    </>}
  </section>;
}
export function Awards(props){
  const {state,openProfile,online}=props;
  const visibleCategories=online?state.categories:defaultCategories.map((category,i)=>({id:String(i+1),...category}));
  return <Panel title="CENDII Awards" kicker="La gala de CENDIIWISH" description="Elige a quién le das tu voto en cada categoría. Un voto por categoría." theme="awards">
    <img className="activity-mascot awards-mascot" src="/assets/scene/awards-guide.webp" alt="CENDII de gala"/><div className="gala-board">
      <div className="gala-garland" aria-hidden="true">{Array.from({length:16},(_,i)=><i key={i} style={{'--bulb':i%3,'--drop':Math.sin(i/15*Math.PI)*24+'px'}}/>)}</div>
      <div className="award-session">
        <span className="gala-state"><Sparkles size={16}/> {awardPhase[state.phase]}</span>
        {state.awardProfile?<p><Check size={17}/> Un voto por categoría · {personLabel(state.awardProfile)}</p>:
          <button className="btn btn-gold" onClick={()=>openProfile(true)}><UserRound size={16}/> Mi pasaporte</button>}
      </div>
      <div className="award-cards">{!online&&<p className="community-warning">Vista de categorías · conecta la comunidad para votar.</p>}{visibleCategories.map((category,index)=><VoteCard key={category.id} {...props} category={category} index={index}/>)}</div>
      {state.canSeeStandings&&<StandingsPanel {...props}/>}
    </div>
  </Panel>;
}
