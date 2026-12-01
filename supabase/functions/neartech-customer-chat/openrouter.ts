type ChatMessage = {role:string;content:string};
export class NeartechProviderError extends Error {
  code: string;
  retryable: boolean;
  retryAfterMs: number;
  providerModel: string;
  constructor(code: string, retryable = true, retryAfterMs = 0, providerModel = '') {
    super(code);this.code=code;this.retryable=retryable;this.retryAfterMs=retryAfterMs;this.providerModel=providerModel;
  }
}

export const neartechAnswerFormat = {
  type:'json_schema',
  json_schema:{name:'neartech_service_answer',strict:true,schema:{
    type:'object',properties:{scope:{type:'string',enum:['neartech','out_of_scope']},answer:{type:'string'}},
    required:['scope','answer'],additionalProperties:false,
  }},
};

function providerHttpError(status: number, retryAfter: string | null, providerModel = '') {
  let wait = 0;
  if (retryAfter) {
    const seconds = Number(retryAfter);
    wait = Number.isFinite(seconds) ? Math.max(0,seconds*1000) : Math.max(0,Date.parse(retryAfter)-Date.now()) || 0;
  }
  return new NeartechProviderError(`AI_PROVIDER_HTTP_${status}`,[400,408,429,500,502,503,504].includes(status),wait,providerModel);
}

export async function requestNeartechAnswer({apiKey,model,messages,siteUrl,parseAnswer,providerFetch=fetch}: {
  apiKey:string;model:string;messages:ChatMessage[];siteUrl:string;parseAnswer:(content:string)=>string;providerFetch?:typeof fetch;
}) {
  // The SQL worker lease is 40s. Both attempts share one 30s budget and one run token.
  const deadline=Date.now()+30000;
  let lastFailure=new NeartechProviderError('AI_PROVIDER_UNAVAILABLE');
  for(let attempt=0;attempt<2;attempt++) {
    const remaining=deadline-Date.now();
    if(remaining<1000) break;
    try {
      const response=await providerFetch('https://openrouter.ai/api/v1/chat/completions',{
        method:'POST',headers:{Authorization:`Bearer ${apiKey}`,'Content-Type':'application/json','HTTP-Referer':siteUrl,'X-Title':'Neartech NearChat'},
        body:JSON.stringify({model,messages,temperature:0.3,max_tokens:attempt===0?1600:2800,
          reasoning:attempt===0?{enabled:false}:{effort:'low',exclude:true},
          response_format:neartechAnswerFormat,provider:{require_parameters:true,allow_fallbacks:true}}),
        signal:AbortSignal.timeout(Math.min(20000,remaining)),
      });
      if(!response.ok) throw providerHttpError(response.status,response.headers.get('Retry-After'));
      let data;
      try { data=await response.json(); } catch { throw new NeartechProviderError('AI_INVALID_RESPONSE'); }
      const selected=typeof data?.model==='string'?data.model.slice(0,150):'';
      if(data?.error) throw providerHttpError(Number(data.error.code)||502,response.headers.get('Retry-After'),selected);
      const choice=data?.choices?.[0];
      if(choice?.finish_reason==='length') throw new NeartechProviderError('AI_OUTPUT_TRUNCATED',true,0,selected);
      const raw=choice?.message?.content;
      const content=typeof raw==='string'?raw:Array.isArray(raw)?raw.filter(part=>part?.type==='text'&&typeof part.text==='string').map(part=>part.text).join(''):'';
      if(!content.trim()) throw new NeartechProviderError('AI_EMPTY_RESPONSE',true,0,selected);
      let answer;
      try { answer=parseAnswer(content); } catch { throw new NeartechProviderError('AI_INVALID_OUTPUT',true,0,selected); }
      return {answer,model:selected||model};
    } catch(error) {
      lastFailure=error instanceof NeartechProviderError ? error : new NeartechProviderError(
        error instanceof Error && ['AbortError','TimeoutError'].includes(error.name) ? 'AI_PROVIDER_TIMEOUT' : 'AI_PROVIDER_NETWORK');
      if(attempt===1||!lastFailure.retryable||lastFailure.retryAfterMs>2000) break;
      const delay=Math.max(250,lastFailure.retryAfterMs);
      if(deadline-Date.now()<delay+1000) break;
      await new Promise(resolve=>setTimeout(resolve,delay));
    }
  }
  throw lastFailure;
}
