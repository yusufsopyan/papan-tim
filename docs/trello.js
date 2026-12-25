// Mengubah berkas ekspor JSON Trello menjadi satu ruang papan. dariTrello(json) -> {t, info}.
// Butir checklist yang isinya tautan ke kartu lain di board yang sama menjadi subtugas sungguhan.
function dariTrello(j){
 if(!Array.isArray(j?.lists)||!Array.isArray(j.cards)||!j.name)throw Error("bukan ekspor Trello");
 const id=uid,by=(a,b)=>a.pos-b.pos,pt=(s,n)=>{s=String(s??"").trim();return s.length>n?s.slice(0,n-1)+"…":s},ms=s=>Date.parse(s)||Date.now();
 const tg=s=>{if(!s)return;const d=new Date(s);if(!isNaN(d))return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,0)}-${String(d.getDate()).padStart(2,0)}`};
 const lahir=x=>parseInt(String(x).slice(0,8),16)*1000||Date.now();
 const W={red:0,orange:1,yellow:2,green:3,lime:3,sky:4,blue:5,purple:6,pink:7,black:5},kunci=(b,n)=>b+("0000000000"+n.toString(36)).slice(-10);
 const t={meta:{name:pt(j.name,80),bg:"laut",at:Date.now()},labs:{v2:"1"},cols:{},cards:{},place:{},com:{},mem:{}},info={kolom:0,kartu:0,arsip:0,sub:0,butir:0,komentar:0,lampiran:0,aksi:(j.actions||[]).length};
 // Anggota tanpa akun; orangnya memilih namanya sendiri saat pertama kali masuk.
 const orang={},anggota=m=>{if(!m?.id)return"";if(!orang[m.id]){const k=orang[m.id]=id(8);t.mem[k]={name:pt(m.fullName||m.username||"Anggota",30),c:Object.keys(t.mem).length%8,at:Date.now()}}return orang[m.id]};
 (j.members||[]).forEach(anggota);
 const nl=[],label={};for(const l of j.labels||[]){const n=pt(l.name||l.color||"Label",23);let x=nl.findIndex(y=>y[0].toLowerCase()==n.toLowerCase());if(x<0)x=nl.push([n,W[String(l.color||"").split("_")[0]]??5])-1;label[l.id]=x}
 const pasangLabel=b=>nl.forEach(([n,c],x)=>t.labs[kunci(b,x)]=c+n);pasangLabel("root");
 const kolom={};j.lists.filter(l=>!l.closed).sort(by).forEach((l,n)=>{const k=kolom[l.id]=id(),done=/\b(done|selesai|closed)\b/i.test(l.name);t.cols[k]={b:"root",name:pt(l.name,60)||"Tanpa nama",c:done?3:[5,1,2,6,4,7,0][n%7],pos:(n+1)*1024,...(done?{done:true}:{})};info.kolom++});
 const kartu={},pendek={},isi=j.cards.filter(c=>!c.isTemplate).sort(by);
 for(const c of isi){const k=kartu[c.id]=id();if(c.shortLink)pendek[c.shortLink]=k;const arc=c.closed||!kolom[c.idList],o=t.cards[k]={t:pt(String(c.name||"").replace(/\s+/g," "),300)||"Tanpa judul",at:lahir(c.id),by:"",up:ms(c.dateLastActivity)},due=tg(c.due),start=tg(c.start);
  if(c.desc?.trim())o.d=pt(c.desc,16000);if(due)o.due=due;if(start)o.start=start;
  if(t.cols[kolom[c.idList]]?.done||c.dueComplete)o.doneAt=ms(c.dateLastActivity);
  if(c.idLabels?.length)o.lab=Object.fromEntries(c.idLabels.filter(x=>x in label).map(x=>[kunci("root",label[x]),true]));
  const w=(c.idMembers||[]).map(x=>orang[x]).filter(Boolean);if(w.length)o.who=Object.fromEntries(w.map(x=>[x,true]));
  for(const a of c.attachments||[])if(/^https?:\/\//i.test(a.url||"")&&a.url.length<=2000){(o.lnk??={})[id(6)]={u:a.url,...(a.name&&a.name!=a.url?{n:pt(a.name,300)}:{})};info.lampiran++}
  if(arc){o.arc=true;info.arsip++}else{t.place[id()]={k,col:kolom[c.idList],pos:info.kartu*1024+1024};info.kartu++}}
 // Subtugas dari tautan kartu
 const anak={},papan={},turun=(a,b)=>a==b||(anak[a]||[]).some(x=>turun(x,b));
 function jadiSub(induk,k){if((anak[induk]||[]).includes(k))return true;if(turun(k,induk))return false;(anak[induk]??=[]).push(k);
  const p=papan[induk]??=(pasangLabel(induk),[["Rencana",5],["Dikerjakan",1],["Selesai",3,1]].map(([name,c,done],n)=>{const x=id();t.cols[x]={b:induk,name,c,pos:(n+1)*1024,...(done?{done:true}:{})};return x}));
  t.place[id()]={k,col:p[t.cards[k].doneAt?2:0],pos:anak[induk].length*1024};info.sub++;return true}
 for(const l of(j.checklists||[]).sort(by)){const k=kartu[l.idCard];if(!k)continue;const o=t.cards[k],h=id(6);let n=0;
  for(const x of(l.checkItems||[]).sort(by)){const m=String(x.name).trim().match(/^https?:\/\/trello\.com\/c\/([A-Za-z0-9]+)\S*$/),s=m&&pendek[m[1]];
   if(s&&!t.cards[s].arc&&!o.arc&&jadiSub(k,s))continue;
   (o.chk??={})[h+"_"+id(6)]={t:pt(x.name,1000)||"-",pos:n++,...(x.state=="complete"?{ok:true}:{})};info.butir++}
  if(n)o.chk["h_"+h]={t:pt(l.name,100)||"Checklist",pos:l.pos||0}}
 for(const a of j.actions||[])if(a.type=="commentCard"){const k=kartu[a.data?.card?.id],m=k&&anggota(a.memberCreator),s=String(a.data.text||"").trim();if(!k||!s)continue;
  for(let n=0;n<s.length;n+=5000)(t.com[k]??={})[id(8)]={m:m||"trello",t:s.slice(n,n+5000),at:ms(a.date)+n/5000};info.komentar++}
 for(const f of["com","mem"])if(!Object.keys(t[f]).length)delete t[f];
 return{t,info}}
