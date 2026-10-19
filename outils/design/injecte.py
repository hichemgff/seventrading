# Reconstruit la couche de design v2 dans index.html, entre les marqueurs
# <!--JD-V2--> et <!--JD-V2-JS-->. Usage : python3 outils/design/injecte.py
import re,sys
def couches(v2):
    # Les declarations d'espacement et de casse de la couche v2, recopiees dans
    # une couche « v2fort » ; la remise a zero generale vit dans « v2zero ».
    # Une declaration !important dans une couche passe devant toutes celles
    # hors couche, quelle que soit leur specificite : c'est ce qui permet de
    # battre les regles d'origine ecrites avec des identifiants.
    src=re.sub(r'/\*.*?\*/','',v2,flags=re.S)
    out=[]
    def regles(bloc):
        r=[]
        for m in re.finditer(r'([^{}]+)\{([^{}]*)\}',bloc):
            sel,decl=m.group(1).strip(),m.group(2)
            if sel.startswith('@'):continue
            d=[x.strip() for x in decl.split(';') if re.match(r'\s*(letter-spacing|text-transform)\s*:',x)]
            if d:r.append(sel+'{'+';'.join(x if 'important' in x else x+'!important' for x in d)+'}')
        return r
    top=re.sub(r'@media[^{]+\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}','',src)
    out+=regles(top)
    for m in re.finditer(r'(@media[^{]+)\{((?:[^{}]*\{[^{}]*\})*[^{}]*)\}',src):
        r=regles(m.group(2))
        if r:out.append(m.group(1)+'{'+'\n'.join(r)+'}')
    return ('@layer v2fort,v2zero;\n@layer v2fort{\n'+'\n'.join(out)+'\n}\n'
      '@layer v2zero{html.v2 *,html.v2 *::before,html.v2 *::after{letter-spacing:normal!important;text-transform:none!important;text-shadow:none!important}}\n')
import os
S=os.path.dirname(os.path.abspath(__file__))+'/'
P=os.path.normpath(S+'../../index.html')
h=open(P,encoding='utf-8').read()
# apple.css aussi : ses espacements et ses casses (titres serrés d'Apple, jour de la page de calendrier en capitales)
# passent par la couche « v2fort », sinon la remise à zéro « v2zero » les annulerait.
css=couches(open(S+'v2.css',encoding='utf-8').read()+open(S+'../apple/apple.css',encoding='utf-8').read())+open(S+'v2-gen.css',encoding='utf-8').read()+open(S+'v2-inline.css',encoding='utf-8').read()+open(S+'v2.css',encoding='utf-8').read()+open(S+'v3.css',encoding='utf-8').read()+open(S+'v4.css',encoding='utf-8').read()+open(S+'v5.css',encoding='utf-8').read()+open(S+'v6.css',encoding='utf-8').read()+open(S+'v7.css',encoding='utf-8').read()+open(S+'v8.css',encoding='utf-8').read()+open(S+'v9.css',encoding='utf-8').read()+open(S+'v10.css',encoding='utf-8').read()+open(S+'v11.css',encoding='utf-8').read()+open(S+'v12.css',encoding='utf-8').read()+open(S+'v13.css',encoding='utf-8').read()
head=open(S+'v2-head.html',encoding='utf-8').read().replace('/*V2CSS*/',css)
# Les icônes façon SF Symbols (outils/apple/symboles.js) passent en tête : tout le reste peut s'en servir.
js=open(S+'../apple/symboles.js',encoding='utf-8').read()+open(S+'v2-body.js',encoding='utf-8').read()+open(S+'v3.js',encoding='utf-8').read()+open(S+'v4.js',encoding='utf-8').read()+open(S+'v5.js',encoding='utf-8').read()+open(S+'v6.js',encoding='utf-8').read()+open(S+'v7.js',encoding='utf-8').read()+open(S+'v10.js',encoding='utf-8').read()+open(S+'v11.js',encoding='utf-8').read()+open(S+'v12.js',encoding='utf-8').read()
# Les scripts du style Apple (outils/apple/) : après tous les modules (ce bloc est le dernier de la page), ils
# donnent leurs symboles à la barre du haut et aux jeux d'icônes des modules.
js=js+open(S+'../apple/apple.js',encoding='utf-8').read()+open(S+'../apple/apple-icones.js',encoding='utf-8').read()
A='<!--JD-V2-->\n'+head+'<!--/JD-V2-->\n'
B='<!--JD-V2-JS-->\n<script>\n'+js+'</script>\n<!--/JD-V2-JS-->\n'
if '<!--JD-V2-->' in h:
  h=re.sub(r'<!--JD-V2-->\n.*?<!--/JD-V2-->\n',lambda m:A,h,count=1,flags=re.S)
  h=re.sub(r'<!--JD-V2-JS-->\n.*?<!--/JD-V2-JS-->\n',lambda m:B,h,count=1,flags=re.S)
else:
  i=h.index('</style>\n</head>')+len('</style>\n')
  h=h[:i]+A+h[i:]
  j=h.rindex('</body>')
  h=h[:j]+B+h[j:]
open(P,'w',encoding='utf-8').write(h)
print('ok',len(h))
# Le mode clair (outils/apple/clair.py) : chaque couleur des feuilles reçoit sa jumelle claire, en dernier.
import runpy
runpy.run_path(S+'../apple/clair.py',run_name='__main__')
