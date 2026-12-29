import threading,http.server,functools,time,cv2,numpy as np,os,sys,json
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
    def handle(s):
        try: super().handle()
        except Exception: pass
sv=http.server.ThreadingHTTPServer(('localhost',0),functools.partial(Q,directory='/home/claude/games')); threading.Thread(target=sv.serve_forever,daemon=True).start(); U=f'http://localhost:{sv.server_port}/lab/'
STUB="export const buka=()=>{};export const konteks=()=>null;export const suasana=()=>{};window.__bun=[];export const bunyi=new Proxy({},{get:()=>()=>{}});export const b=(n,...a)=>{window.__bun.push([window.__fr||0,n,a])};"
BIJI="(()=>{let s=%d;Math.random=()=>((s=(s*1664525+1013904223)>>>0)/4294967296)})();"
D={6:'jamu-sawah',7:'jamu-bambu',8:'jamu-mata-air',9:'jamu-buto',10:'jamu-raja'}
def buka(b,n,W=900,H=620,dsf=2,biji=5,sulit=False):
    c=b.new_context(viewport={'width':W,'height':H},device_scale_factor=dsf,has_touch=True,service_workers='block'); pg=c.new_page(); pg.add_init_script(BIJI%biji); pg.route('**/bunyi.js*',lambda r:r.fulfill(body=STUB,content_type='text/javascript')); pg.on('pageerror',lambda e:print('ERR',e)); pg.goto(f'{U}{D[n]}/?uji=1&bot=1'); pg.wait_for_function('window.__kt',timeout=90000); pg.evaluate('__kt.stop()'); pg.wait_for_timeout(200); pg.tap('[data-a=mulai9]'); pg.evaluate("for(let i=0;i<30;i++)__kt.frame(1/60)"); return pg
