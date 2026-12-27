"""从 build/ 里的文本源生成 data-*.js 与 lib/geo.js。用法: python3 build.py <含 Natural Earth geojson 的文件夹（可省略）>"""
import json, sys, os, shutil
import maps as M, graphs as GG
here=os.path.dirname(os.path.abspath(__file__)); out=os.path.dirname(here)
J=lambda o: json.dumps(o, ensure_ascii=False, separators=(',',':'))
def lines(f): return [l.rstrip('\n') for l in open(os.path.join(here,f),encoding='utf-8') if l.strip()]
def W(name, body): open(os.path.join(out,name),'w',encoding='utf-8').write(body)
def wjs(name, d): W(name, ''.join(f'window.{k}={J(v)};\n' for k,v in d.items()))
num=lambda s: int(s) if s.strip() else None
def fields(f,n):
    for l in lines(f):
        a=l.split('|'); assert len(a)==n,(f,len(a),l[:60]); yield a
GROUPS=[('pre','史前与早期交流','Prehistory','#8c6a2f'),('early','早期王国与港市','Early kingdoms and ports','#c2410c'),('empire','海上帝国与寺庙王国','Sea empires and temple kingdoms','#0f766e'),
 ('maja','满者伯夷与泰人崛起','Majapahit and the Tai rise','#1d4ed8'),('sultan','苏丹国时代','The age of sultanates','#15803d'),('contest','列强与群雄','Companies and contenders','#6b4c9a'),
 ('colonial','殖民时代','Colonial age','#9f1239'),('war','战争与独立','War and independence','#b45309'),('asean','东盟与现代国家','ASEAN and modern states','#0e7490')]
REGIONS=[('mm','缅甸','Myanmar'),('th','泰国','Thailand'),('kh','柬埔寨·老挝','Cambodia, Laos'),('vn','越南','Vietnam'),('my','马来半岛·新加坡','Malaya, Singapore'),('sm','苏门答腊','Sumatra'),('jv','爪哇·全区','Java, region-wide'),('bo','婆罗洲','Borneo'),('ei','东部群岛·帝汶','Eastern isles, Timor'),('ph','菲律宾','Philippines')]
# 时期属于哪些现代国家
CC={'prehist':'','austro':'ph,id,my,bn,tl','dongson':'vn','north':'vn,cn','funan':'kh,vn,th','champa':'vn,kh','pyu':'mm','dvaravati':'th','chenla':'kh,la','langkasuka':'th,my','kedah':'my','kutai':'id','tarum':'id','kalingga':'id','melayu':'id',
'srivijaya':'id,my,th','mataram':'id','angkor':'kh,th,la,vn','pagan':'mm','daiviet':'vn','kediri':'id','tondo':'ph','sunda':'id','bali':'id','singhasari':'id','majapahit':'id,my,sg,bn','sukhothai':'th','lanna':'th','lanxang':'la,th','ayutthaya':'th','pasai':'id','tumasik':'sg,my','pagaruyung':'id,my','avapegu':'mm',
'melaka':'my,sg,id','le':'vn','toungoo':'mm,th,la','demak':'id','brunei':'bn,my,ph','sulu':'ph,my','ternate':'id','tidore':'id','gowa':'id','maguindanao':'ph','aceh':'id,my','banten':'id','johor':'my,sg,id','perak':'my','patani':'th,my','matar2':'id',
'portmelaka':'my','spanph':'ph','voc':'id','bugis':'id,my','konbaung':'mm','chakri':'th','courts':'id','siak':'id','lanfang':'id,cn','nguyen':'vn','straits':'my,sg','malaya':'my','sarawak':'my,bn','nborneo':'my','indies':'id','burmabr':'mm','indochina':'vn,la,kh','usph':'ph','ptimor':'tl',
'japan':'id,my,sg,bn,ph,th,vn,kh,la,mm,tl','revolusi':'id','vnwars':'vn,la,kh','konfront':'id,my,sg,ph','asean':'id,my,sg,bn,ph,th,vn,kh,la,mm,tl'}
L=lines('periods.txt'); PER=[]; assert len(L)%5==0
for i in range(0,len(L),5):
    pid,g,rg,fl,s,e,n,en,cap,ecap,f,ef,l,el,wiki=L[i].split('|')
    h,he=L[i+3].split(';'),L[i+4].split(';'); assert len(h)==len(he),pid
    if pid.startswith('m_'): cc=pid[2:]
    else: cc=CC[pid]
    PER.append(dict(id=pid,n=n,en=en,g=g,rg=rg,s=int(s),e=None if pid.startswith('m_') or pid=='asean' else num(e),approx=int('a' in fl),period=int('p' in fl),cap=cap,ecap=ecap,f=f,ef=ef,l=l,el=el,d=L[i+1],de=L[i+2],h=h,he=he,q=wiki,cc=[c for c in cc.split(',') if c],xy=M.XY[pid]))
