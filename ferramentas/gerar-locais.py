"""Gera dados/locais/*.csv, uma lista por zona (a app só abre a zona escolhida).

Uso: python3 ferramentas/gerar-locais.py cities500.json CP7_Portugal_nov2022.txt
- cities500.json: pacote geonamescache (GeoNames, CC BY 4.0).
- CP7_Portugal_nov2022.txt: github.com/temospena/CP7 (GPL-3.0), localidades dos códigos postais.

Primeira linha: fusos, separados por vírgula. Em portugal.csv, a segunda linha tem os concelhos (concelho|distrito ou ilha).
Restantes, por população: nome;país ou nº do concelho;região;lat;lon;nº do fuso;outros nomes (o 1.º, se começar por =, é o português).
"""
import collections, csv, json, math, pathlib, re, statistics as st, sys, unicodedata

cidades, cp7 = sys.argv[1:3]
saida = pathlib.Path(__file__).resolve().parent.parent / 'dados' / 'locais'
saida.mkdir(parents=True, exist_ok=True)

ZONAS = {
    'brasil': 'BR',
    'leste': 'PL CZ SK HU RO BG MD UA BY RU EE LV LT AL BA HR ME MK RS SI XK GE AM AZ',
    'medio-oriente': 'TR IL PS LB SY JO IQ IR SA YE OM AE QA BH KW EG',
    'asia-sul': 'IN PK BD NP BT LK MV AF',
}
ZONA = {c: z for z, cs in ZONAS.items() for c in cs.split()}
LUSOFONOS = set('AO MZ CV GW ST TL'.split())
# Nome português: nome no GeoNames (sem acentos), país
PT = dict(x.split('=') for x in '''Londres=London,GB;Nova Iorque=New York City,US;Genebra=Geneve,CH;Zurique=Zurich,CH;Berna=Bern,CH;Basileia=Basel,CH;Lucerna=Luzern,CH;Milão=Milano,IT;Roma=Rome,IT;Florença=Florence,IT;Veneza=Venice,IT;Turim=Turin,IT;Nápoles=Naples,IT;Génova=Genoa,IT;Bolonha=Bologna,IT;Munique=Munich,DE;Colónia=Koeln,DE;Hamburgo=Hamburg,DE;Estugarda=Stuttgart,DE;Berlim=Berlin,DE;Francoforte=Frankfurt am Main,DE;Nuremberga=Nuernberg,DE;Bruxelas=Brussels,BE;Antuérpia=Antwerpen,BE;Viena=Vienna,AT;Salzburgo=Salzburg,AT;Atenas=Athens,GR;Varsóvia=Warsaw,PL;Cracóvia=Krakow,PL;Praga=Prague,CZ;Bucareste=Bucharest,RO;Budapeste=Budapest,HU;Sófia=Sofia,BG;Belgrado=Belgrade,RS;Quieve=Kyiv,UA;Odessa=Odesa,UA;Carcóvia=Kharkiv,UA;Moscovo=Moscow,RU;São Petersburgo=Saint Petersburg,RU;Quichinau=Chisinau,MD;Vílnius=Vilnius,LT;Talim=Tallinn,EE;Liubliana=Ljubljana,SI;Saraievo=Sarajevo,BA;Escópia=Skopje,MK;Bacu=Baku,AZ;Erevã=Yerevan,AM;Copenhaga=Copenhagen,DK;Estocolmo=Stockholm,SE;Helsínquia=Helsinki,FI;Edimburgo=Edinburgh,GB;Dublim=Dublin,IE;Haia=The Hague,NL;Amesterdão=Amsterdam,NL;Roterdão=Rotterdam,NL;Bordéus=Bordeaux,FR;Marselha=Marseille,FR;Lião=Lyon,FR;Tolosa=Toulouse,FR;Estrasburgo=Strasbourg,FR;Sevilha=Sevilla,ES;Saragoça=Zaragoza,ES;Corunha=A Coruna,ES;Badajoz=Badajoz,ES;Luxemburgo=Luxembourg,LU;Nova Deli=New Delhi,IN;Deli=Delhi,IN;Bombaim=Mumbai,IN;Calcutá=Kolkata,IN;Bangalore=Bengaluru,IN;Madrasta=Chennai,IN;Carachi=Karachi,PK;Islamabade=Islamabad,PK;Daca=Dhaka,BD;Catmandu=Kathmandu,NP;Cabul=Kabul,AF;Malé=Male,MV;Istambul=Istanbul,TR;Ancara=Ankara,TR;Esmirna=Izmir,TR;Jerusalém=Jerusalem,IL;Telavive=Tel Aviv,IL;Beirute=Beirut,LB;Damasco=Damascus,SY;Alepo=Aleppo,SY;Amã=Amman,JO;Bagdade=Baghdad,IQ;Bassorá=Basrah,IQ;Mossul=Mosul,IQ;Teerão=Tehran,IR;Riade=Riyadh,SA;Meca=Mecca,SA;Medina=Medina,SA;Jidá=Jeddah,SA;Saná=Sanaa,YE;Mascate=Muscat,OM;Abu Dabi=Abu Dhabi,AE;Doa=Doha,QA;Cidade do Kuwait=Kuwait City,KW;Cairo=Cairo,EG;Alexandria=Alexandria,EG;Pequim=Beijing,CN;Xangai=Shanghai,CN;Tóquio=Tokyo,JP;Seul=Seoul,KR;Singapura=Singapore,SG;Banguecoque=Bangkok,TH;Cidade do México=Mexico City,MX;Havana=Havana,CU;Joanesburgo=Johannesburg,ZA;Cidade do Cabo=Cape Town,ZA;Argel=Algiers,DZ;Marraquexe=Marrakesh,MA;Filadélfia=Philadelphia,US;São Francisco=San Francisco,US'''.replace('\n', '').split(';'))


