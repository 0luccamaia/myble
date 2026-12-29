"""Monta biblia.json e livros.js a partir dos arquivos USFM da Bíblia Livre (porbr2018, eBible.org).
uso: python montar_biblia.py <pasta com os .usfm> <pasta com porbr2018_vpl.txt, para conferir>"""
import re,sys,json,glob,os
fonte,vpl=sys.argv[1:3];saida=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
NOMEF=lambda f:os.path.basename(f)[3:6]
def limpa(t):
    t=re.sub(r'\\f .*?\\f\*','',t);t=re.sub(r'\\rq .*?\\rq\*','',t)
    t=re.sub(r'\\add\s*(.*?)\s*\\add\*',r'[\1]',t)
    assert '\\' not in t,t
    t=re.sub(r'\s+',' ',t).strip();t=re.sub(r'\s+([,.;:?!”’)])',r'\1',t);return t
# A fonte esqueceu o número 19 em Marcos 5: o texto dele está dentro do 18.
MC_ANTES='Porém Jesus não lhe permitiu, mas lhe disse'
B=[];T={};nomes=[]
for f in sorted(glob.glob(fonte+'/*.usfm')):
    s=open(f,encoding='utf-8-sig').read();li=len(B)
    if li==40:
        assert s.count(MC_ANTES)==1;s=s.replace(MC_ANTES,'\n\\v 19 '+MC_ANTES)
    nomes.append(re.search(r'\\h (.+)',s)[1].strip());caps=[]
    for c in re.split(r'\\c ',s)[1:]:
        n=int(re.match(r'\d+',c)[0]);assert n==len(caps)+1
        d=re.search(r'\\d (.+)',c)
        if d:T['%d.%d'%(li,n)]=limpa(d[1]).rstrip(':')
        vs=re.split(r'\\v ',c)[1:];nums=[int(re.match(r'\d+',v)[0]) for v in vs]
        assert nums==list(range(1,len(nums)+1)),(f,n,nums)
        corpo=[limpa(re.sub(r'\\p\b','',re.sub(r'^\d+','',v))) for v in vs];print('vazios',NOMEF(f),n,[i+1 for i,x in enumerate(corpo) if not x]) if not all(corpo) else None;caps.append(corpo)
    B.append(caps)
assert len(B)==66 and sum(map(len,B))==1189
# confere palavra por palavra com o outro formato publicado
so=lambda t:re.sub(r'[\W_]+','',t).lower()
meu=[];ref=[]
for l,b in enumerate(B):
    for c,cap in enumerate(b):
        if (l,c)==(40,4): cap=cap[:17]+[cap[17]+cap[18]]+cap[19:]
        for v,t in enumerate(cap): meu.append(so((T.get('%d.%d'%(l,c+1),'') if v==0 else '')+t))
nomes_ref=[]
for x in open(vpl+'/porbr2018_vpl.txt',encoding='utf-8-sig'):
    if x.strip(): r=x.split(' ',2);nomes_ref.append(r[0]+' '+r[1]);ref.append(so(r[2]))
dif=[(r,a[:90],b[:90]) for r,a,b in zip(nomes_ref,meu,ref) if a!=b]
print('versículos',len(meu),len(ref),'diferentes',len(dif),dif[:4])
json.dump({'t':T,'b':B},open(saida+'/biblia.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
pal=[[sum(len(v.split()) for v in c) for c in b] for b in B]
ver=[[len(c) for c in b] for b in B]
ab='Gn Êx Lv Nm Dt Js Jz Rt 1Sm 2Sm 1Rs 2Rs 1Cr 2Cr Ed Ne Et Jó Sl Pv Ec Ct Is Jr Lm Ez Dn Os Jl Am Ob Jn Mq Na Hc Sf Ag Zc Ml Mt Mc Lc Jo At Rm 1Co 2Co Gl Ef Fp Cl 1Ts 2Ts 1Tm 2Tm Tt Fm Hb Tg 1Pe 2Pe 1Jo 2Jo 3Jo Jd Ap'.split();assert len(ab)==66
j=lambda x:json.dumps(x,ensure_ascii=False,separators=(',',':'))
open(saida+'/livros.js','w',encoding='utf-8').write('// gerado por ferramentas/montar_biblia.py\nconst NOMES=%s;\nconst ABREV=%s;\n// palavras e versículos de cada capítulo\nconst PALAVRAS=%s;\nconst VERSOS=%s;\n'%(j(nomes),j(ab),j(pal),j(ver)))
print(nomes);print('palavras',sum(map(sum,pal)),'maior versículo',max(len(v.split()) for b in B for c in b for v in c));print(B[42][14][4]);print(B[18][118][0]);print(T['18.23'],'|',B[16][7][8][:140]);print([v for b in B for c in b for v in c if '[]' in v or '[ ' in v][:3])