PIDS={p['id'] for p in PER}
wjs('data-periods.js',{'GROUPS':[dict(id=g,n=z,en=e,c=c) for g,z,e,c in GROUPS],'REGIONS':[dict(id=a,n=b,en=c) for a,b,c in REGIONS],'PER':PER})
RUL={}; p=None
for l in lines('rulers.txt'):
    if l[0]=='@': p=l[1:]; assert p in PIDS,p; continue
    a=l.split('|'); t,en,s,e,z,ze=a[:6]; ap=0; b=dd=None
    for x in a[6:]:
        if x=='a': ap=1
        elif x.startswith('b'): b=int(x[1:])
        elif x.startswith('d'): dd=int(x[1:])
        else: raise Exception(l)
    cur=int(e)==2026
    RUL.setdefault(p,[]).append([t,en,int(s),None if cur else int(e),z,ze,ap,b,dd])
wjs('data-rulers.js',{'RUL':RUL})
CO=[('id','印度尼西亚','Indonesia','#b91c1c'),('my','马来西亚','Malaysia','#1d4ed8'),('sg','新加坡','Singapore','#e11d48'),('bn','文莱','Brunei','#b7791f'),('ph','菲律宾','Philippines','#6b4c9a'),('th','泰国','Thailand','#0f766e'),('vn','越南','Vietnam','#c2410c'),('kh','柬埔寨','Cambodia','#4d7c0f'),('la','老挝','Laos','#0369a1'),('mm','缅甸','Myanmar','#be185d'),('tl','东帝汶','Timor-Leste','#57534e')]
EXT=[('cn','中国','China','#dc2626'),('in','印度','India','#ea580c'),('ar','阿拉伯·奥斯曼','Arabs and Ottomans','#15803d'),('us','美国','United States','#1e40af')]
LD={}; c=None
for l in lines('leaders.txt'):
    if l[0]=='@': c=l[1:]; continue
    n,en,r,re_,s,e,z,ze=l.split('|'); cur=int(e)==2026
    LD.setdefault(c,[]).append([n,en,r,re_,int(s),None if cur else int(e),z,ze])
assert set(LD)=={x[0] for x in CO}
PAIRS={}
for a,b,z,ze in fields('pairs.txt',4): PAIRS[a+'|'+b]=[z,ze]
assert len(PAIRS)==55
wjs('data-pms.js',{'COUNTRIES':[dict(id=a,n=b,en=c,c=d) for a,b,c,d in CO],'EXT':[dict(id=a,n=b,en=c,c=d,xy=M.XY[a]) for a,b,c,d in EXT],'LEADERS':LD,'PAIRS':PAIRS})
TY=[('suz','宗主与朝贡','Overlordship and tribute','#7c3aed'),('war','战争与冲突','War and conflict','#dc2626'),('mar','联姻','Marriage','#db2777'),('trade','贸易','Trade','#0891b2'),('rel','宗教与文化','Religion and culture','#ca8a04'),('mig','迁徙与传承','Migration and succession','#16a34a'),('col','殖民与条约控制','Colonial control and treaties','#78350f'),('dip','外交与同盟','Diplomacy and alliance','#2563eb')]
EXTI={x[0] for x in EXT}
REL=[]
for a,b,t,s,e,z,ze,d,de in fields('relations.txt',9):
    assert (a in PIDS or a in EXTI) and (b in PIDS or b in EXTI),(a,b); assert t in [x[0] for x in TY],t
    REL.append([a,b,t,int(s),int(e),z,ze,d,de])
