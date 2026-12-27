"""app.js = 埃及页面的通用部分（语言、年份、维基阅读、图片、主题） + 本页的数据层和栏目"""
import os
here=os.path.dirname(os.path.abspath(__file__)); out=os.path.dirname(here)
src=open(os.path.join(out,'..','egypt-history','app.js'),encoding='utf-8').read()
def cut(a,b): i=src.index(a); return src[i:src.index(b)]
head='{\n'+cut('const NOW = ','const G = Object.fromEntries').replace("'eg-lang'","'ns-lang'")
links=cut("// ===== 链接与“在弹窗里阅读”",'// ===== 主题 =====').replace("const links = (zh, en, extra) =>","const links = (zh, en, extra) =>")
theme=cut('// ===== 主题 =====','// ===== 标签 =====').replace("'eg-theme'","'ns-theme'")
new=open(os.path.join(here,'app_new.js'),encoding='utf-8').read()
years=cut('// 年份','// 阶段')
head=head.replace(years,'') if years in head else head
body=head+years+new+links+theme+open(os.path.join(here,'app_views.js'),encoding='utf-8').read()
open(os.path.join(out,'app.js'),'w',encoding='utf-8').write(body)
