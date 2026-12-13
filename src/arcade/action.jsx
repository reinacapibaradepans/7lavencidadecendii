import React,{useCallback,useState} from 'react';
import {Play,RotateCcw} from 'lucide-react';
import {Realtime} from '../realtime.jsx';

const copy={
  atrapa:{start:'¡A atrapar!',tip:'Flechas ← → o los botones. Regalo = +25, dorado = +55. Si se te cae un regalo o te pega una bola de nieve, pierdes una vida.'},
  salto:{start:'¡A saltar!',tip:'Flechas ← → o los botones para moverte; el perrito rebota solo. Recoge regalos y evita las bolas de nieve.'},
};
export function Action({mode,settings,best,onScore,onFinish,restart}){
  const [phase,setPhase]=useState('ready'),[score,setScore]=useState(0);
  const finish=useCallback(points=>{setScore(points);setPhase('over');onScore(points);onFinish(points);},[onScore,onFinish]);
  const asset=settings?.mascots?.renoluz||'/assets/official/cendii-renoluz.webp';
  return <div className="action-game">
    <Realtime mode={mode} running={phase==='running'} finish={finish} asset={asset}/>
    {phase!=='running'&&<div className="action-overlay">
      {phase==='ready'?<>
        <p>{copy[mode].tip}</p>
        {best>0&&<p className="action-best">Tu récord · <b>{best}</b></p>}
        <button className="btn btn-red" onClick={()=>setPhase('running')}><Play size={18}/> {copy[mode].start}</button>
      </>:<>
        <h2>{score>=best&&score>0?'¡Nuevo récord!':'¡Fin del juego!'}</h2>
        <p><b>{score}</b> puntos</p>
        <button className="btn btn-red" onClick={()=>restart(score)}><RotateCcw size={17}/> Jugar otra vez</button>
      </>}
    </div>}
  </div>;
}
