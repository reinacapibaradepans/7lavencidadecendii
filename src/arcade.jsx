import React,{useCallback,useEffect,useRef,useState} from 'react';
import {ArrowLeft,ArrowUpRight,Gamepad2,Gift,MoveUp,Snowflake,Sparkles,UserRound} from 'lucide-react';
import {games,gameMap} from './data.mjs';
import {Link,Mascot} from './ui.jsx';
import {Action} from './arcade/action.jsx';
import {Fusion} from './arcade/merges.jsx';
import './arcade/arcade.css';

const details={
  atrapa:{variant:'santa',icon:Gift,how:'Mueve la canasta con las flechas (o los botones en el celular) y atrapa los regalos que caen. Los dorados valen más. Esquiva las bolas de nieve y no dejes caer ninguno: tienes tres vidas.'},
  salto:{variant:'renoluz',icon:MoveUp,how:'Mueve al perrito con las flechas (o los botones en el celular). Rebota solo de nube en nube: recoge regalos, evita las bolas de nieve y no te caigas.'},
  fusion:{variant:'arbol',icon:Sparkles,how:'Apunta con el dedo o las flechas y suelta con un toque o con Espacio. Junta pares iguales. La partida termina cuando los adornos se quedan por encima de la línea.'},
};
const readRecord=id=>{try{return Number(localStorage.getItem('record:'+id))||0;}catch{return 0;}};

function GameRoom({id,state,ask,openProfile,notify,inline=false}){
  const [serial,setSerial]=useState(0),[local,setLocal]=useState(()=>readRecord(id));
  const attempt=useRef(null);
  const [saved,setSaved]=useState('');
  const profile=state.profile.id;
  const best=Math.max(local,state.profile.records[id]??0);
  const game=gameMap[id];
  const art=details[id];

  const onScore=useCallback(score=>{
    if(score<=readRecord(id))return;
    try{localStorage.setItem('record:'+id,String(score));}catch{}
    setLocal(current=>Math.max(current,score));
  },[id]);
  const onBegin=useCallback(()=>{
    if(!attempt.current&&profile)attempt.current={request:ask({action:'gameStart',game:id},true),submitted:false};
  },[ask,id,profile]);
  useEffect(()=>{onBegin();},[onBegin,id,serial]);
  function onFinish(score){
    onScore(score);
    const round=attempt.current;
    if(!round||round.submitted||score<=0)return;
    round.submitted=true;
    void round.request.then(ticket=>{
      if(!ticket?.ticket)return;
      return ask({action:'gameFinish',ticket:ticket.ticket,score},true).then(result=>{
        if(result){setSaved('Puntuación guardada en tu pasaporte.');notify('Puntuación guardada.');}
      });
    });
  }
  function restart(score){
    onFinish(score);
    attempt.current=null;
    setSaved('');
    setSerial(value=>value+1);
  }

  return <section id={inline?'game-'+id:'main'} className={'arcade-room arcade-room-'+id+(inline?' arcade-inline':'')}>
    <div className="wrap">
      <header className="arcade-room-heading">
        {!inline&&<Link to="arcade" className="back-link"><ArrowLeft size={17}/> Volver al Arcade</Link>}
        <h1>{game[1]}</h1><p>{game[2]}</p>
      </header>
      <div className="arcade-room-layout">
        <section className="arcade-panel" aria-label={'Partida · '+game[1]}>
          {id==='fusion'?<Fusion key={serial} settings={state.settings} best={best} onScore={onScore} onFinish={onFinish} restart={restart}/>:
            <Action key={serial} mode={id} settings={state.settings} best={best} onScore={onScore} onFinish={onFinish} restart={restart}/>}
          {saved&&<p className="arcade-saved" role="status">{saved}</p>}
        </section>
        <aside className="arcade-guide">
          <div className="arcade-guide-art"><Mascot settings={state.settings} variant={art.variant}/><Snowflake size={25}/><Sparkles size={28}/></div>
          <div><h2>Cómo jugar</h2><p>{art.how}</p>
            {!profile&&<button className="btn btn-outline" onClick={()=>openProfile(true)}><UserRound size={16}/> Jugar con mi pasaporte</button>}
          </div>
        </aside>
      </div>
    </div>
  </section>;
}

function CardArt({id,settings}){
  if(id==='atrapa')return <div className="arcade-card-fusion-art" aria-hidden="true"><img src="/assets/stickers/gift.webp" alt=""/><Mascot settings={settings} variant="santa"/><img src="/assets/stickers/gift.webp" alt=""/></div>;
  if(id==='salto')return <div className="arcade-card-fusion-art" aria-hidden="true"><img src="/assets/stickers/snowman.webp" alt=""/><Mascot settings={settings} variant="renoluz"/><img src="/assets/stickers/crystal.webp" alt=""/></div>;
  if(id==='fusion')return <div className="arcade-card-fusion-art" aria-hidden="true"><img src="/assets/stickers/gift.webp" alt=""/><Mascot settings={settings} variant="arbol"/><img src="/assets/stickers/crystal.webp" alt=""/></div>;
  return <div className="arcade-card-guess-art" aria-hidden="true"><div><Mascot settings={settings} variant="reno"/></div><div><span>?</span></div></div>;
}

export function Arcade(props){
  const {sub,state}=props;
  if(sub&&Object.hasOwn(gameMap,sub))return <GameRoom key={sub} id={sub} {...props}/>;
  return <main id="main" className="arcade-world">
    <div className="arcade-flakes" aria-hidden="true">{Array.from({length:65},(_,i)=><i key={i} style={{left:(i*73.31)%100+'%',animationDelay:-(i*1.31)%13+'s',animationDuration:9+i%9+'s',width:2+i%4,height:2+i%4}}/>)}</div>
    <header className="arcade-welcome wrap"><div><span className="arcade-kicker"><Gamepad2 size={17}/> CENDIIWISH 2026</span><h1>CENDII <em>Arcade</em></h1><p>Tres desafíos rápidos y una noche de magia. ¡Rompe tu récord!</p><Link to="recorrido" className="arcade-back">✦ Volver a la estrella</Link></div><img src="/assets/scene/gamer.webp" alt="CENDII gamer"/></header>
    <div className="arcade-live-grid wrap">{games.map(([id])=><GameRoom key={id} id={id} {...props} inline/>)}</div>
  </main>;
}
