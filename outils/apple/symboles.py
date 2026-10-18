# Fabrique outils/apple/symboles.js : les icônes de Framework7 Icons (licence MIT, façon SF Symbols)
# dont le site se sert, tracés allégés (deux décimales sur la grille 56 × 56).
# Usage : python3 -I outils/apple/symboles.py <dossier svg de framework7-icons 5.0.5>
import os,re,sys
ICI=os.path.dirname(os.path.abspath(__file__))
SRC=sys.argv[1]
NOMS='''square_grid_2x2 scope creditcard dot_radiowaves_left_right checkmark_shield calendar flag building_columns chart_bar cart
arrow_right_arrow_left function desktopcomputer globe money_dollar_circle calendar_today lock_shield book person_2 gear_alt map
shield_lefthalf_fill search bell bell_fill sidebar_left chevron_down chevron_up chevron_left chevron_right xmark ellipsis plus minus
star star_fill trash pencil checkmark arrow_up_right square_arrow_up doc_text tray_arrow_down link flame bolt timer gauge chart_pie
person_crop_circle gear rectangle_stack sum percent arrow_clockwise eye camera mic play_fill pause_fill info_circle
exclamationmark_triangle question_circle tag clock hourglass sparkles list_bullet command keyboard arrow_up_arrow_down
slider_horizontal_3 archivebox rosette money_dollar arrow_down_circle arrow_up_circle checkmark_circle checkmark_circle_fill
xmark_circle plus_circle doc_on_doc arrow_down_to_line lightbulb cube briefcase house wand_stars graph_square chart_bar_square
arrow_2_circlepath calendar_badge_plus envelope lock square_arrow_right chat_bubble heart hand_thumbsup bookmark paperplane
photo arrow_right arrow_left arrow_up arrow_down arrow_up_right_circle line_horizontal_3 square_list rectangle_grid_1x2
person_crop_circle_badge_plus layers money_euro_circle percent square_stack_3d_up chart_bar_alt_fill speedometer
arrow_branch arrow_counterclockwise arrow_down_doc arrow_down_right arrow_up_left_arrow_down_right bag bed_double building_2 checkmark_seal compass divide drop eye_slash hammer info line_horizontal_3_decrease list_number lock_open moon person_badge_plus pin play_circle plusminus question speaker_3 square_pencil sun_max tray waveform waveform_path_ecg
phone location arrow_2_squarepath photo_on_rectangle square_grid_3x2 heart_fill bookmark_fill star_lefthalf_fill person_3'''.split()
def leger(d):
  d=re.sub(r'-?\d+\.\d+',lambda m:('%.2f'%float(m.group())).rstrip('0').rstrip('.'),d)
  d=re.sub(r'\s*([MLCZHVQSATmlczhvqsat])\s*',r'\1',d)
  d=re.sub(r'\s+',' ',d).strip()
  d=re.sub(r' (-)',r'\1',d)
  return d
# Un tracé posé avec transform="translate(x y)" (sur le <path> ou sur un <g> qui l'enveloppe) : les coordonnées sont
# décalées d'autant, pour que le symbole tombe à sa place sur la grille 56 × 56 (sinon il sort décalé en haut à gauche).
NB=r'[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?'
def decaler(d,dx,dy):
  if not dx and not dy:return d
  out=[];prem=True
  for cmd,args in re.findall(r'([MmLlHhVvCcSsQqTtAaZz])([^MmLlHhVvCcSsQqTtAaZz]*)',d):
    v=[float(x) for x in re.findall(NB,args)]
    if cmd in 'MLT':v=[x+(dx if i%2==0 else dy) for i,x in enumerate(v)]
    elif cmd=='H':v=[x+dx for x in v]
    elif cmd=='V':v=[x+dy for x in v]
    elif cmd in 'CSQ':v=[x+(dx if i%2==0 else dy) for i,x in enumerate(v)]
    elif cmd=='A':v=[x+(dx if i%7==5 else dy if i%7==6 else 0) for i,x in enumerate(v)]
    elif cmd=='m' and prem and len(v)>=2:v[0]+=dx;v[1]+=dy
    prem=False
    out.append(cmd+' '.join(('%.4f'%x).rstrip('0').rstrip('.') for x in v))
  return ' '.join(out)
def translate(t):
  m=re.search(r'translate\(\s*('+NB+r')(?:[\s,]+('+NB+r'))?\s*\)',t or '')
  return (float(m.group(1)),float(m.group(2) or 0)) if m else (0.0,0.0)
out={}
for n in NOMS:
  f=os.path.join(SRC,n+'.svg')
  if not os.path.isfile(f):print('absent',n);continue
  s=open(f,encoding='utf-8').read()
  ds=[]
  # le décalage d'un <g transform> englobant (un seul niveau dans Framework7 Icons), puis celui du <path> lui-même
  gx,gy=0.0,0.0
  mg=re.search(r'<g[^>]*\stransform="([^"]+)"',s)
  if mg:gx,gy=translate(mg.group(1))
  for mp in re.finditer(r'<path([^>]*)>',s):
    a=mp.group(1);md=re.search(r'\sd="([^"]+)"',a)
    if not md:continue
    mt=re.search(r'\stransform="([^"]+)"',a);px,py=translate(mt.group(1)) if mt else (0.0,0.0)
    ds.append(decaler(md.group(1),gx+px,gy+py))
  if not ds:print('sans tracé',n);continue
  out[n]=leger(' '.join(ds))
LIC=open(os.path.join(SRC,'..','LICENSE'),encoding='utf-8').read().strip().replace('*/','* /')
js=('/* Les icônes façon SF Symbols : Framework7 Icons 5.0.5 (https://github.com/framework7io/framework7-icons).\n'
    '   Les SF Symbols d\'Apple ne peuvent pas être servis par un site (licence réservée aux plateformes d\'Apple) :\n'
    '   ce jeu libre en reprend le dessin. Tracés pleins sur la grille 56 × 56, allégés par outils/apple/symboles.py.\n'
    '   jdSF(nom, classe) rend le <svg>.\n\n'+'\n'.join('   '+l if l else '' for l in LIC.split('\n'))+' */\n'
    'var JD_SF={\n'+',\n'.join("  %s:'%s'"%(k,v) for k,v in out.items())+'\n};\n'
    "function jdSF(n,c){var d=JD_SF[n];if(!d)return '';return '<svg class=\"jd-sf'+(c?' '+c:'')+'\" viewBox=\"0 0 56 56\" aria-hidden=\"true\" focusable=\"false\"><path fill=\"currentColor\" d=\"'+d+'\"/></svg>'}\n")
open(os.path.join(ICI,'symboles.js'),'w',encoding='utf-8').write(js)
print(len(out),'icônes',len(js),'octets')
