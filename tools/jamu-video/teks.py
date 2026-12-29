import base64
from playwright.sync_api import sync_playwright
b=lambda p,m:f"data:{m};base64,"+base64.b64encode(open(p,'rb').read()).decode(); G='/home/claude/games/lab/juragan-3d/font/'
CSS=f"@font-face{{font-family:L;src:url({b(G+'lilita.woff2','font/woff2')})}}@font-face{{font-family:N;font-weight:200 1000;src:url({b(G+'nunito.woff2','font/woff2')})}}body{{margin:0;width:1080px;height:1920px;position:relative;text-align:center}}h1{{position:absolute;left:40px;right:40px;margin:0;font:400 118px/1.04 L;color:#ffd24a;-webkit-text-stroke:16px #3d1408;paint-order:stroke fill;filter:drop-shadow(0 8px 0 #3d1408)}}p{{position:absolute;left:60px;right:60px;margin:0;font:800 64px/1.25 N;color:#fff;-webkit-text-stroke:9px #140a14;paint-order:stroke fill}}"
def atas(t,uk=118): return f"<h1 style='font-size:{uk}px;bottom:{1920-378}px'>{t}</h1>"
def bawah(t): return f"<p style='top:1612px'>{t}</p>"
T={'lari':atas('LARI!',210),'lari_b':bawah('Batu raksasa di belakangmu'),'curi':atas('Beras desa dicuri tuyul',112),'terima':bawah('Penjual jamu ini tidak terima'),
'sulur':atas('Ayun!',190),'kerbau':atas('Lompat!',190),'tabrak':atas('Tabrak!',190),'buto':atas('Naik ke punggung raksasa',112),'jempol':bawah('Cukup dua jempol'),
'raja':atas('Raja Tuyul punya topeng baru',104),'pecah':atas('PECAHKAN!',170),
'logo':"<h1 style='top:250px;font-size:236px'>Jamu <span style='color:#fff1cf'>Run</span></h1>",'e1':"<p style='top:560px;font-size:84px;color:#ffd24a'>10 level · gratis</p>",'e2':"<p style='top:710px;font-size:58px'>Langsung main di browser HP,<br>tanpa memasang aplikasi</p>",
'e3':"<p style='top:1560px;left:130px;right:130px;font-size:52px;-webkit-text-stroke:0;color:#2a1604;background:#ffb03a;border:7px solid #4a1a0a;border-radius:80px;padding:26px 0'>Tautan ada di pesan ini</p>"}
with sync_playwright() as p:
    br=p.chromium.launch(); pg=br.new_page(viewport={'width':1080,'height':1920})
    for k,h in T.items(): pg.set_content(f'<style>{CSS}</style>{h}'); pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(120); pg.screenshot(path=f'/tmp/jb/tx_{k}.png',omit_background=True)
    br.close()
