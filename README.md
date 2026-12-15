# Esteetön katupoikkileikkaus

Selainpohjainen mitoitusprototyyppi suojatien ja pyöräliikenteen ylityspaikan tarkasteluun. Se näyttää nykyisen ja ehdotetun poikkileikkauksen sekä ajoradan pienimmän korotuksen syötetyillä mitoilla.

## Käyttö

Avaa `index.html` selaimessa. Prototyyppi toimii paikallisesti ilman asennusta tai palvelinta.

Valitse ylitystapa ja reunatuki. Syötä ajoradan ja koko kadun leveys sekä kummankin puolen jalkakäytävän, pyörätien ja erottelualueen leveys. Anna tasoero nykyisestä ajoradasta väylän pintaan. Kapealla ja väljällä esimerkillä voit kokeilla laskuria valmiilla mitoilla.

**Erotusalue/luiska** vähentää kadun kokonaisleveydestä ajoradan ja kulkuväylät ja jakaa vapaan leveyden mahdollisimman tasan kahdeksi erottelualueeksi senttimetrin tarkkuudella. Voit hienosäätää leveyksiä käsin.

Syötä yhdistetyn pyörätien ja jalkakäytävän koko leveys pyörätien kenttään ja jalkakäytävän leveydeksi 0. Yhdistetty väylä kelpaa sekä suojatien että pyöräliikenteen ylityksen päätepisteeksi. Pelkälle pyörätielle valitse kentästä **Pyörätien käyttö** vaihtoehto **Vain pyöräliikenne**.

## Laskenta

Erottelualueelle sijoitetun luiskan enimmäiskaltevuus on 5 %. Jalkakäytävän ja pyörätien sivukaltevuus on mallissa 0 %. Luiskareunatuki nousee 40 mm ja varaa erottelualueesta 150 mm. Tasoon upotettu reunatuki mallinnetaan ajoradan tasoisena liitoksena. Laskuri etsii molemmille puolille yhteisen ajoradan koron.

Kapea oletusesimerkki antaa 12 cm:n tasoerolla, 70 cm:n erottelualueella ja luiskareunatuella korotukseksi 5,25 cm. Laskenta koskee ylityksen poikkileikkauksen geometriaa. [Sujuva – Suojatie](https://sujuva.info/pages/suojatiet.html)

Kun ajorataa nostetaan, sama erottelualue näkyy ehdotetussa poikkileikkauksessa kahdessa kohdassa. Ylityskohdan luiska näkyy keltaisena ja ylityksen vieressä korotettu erottelualue läpikuultavana katkoviivakerroksena. Sen yläpinta on 12 cm ehdotetun ajoradan yläpuolella. Kuvan selite kertoo myös kulkuväylän puoleisen reunakivinäkymän. Korotetun erottelualueen voi kytkeä kuvasta pois.
