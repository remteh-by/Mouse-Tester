import type {Observation} from './diagnostics';

export function buttonTiming(events:Observation[],button:number){
  const durations:number[]=[];
  let shortestGap:number|null=null;
  for(const {kind,values:[id,ms]} of events){
    if(id!==button||!Number.isFinite(ms)||ms<0)continue;
    if(kind==='up')durations.push(ms);
    if(kind==='down')shortestGap=shortestGap===null?ms:Math.min(ms,shortestGap);
  }
  const sorted=[...durations].sort((a,b)=>a-b);
  const count=sorted.length,mid=Math.floor(count/2);
  const median=count===0?null:count%2?sorted[mid]:(sorted[mid-1]+sorted[mid])/2;
  return {count,median,shortestGap,longest:count?sorted[count-1]:null,latest:durations.slice(-24)};
}
