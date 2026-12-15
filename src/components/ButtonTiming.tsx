import type {Observation} from '../diagnostics';
import {buttonTiming} from '../timing';

const format=(ms:number|null)=>ms===null?'—':ms.toLocaleString('ru-RU',{maximumFractionDigits:1})+' мс';

export default function ButtonTiming({reports,labels}:{reports:Observation[];labels:string[]}){
  const rows=labels.map((name,i)=>({name,...buttonTiming(reports,i)}));
  const scale=Math.max(1,...rows.flatMap(row=>row.latest));
  return <section className="timing">
    <h3>Ритм нажатий</h3>
    <p className="muted">Нажмите и отпустите каждую кнопку несколько раз. Чем выше столбик, тем дольше удержание. Справа — последний клик.</p>
    {rows.filter(row=>row.count>0).map(row=><div className="timing-row" key={row.name}>
      <div><strong>{row.name} · {row.count}</strong><span className="timing-bars" aria-hidden="true">
        {row.latest.map((ms,i)=><i key={i} style={{height:Math.max(5,ms/scale*100)+'%'}} title={format(ms)}/>)}
      </span></div>
      <dl>{[['Медиана',row.median],['Максимум',row.longest],['Мин. пауза',row.shortestGap]].map(([name,value])=>
        <div key={name}><dt>{name}</dt><dd>{format(value as number|null)}</dd></div>)}</dl>
    </div>)}
    <p className="muted">Расчёт по последним 512 событиям, график до 24 удержаний на кнопку. Пауза считается от отпускания до следующего нажатия той же кнопки. Короткая пауза сама по себе не доказывает дребезг.</p>
  </section>;
}
