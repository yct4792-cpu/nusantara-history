import os,re
here=os.path.dirname(os.path.abspath(__file__)); out=os.path.dirname(here)
src=open(os.path.join(out,'..','egypt-history','index.html'),encoding='utf-8').read()
css=src[src.index('<style>')+7:src.index('</style>')]
css=css.replace('#14456b','#0b4f5c').replace('#d4a017','#e0a421').replace('--navy:#0b4f5c','--navy:#0b4f5c')
css+='''
.lnk.plain{display:block;color:var(--ink);text-align:left}
.role{display:block;font-size:12px;color:var(--ink2)}
.tchip::before{content:"";display:inline-block;width:14px;height:4px;border-radius:2px;background:var(--c);margin-right:6px;vertical-align:3px}
.tchip.off{opacity:.4;text-decoration:line-through}
.rline{cursor:pointer}.rline.dim{opacity:.12}.mpin.dim{opacity:.3}
svg.map .mpin text{pointer-events:auto}
.netwrap{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:16px;align-items:start}
@media(max-width:900px){.netwrap{grid-template-columns:minmax(0,1fr)}}
#netBox,#mapBox{background:var(--sea);border:1px solid var(--line);border-radius:14px;overflow:hidden;touch-action:pan-y;position:relative}
.row .s{white-space:normal}
.pick{display:flex;gap:8px;align-items:center;margin:10px 0}
.pick select{flex:1;min-width:0;font-size:16px;min-height:48px;padding:8px 10px;border:2px solid #0b6f80;border-radius:12px;background:var(--bg);color:var(--ink)}
.mxwrap{overflow:auto;border:1px solid var(--line);border-radius:12px;max-width:100%}
#matrix{width:auto;border-collapse:collapse;font-size:12px}
#matrix th,#matrix td{padding:2px;border:0;text-align:center;position:static}
#matrix tbody th{position:sticky;left:0;background:var(--bg);text-align:right;white-space:nowrap;padding:2px 6px}
#matrix button{width:40px;height:40px;border:1px solid var(--line);border-radius:8px;font-size:13px}
#matrix td.self{background:var(--bg2);border-radius:8px}
.vt{writing-mode:vertical-rl;white-space:nowrap;padding:4px 0}
.bandrow{display:grid;grid-template-columns:5.6em minmax(0,1fr);gap:6px;align-items:center;font-size:13px}
.bandrow .pband{height:22px;margin-top:5px}
'''
desc='Nusantara 东南亚关系全史：马来群岛、印尼与整个东南亚各政权之间的朝贡、贸易、联姻、战争、迁徙、宗教与条约，关系网地图、十一国两两关系、时间轴、王国、大事、故事、古今地图，中英文对照。'
tabs=[('overview','总览','Overview'),('net','关系网','Web of ties'),('pairs','两国关系','Country pairs'),('timeline','时间轴','Timeline'),('periods','王国政权','Kingdoms'),('events','大事','Events'),('stories','故事与视频','Stories'),('map','地图','Maps'),('rulers','君主','Rulers'),('leaders','领导人','Leaders'),('graphs','王系图','Family charts'),('people','人物','People'),('laws','条约法典','Treaties'),('world','同期','China & world'),('charts','图表','Charts'),('sources','资料','Sources')]
def sec(i,zh,en,lzh,len_,body):
    lead=f'<p class="lead" data-en="{len_}">{lzh}</p>' if lzh else ''
    return f'<section class="view" id="v-{i}">\n<h2 data-en="{en}">{zh}</h2>\n{lead}\n{body}\n</section>\n'
h=lambda zh,en: f'<h3 data-en="{en}">{zh}</h3>'
S=''
S+=sec('overview','同一片海，几千年的往来','One sea, thousands of years of ties','先看“关系网”和“两国关系”，这是本页的重点；点任何名字都可以打开详细介绍。','Start with the web of ties and the country pairs, the heart of this page. Tap any name for details.',
 '<div class="stats" id="stats"></div>'+h('常看的两国关系','Country pairs to start with')+'<div class="chips" id="keyties"></div><div class="today" id="today"></div>'+h('各时代的王国与政权','Kingdoms by age')+'<div class="groups" id="groups"></div>'+h('历史故事','Stories')+'<div class="chips" id="ovStories"></div>')
