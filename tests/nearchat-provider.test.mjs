import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {stripTypeScriptTypes} from 'node:module';
async function moduleFile(name) {
  const source=await readFile(new URL(`../supabase/functions/neartech-customer-chat/${name}.ts`,import.meta.url),'utf8');
  return import(`data:text/javascript;base64,${Buffer.from(stripTypeScriptTypes(source)).toString('base64')}`);
}
const {requestNeartechAnswer}=await moduleFile('openrouter');
const {parseNeartechAnswer,outOfScopeReply}=await moduleFile('neartech-context');
const input={apiKey:'server-only-test-key',model:'openrouter/free',messages:[{role:'user',content:'Apa layanan Neartech?'}],siteUrl:'https://neartech.id',parseAnswer:parseNeartechAnswer};
const valid=()=>Response.json({model:'test/free',choices:[{finish_reason:'stop',message:{content:JSON.stringify({scope:'neartech',answer:'Neartech menyediakan solusi AI dan aplikasi bisnis.'})}}]});

test('empty truncated reasoning is retried within the same completion with reasoning disabled',async()=>{
  const requests=[];
  const result=await requestNeartechAnswer({...input,providerFetch:async(_url,options)=>{
    const body=JSON.parse(options.body);requests.push(body);
    assert.equal(body.model,'openrouter/free'); assert.ok(body.reasoning.enabled===false||body.reasoning.effort==='low');
    assert.equal(body.provider.require_parameters,true); assert.equal(body.response_format.json_schema.strict,true);
    return requests.length===1?Response.json({choices:[{finish_reason:'length',message:{content:'',reasoning:'Never publish this'}}]}):valid();
  }});
  assert.equal(result.answer,'Neartech menyediakan solusi AI dan aplikasi bisnis.');
  assert.equal(requests.length,2); assert.ok(requests[1].max_tokens>requests[0].max_tokens);
  assert.equal(result.answer.includes('Never publish'),false);
});

test('models that reject disabled reasoning are retried with a small reasoning effort',async()=>{
  const requests=[];
  const result=await requestNeartechAnswer({...input,providerFetch:async(_url,options)=>{
    requests.push(JSON.parse(options.body));
    return requests.length===1?Response.json({error:{message:'Reasoning cannot be disabled'}},{status:400}):valid();
  }});
  assert.equal(requests.length,2);assert.equal(requests[0].reasoning.enabled,false);
  assert.equal(requests[1].reasoning.effort,'low');assert.equal(requests[1].reasoning.exclude,true);
  assert.ok(result.answer);
});

test('transient provider errors retry once, while invalid credentials stop immediately',async()=>{
  let calls=0;
  const result=await requestNeartechAnswer({...input,providerFetch:async()=>++calls===1?new Response('',{status:503}):valid()});
  assert.equal(calls,2); assert.ok(result.answer);
  calls=0;
  await assert.rejects(requestNeartechAnswer({...input,providerFetch:async()=>{calls++;return new Response('',{status:401});}}),error=>error.code==='AI_PROVIDER_HTTP_401');
  assert.equal(calls,1);
});

test('long Retry-After limits are respected without rapid retries or leaking provider bodies',async()=>{
  let calls=0;
  await assert.rejects(requestNeartechAnswer({...input,providerFetch:async()=>{calls++;return new Response('Private provider diagnostics',{status:429,headers:{'Retry-After':'60'}});}}),error=>error.code==='AI_PROVIDER_HTTP_429'&&!error.message.includes('Private'));
  assert.equal(calls,1);
});

test('malformed output is retried at most once and never accepted as a visitor answer',async()=>{
  let calls=0;
  await assert.rejects(requestNeartechAnswer({...input,providerFetch:async()=>{calls++;return Response.json({choices:[{message:{content:'Raw invalid response'}}]});}}),error=>error.code==='AI_INVALID_OUTPUT');
  assert.equal(calls,2);
});

test('OpenRouter errors inside an HTTP 200 response are treated as failures',async()=>{
  let calls=0;
  await assert.rejects(requestNeartechAnswer({...input,providerFetch:async()=>{calls++;return Response.json({error:{code:402,message:'Private billing details'}});}}),error=>error.code==='AI_PROVIDER_HTTP_402'&&!error.message.includes('billing'));
  assert.equal(calls,1);
});

test('scope enforcement still returns the exact refusal after provider recovery',async()=>{
  let calls=0;
  const result=await requestNeartechAnswer({...input,providerFetch:async()=>{
    calls++;if(calls===1)throw new TypeError('fetch failed');
    return Response.json({choices:[{message:{content:JSON.stringify({scope:'out_of_scope',answer:'Do not publish unrelated content'})}}]});
  }});
  assert.equal(calls,2);assert.equal(result.answer,outOfScopeReply);
});
