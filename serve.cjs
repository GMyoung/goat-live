const http=require('node:http'),fs=require('node:fs');
const port=Number(process.env.PORT||8785);
http.createServer((req,res)=>{
 if(!['/','/index.html'].includes(req.url.split('?')[0])){res.writeHead(404);res.end();return}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache'});
 fs.createReadStream(__dirname+'/index.html').pipe(res)
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port));
