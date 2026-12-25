// Menguji database.rules.json di simulasi Firebase: siapa boleh membaca dan menulis apa.
import {readFileSync} from "node:fs";import {test,before,after} from "node:test";
import {initializeTestEnvironment as env,assertFails as tolak,assertSucceeds as boleh} from "@firebase/rules-unit-testing";
import {ref,get,set,update,remove,serverTimestamp} from "firebase/database";
let E;const R="abcdefghijkmnpqrstuv",at=1;
const orang=(uid,em=uid+"@x.co.id",o={})=>E.authenticatedContext(uid,{email:em,email_verified:true,firebase:{sign_in_provider:"google.com"},...o}).database();
const r=(d,p)=>ref(d,p),org=(u,x)=>({r:x,n:u,em:u+"@x.co.id"});
let bos,edi,lia,asing,anon;
before(async()=>{E=await env({projectId:"demo-tim",database:{host:"127.0.0.1",port:9000,rules:readFileSync(new URL("../database.rules.json",import.meta.url),"utf8")}});
 await E.clearDatabase();bos=orang("bos");edi=orang("edi");lia=orang("lia");asing=orang("asing");anon=E.unauthenticatedContext().database();
 await E.withSecurityRulesDisabled(c=>set(ref(c.database(),"/"),{akses:{[R]:{pemilik:{u:"bos",n:"Bos",em:"bos@x.co.id"},orang:{edi:org("edi","e"),lia:org("lia","v")},undang:{"budi@x,co,id":"e"}}},
  ruang:{[R]:{meta:{name:"A",at},mem:{mb:{name:"Bos",c:0,at,u:"bos"},me:{name:"Edi",c:1,at,u:"edi"},mx:{name:"Lama",c:2,at}},cols:{k1:{b:"root",name:"Rencana",pos:1}},cards:{c1:{t:"Satu"}},place:{p1:{k:"c1",col:"k1",pos:1}},com:{c1:{x1:{m:"mb",t:"halo",at}}}}},
  cadangan:{[R]:{info:{h1:{at,n:1}},isi:{h1:"{}"}}}}))});
