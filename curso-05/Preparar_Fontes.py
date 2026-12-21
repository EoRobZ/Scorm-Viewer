"""Adiciona as fontes oficiais a partir do ZIP que o autor já possui e gera um SCORM atualizado.
Uso: python Preparar_Fontes.py "C:\\caminho\\ITAU(1).zip"
"""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import sys, xml.etree.ElementTree as ET
root=Path(__file__).resolve().parent
names=('ItauDisplayPro_Rg.ttf','ItauDisplayPro_XBd.ttf','ItauTextPro_Rg.ttf','ItauTextPro_Bd.ttf')
if len(sys.argv)!=2:
    raise SystemExit('Uso: python Preparar_Fontes.py "caminho do ZIP ITAU"')
with ZipFile(sys.argv[1]) as z:
    matches={name:[x for x in z.namelist() if Path(x).name==name] for name in names}
    if any(len(v)!=1 for v in matches.values()): raise SystemExit('O ZIP não contém uma cópia identificável de cada uma das quatro fontes.')
    for n,v in matches.items():
        dest=root/'assets'/'fonts'/n;dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(z.read(v[0]))
ns='http://www.imsproject.org/xsd/imscp_rootv1p1p2'; ET.register_namespace('',ns);ET.register_namespace('adlcp','http://www.adlnet.org/xsd/adlcp_rootv1p2')
manifest=root/'imsmanifest.xml'; tree=ET.parse(manifest);resource=tree.find(f'.//{{{ns}}}resource'); existing={f.get('href') for f in resource.findall(f'{{{ns}}}file')}
for n in names:
    path='assets/fonts/'+n
    if path not in existing: ET.SubElement(resource,f'{{{ns}}}file',{'href':path})
tree.write(manifest,encoding='utf-8',xml_declaration=True)
output=root.parent/'Itau_Consignado_INSS_Comportamental_SCORM_v2.0_Com_Fontes.zip'
with ZipFile(output,'w',ZIP_DEFLATED) as z:
    for f in sorted(root.rglob('*')):
        if f.is_file() and f.name!='Preparar_Fontes.py':z.write(f,f.relative_to(root))
print('SCORM atualizado:',output)
