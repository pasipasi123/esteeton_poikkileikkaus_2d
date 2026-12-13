# Esteetön katupoikkileikkaus

Selainpohjainen mitoitusprototyyppi suojatien ja pyöräliikenteen ylityspaikan tarkasteluun. Se näyttää nykyisen ja ehdotetun poikkileikkauksen sekä ajoradan pienimmän korotuksen syötetyillä mitoilla.

## Käyttö

Avaa `index.html` selaimessa. Prototyyppi toimii paikallisesti ilman asennusta tai palvelinta.

Valitse ylitystapa ja reunatuki. Syötä ajoradan ja koko kadun leveys sekä kummankin puolen jalkakäytävän, pyörätien ja erottelualueen leveys. Anna tasoero nykyisestä ajoradasta väylän pintaan. Kapealla ja väljällä esimerkillä voit kokeilla laskuria valmiilla mitoilla.

Syötä yhdistetyn pyörätien ja jalkakäytävän koko leveys pyörätien kenttään ja jalkakäytävän leveydeksi 0. Yhdistetty väylä kelpaa sekä suojatien että pyöräliikenteen ylityksen päätepisteeksi. Pelkälle pyörätielle valitse kentästä **Pyörätien käyttö** vaihtoehto **Vain pyöräliikenne**.

## Laskenta

Erottelualueelle sijoitetun luiskan enimmäiskaltevuus on 5 %. Jalkakäytävän ja pyörätien sivukaltevuus on mallissa 0 %. Luiskareunatuki nousee 40 mm ja varaa erottelualueesta 150 mm. Tasoon upotettu reunatuki mallinnetaan ajoradan tasoisena liitoksena. Laskuri etsii molemmille puolille yhteisen ajoradan koron.

Kapea oletusesimerkki antaa 12 cm:n tasoerolla, 70 cm:n erottelualueella ja luiskareunatuella korotukseksi 5,25 cm. Laskenta koskee ylityksen poikkileikkauksen geometriaa. [Sujuva – Suojatie](https://sujuva.info/pages/suojatiet.html)

Korotettu suoja-alue sijoittuu erottelualueelle ylityksen viereen. Sen nousu mitataan ehdotetusta ajoradan tasosta, ja kulkuväylän puoleinen reunakivinäkymä lasketaan suoja-alueen yläpinnan ja kulkuväylän pinnan erotuksena. Suoja-alue mahtuu, kun erottelualue on riittävän leveä ja suoja-alueen pinta on sekä ajoradan että kulkuväylän yläpuolella.