after(()=>E.cleanup());
const D=`ruang/${R}`,A=`akses/${R}`,C=`cadangan/${R}`;
test("membaca papan: hanya anggota",async()=>{for(const d of[bos,edi,lia])await boleh(get(r(d,D)));for(const d of[asing,anon])await tolak(get(r(d,D)))});
test("tidak ada yang bisa melihat daftar semua papan",async()=>{for(const p of["ruang","akses","cadangan","pengguna","/"])await tolak(get(r(bos,p)))});
test("hanya lihat tidak bisa menulis apa pun",async()=>{for(const[p,v]of[["cards/c2",{t:"x"}],["cards/c1/t","x"],["place/p1/pos",2],["meta/name","x"],["labs/roota",  "0x"],["com/c1/x9",{m:"me",t:"x",at}]])await tolak(set(r(lia,D+"/"+p),v))});
test("editor membuat, mengubah, memindah, mengarsipkan",async()=>{await boleh(update(r(edi,D),{"cards/c2":{t:"Dua",at},"place/p2":{k:"c2",col:"k1",pos:2},"act/c2/a1":{m:"me",t:"membuat kartu",at}}));await boleh(set(r(edi,D+"/cards/c2/arc"),true));await boleh(update(r(edi,D),{"cards/c2/tunda":at,"cards/c2/up":at,"cards/c2/awet":true,"meta/tua":3,"meta/gaya":"peta"}));await boleh(set(r(edi,D+"/place/p2/pos"),9))});
test("editor tidak bisa menghapus kartu, kolom, atau papan selamanya",async()=>{for(const p of["/cards/c1","/cols/k1","/meta",""])await tolak(remove(r(edi,D+p)))});
test("pemilik bisa menghapus kartu",async()=>{await boleh(set(r(bos,D+"/cards/c3"),{t:"Tiga"}));await boleh(remove(r(bos,D+"/cards/c3")))});
test("tidak bisa berkomentar atau mencatat atas nama orang lain",async()=>{await tolak(set(r(edi,D+"/com/c1/x2"),{m:"mb",t:"palsu",at}));await tolak(set(r(edi,D+"/act/c1/a2"),{m:"mb",t:"palsu",at}));await tolak(set(r(edi,D+"/com/c1/x1/t"),"ubah"));await tolak(remove(r(edi,D+"/com/c1/x1")));await boleh(set(r(edi,D+"/com/c1/x3"),{m:"me",t:"asli",at}))});
test("nama anggota: milik sendiri atau yang belum terpakai",async()=>{await tolak(set(r(edi,D+"/mem/mb/u"),"edi"));await tolak(set(r(edi,D+"/mem/mb/name"),"x"));await boleh(set(r(edi,D+"/mem/mx/u"),"edi"))});
test("isi yang salah bentuk ditolak",async()=>{for(const[p,v]of[["cards/c1/tunda","besok"],["cards/c1/up","x"],["meta/tua","x"],["meta/gaya","lain"],["cards/c1/t",""],["cards/c1/t","x".repeat(301)],["cards/c1/due","besok"],["cards/c1/lnk/a",{u:"javascript:alert(1)"}],["img/c1","http://x"],["cards/hilang/doneAt",1],["lain","x"]])await tolak(set(r(edi,D+"/"+p),v))});
test("daftar anggota hanya untuk pemilik",async()=>{await boleh(get(r(bos,A)));for(const d of[edi,lia,asing])await tolak(get(r(d,A)));await boleh(get(r(edi,A+"/orang/edi/r")));await boleh(get(r(asing,A+"/pemilik/u")))});
test("tidak bisa menaikkan peran sendiri atau merebut kepemilikan",async()=>{await tolak(set(r(lia,A+"/orang/lia/r"),"e"));await tolak(set(r(asing,A+"/orang/asing"),org("asing","e")));await tolak(set(r(edi,A+"/pemilik"),{u:"edi",n:"Edi",em:"edi@x.co.id"}));await tolak(set(r(edi,A+"/undang/asing@x,co,id"),"e"))});
test("undangan hanya untuk email Google yang terverifikasi, dengan peran yang diberikan",async()=>{const v=x=>({r:x,n:"Budi",em:"budi@x.co.id"}),p=A+"/orang/budi",m="budi@x.co.id";
 await tolak(set(r(orang("budi",m,{email_verified:false}),p),v("e")));await tolak(set(r(orang("budi",m,{firebase:{sign_in_provider:"password"}}),p),v("e")));await tolak(set(r(asing,A+"/orang/asing"),{...v("e")}));await tolak(set(r(orang("budi",m),p),v("v")));
 await boleh(set(r(orang("budi",m),p),v("e")));await boleh(remove(r(orang("budi",m),A+"/undang/budi@x,co,id")));await boleh(get(r(orang("budi",m),D)))});
test("meminta izin, lalu disetujui atau dikeluarkan pemilik",async()=>{await boleh(set(r(asing,A+"/minta/asing"),{n:"Asing",em:"asing@x.co.id",at}));await tolak(set(r(edi,A+"/orang/asing"),org("asing","e")));await boleh(update(r(bos,A),{"minta/asing":null,"orang/asing":org("asing","v")}));await boleh(get(r(asing,D)));await boleh(remove(r(bos,A+"/orang/asing")));await tolak(get(r(asing,D)))});
test("papan baru: pemilik hanya bisa mendaftarkan dirinya sendiri",async()=>{const N="zzzzzzzzzzzzzzzzzzzz",v={u:"asing",n:"A",em:"asing@x.co.id"};await tolak(set(r(asing,`ruang/${N}/meta`),{name:"x",at}));await tolak(set(r(asing,`akses/${N}/pemilik`),{...v,u:"bos"}));await boleh(set(r(asing,`akses/${N}/pemilik`),v));await boleh(set(r(asing,`ruang/${N}/meta`),{name:"x",at}))});
test("cadangan: editor hanya menambah, pemilik yang membaca dan menghapus",async()=>{await boleh(update(r(edi,C),{"info/h2":{at:serverTimestamp(),n:1},"isi/h2":"{}"}));await tolak(set(r(edi,C+"/isi/h1"),"rusak"));await tolak(remove(r(edi,C+"/info/h1")));await tolak(get(r(edi,C+"/isi/h1")));await tolak(get(r(lia,C+"/isi")));await boleh(get(r(bos,C+"/isi/h1")));await boleh(remove(r(bos,C+"/isi/h1")))});
test("daftar papan pribadi hanya untuk orangnya",async()=>{await boleh(set(r(edi,`pengguna/edi/papan/${R}`),{n:"A",bg:"laut"}));await tolak(get(r(bos,"pengguna/edi")));await tolak(set(r(bos,"pengguna/edi/lihat/x"),1))});
