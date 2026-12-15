import test from 'node:test';import assert from 'node:assert/strict';
import {MouseSession,parseReport} from '../src/diagnostics';
import packageInfo from '../package.json';
test('export identifies the installed application version',()=>assert.equal(new MouseSession().report().version,packageInfo.version));
test('unmeasured stays null, coalesced duplicates and pauses do not inflate rate',()=>{const session=new MouseSession();assert.equal(session.summary.eventRateHz,null);for(let i=0;i<130;i++){session.pointer(1000+i*8,i,i,'pointerrawupdate','mouse');session.pointer(1000+i*8,i,i,'pointerrawupdate','mouse');}assert.equal(session.summary.pointerEvents,130);assert.equal(session.summary.eventRateHz,125);assert.equal(session.summary.peakEventRateHz,125);session.pause();session.pointer(5000,0,0,'pointermove','mouse');assert.equal(session.summary.eventRateHz,125);session.pointer(5001,0,0,'pointermove','touch');assert.equal(session.summary.pointerEvents,131);});
test('bounded trace preserves session totals and free double clicks are not defects',()=>{const session=new MouseSession();for(let i=0;i<1000;i++){session.down(0,i*20);session.up(0,i*20+10);}assert.equal(session.events.length,512);assert.equal(session.summary.totalClicks,1000);assert.equal(session.summary.suspectedBounce,0);assert.equal(session.summary.completedHolds,1000);assert.equal(session.summary.meanHoldMs,10);assert.equal(session.report().trace_truncated,true);});
test('guided single clicks count short release/repress, pause clears held state',()=>{const session=new MouseSession();session.conditions.clickMode='single';session.down(0,10);session.down(0,11);session.up(0,100);session.down(0,120);assert.equal(session.summary.totalClicks,2);assert.equal(session.summary.suspectedBounce,1);session.pause();session.up(0,500);assert.equal(session.summary.completedHolds,1);});
test('scroll reversals need guided mouse input and short uninterrupted movement',()=>{const s=new MouseSession();s.wheel(0,0,10,0);s.wheel(10,0,-10,0);assert.equal(s.summary.scrollReversals,0);s.conditions={...s.conditions,input:'mouse',scrollMode:'down'};s.pause();s.wheel(100,0,10,0);s.wheel(150,0,-10,0);assert.equal(s.summary.scrollReversals,1);s.wheel(200,10,-1,0);s.wheel(500,0,-10,0);s.wheel(510,1,0,0);s.conditions.input='trackpad';s.wheel(550,0,-10,0);assert.equal(s.summary.scrollReversals,1);});
test('report roundtrip rejects malformed and foreign sessions without replacing data',()=>{const s=new MouseSession(),report=s.report('Mouse','note');assert.deepEqual(parseReport(JSON.stringify(report)),report);for(const changed of [{schema:2},{kind:'controller'},{summary:{...report.summary,eventRateHz:'125'}},{conditions:{...report.conditions,bounceThresholdMs:-1}},{observations:[{t:1,kind:'script',values:[]}]}])assert.throws(()=>parseReport(JSON.stringify({...report,...changed})));assert.equal(s.summary.totalClicks,0);});

test('consistent movement against the instruction does not indicate a reversal',()=>{
 for(const scrollMode of ['down','up'] as const){
  const s=new MouseSession(),delta=scrollMode==='down'?8:-8;
  s.conditions={...s.conditions,input:'mouse',scrollMode};
  for(const t of [100,150,190])s.wheel(t,0,-delta,0);
  assert.equal(s.report().conclusion,'observed');
  assert.equal(s.summary.scrollReversals,0);
  s.wheel(220,0,delta,0);s.wheel(245,0,-delta,0);s.wheel(260,0,-delta,0);
  assert.equal(s.summary.scrollReversals,1);
  s.wheel(280,0,delta,0);s.pause();s.wheel(290,0,-delta,0);
  assert.equal(s.summary.scrollReversals,1);
 }
});
test('unnamed devices use the empty schema 1 string',()=>{
 const s=new MouseSession();s.down(0,100);s.up(0,200);
 const report=parseReport(JSON.stringify(s.report('   ')));
 assert.equal(report.device,'');assert.equal(report.summary.totalClicks,1);
});