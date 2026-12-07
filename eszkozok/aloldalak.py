# Aloldalak (A ház, Rendezvények) a főoldal fejlécéből és láblécéből: python3 eszkozok/aloldalak.py, utána beallit.py.
import pathlib, re
S = pathlib.Path(__file__).resolve().parent.parent / 'site'
ix = (S / 'index.html').read_text()
head = ix[:ix.index('<body')]
fej = ix[ix.index('<header class="fejlec">'):ix.index('</nav>\n\n<main')] + '</nav>\n'
lab = ix[ix.index('<footer class="labresz">'):]
fej = re.sub(r'href="#(kemence|etlap|borok|haz|foglalas|ajto)"', r'href="index.html#\1"', fej).replace('href="#top"', 'href="index.html"')
fej = fej.replace('aria-label="Cézár Pince, vissza a tetejére" data-i18n-attr="aria-label:logoLabel"', 'aria-label="Cézár Pince, kezdőlap" data-i18n-attr="aria-label:logoHome"')
fej = fej.replace('href="#etlap" data-i18n="dEtlap"', 'href="index.html#etlap" data-i18n="dEtlap"')

def lap(nev, cim, leiras, torzs):
    h = head.replace('<html lang="hu">', '<html lang="hu" class="nointro">')
    h = re.sub(r'<title>.*?</title>', f'<title>{cim}</title>', h)
    h = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{leiras}">', h)
    h = h.replace('<link rel="preload" href="fonts/yellowtail-400-normal.woff2" as="font" type="font/woff2" crossorigin>\n', '')
    (S / nev).write_text(h + '<body class="lap-al">\n<a class="skip" href="#tartalom" data-i18n="skip">Ugrás a tartalomra</a>\n\n' + fej + '\n<main id="tartalom">\n' + torzs + '\n</main>\n\n' + lab)
    print(nev)

lap('a-haz.html', 'A Caesar-ház története · Cézár Pince, Sopron', 'A soproni Caesar-ház hat évszázada: középkori házak, az 1681-es országgyűlés és Esterházy Pál, a Caesar család, és 1964 óta a Cézár Borozó a pincében.', '''  <section class="alfej" data-ev="1379">
    <h1 class="cim" data-i18n="ahH1">A Caesar-ház</h1>
    <p data-i18n="ahP">Hat évszázad egy soproni sarokházban, a Hátsókapu és a Szent György utca sarkán. A pincéjében 1964 óta borozó van.</p>
  </section>
  <div class="szoveglap">
    <div class="torzs">
      <section data-ev="1379">
        <h2 data-i18n="ah1H">A római faltól a középkori házakig</h2>
        <p data-i18n="ah1P1">A telek a római Scarbantia belvárosához tartozott, alatta a III. század végi városfal nyomai húzódnak. 1379-ben a telekkönyv két házat jegyez a helyén: az egyik Biberauer Márton városi kamarásé, a másik Keresztély mődlingi kereskedőé. 1404-ben és 1459-ben a Schadendorfer kereskedőcsalád birtokolta.</p>
        <p data-i18n="ah1P2">1420. március 12-én, mivel a városnak még nem volt városháza, Schadendorfer Mátyás városbíró házában ítélte halálra a tanács Nicky Benedek rablólovagot, és az udvaron végre is hajtották az ítéletet. Zsigmond király ezért 3000 forintra bírságolta a várost.</p>
        <p data-i18n="ah1P3">Mindkét háznak nagy borospincéje volt. A padlástérben az egyik kéményen „1549 D. A.” felirat áll.</p>
      </section>
      <section data-ev="1681">
        <h2 data-i18n="ah2H">A Zöld ház</h2>
        <p data-i18n="ah2P1">Az 1676-os nagy tűzvész után a két házat egybeépítették. Ekkor kapta kora barokk alakját, a hengeres zárt sarokerkélyt és a toszkán pilléres kaput. A stukkókat 1700 körül P. A. Conti készítette.</p>
        <p data-i18n="ah2P2">1681-ben Sopronban ülésezett az országgyűlés. A ház sarokszobájában a főrendiház tanácskozott, és itt választották nádorrá Esterházy Pált. A pozsonyi minta nyomán ezért hívták Zöld háznak. Emléktábla őrzi a homlokzaton.</p>
        <p data-i18n="ah2P3">A 18. század második felében kapta a homlokzat a ma is látható tagolást, a függőleges sávokat, a lizénákat.</p>
      </section>
      <section data-ev="1783">
        <h2 data-i18n="ah3H">Akik itt laktak</h2>
        <p data-i18n="ah3P1">1783-ban itt született Kőszeghi-Mártony Károly hadmérnök. Sűrített levegős légzőkészüléket és tábori konyhát is tervezett, az Orsolya téri homlokzaton emléktábla őrzi a nevét. 1817-ben Ihász Imre vette meg a házat, 1871-ben az emeleten nyílt meg Sopron első felsőbb leányiskolája.</p>
        <p data-i18n="ah3P2">1874-ben dr. Caesar Gyula katonaorvos feleségül vette Ihász Emmát. 1886-tól 1952-ig a ház a Caesar családé volt, innen kapta a nevét.</p>
      </section>
      <section data-ev="1964">
        <h2 data-i18n="ah4H">A borozó</h2>
        <p data-i18n="ah4P1">A háborús károk után a házat műemlékként állították helyre. Az emeleten 1961-ben nyílt meg Soproni Horváth József festőművész emlékmúzeuma.</p>
        <p data-i18n="ah4P2">1964-ben a pincében megnyílt a Cézár Borozó. A berendezése a régi soproni Buschenschankokat idézi: több száz éves prés, faragott hordók, működő kemence. 1965-ben Bauer Sándor lefényképezte, a képei a Fortepan archívumában szabadon megnézhetők. 2024 nyarán a Cézár Pince a 60. születésnapját ünnepelte.</p>
        <p><a class="link" href="index.html#kemence" data-i18n="ahVissza">A kemence 1965-ben és ma</a></p>
        <h3 class="kiscim" data-i18n="ahForr">Források</h3>
        <ul class="forraslista">
          <li>sopronmedia.hu: A soproni Caesar-ház titkai (2023)</li>
          <li>sopronanno.hu</li>
          <li data-i18n="ahF3">A Cézár Pince régi honlapja (cezarpince.hu)</li>
          <li><a href="https://fortepan.hu/hu/photos/?id=111487" rel="noopener">Fortepan 111487–111489, Bauer Sándor (CC BY-SA 3.0)</a></li>
        </ul>
      </section>
    </div>
    <div class="oldal">
      <figure class="foto"><!--pic:homlokzat|altHomlokzat|(max-width: 899px) 100vw, 30vw|elso--><figcaption data-i18n="ahK1">A ház a Hátsókapuban, háttérben a Szent György-templom tornya</figcaption></figure>
      <figure class="foto"><!--pic:muemlek|altMuemlek|(max-width: 899px) 100vw, 30vw|korai--><figcaption data-i18n="ahK2">A műemléki tábla a kapu mellett</figcaption></figure>
      <figure><!--pic:f65-pult|altF65Pult|(max-width: 899px) 100vw, 30vw--><figcaption><span data-i18n="ahK3">A borozó 1965-ben.</span> Fortepan / Bauer Sándor</figcaption></figure>
    </div>
  </div>''')