def asc(s):
    return re.sub(r"[-'’`]", ' ', unicodedata.normalize('NFD', s).encode('ascii', 'ignore').decode().lower()).strip()


def km(a, b):
    return math.hypot(a[0] - b[0], (a[1] - b[1]) * math.cos(math.radians(a[0]))) * 111.2


def grelha(pontos, passo=.25):
    """Índice espacial: devolve uma função que dá os elementos perto de um ponto."""
    g = collections.defaultdict(list)
    for p, v in pontos:
        g[round(p[0] / passo), round(p[1] / passo)].append((p, v))
    def perto(p, raio=1):
        i, j = round(p[0] / passo), round(p[1] / passo)
        return sorted(((km(p, q), v) for a in range(-raio, raio + 1) for b in range(-raio, raio + 1) for q, v in g.get((i + a, j + b), [])), key=lambda x: x[0])
    return perto


def escrever(nome, linhas, extra=()):
    fusos = sorted({l[5] for l in linhas}); n = {f: i for i, f in enumerate(fusos)}
    txt = [';'.join(str(c).replace(';', ',').replace('"', '') for c in (*l[:3], f'{l[3]:.3f}', f'{l[4]:.3f}', n[l[5]], l[6])).rstrip(';') for l in linhas]
    f = saida / f'{nome}.csv'
    f.write_text('\n'.join([','.join(fusos), *extra, *txt]), encoding='utf-8')
    print(f'{nome}: {len(linhas)} locais, {f.stat().st_size / 1e6:.2f} MB')


todas = sorted(json.load(open(cidades, encoding='utf-8')).values(), key=lambda x: -x['population'])

# --- Estrangeiro ---
def chave(alvo):
    n, c = alvo.rsplit(',', 1)
    return asc(n), c
nomes_pt = {chave(v): k for k, v in PT.items()}
por_nome = {}
for x in todas:
    for n in [x['name'], *x['alternatenames']]:
        k = (asc(n), x['countrycode'])
        if k in nomes_pt:
            por_nome.setdefault(k, x['geonameid'])   # a mais populosa ganha
pt_de = {i: nomes_pt[k] for k, i in por_nome.items()}
print('nomes portugueses sem cidade:', [v for k, v in nomes_pt.items() if k not in por_nome])

zonas = collections.defaultdict(list)
for x in todas:
    c = x['countrycode']
    if c == 'PT':
        continue
    z = ZONA.get(c, 'outros')
    if z == 'outros' and c not in LUSOFONOS and x['population'] < 1000:
        continue
    zonas[z].append(x)
for z, xs in zonas.items():
    vezes = collections.Counter((x['countrycode'], asc(x['name'])) for x in xs)
    grandes = grelha([((x['latitude'], x['longitude']), x) for x in xs if x['population'] >= 50000], 1)
    linhas = []
    for x in xs:
        c, n = x['countrycode'], x['name']
        reg = x['admin1code'] if c in ('BR', 'US') else ''
        if not reg and vezes[c, asc(n)] > 1:   # nomes repetidos no mesmo país: diz a cidade grande mais próxima
            v = next((g for _, g in grandes((x['latitude'], x['longitude']), 2) if g['countrycode'] == c and asc(g['name']) != asc(n)), None)
            reg = 'perto de ' + (pt_de.get(v['geonameid']) or v['name']) if v else ''
        al = ['=' + pt_de[x['geonameid']]] if x['geonameid'] in pt_de and pt_de[x['geonameid']] != n else []
        if x['population'] >= 100000:
            vistos = {asc(n), *(asc(a[1:]) for a in al)}
            for a in x['alternatenames']:
                k = asc(a)
                if len(k) > 3 and re.fullmatch(r"[A-Za-zÀ-ž' -]+", a) and k not in vistos and len(vistos) < 14:
                    vistos.add(k); al.append(k)
        linhas.append((n, c, reg, x['latitude'], x['longitude'], x['timezone'], '|'.join(al)))
    escrever(z, linhas)

