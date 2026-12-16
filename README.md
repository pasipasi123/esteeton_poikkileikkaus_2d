# Esteetön katupoikkileikkaus

Selainpohjainen mitoitusprototyyppi suojatien ja pyöräliikenteen ylityspaikan tarkasteluun. Se näyttää nykyisen ja ehdotetun poikkileikkauksen sekä ajoradan pienimmän korotuksen syötetyillä mitoilla.

## Käyttö

Avaa `index.html` selaimessa. Prototyyppi toimii paikallisesti ilman asennusta tai palvelinta.

Valitse ylitystapa ja reunatuki. Syötä ajoradan ja koko kadun leveys sekä kummankin puolen jalkakäytävän ja pyörätien leveys. Kenttä **Erotusalue/luiska** sisältää luiskan ja reunakiven vaatiman yhteisen leveyden. Anna tasoero nykyisestä ajoradasta väylän pintaan. Kapealla ja väljällä esimerkillä voit kokeilla laskuria valmiilla mitoilla.

**Lisää luiskat** vähentää kadun kokonaisleveydestä ajoradan ja kulkuväylät ja jakaa vapaan leveyden mahdollisimman tasan vasempaan ja oikeaan **Erotusalue/luiska**-kenttään senttimetrin tarkkuudella. Voit hienosäätää leveyksiä käsin.

Syötä yhdistetyn pyörätien ja jalkakäytävän koko leveys pyörätien kenttään ja jalkakäytävän leveydeksi 0. Yhdistetty väylä kelpaa sekä suojatien että pyöräliikenteen ylityksen päätepisteeksi. Pelkälle pyörätielle valitse kentästä **Pyörätien käyttö** vaihtoehto **Vain pyöräliikenne**.

**Jaa poikkileikkaus** muodostaa linkin nykyisistä mitoista ja valinnoista. Linkin avaaminen täyttää asetukset ja laskee poikkileikkauksen. Asetukset kulkevat osoitteen #‑osan mukana, ja laskenta tapahtuu selaimessa.

## Laskenta

Luiskan enimmäiskaltevuus on 5 %. Jalkakäytävän ja pyörätien sivukaltevuus on mallissa 0 %. Harmaana piirretty luiskareunatuki nousee 40 mm ja varaa erotusalueen/luiskan leveydestä 150 mm. Tasoon upotettu reunatuki mallinnetaan ajoradan tasoisena liitoksena. Laskuri etsii molemmille puolille yhteisen ajoradan koron.

Kapea oletusesimerkki antaa 12 cm:n tasoerolla, 70 cm:n erotusalueella/luiskalla ja luiskareunatuella korotukseksi 5,25 cm. Laskenta koskee ylityksen poikkileikkauksen geometriaa. [Sujuva – Suojatie](https://sujuva.info/pages/suojatiet.html)

Kun ajorataa nostetaan, ylityskohdan luiska näkyy keltaisena ja ylityksen vieressä korotettu erotusalue/luiska läpikuultavana katkoviivakerroksena. Sen yläpinta on 12 cm ehdotetun ajoradan yläpuolella. Kuvan selite kertoo myös kulkuväylän puoleisen reunakivinäkymän. Korotetun erotusalueen/luiskan voi kytkeä kuvasta pois.

Yleiskuvissa korkeuseroja on korostettu. Suositellun luiskan mittakuvissa vaaka- ja pystysuunnassa on sama mittakaava.
