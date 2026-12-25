// Menggabungkan aplikasi menjadi satu berkas HTML untuk mode coba (tanpa Firebase). Jalankan: node alat/satu-berkas.mjs tujuan.html
import {readFileSync as b,writeFileSync} from "node:fs";
const S=new URL("../situs/",import.meta.url),t=f=>b(new URL(f,S),"utf8");
const css=t("papan.css").replace(/url\(["']?([\w.-]+\.woff2)["']?\)/g,(_,f)=>`url(data:font/woff2;base64,${b(new URL(f,S)).toString("base64")})`);
const js=t("index.html").replace(/<script src="firebase-[^"]+"><\/script>/g,"").replace(/<script src="([^"]+)"><\/script>/g,(_,f)=>`<script>${f=="config.js"?'window.PAPAN_DB="";window.PAPAN_AUTH={};':t(f).replace(/<\/script/g,"<\\/script")}</script>`);
writeFileSync(process.argv[2],js.replace('<link rel="stylesheet" href="papan.css">',()=>`<style>${css}</style>`));