REL.sort(key=lambda r:(r[3],r[4]))
wjs('data-rel.js',{'RTYPES':[dict(id=a,n=b,en=c,c=d) for a,b,c,d in TY],'REL':REL})
LOC={}
for k,z,lon,lat in fields('loc.txt',4): LOC[k]=[z,float(lon),float(lat)]
CATS=['政治','战争','宗教','文化','科技与自然','经济','对外交流']; ECATS=['Politics','War','Religion','Culture','Science & nature','Economy','Foreign contacts']
EVT=[]
for s,e,p,c,pl,t,te,d,de in fields('events.txt',9):
    assert p in PIDS,p; assert not pl or pl in LOC,pl
    EVT.append([int(s),num(e),t,te,p,int(c),d,de,pl])
wjs('data-events.js',{'CATS':CATS,'ECATS':ECATS,'EVT':EVT}); wjs('data-loc.js',{'LOC':LOC})
LAWCATS=['法典与律令','条约与协议','立国与宪法','区域合作与和平']; ELC=['Codes of law','Treaties','Founding documents','Regional accords']
LAWS=[]
for y,t,en,c,p,d,de in fields('laws.txt',7):
    assert p in PIDS,p; LAWS.append([int(y),t,en,int(c),p,d,de])
LAWS.sort(key=lambda l:l[0])
wjs('data-laws.js',{'LAWCATS':LAWCATS,'ELAWCATS':ELC,'LAWS':LAWS})
PCATS=['宗教与学问','军事与抵抗','学者与文人','旅行者与航海者','艺术与社会运动','实业与侨领','政治与外交']
EPC=['Faith & learning','Commanders & resisters','Scholars & writers','Travellers & sailors','Arts & social movements','Business & community leaders','Politics & diplomacy']
PEOPLE=[]
for n,en,b,dd,c,p,d,de in fields('people.txt',8):
    assert p in PIDS,p; PEOPLE.append([n,en,num(b),num(dd),int(c),p,d,de])
s0={p['id']:p['s'] for p in PER}
PEOPLE.sort(key=lambda h:(h[2] if h[2] is not None else (h[3]-50 if h[3] is not None else s0[h[5]])))
wjs('data-people.js',{'PCATS':PCATS,'EPCATS':EPC,'PEOPLE':PEOPLE})
PL=[]
for old,en,today,etoday,lon,lat,ids,d,de in fields('places.txt',9):
    assert set(ids.split(','))<=PIDS,ids; PL.append([old,en,today,etoday,float(lon),float(lat),ids,d,de])
MAPS=[]
for mid,n,t,per,year,d,de,areas,marks,ln,pts in M.MAPS:
    assert per in PIDS and set(pts.split(','))<=PIDS,mid
    MAPS.append(dict(id=mid,n=n,t=t,ne=M.EMN[mid][0],te=M.EMN[mid][1],per=per,year=year,d=d,de=de,areas=areas,marks=marks,lines=[x for x in ln if x!='galleon_x'],pts=pts))
wjs('data-places.js',{'PL':PL,'LINES':{k:dict(n=v[0],en=v[1],c=v[2],pts=v[3]) for k,v in M.LINES.items()},'MAPS':MAPS})
WREG=['中国','日本与亚洲','印度','欧洲','中东','美洲','全球']; EWR=['China','Japan & Asia','India','Europe','Middle East','Americas','Global']
WORLD=[[int(y),int(r),t,q,te] for y,r,t,q,te in fields('world.txt',5)]
wjs('data-world.js',{'WREG':WREG,'EWREG':EWR,'WORLD':WORLD})
L=lines('stories.txt'); ST=[]; assert len(L)%5==0
for i in range(0,len(L),5):
    sid,p,y,leg,zh,en,ppl,q,qen=L[i].split('|'); assert sid[0]=='=' and p in PIDS,sid
    ST.append(dict(id=sid[1:],p=p,y=int(y),zh=zh,en=en,tzh=L[i+1]+'\n\n'+L[i+2],ten=L[i+3]+'\n\n'+L[i+4],legend=int(leg),people=[x for x in ppl.split(',') if x],q=q,qen=qen))
