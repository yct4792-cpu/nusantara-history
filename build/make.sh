#!/bin/sh
# 重新生成整页。用法: sh build/make.sh [含 Natural Earth geojson 的文件夹]
set -e
cd "$(dirname "$0")"
python3 build.py "$@"
python3 assemble.py
python3 html.py
python3 add_pwa.py .. "Nusantara 东南亚关系全史" "南洋史" "#0b4f5c" network
# claude:search 说明要紧跟在 <title> 后面
python3 - <<'PY'
import re
p='../index.html'; s=open(p,encoding='utf-8').read()
m=re.search(r'<meta name="claude:search"[^>]*>\n',s)
s=s.replace(m.group(0),'',1); s=s.replace('</title>\n','</title>\n'+m.group(0),1)
open(p,'w',encoding='utf-8').write(s)
PY
