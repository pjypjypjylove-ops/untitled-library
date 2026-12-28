const {test}=require("node:test"),assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs");
function load(){
 const elements=new Map();
 const el=()=>({innerHTML:"",textContent:"",hidden:false,disabled:false,setAttribute(){},querySelector(){return null},querySelectorAll(){return []},addEventListener(){},classList:{add(){},remove(){}},showModal(){this.open=true},close(){this.open=false}});
 const doc={querySelector(k){if(!elements.has(k))elements.set(k,el());return elements.get(k)},addEventListener(){},title:""};
 const local=new Map();
 const box={document:doc,window:{scrollTo(){}},localStorage:{getItem:k=>local.get(k)||null,setItem:(k,v)=>local.set(k,v)},console,setTimeout,clearTimeout,FormData};
 vm.createContext(box);
 vm.runInContext(fs.readFileSync("story.js","utf8")+';const STORIES=window.STORIES;',box);
 vm.runInContext(fs.readFileSync("app.js","utf8"),box);
 return {run:s=>vm.runInContext(s,box),doc,local};
}
test("main and demo are separate, main has 16 visitor slots",()=>{const x=load();assert.equal(x.run("data().visitors.length"),16);x.run('state().notes="main note";mode="demo"');assert.equal(x.run("data().visitors.length"),2);assert.equal(x.run("state().notes"),"");x.run('mode="main"');assert.equal(x.run("state().notes"),"main note")});
test("exact title, unique clues, prerequisites and complete page read",()=>{const x=load();x.run('mode="demo";readPage(find("guide"),0)');assert.equal(x.run('state().read.includes("guide")'),false);x.run('readPage(find("guide"),1);readPage(find("guide"),1)');assert.equal(x.run("state().clues.length"),1);assert.equal(x.run('state().read.includes("guide")'),true);assert.equal(x.run('data().books.find(b=>b.title==="푸른")'),undefined);assert.equal(x.run('find("locked").requires.every(id=>state().read.includes(id))'),false);x.run('readPage(find("letter"),1);acquire(find("letter").pages[1][0],find("letter"))');assert.equal(x.run('state().clues.some(c=>c.id==="d4")'),true);assert.equal(x.run('find("locked").requires.every(id=>state().read.includes(id))'),true)});
test("incorrect register fails; correct register opens name dialogue",()=>{const x=load();x.run('mode="demo";checkRegister()');assert.equal(x.run("state().completed"),false);x.run('for(const v of data().visitors)state().entries[v.id]={...v.answer};state().entries["001"].job="wrong";checkRegister()');assert.equal(x.run("state().completed"),false);x.run('state().entries["001"].job="서점 직원";checkRegister()');assert.equal(x.run("state().completed"),true);assert.equal(x.doc.querySelector("#modal").open,true)});
test("ending changes title, completed records enter archive, save persisted",()=>{const x=load();x.run('mode="demo";state().read=["guide","letter","locked"];complete(data().visitors[1])');assert.equal(x.run("title()"),"이든");assert.equal(x.run("state().archive.length"),2);const state=JSON.parse(x.local.get("untitled-library-v1"));assert.equal(state.slots.demo.ending.name,"이든")});
