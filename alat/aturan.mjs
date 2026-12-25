// Menyusun database.rules.json. Jalankan: node alat/aturan.mjs
import {writeFileSync} from "node:fs";
const G="auth != null && auth.token.firebase.sign_in_provider == 'google.com' && auth.token.email_verified == true";
const A="root.child('akses').child($r)";
const O=`(auth != null && ${A}.child('pemilik/u').val() == auth.uid)`;
const E=`(auth != null && (${A}.child('pemilik/u').val() == auth.uid || ${A}.child('orang').child(auth.uid).child('r').val() == 'e'))`;
const M=`(auth != null && (${A}.child('pemilik/u').val() == auth.uid || ${A}.child('orang').child(auth.uid).child('r').exists()))`;
const saya=x=>`root.child('ruang').child($r).child('mem').child(${x}).child('u').val() == auth.uid`;
const surel="auth.token.email.toLowerCase().replace('.', ',')";
const str=n=>({".validate":`newData.isString() && newData.val().length <= ${n}`}),num={".validate":"newData.isNumber()"},ya={".validate":"newData.val() == true"},tidak={".validate":false};
const tgl={".validate":"newData.isString() && newData.val().matches(/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/)"};
// Editor boleh membuat dan mengubah; menghapus selamanya hanya pemilik.
const tetap=`${E} && (newData.exists() || ${O})`;
const rules={
 ".read":false,".write":false,
 ruang:{$r:{
  ".read":M,
  meta:{".write":`${E} && newData.exists()`,".validate":"newData.hasChildren(['name','at'])",name:str(80),bg:str(20),at:num,tua:num,gaya:{".validate":"newData.val() == 'peta'"},$x:tidak},
  cols:{$c:{".write":tetap,".validate":"newData.hasChildren(['b','name','pos'])",b:str(24),name:str(60),c:num,pos:num,done:ya,wip:num,$x:tidak}},
  cards:{$k:{".write":tetap,".validate":"newData.hasChild('t')",t:{".validate":"newData.isString() && newData.val().length > 0 && newData.val().length <= 300"},d:str(16500),at:num,by:str(24),doneAt:num,due:tgl,start:tgl,cov:str(30),arc:ya,up:num,tunda:num,awet:ya,
   who:{$m:ya},vote:{$m:ya},lab:{$l:ya},chk:{$i:{".validate":"newData.hasChildren(['t','pos'])",t:str(1000),pos:num,ok:ya,$x:tidak}},lnk:{$l:{".validate":"newData.hasChild('u')",u:{".validate":"newData.isString() && newData.val().length <= 2000 && newData.val().matches(/^https?:\\/\\//i)"},n:str(300),$x:tidak}},$x:tidak}},
  place:{$p:{".write":E,".validate":"newData.hasChildren(['k','col','pos'])",k:str(24),col:str(24),pos:num,$x:tidak}},
  labs:{$l:{".write":E,...str(24)}},
  boards:{$b:{".write":E,bg:str(20),$x:tidak}},
  img:{$k:{".write":E,".validate":"newData.isString() && newData.val().length <= 150000 && newData.val().beginsWith('data:image/')"}},
  com:{$k:{".write":O,$c:{".write":`${E} && (!data.exists() || ${saya("data.child('m').val()")}) && (!newData.exists() || ${saya("newData.child('m').val()")})`,".validate":"newData.hasChildren(['m','t','at'])",m:str(24),t:str(5000),at:num,$x:tidak}}},
  act:{$k:{".write":O,$a:{".write":`${E} && !data.exists() && ${saya("newData.child('m').val()")}`,".validate":"newData.hasChildren(['m','t','at'])",m:str(24),t:str(200),at:num,$x:tidak}}},
  mem:{$m:{".write":`${O} || (${E} && newData.child('u').val() == auth.uid && (!data.child('u').exists() || data.child('u').val() == auth.uid))`,".validate":"newData.hasChildren(['name','c','at'])",name:str(60),c:num,at:num,u:str(128),$x:tidak}},
  on:{$m:{$s:{".write":`${E} && ${saya("$m")}`,...ya}}},
  $x:tidak}},
 akses:{$r:{
  ".read":O,
  pemilik:{u:{".read":G},".write":`${G} && !data.exists() && !root.child('ruang').child($r).exists() && newData.child('u').val() == auth.uid`,".validate":"newData.hasChildren(['u','n','em']) && newData.child('em').val() == auth.token.email",n:str(60),em:str(200),$x:tidak},
  orang:{$u:{".read":"auth != null && auth.uid == $u",
   ".write":`${O} || (auth != null && auth.uid == $u && !newData.exists()) || (${G} && auth.uid == $u && !data.exists() && newData.child('em').val() == auth.token.email && newData.child('r').val() == ${A}.child('undang').child(${surel}).val())`,
   ".validate":"newData.hasChildren(['r','n','em'])",r:{".validate":"newData.val() == 'e' || newData.val() == 'v'"},n:str(60),em:str(200),$x:tidak}},
  undang:{$e:{".read":`${G} && $e == ${surel}`,".write":`${O} || (${G} && $e == ${surel} && !newData.exists())`,".validate":"newData.val() == 'e' || newData.val() == 'v'"}},
  minta:{$u:{".read":"auth != null && auth.uid == $u",".write":`(${O} && !newData.exists()) || (${G} && auth.uid == $u && !data.exists() && ${A}.child('pemilik').exists())`,".validate":"newData.hasChildren(['n','em','at']) && newData.child('em').val() == auth.token.email",n:str(60),em:str(200),at:num,$x:tidak}},
  $x:tidak}},
 // Cadangan harian: editor hanya bisa menambah. Membaca isi, menimpa, dan menghapus hanya pemilik.
 cadangan:{$r:{
  info:{".read":E,$k:{".write":`${O} || (${E} && !data.exists() && newData.exists())`,".validate":"newData.hasChildren(['at','n'])",at:{".validate":"newData.val() == now"},n:num,$x:tidak}},
  isi:{".read":O,$k:{".write":`${O} || (${E} && !data.exists() && newData.exists())`,".validate":"newData.isString()"}},
  foto:{$f:{".read":O,a:{".read":E,...ya},".write":`${O} || (${E} && !data.exists() && newData.exists())`,d:str(150000),$x:tidak}},
  $x:tidak}},
 // Daftar papan dan tanda baca tiap orang; hanya bisa dibuka orangnya sendiri.
 pengguna:{$u:{".read":"auth != null && auth.uid == $u",".write":"auth != null && auth.uid == $u",papan:{$r:{n:str(80),bg:str(20),$x:tidak}},lihat:{$r:num},$x:tidak}}
};
writeFileSync(new URL("../database.rules.json",import.meta.url),JSON.stringify({rules},null,1)+"\n");
