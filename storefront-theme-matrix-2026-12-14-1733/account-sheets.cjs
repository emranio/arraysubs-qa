const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(path.join(process.cwd(), 'arraysubs/node_modules/playwright'));
const themes = process.argv.slice(2);
const destination = path.join(__dirname,'results');
const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;');
const markup = (title, photos) => '<!doctype html><meta charset=utf-8><title>' + escape(title) + '</title>' +
  '<style>body{margin:0;font:14px system-ui;background:#eef0f3;color:#18212c;padding:12px}h1{font-size:21px}section{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:9px}figure{margin:0;background:#fff;overflow:hidden;border-radius:5px;border:1px solid #d8d9df}figcaption{padding:6px 7px;font-weight:600}img{display:block;max-width:100%;max-height:560px;margin:auto;object-fit:contain}</style><h1>' +
  escape(title) + '</h1><section>' +
  photos.map(({caption,file}) => '<figure><figcaption>' + escape(caption) + '</figcaption><img src="data:image/jpeg;base64,' + fs.readFileSync(file).toString('base64') + '"></figure>').join('') +
  '</section>';

(async()=>{
  const browser = await chromium.launch();
  try{
    const page = await browser.newPage({viewport:{width:1530,height:1080}});
    for (const theme of themes){
      const dir = path.join(destination,theme);
      const files = fs.readdirSync(dir).filter(s=>s.startsWith('account-') && s.endsWith('.jpg') &&
        !s.includes('-sheet-') && !s.includes('-error-') && !s.includes('-diagnostic-'));
      for (const width of [1440,390]){
        for(const group of ['pages','dialogs']){
          const photos = files.filter(s=>s.endsWith('-'+width+'.jpg')).filter(s=>{
            const isPage = /account-(?:demo-(?!shipping)|fixture-|guest-)|-detail-\d+/.test(s);
            return group === 'pages' ? isPage : !isPage;
          }).map(name=>({caption:name.replace(/^account-/,'').replace(/-\d+\.jpg$/,''),file:path.join(dir,name)}));
          if(!photos.length)continue;
          await page.setContent(markup(theme + ' • ' + width + ' px • account ' + group,photos),{waitUntil:'load'});
          await page.screenshot({path:path.join(dir,'account-sheet-'+group+'-'+width+'.jpg'),type:'jpeg',quality:82,fullPage:true});
        }
      }
    }
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
