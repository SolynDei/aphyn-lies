@echo off
setlocal
cd /d "%~dp0"
title APHYN LIES - Local Test Server

where node >nul 2>nul
if errorlevel 1 (
    echo [ERROR] Node.js no esta instalado o no esta en el PATH.
    pause
    exit /b 1
)

echo Iniciando servidor local en 127.0.0.1 (puerto libre automatico)...
echo Cierra esta ventana o presiona Ctrl+C para detener el servidor.
echo.

node -e "const http=require('http'),fs=require('fs'),path=require('path'),cp=require('child_process');const root=process.cwd();const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml','.webp':'image/webp','.ico':'image/x-icon','.mp3':'audio/mpeg','.wav':'audio/wav','.ogg':'audio/ogg','.md':'text/plain; charset=utf-8'};const srv=http.createServer((req,res)=>{let u=(req.url||'/').split('?')[0];try{u=decodeURIComponent(u);}catch{}if(u==='/')u='/index.html';const fp=path.resolve(root,'.'+u);if(!fp.startsWith(root+path.sep)&&fp!==root){res.writeHead(403);return res.end('Forbidden');}fs.readFile(fp,(err,data)=>{if(err){res.writeHead(404);return res.end('Not Found');}const ext=path.extname(fp).toLowerCase();res.writeHead(200,{'Content-Type':mime[ext]||'application/octet-stream','Cache-Control':'no-store'});res.end(data);});});srv.listen(0,'127.0.0.1',()=>{const addr=srv.address();const url='http://127.0.0.1:'+addr.port+'/';console.log('Servidor activo en: '+url);if(!process.env.NO_OPEN){console.log('Abriendo navegador...');cp.spawn('cmd',['/c','start','',url],{detached:true,stdio:'ignore'}).unref();}});"

pause