S+=sec('net','谁和谁有什么关系','Who was tied to whom','选一个时代，每条线是一种往来。点圆点只看它的关系，点线或下面的条目看详情。可放大后拖动。','Pick an age; each line is a tie. Tap a dot to see only its ties, a line or a row for details. Zoom in, then drag.',
 '<div class="chiprow" id="netEras" style="overflow-x:auto"></div><div class="chips" id="netTypes"></div><div class="mtools"><button type="button" id="nIn" aria-label="放大">＋</button><button type="button" id="nOut" aria-label="缩小">－</button><button type="button" id="nReset" aria-label="复位">⟲</button></div><div class="netwrap"><div id="netBox"></div><div id="netInfo"></div></div>')
S+=sec('pairs','今天的国家，两两之间','Country by country','选两个国家，看一段简述和历史上的往来。下面的方格里，颜色越深，本页收录的历史往来越多。','Choose two countries for a summary and their ties through history. In the grid, darker cells mean more ties listed here.',
 '<div class="pick"><select id="pA" aria-label="国家一"></select><span>↔</span><select id="pB" aria-label="国家二"></select></div><div id="pairBody"></div>'+h('十一国关系方格','The eleven-state grid')+'<div class="mxwrap"><table id="matrix"></table></div>')
S+=sec('timeline','各地政权并立时间轴','Parallel timeline','纵向从上到下为时间（早期压缩）。选一个地区，会把与它往来密切的邻区排在旁边。手机上可左右滑动。','Time runs downward, early ages compressed. Pick a region to see it beside its closest neighbours. Swipe sideways on a phone.',
 '<div class="chips" id="gRegs"></div><div class="gscroll"><div class="gantt" id="gantt"></div></div>')
S+=sec('periods','王国、苏丹国与现代国家','Kingdoms, sultanates and states','按时代排列，可按今日国家筛选。','Arranged by age; filter by modern country.',
 '<div class="tools"><select id="prg" aria-label="国家"></select></div><div id="perList"></div>')
S+=sec('events','历代大事','Major events','可按国家、类别筛选或搜索。','Filter by country or type, or search.',
 '<div class="tools"><input id="eq" type="search" placeholder="搜索，例如“马六甲”“郑和”" data-ph-en="Search, e.g. Melaka, Zheng He" aria-label="搜索事件"><select id="eg" aria-label="国家"></select></div><div class="chips" id="ecats"></div><div class="count" id="ecount"></div><div class="etl" id="evList"></div>')
S+=sec('stories','历史故事','Stories','把著名片段完整讲出来，中英文对照，含传说成分的已标明。','Famous episodes told in Chinese and English; legend is marked.',
 '<div id="storyList"></div>'+h('视频','Videos')+'<p class="small" data-en="Links and titles come from a December 2026 web search; they were not watched.">视频链接与标题来自2026年12月的网页搜索，没有试看。</p><div id="videoList"></div>')
S+=sec('map','古今地图','Maps through time','选年代看各方范围和航路；红点是古地名，点它看今天叫什么。','Pick a date for spheres and routes; red dots are old names, tap for today’s.',
 '<div class="chiprow" id="mapEras" style="overflow-x:auto"></div><div class="mtools"><button type="button" id="zIn" aria-label="放大">＋</button><button type="button" id="zOut" aria-label="缩小">－</button><button type="button" id="zReset" aria-label="复位">⟲</button><label><input type="checkbox" id="mModern" checked><span data-en="Modern cities">今日城市</span></label></div><div class="mapwrap"><div id="mapBox"></div><div id="mapInfo"></div></div>'+h('古今地名对照','Old and new names')+'<div class="scroll"><table id="plTable"><thead><tr><th data-en="Old name">古称</th><th data-en="Today">今名</th><th data-en="Note">说明</th></tr></thead><tbody></tbody></table></div>')
S+=sec('rulers','历代君主与首领','Rulers and chiefs','只收代表人物。可按国家筛选或搜索。','Representative figures only. Filter or search.',
 '<div class="tools"><input id="rq" type="search" placeholder="搜索名字、事迹" data-ph-en="Search names, deeds" aria-label="搜索君主"><select id="rk" aria-label="国家"></select></div><div class="count" id="rcount"></div><div id="rulerList"></div>')
S+=sec('leaders','现代各国领导人','Modern leaders','独立前后至今的主要领导人。色条深浅交替表示换人，点色条看详情。','Main leaders since around independence. Alternating shades mark a change; tap a stripe.',
 '<div id="band"></div><div class="chips" id="lcs" style="margin:12px 0"></div><div id="ldList"></div>')