# --- Portugal: GeoNames primeiro (posição exata), depois as localidades dos códigos postais ---
pontos, info, pontos_rua = collections.defaultdict(set), {}, collections.Counter()
for r in csv.DictReader(open(cp7, encoding='utf-8'), delimiter='\t'):
    k = r['CDistrito'], r['CConcelho'], r['CLocalidade']
    info[k] = r['Localidade'].strip(), r['Concelho'], r['Distrito']
    p = float(r['Lat']), float(r['Long'])
    pontos[k].add(p); pontos_rua[k[:2], p] += 1
pos = {k: (st.median(p[0] for p in v), st.median(p[1] for p in v)) for k, v in pontos.items()}
vezes = collections.Counter((round(a, 4), round(b, 4)) for a, b in pos.values())
exato = lambda k: vezes[round(pos[k][0], 4), round(pos[k][1], 4)] <= 3   # os repetidos são o centro da zona postal
centro = {}
for c in {k[:2] for k in pos}:
    v = [pos[k] for k in pos if k[:2] == c]
    centro[c] = st.median(p[0] for p in v), st.median(p[1] for p in v)
nome_c = {k[:2]: info[k][1:] for k in info}
geo = [x for x in todas if x['countrycode'] == 'PT']
ilha = lambda c: nome_c[c][1].startswith('Ilha')
sede = {}
for c, (n, _) in nome_c.items():
    cand = [x for x in geo if asc(n) in {asc(a) for a in [x['name'], *x['alternatenames']]} and km((x['latitude'], x['longitude']), centro[c]) < 40]
    if cand:
        sede[c] = cand[0]['latitude'], cand[0]['longitude']
print('concelhos sem sede no GeoNames:', [nome_c[c] for c in nome_c if c not in sede])
ref = lambda c: sede.get(c, centro[c])
corrigidos = set()
for k in pos:
    if km(pos[k], ref(k[:2])) > (45 if nome_c[k[:2]][1] in ('Beja', 'Évora', 'Setúbal', 'Portalegre', 'Santarém', 'Castelo Branco', 'Faro') else 25):
        pos[k] = ref(k[:2]); corrigidos.add(k)
print('localidades longe do concelho, postas na sede:', len(corrigidos))
# Concelho dos lugares do GeoNames: pelas ruas mais próximas (sem os pontos repetidos, que são centros de zona postal)
ruas = collections.defaultdict(collections.Counter)
for k, v in pontos_rua.items():
    ruas[k[1]][k[0]] += v
perto = grelha([(p, c.most_common(1)[0][0]) for p, c in ruas.items() if sum(c.values()) <= 12] + [(p, c) for c, p in sede.items()], .02)
concelhos = sorted(nome_c, key=lambda c: asc(nome_c[c][0])); ci = {c: i for i, c in enumerate(concelhos)}
fuso = lambda c: ('Atlantic/Madeira' if 'Madeira' in nome_c[c][1] or 'Porto Santo' in nome_c[c][1] else 'Atlantic/Azores') if ilha(c) else 'Europe/Lisbon'
linhas, tem, erros = [], {}, []
for x in geo:
    p = x['latitude'], x['longitude']
    seu = next((c for c, q in sede.items() if q == p), None)
    viz = [v for _, v in (perto(p) or perto(p, 15))[:15]]
    c = seu or collections.Counter(viz).most_common(1)[0][0]
    n = 'Lisboa' if x['name'] == 'Lisbon' else x['name']
    if (c, asc(n)) in tem:
        continue
    tem[c, asc(n)] = p
    linhas.append((n, ci[c], '', *p, x['timezone'], ''))
for k in sorted(pos, key=lambda k: (not exato(k), asc(info[k][0]))):
    c, n = k[:2], info[k][0]
    if (c, asc(n)) in tem:
        if k in pos and tem[c, asc(n)] is not None:
            erros.append((exato(k), km(pos[k], tem[c, asc(n)])))
        continue
    tem[c, asc(n)] = None
    linhas.append((n, ci[c], '' if exato(k) and k not in corrigidos else '~', *pos[k], fuso(c), ''))
for e in (True, False):
    v = sorted(d for x, d in erros if x == e)
    print('erro em km contra o GeoNames,', 'posição própria:' if e else 'zona postal:', len(v), 'localidades, metade até', round(v[len(v) // 2], 1), '| 90% até', round(v[int(len(v) * .9)], 1), '| máx.', round(v[-1], 1))
escrever('portugal', linhas, ['|'.join(f'{a}/{b}' for a, b in (nome_c[c] for c in concelhos))])