lap('rendezvenyek.html', 'Rendezvények, csoportok · Cézár Pince, Sopron', 'Születésnap, céges este, osztálytalálkozó a soproni Cézár Pincében: 90 férőhely a Caesar-ház pincéjében. Foglalás telefonon: +36 99 311 337.', '''  <section class="alfej" data-ev="ma">
    <h1 class="cim" data-i18n="rH1">Rendezvények, csoportok</h1>
    <p data-i18n="rP">Születésnap, céges este, osztálytalálkozó vagy egy nagyobb baráti társaság: a pincében 90 vendég fér el.</p>
  </section>
  <div class="szoveglap">
    <div class="torzs">
      <h2 data-i18n="r1H">Hogyan foglalj</h2>
      <p data-i18n="r1P">Hívj minket nyitvatartási időben. Mondd meg, hányan jönnétek, melyik napon és nagyjából hánykor, és telefonon megbeszéljük a részleteket.</p>
      <p><a class="telefon telefon--vilagos" href="tel:+3699311337">+36&nbsp;99&nbsp;311&nbsp;337</a></p>
      <p class="allapot allapot--sotet" data-hivhato></p>
      <h2 data-i18n="r2H">Mit kínálunk</h2>
      <p data-i18n="r2P">Hidegtálakat, köztük kétszemélyes tálat, és soproni pincészetek borait. A pontos ajánlatot a létszám alapján telefonon mondjuk meg.</p>
      <p><a class="link" href="index.html#etlap" data-i18n="rEtlap">Az étlap</a></p>
    </div>
    <div class="oldal">
      <figure class="foto"><!--pic:pres-asztal|altPresAsztal|(max-width: 899px) 100vw, 30vw|elso--></figure>
      <figure class="foto"><!--pic:terem3|altTerem3|(max-width: 899px) 100vw, 30vw|korai--></figure>
    </div>
  </div>''')