S+=sec('graphs','王系与联姻图','Family and marriage charts','看清王室之间的血缘与联姻。点名字看介绍，手机上可左右滑动。','Blood and marriage ties between courts. Tap a name; swipe on a phone.',
 '<div class="chips" id="graphPick"></div><div class="gscroll2"><div id="graphBox"></div></div><div id="graphNote"></div>')
S+=sec('people','历史人物','People','君主以外的僧侣、学者、航海者、抵抗领袖与建国者。','Monks, scholars, sailors, resisters and founders.',
 '<div class="tools"><input id="hq" type="search" placeholder="搜索人物" data-ph-en="Search people" aria-label="搜索人物"></div><div class="chips" id="hcats"></div><div class="count" id="hcount"></div><div id="peopleList"></div>')
S+=sec('laws','条约、法典与协定','Treaties, codes and accords','把各地绑在一起（或分开）的文书。','The documents that bound places together or split them.',
 '<div class="chips" id="lcats"></div><div style="margin-top:12px" id="lawList"></div>')
S+=sec('world','同期中国与世界','China and the world','选一个时代，对照东南亚与外面发生的事。','Pick an age to see Southeast Asia beside the wider world.',
 '<div class="tools"><select id="wg" aria-label="时代"></select></div><div id="worldList"></div>')
def chart(i,zh,en): return f'<div class="chart"><h3 data-en="{en}">{zh}</h3><div class="bars" id="{i}"></div></div>'
S+=sec('charts','图表','Charts','','',
 '<div class="cols2">'+chart('c1','往来最多的政权','Most connected states')+chart('c2','关系的类型','Kinds of ties')+chart('c3','存续最久的政权（年）','Longest-lived states (years)')+chart('c4','在位最久（年）','Longest reigns (years)')+chart('c5','各国相关大事数','Events by country')+'</div>'+h('政权总表','All states')+'<div class="scroll"><table id="dtable"><thead><tr><th data-en="Name">名称</th><th data-en="Dates">年代</th><th data-en="Centre">中心</th><th data-en="Founder">开创者</th><th data-en="Today">今日国家</th></tr></thead><tbody></tbody></table></div>')
S+=sec('sources','资料与说明','Sources and notes','','','<div id="srcBody"></div>')
TB=''.join(f'<button role="tab" data-v="{a}" data-en="{c}">{b}</button>' for a,b,c in tabs)
data=['lib/geo.js','data-periods.js','data-rulers.js','data-pms.js','data-rel.js','data-events.js','data-loc.js','data-laws.js','data-people.js','data-places.js','data-world.js','data-stories.js','data-graphs.js','data-media.js','data-china.js','app.js']
page=f'''<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Nusantara 东南亚关系全史</title>
<meta name="claude:search" content="{desc}">
<meta name="description" content="{desc} A bilingual history of the ties across Southeast Asia and the Malay archipelago.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@600;900&family=Noto+Sans+SC:wght@400;500;700&display=swap">
<style>{css}</style>
</head>
<body>
<header class="top"><div class="wrap">
<div><h1 data-en="Nusantara">Nusantara 关系史</h1><p data-en="Southeast Asia and the islands: who was tied to whom, then and now">东南亚 · 马来群岛 · 印尼：从古到今谁和谁有什么关系</p></div>
<div class="hbtns"><div id="langs" role="group" aria-label="语言 Language"><button type="button" data-lang="zh">中</button><button type="button" data-lang="bi">中+EN</button><button type="button" data-lang="en">EN</button></div><button id="themeBtn" type="button" aria-pressed="false">深色</button></div>
</div></header>
<nav class="tabs" aria-label="栏目"><div class="wrap" role="tablist" id="tabs">{TB}</div></nav>
<main class="wrap">
{S}<footer data-en="History pages are a summary. Check key facts at the sources tab.">本页是通史整理，重要事实请对照“资料”页的来源。</footer>
</main>
<div id="modal" role="dialog" aria-modal="true" aria-labelledby="mttl"><div class="sheet"><div class="shead" id="shead"><button type="button" id="mBack">‹ 返回</button><div class="ttl" id="mttl"></div><button type="button" id="mClose" aria-label="关闭">✕</button></div><div class="sbody" id="mbody"></div></div></div>
'''+''.join(f'<script src="{x}"></script>\n' for x in data)+'</body>\n</html>\n'
open(os.path.join(out,'index.html'),'w',encoding='utf-8').write(page)
