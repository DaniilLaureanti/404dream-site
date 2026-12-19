import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import worker from './worker.mjs';
import { createHmac } from 'node:crypto';
const originalFetch=globalThis.fetch;
after(()=>{globalThis.fetch=originalFetch});
const id='cs_test_abc123';
const env={STRIPE_KEY:'dummy', STRIPE_WEBHOOK_SECRET:'dummy', RESEND_KEY:'dummy', EMAIL_FROM:'Books <books@example.com>', LIVEMODE:'false', PAYMENT_LINK_ID:'plink_test', PUBLIC_ORIGIN:'https://books.example.com', BOOKS:{get:async k=>({body:`file:${k}`})}};
let paid=true, emailCalls=[];
globalThis.fetch=async (url, opts={})=>{
 if(String(url).includes('api.stripe.com')) return Response.json({mode:'payment',livemode:false,payment_status:paid?'paid':'unpaid',payment_link:'plink_test',customer_details:{email:'buyer@example.com'},line_items:{has_more:false,data:[{quantity:1,price:{id:'price_1UoSK9Hxccbq8f4m6eoYiyeq'}}]}});
 if(String(url).includes('api.resend.com')){ emailCalls.push(opts);return Response.json({id:'msg'}); }
 throw Error('unexpected network');
};
test('download denied until payment confirmed',async()=>{paid=false;let r=await worker.fetch(new Request(`https://books.example.com/download?session_id=${id}&format=pdf`),env);assert.equal(r.status,403)});
test('paid customer gets files, never arbitrary keys',async()=>{paid=true;let r=await worker.fetch(new Request(`https://books.example.com/download?session_id=${id}&format=pdf`),env);assert.equal(await r.text(),'file:relationships-full.pdf');assert.equal(r.headers.get('cache-control'),'no-store');r=await worker.fetch(new Request(`https://books.example.com/download?session_id=${id}&format=other`),env);assert.equal(r.status,404)});
test('signed webhook triggers idempotent email and rejects bad signature',async()=>{emailCalls=[];let body=JSON.stringify({type:'checkout.session.completed',data:{object:{id}}});let timestamp=Math.floor(Date.now()/1000);let sig=createHmac('sha256','dummy').update(`${timestamp}.${body}`).digest('hex');let req=()=>new Request('https://books.example.com/webhook',{method:'POST',body,headers:{'Stripe-Signature':`t=${timestamp},v1=${sig}`}});assert.equal((await worker.fetch(req(),env)).status,200);assert.equal((await worker.fetch(req(),env)).status,200);assert.equal(emailCalls[0].headers['Idempotency-Key'],emailCalls[1].headers['Idempotency-Key']);assert.equal((await worker.fetch(new Request('https://books.example.com/webhook',{method:'POST',body,headers:{'Stripe-Signature':`t=${timestamp},v1=${'0'.repeat(64)}`}}),env)).status,400)});
