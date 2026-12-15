import test from 'node:test';
import assert from 'node:assert/strict';
import {buttonTiming} from '../src/timing';
import {MouseSession} from '../src/diagnostics';

test('independent hold durations and release gaps, no fictitious start',()=>{
 const session=new MouseSession();
 session.down(0,500);session.down(2,510);session.up(2,515);session.up(0,550);
 session.down(0,563);session.up(0,583);session.down(0,600);
 const events=session.report().observations;
 assert.deepEqual(buttonTiming(events,0),{count:2,median:35,longest:50,shortestGap:13,latest:[50,20]});
 assert.equal(buttonTiming(events,2).median,5);
 assert.equal(buttonTiming(events,2).shortestGap,null);
 assert.equal(buttonTiming(events,4).median,null);
});
test('bounded chart preserves order independently from median',()=>{
 const events=Array.from({length:31},(_,i)=>({t:i,kind:'up',values:[1,30-i]}));
 const row=buttonTiming(events,1);
 assert.equal(row.median,15);
 assert.deepEqual(row.latest,events.slice(-24).map(r=>r.values[1]));
});
