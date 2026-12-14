const fs=require('node:fs');
const path=require('node:path');
const resultDir=path.join(__dirname,'results');
const htmlSafe=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const titles={twentytwentyfive:'Twenty Twenty-Five',twentytwentyfour:'Twenty Twenty-Four',astra:'Astra',kadence:'Kadence',blocksy:'Blocksy',oceanwp:'OceanWP',generatepress:'GeneratePress',neve:'Neve',storefront:'Storefront'};
const records=Object.entries(titles).filter(([slug])=>fs.existsSync(path.join(resultDir,slug))).flatMap(([slug,title])=>{
 return fs.readdirSync(path.join(resultDir,slug)).filter(name=>name.endsWith('.jpg')).map(file=>{
   const family=file.split('-')[0];
   const viewport=file.includes('mobile')||file.includes('390')?'Mobile':file.includes('320')||file.includes('narrow')?'Narrow':file.includes('desktop')||file.includes('1440')?'Desktop':'Other';
   const label=file.replace(/\.jpg$/,'').replace(/[-_]/g,' ');
   return {slug,title,family,viewport,label,file};
 });
});
const buttons=(values,property)=>'<option value="">'+property+'</option>'+[...new Set(values)].map(v=>'<option>'+htmlSafe(v)+'</option>').join('');
const data=JSON.stringify(records).replaceAll('<','\\u003c');
const html=`<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Storefront theme screenshot gallery</title>
<style>
body{font:16px/1.45 system-ui,sans-serif;color:#182230;background:#f6f8fb;margin:0;padding:clamp(20px,4vw,52px)}
h1{margin:0 0 20px} .filters{display:flex;gap:12px;flex-wrap:wrap;margin-bottom:16px} select,input{font:inherit;padding:8px 10px;border:1px solid #cbd5e1;border-radius:6px;background:#fff}
#gallery{display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr))}
figure{margin:0;background:#fff;border:1px solid #d9e0e9;border-radius:8px;overflow:hidden}
figure a{display:block;background:#e7eaf0} img{display:block;width:100%;height:230px;object-fit:contain;object-position:center top} figcaption{padding:10px;font-size:14px;overflow-wrap:anywhere} strong{display:block}
</style>
<body>
<h1>Storefront theme screenshot gallery</h1>
<div class="filters">
<select id="theme" aria-label="Theme">${buttons(records.map(x=>x.title),'All themes')}</select>
<select id="family" aria-label="Screen type">${buttons(records.map(x=>x.family),'All screens')}</select>
<select id="viewport" aria-label="Viewport">${buttons(records.map(x=>x.viewport),'All widths')}</select>
<input id="query" type="search" placeholder="Search screenshots" aria-label="Search screenshots">
</div>
<p id="match" role="status"></p>
<div id="gallery"></div>
<script>
const records=${data};
const filters=Object.fromEntries(['theme','family','viewport','query'].map(k=>[k,document.getElementById(k)]));
const gallery=document.getElementById('gallery');
function draw(){
 const q=filters.query.value.trim().toLowerCase();
 const matches=records.filter(r=>(!filters.theme.value||r.title===filters.theme.value)&&
  (!filters.family.value||r.family===filters.family.value)&&(!filters.viewport.value||r.viewport===filters.viewport.value)&&
  (!q||(r.label+' '+r.title).toLowerCase().includes(q)));
 document.getElementById('match').textContent=matches.length+' screenshots';
 const cards=matches.map(r=>{
  const figure=document.createElement('figure'), a=document.createElement('a'), img=document.createElement('img'), caption=document.createElement('figcaption'), theme=document.createElement('strong');
  a.href='results/'+r.slug+'/'+r.file; a.target='_blank'; a.rel='noopener'; img.src=a.href; img.alt=r.label; img.loading='lazy';
  theme.textContent=r.title; caption.append(theme,r.label); a.append(img); figure.append(a,caption); return figure;
 });
 gallery.replaceChildren(...cards);
}
Object.values(filters).forEach(c=>c.addEventListener('input',draw));draw();
</script>`;
fs.writeFileSync(path.join(__dirname,'screenshots.html'),html);
console.log(records.length+' screenshots');  
