/* Builds /privacy/index.html from the privacy text in events/index.html, so the two always match.
   Run from the project folder after changing that text:  node tools/privacy_page.js */
const fs = require("fs"), path = require("path"), root = path.join(__dirname, "..");
const src = fs.readFileSync(path.join(root, "events/index.html"), "utf8");
const code = src.slice(src.indexOf("/*LEGAL-START"), src.indexOf("/*LEGAL-END*/"));
const cfg = fs.readFileSync(path.join(root, "js/config.js"), "utf8");
const on = k => new RegExp("^\\s*" + k + ":\\s*true", "m").test(cfg);
const { secs, top, date } = new Function(code + ";return {secs:legalSecs(" + on("accounts") + "," + on("emailCodes") + ",(t,n)=>'<a href=\"/events/#v=contact\">'+n+'</a>'),top:LEGALTOP,date:LEGALDATE}")();
const file = path.join(root, "privacy/index.html"), old = fs.readFileSync(file, "utf8");
const head = old.slice(0, old.indexOf("<style>")), css = `*{box-sizing:border-box}html{-webkit-text-size-adjust:100%;scroll-behavior:smooth}body{margin:0;background:#EFEEE9;color:#141614;font:16px/1.7 'Plus Jakarta Sans','Noto Sans',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}
main{max-width:800px;margin:0 auto;padding:16px 16px 48px}a{color:#0B6B4C;text-underline-offset:3px}a:focus-visible,summary:focus-visible{outline:2.5px solid #0B6B4C;outline-offset:3px;border-radius:4px}
.top{display:inline-block;padding:10px 0 20px;font-weight:600;font-size:14.5px;text-decoration:none}
h1,h2{font-family:'Space Grotesk','Plus Jakarta Sans',system-ui,sans-serif;letter-spacing:-.015em}h1{margin:0;font-size:clamp(28px,7vw,38px);line-height:1.12}.up{margin:12px 0 24px;color:#5A605C}
.box{padding:36px 44px;border:1px solid #E1DFD8;border-radius:24px;background:#fff}section{scroll-margin-top:20px}section+section{margin-top:30px;padding-top:30px;border-top:1px solid #E7E5DF}
h2{margin:0 0 12px;font-size:21px;line-height:1.3}.part{margin:0 0 26px;font-size:26px}section+.part{margin-top:50px;padding-top:34px;border-top:2px solid #D5D2C9}
p{margin:0 0 12px}ul{margin:0 0 14px;padding-left:20px}li{margin:0 0 8px}li::marker{color:#0B6B4C}section>:last-child,.infs ul,.infs li:last-child{margin-bottom:0}
.infs{margin:0 0 28px;padding:22px 24px;border-radius:18px;background:#E7F1EC}.infs h2{font-size:17px;margin-bottom:10px}
details{margin:0 0 34px;border:1px solid #E1DFD8;border-radius:14px}summary{padding:13px 16px;font-weight:600;cursor:pointer}details ul{list-style:none;padding:0 16px 14px;margin:0;columns:2;column-gap:24px}details li{margin:0;padding:4px 0;break-inside:avoid;font-size:15px}
footer{margin-top:28px;display:flex;flex-wrap:wrap;gap:8px 22px;font-size:14.5px}
@media(max-width:600px){.box{padding:24px 18px;border-radius:20px}.infs{padding:18px}h2{font-size:19px}.part{font-size:23px}details ul{columns:1}}`;
const body = secs.map(s => s[2] == null ? `<h2 class="part" id="${s[0]}">${s[1]}</h2>` : `<section id="${s[0]}"><h2>${s[1]}</h2>${s[2]}</section>`).join("\n");
fs.writeFileSync(file, head + `<style>
${css}</style></head>
<body><main><a class="top" href="/">← NaijaOuting home</a>
<h1>Privacy and terms</h1><p class="up">How NaijaOuting handles your information, and the terms for using the website. Last updated ${date}.</p>
<div class="box">${top}
<details><summary>On this page</summary><ul>${secs.filter(s => s[2] != null).map(s => `<li><a href="#${s[0]}">${s[1]}</a></li>`).join("")}</ul></details>
${body}</div>
<footer><a href="/">Home</a><a href="/events/">Events</a><a href="/events/#v=about">About us</a><a href="/events/#v=help">Help</a><a href="/events/#v=contact">Contact us</a></footer>
</main></body></html>
`);
console.log("privacy/index.html updated");
