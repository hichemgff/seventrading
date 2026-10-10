import re, json, sys, html as H
D=sys.argv[1]
def txt(s): return re.sub(r'\s+',' ',H.unescape(re.sub(r'<[^>]+>',' ',s))).strip()
def sect(t,i):
    m=re.search(r'id="%s"'%i,t)
    if not m: return ''
    s=m.start(); n=re.search(r'<(?:section|div|h3)[^>]*id="(?!rc-)[^"]+"',t[s+10:])
    return t[s:s+10+(n.start() if n else 6000)]
out={}
for g in 'alpha apex bulenox ffn fn lucid mff phidias topstep tpt tradeday tradeify'.split():
    t=open(f'{D}/{g}.html',encoding='utf-8').read()
    r={}
    m=re.search(r'class="hero-tp".*?href|href="([^"]*trustpilot[^"]*)"[^>]*class="hero-tp"[^>]*>\s*<b>([\d.,]+)</b>.*?class="c">([^<]*)<',t,re.S)
    m=re.search(r'href="([^"]*trustpilot[^"]*)"[^>]*class="hero-tp"[^>]*>\s*<b>([\d.,]+)</b>.*?class="c">([^<]*)<',t,re.S)
    if m: r['tp']={'url':m.group(1),'note':float(m.group(2).replace(',','.')),'avis':int(re.sub(r'\D','',re.split(r'avis',m.group(3))[0]) or 0)}
    else:
        # Trustpilot peut masquer la note (« note non affichée ») : on garde le lien et le nombre d'avis.
        m=re.search(r'href="([^"]*trustpilot[^"]*)"[^>]*class="hero-tp"[^>]*>\s*<span class="c">([^<]*)<',t,re.S)
        if m: r['tp']={'url':m.group(1),'note':None,'avis':int(re.sub(r'\D','',re.split(r'avis',m.group(2))[0]) or 0)}
    m=re.search(r'class="hero-meta">\s*<span class="tag"><span class="fi fi-(\w+)"></span>\s*([^<]*)<',t)
    if m: r['meta']=[m.group(1),txt(m.group(2))]
    m=re.search(r'Mis à jour le <time datetime="([\d-]+)"',t)
    if m: r['maj']=m.group(1)
    cards=re.findall(r'<div class="data-card">\s*<div class="data-label">(.*?)</div>\s*<div class="data-value[^"]*">(.*?)</div>(?:\s*<div class="data-sublabel">(.*?)</div>)?',t,re.S)
    r['cards']=[[txt(a),txt(b),txt(c)] for a,b,c in cards]
    rec=sect(t,'styles-recap')
    r['styles']=[[txt(a),b,txt(c)] for a,b,c in re.findall(r'class="style-cell-text">(.*?)</span>\s*<span class="style-cell-status (\w+)">(.*?)</span>',rec,re.S)]
    # Deux mises en page : <span>Pays</span> ou le nom nu, regroupé par continent.
    pc=[(c,txt(n)) for c,n in re.findall(r'<li class="rc-item"><span class="fi fi-([\w-]+)"></span>(.*?)</li>',t)]
    r['pays']=[n for c,n in pc]
    r['paysCodes']={n:c for c,n in pc}
    sup=sect(t,'bon-support')
    r['support']=[[txt(b),a] for a,b in re.findall(r'<a[^>]*href="(http[^"]+)"[^>]*>(.*?)</a>',sup,re.S)]
    r['inactivite']=txt(sect(t,'bon-inactivite'))[:400]
    r['horaires']=txt(sect(t,'regles-horaires'))[:600]
    r['multi']=txt(sect(t,'regles-comptes-multiples'))[:500]
    r['news']=txt(sect(t,'regles-news'))[:500]
    for k in ['styles-scalping','styles-bonds','styles-bots','styles-dca']:
        s=sect(t,k); b=re.search(r'class="[^"]*badge[^"]*"[^>]*>(.*?)<',s); r[k]=(txt(b.group(1)) if b else '', txt(s)[:350])
    out[g]=r
json.dump(out,open(sys.argv[2],'w'),ensure_ascii=False,indent=1)
for g,r in out.items():
    print(g, r.get('tp'), r.get('meta'), r.get('maj'), 'pays',len(r['pays']), 'styles',r['styles'], 'sup',r['support'][:2])
