const {chromium}=require(process.cwd()+'/arraysubs/node_modules/playwright'),fs=require('fs'),path=require('path');
const run=process.argv[2], group=process.argv[3], themes=process.argv.slice(4);
const prescribed={
 'commerce-mobile':['commerce-blockcart-mobile','commerce-classiccart-mobile','commerce-blockcheckout-mobile','commerce-classiccheckout-mobile','commerce-drawer-mobile-wc'],
 'commerce-desktop':['commerce-blockcart-desktop','commerce-classiccart-desktop','commerce-blockcheckout-desktop','commerce-classiccheckout-desktop','commerce-drawer-desktop-wc'],
 'native':['commerce-drawer-desktop-native','commerce-drawer-mobile-native','commerce-native-drawer-desktop','commerce-native-drawer-mobile']
};
(async()=>{const browser=await chromium.launch();try{
 const page=await browser.newPage({viewport:{width:1680,height:1450}});
 const body=themes.map(t=>{
  const col=prescribed[group].map(s=>{
   const f=path.join(run,'results',t,s+'.jpg');
   if(!fs.existsSync(f))return '<section><h3>'+s+'</h3><p>Unavailable</p></section>';
   return '<section><h3>'+s+'</h3><img src="data:image/jpeg;base64,'+fs.readFileSync(f,'base64')+'"></section>'
  }).join('');
  return '<article><h2>'+t+'</h2>'+col+'</article>'
 }).join('');
 await page.setContent('<style>body{font:14px system-ui;margin:16px;display:grid;grid-template-columns:repeat('+themes.length+',1fr);gap:10px;background:#eceff3}h2,h3{margin:0 0 7px}h3{font-size:12px}section{background:white;border:1px solid #c9d2de;margin-bottom:9px;padding:7px;height:260px;overflow:hidden}img{width:100%;height:236px;object-fit:contain;object-position:center top}</style>'+body);
 await page.screenshot({path:path.join(run,'results',group+'-'+themes.join('-')+'.jpg'),type:'jpeg',quality:86,fullPage:true});
 }finally{await browser.close()}})();