wjs('data-stories.js',{'STORIES':ST})
G=[]
for gid,zh,en,dzh,den,nodes,edges in GG.GRAPHS:
    G.append(dict(id=gid,zh=zh,en=en,dzh=dzh,den=den,nodes=[dict(id=n[0],x=n[1],y=n[2],zh=n[3],en=n[4],szh=n[5],sen=n[6],k='m' if n[7] else 'p') for n in nodes],edges=[dict(a=a,b=b,t=t,zh=z,en=e) for a,b,t,z,e in edges]))
wjs('data-graphs.js',{'GRAPHS':G})
assert all(m[0] in PIDS for m in M.MEDIA)
wjs('data-media.js',{'MEDIA':[list(m) for m in M.MEDIA]})
shutil.copy(os.path.join(out,'..','egypt-history','data-china.js'), os.path.join(out,'data-china.js'))
if len(sys.argv)>1:
    src=sys.argv[1]; MINLON,MAXLON,MINLAT,MAXLAT,K=87,143,-12,29,1.0
    PX=lambda lon,lat: (round((lon-MINLON)*K*30), round((MAXLAT-lat)*30))
    def clip(ring):
        for ax,v,keep in ((0,MINLON,1),(0,MAXLON,-1),(1,MINLAT,1),(1,MAXLAT,-1)):
            res=[]
            for i,cur in enumerate(ring):
                prv=ring[i-1]; ci=(cur[ax]-v)*keep>=0; pi=(prv[ax]-v)*keep>=0
                if ci!=pi:
                    t=(v-prv[ax])/(cur[ax]-prv[ax]); res.append([prv[0]+t*(cur[0]-prv[0]), prv[1]+t*(cur[1]-prv[1])])
                if ci: res.append(cur)
            ring=res
            if not ring: break
        return ring
    def path(pts, close):
        q=[]
        for p in pts:
            x=PX(*p)
            if not q or abs(x[0]-q[-1][0])+abs(x[1]-q[-1][1])>1: q.append(x)
        if len(q)<(3 if close else 2): return ''
        return 'M'+' '.join(f'{x},{y}' for x,y in q)+('Z' if close else '')
    load=lambda n: json.load(open(os.path.join(src,n+'.geojson'),encoding='utf-8'))['features']
    P={}
    for f in load('ne_50m_admin_0_countries'):
        g=f['geometry']; polys=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
        d=''.join(path(clip(poly[0]),True) for poly in polys)
        if d:
            name=f['properties']['NAME']; P[name]=d
    riv=''
    for f in load('ne_50m_rivers_lake_centerlines'):
        g=f['geometry']
        if not g: continue
        n=(f['properties'].get('name') or '')
        if n not in ('Mekong','Irrawaddy','Ayeyarwady','Salween','Chao Phraya','Hong','Red','Ganges','Brahmaputra','Xi','Kapuas','Mahakam','Barito'): continue
        ls=g['coordinates'] if g['type']=='MultiLineString' else [g['coordinates']]
        for ln in ls:
            seg=[c for c in ln if MINLON<=c[0]<=MAXLON and MINLAT<=c[1]<=MAXLAT]
            riv+=path(seg,False)
    disputed=path([(111,17),(113,17),(112.5,15.5),(111,16),(111,17)],True)+path([(111.5,11.5),(115,12),(117.5,10.5),(115,7.5),(112,8.5),(111.5,11.5)],True)
    os.makedirs(os.path.join(out,'lib'),exist_ok=True)
    missing=[c for m in M.MAPS for a in m[7] if isinstance(a[3][0],str) for c in a[3] if c not in P]
    assert not missing,(missing,sorted(P))
    W('lib/geo.js','// 底图：Natural Earth 1:50m 国家与河流（公有领域）；每度30像素。国界按原样，不代表任何立场\nwindow.GEO='+J(dict(k=K,w=PX(MAXLON,MAXLAT)[0],h=PX(MINLON,MINLAT)[1],minLon=MINLON,maxLat=MAXLAT,p=P,rivers=riv,disputed=disputed))+';\n')
print('periods',len(PER),'rulers',sum(map(len,RUL.values())),'leaders',sum(map(len,LD.values())),'rel',len(REL),'pairs',len(PAIRS),'events',len(EVT),'laws',len(LAWS),'people',len(PEOPLE),'places',len(PL),'maps',len(MAPS),'world',len(WORLD),'stories',len(ST),'graphs',len(G),'videos',len(M.MEDIA))
