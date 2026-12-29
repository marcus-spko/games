import base64; from playwright.sync_api import sync_playwright
G='/home/claude/games/lab/silent-gong/font/'; b=lambda p:"data:font/woff2;base64,"+base64.b64encode(open(p,'rb').read()).decode()
CSS=f"@font-face{{font-family:J;src:url({b(G+'alegreya-sc-latin-800-normal.woff2')})}}@font-face{{font-family:I;src:url({b(G+'alegreya-sans-latin-800-normal.woff2')})}}body{{margin:0;width:1080px;height:1920px;position:relative}}h1,p{{position:absolute;left:60px;right:60px;margin:0;text-align:center;color:#fff6e2}}h1{{font:800 104px/1.06 J;text-shadow:0 6px 28px #000c,0 2px 6px #000}}p{{font:800 50px/1.25 I;text-shadow:0 3px 14px #000c,0 1px 4px #000}}.k{{left:auto;right:36px;top:0;text-align:right;font:800 112px/1 J;color:#ffc04a;-webkit-text-stroke:14px #0b1620;paint-order:stroke fill;text-shadow:none}}"
T={'gong':"<h1 style='top:150px'>The gong that keeps<br>the fog away</h1>",'silent':"<h1 style='top:190px;font-size:128px'>went silent.</h1>",'tower':"<h1 style='top:190px'>And he was<br>in the tower.</h1>",
'k1':"<h1 class='k'>Sneak.</h1>",'k2':"<h1 class='k'>Fight.</h1>",'k3':"<h1 class='k'>Expose the lie.</h1>",
'f1':"<h1 style='top:862px;font-size:86px;white-space:nowrap;left:0;right:0;-webkit-text-stroke:12px #0b1620;paint-order:stroke fill'>Four people. One night.</h1>",'f2':"<h1 style='top:966px;font-size:66px;white-space:nowrap;left:0;right:0;color:#ffc04a;-webkit-text-stroke:12px #0b1620;paint-order:stroke fill'>Nobody tells the whole truth.</h1>",'f3':"<p style='top:1812px;font-size:40px'>Finn’s book is playable now. The others are coming.</p>",
't1':"<h1 style='top:560px;font-size:188px;line-height:.98;color:#ffc04a'>The<br>Silent<br>Gong</h1>",'t2':"<p style='top:1200px;font-size:64px'>Play free in your browser</p>",'t3':"<p style='top:1296px;font-size:46px;color:#e9d9bd'>3 chapters ready · link in the post</p>"}
with sync_playwright() as p:
    br=p.chromium.launch(); pg=br.new_page(viewport={'width':1080,'height':1920})
    for k,h in T.items(): pg.set_content(f'<style>{CSS}</style>{h}'); pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(120); pg.screenshot(path=f'/tmp/vg/tx_{k}.png',omit_background=True)
    br.close()
