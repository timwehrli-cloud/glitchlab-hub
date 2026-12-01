/* =====================================================================
   gLiTCh-Lab · NMG «Schweiz-Meisterschaft»: Repetition vor der Prüfung
   Ein Turnier über alle Module der Entdeckungsreise Schweiz:
   Runde 1 Geschichte, Runde 2 Land und Nachbarn, Runde 3 Politik,
   Finale: Jede Gruppe gestaltet eigene Prüfungsfragen für die anderen.
   Gleicher Aufbau wie die anderen NMG-Module (GLAB_GE).
   ===================================================================== */
(function(){
if (!window.GLAB_GE_MODS || !window.GLAB_GE_BADGES) return;

const I = {
  clock:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 3h6"/>',
  pin:'<path d="M12 21s-6-6-6-11a6 6 0 0 1 12 0c0 5-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/>',
  ballot:'<rect x="4" y="10" width="16" height="10" rx="1.5"/><path d="M9 10V4h6v6M10 7h4M8 14h8"/>',
  trophy:'<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8M10 17h4"/>'
};

/* Farben für die Prüfungs-Karte */
const CUP = [
  {v:"gold", n:"Meister-Gold", c:["#2A1E04","#FFF6DA","#FFC21A"]},
  {v:"rot", n:"Schweizer Rot", c:["#2A0806","#FFF1EE","#FF5A4A"]},
  {v:"nacht", n:"Stadion bei Nacht", c:["#0E1A33","#EAF2FF","#4FC3F7"]},
  {v:"rasen", n:"Rasen-Grün", c:["#0B2416","#EAFBF0","#3CC48A"]}];

const M = {
  short:"Schweiz-Meisterschaft", slogan:"Das grosse Repetitions-Turnier", c:"#E3A300", meter:"Turnier-Fortschritt",
  hello:"Willkommen zur Schweiz-Meisterschaft! Drei Runden, ein Finale. Zeigt, was ihr über die Schweiz wisst!",
  gcol:["#D52B1E","#2E6BE6","#1F9D68","#E3A300"],
  groups:["Runde 1: Zeitreise","Runde 2: Land und Nachbarn","Runde 3: Politik","Finale: Eure Prüfungsfragen"],
  prod:{kind:"cup", name:"Eure Prüfungs-Karte", stamp:"FINALE", sub:"Schweiz-Meisterschaft · Prüfungsfragen", file:"Prüfungs-Karte", colors:CUP, picksHead:"Unsere Prüfungsthemen", textHead:"Unsere Fragen"},
  sections:[
    /* ---------------- Runde 1: Zeitreise ---------------- */
    {id:"zeit", g:0, type:"warp", wmin:1250, wmax:1900, ticks:[1300,1400,1500,1600,1700,1800,1900], title:"Jahreszahlen-Jagd", q:"Stellt die Zeitmaschine auf das richtige Jahr!",
     th:{term:"Die wichtigsten Jahreszahlen", text:"Für die Prüfung braucht ihr ein paar Jahreszahlen. 1291: der Bundesbrief. 1315: die Schlacht am Morgarten. 1515: die Niederlage bei Marignano. 1798: die Helvetische Republik. 1803: die Mediationsakte von Napoleon. 1815: der Wiener Kongress, die Neutralität wird anerkannt. 1848: die Schweiz wird ein Bundesstaat.", weak:"Die Jahreszahlen sind egal.", strong:"Mit den Jahreszahlen ordne ich alles auf dem Zeitstrahl ein."},
     items:[["1291","Bundesbrief"],["1315","Schlacht am Morgarten"],["1515","Niederlage bei Marignano"],["1798","Helvetische Republik"],["1803","Mediationsakte"],["1815","Wiener Kongress und Neutralität"],["1848","Bundesstaat mit Bundesrat"]],
     done:"Stark! Ihr kennt die wichtigsten Stationen von 1291 bis 1848."},
    {id:"epoche", g:0, type:"sort", title:"Welche Zeit?", q:"In welche Zeit gehört das?", cats:[["alt","⚔️ Alte Eidgenossenschaft"],["helv","🇫🇷 Helvetik"],["med","🎩 Mediation"],["rest","👑 Restauration"]],
     th:{term:"Vier Zeiten, vier Module", text:"Die Alte Eidgenossenschaft dauerte von 1291 bis 1798. Dann kam die Helvetische Republik, ein Einheitsstaat nach französischem Vorbild. Ab 1803 vermittelte Napoleon: die Mediationszeit. Nach Napoleons Sturz kam ab 1814 die Restauration, die Wiederherstellung der alten Ordnung.", weak:"Napoleon lebte zur Zeit des Bundesbriefs.", strong:"Napoleon gehört zur Mediationszeit ab 1803."},
     items:[
      ["Die Tagsatzung, die Landsgemeinde und die Vögte","alt","So war die Alte Eidgenossenschaft organisiert."],
      ["Zwingli bringt die Reformation nach Zürich","alt","Das war ab 1519."],
      ["Freiheitsbäume und die grün-rot-gelbe Fahne","helv","Das waren die Zeichen der Helvetischen Republik."],
      ["Patrioten streiten mit Föderalisten","helv","Der Streit um den Einheitsstaat führte zum Stecklikrieg."],
      ["Sechs neue Kantone, zum Beispiel Aargau und Tessin","med","Sie entstanden 1803 mit der Mediationsakte."],
      ["Schweizer Soldaten an der Beresina","med","1812 kämpften sie für Napoleon in Russland."],
      ["Der Bundesvertrag von 22 Kantonen","rest","1815 beschworen die Kantone den Bundesvertrag."],
      ["Die Grossmächte anerkennen die Neutralität","rest","Das geschah am 20. November 1815 in Paris."]]},
    {id:"wer", g:0, type:"match", title:"Wer war das?", q:"Verbindet die Person mit dem, wofür sie bekannt ist.",
     th:{term:"Berühmte Namen", text:"In der Schweizer Geschichte tauchen immer wieder dieselben Namen auf. Wilhelm Tell ist eine Sagengestalt. Huldrych Zwingli brachte die Reformation nach Zürich. Napoleon Bonaparte gab der Schweiz 1803 die Mediationsakte. Fürst Metternich war Gastgeber des Wiener Kongresses. Henri Dunant gründete das Rote Kreuz.", weak:"Wilhelm Tell ist sicher eine echte Person.", strong:"Für Tell gibt es keine Quelle aus seiner Zeit: Er ist eine Sage."},
     pairs:[["Wilhelm Tell","Sage vom Apfelschuss"],["Huldrych Zwingli","Reformation in Zürich"],["Napoleon Bonaparte","Mediationsakte 1803"],["Fürst Metternich","Gastgeber in Wien 1815"],["Henri Dunant","Gründer des Roten Kreuzes"],["Karl Elsener","Das Sackmesser"]]},
    {id:"wissen1", g:0, type:"mc", title:"Geschichts-Quiz", q:"Wisst ihr es noch?",
     th:{term:"Wichtige Wörter aus der Geschichte", text:"Mediation heisst Vermittlung. Restauration heisst Wiederherstellung. Eine Sage ist eine alte Geschichte, die nicht belegt ist. Untertanen durften nicht mitbestimmen. Neutral heisst: Die Schweiz kämpft in keinem Krieg anderer Länder mit.", weak:"Mediation heisst Krieg.", strong:"Mediation heisst Vermittlung."},
     qs:[
      {q:"Welche drei Talschaften schlossen 1291 den Bund?", pic:"scroll", o:[["zh","Zürich, Bern und Luzern"],["usu","Uri, Schwyz und Unterwalden"],["gl","Glarus, Zug und Basel"]], a:"usu", why:"Uri, Schwyz und Unterwalden versprachen einander Hilfe."},
      {q:"Was bedeutet «Mediation»?", pic:"hand", o:[["krieg","Krieg"],["wied","Wiederherstellung"],["verm","Vermittlung"]], a:"verm", why:"Napoleon vermittelte 1803 zwischen den Streitenden."},
      {q:"Was heisst «neutral»?", pic:"peace", o:[["neu","Die Schweiz kämpft in keinem Krieg anderer Länder mit."],["arm","Die Schweiz hat keine Armee."],["eu","Die Schweiz gehört zu Frankreich."]], a:"neu", why:"Seit 1815 ist die Neutralität anerkannt. Verteidigen darf sich die Schweiz aber."},
      {q:"Welche Fahne hatte die Helvetische Republik?", pic:"flag", o:[["rw","Rot mit weissem Kreuz"],["blau","Blau-weiss"],["grg","Grün, rot und gelb"]], a:"grg", why:"Die Trikolore der Helvetik war grün, rot und gelb."}]},
    /* ---------------- Runde 2: Land und Nachbarn ---------------- */
    {id:"karte", g:1, type:"maptap", title:"Kantone-Rallye", q:"Findet die Kantone auf der Karte!",
     th:{term:"Die Schweiz auf der Karte", text:"Die Schweiz hat 26 Kantone. Manche erkennt man an einer berühmten Sache: am Rheinfall, am Matterhorn oder am Bundesbrief. Und manche Kantone kamen erst später dazu, zum Beispiel 1803 mit der Mediationsakte oder 1815 nach dem Wiener Kongress.", weak:"Alle Kantone sind gleich alt.", strong:"Genf kam 1815 zur Schweiz, die Waadt wurde 1803 ein Kanton."},
     items:[["In diesem Kanton liegt Allschwil.","BL","Basel-Landschaft"],["Hier stürzt der Rheinfall in die Tiefe.","SH","Schaffhausen"],["Hier liegt der Bundesbrief im Museum.","SZ","Schwyz"],["Hier wurde 1798 die Helvetische Republik ausgerufen, in Aarau.","AG","Aargau"],["Dieser Kanton ist fast ganz von Frankreich umgeben.","GE","Genf"],["In diesem Kanton spricht man Italienisch.","TI","Tessin"],["Das Matterhorn steht an der Grenze dieses Kantons.","VS","Wallis"],["Früher Untertanengebiet von Bern, seit 1803 ein Kanton.","VD","Waadt"]]},
    {id:"hauptstaedte", g:1, type:"match", mem:true, title:"Nachbarn-Memory", q:"Findet die Paare: Land und Hauptstadt.",
     th:{term:"Fünf Nachbarländer", text:"Die Schweiz hat fünf Nachbarländer: Deutschland im Norden, Frankreich im Westen, Italien im Süden, Österreich und Liechtenstein im Osten. Fast alle bezahlen mit dem Euro. Nur Liechtenstein bezahlt wie wir mit dem Schweizer Franken.", weak:"Die Hauptstadt von Österreich ist Berlin.", strong:"Die Hauptstadt von Österreich ist Wien."},
     pairs:[["Deutschland","Berlin"],["Frankreich","Paris"],["Italien","Rom"],["Österreich","Wien"],["Liechtenstein","Vaduz"],["Schweiz","Bern (Bundesstadt)"]]},
    {id:"erfunden", g:1, type:"sort", title:"Schweizer Erfindung?", q:"Kommt das wirklich aus der Schweiz?", cats:[["ja","🇨🇭 Aus der Schweiz"],["nein","🌍 Von anderswo"]],
     th:{term:"Erfindungen aus der Schweiz", text:"Viele Dinge, die man auf der ganzen Welt kennt, wurden in der Schweiz erfunden: das Sackmesser, die Milchschokolade, die Toblerone oder der Klettverschluss. Aber nicht alles, was wir mögen, kommt aus der Schweiz.", weak:"Gummibärchen sind eine Schweizer Erfindung.", strong:"Gummibärchen kommen aus Deutschland."},
     items:[
      ["Das Sackmesser","ja","Karl Elsener baute es 1891."],
      ["Die Gummibärchen","nein","Sie wurden in Deutschland erfunden."],
      ["Die Milchschokolade","ja","Daniel Peter erfand sie 1875."],
      ["Die Pizza","nein","Sie kommt aus Neapel in Italien."],
      ["Der Klettverschluss","ja","George de Mestral meldete ihn 1951 zum Patent an."],
      ["Die Computermaus","nein","Sie wurde in den USA erfunden."],
      ["Das World Wide Web","ja","Es entstand 1989 am CERN in Genf."]]},
    {id:"wissen2", g:1, type:"mc", title:"Nachbarn-Quiz", q:"Wisst ihr es noch?",
     th:{term:"Nachbarn im Alltag", text:"Viele Menschen wohnen im Nachbarland und arbeiten in der Schweiz. Sie heissen Grenzgängerinnen und Grenzgänger. Den Bodensee teilen sich die Schweiz, Deutschland und Österreich. Österreich ist wie die Schweiz neutral, seit 1955.", weak:"Grenzgänger sind Soldaten an der Grenze.", strong:"Grenzgänger wohnen im Nachbarland und arbeiten hier."},
     qs:[
      {q:"Welches Nachbarland ist wie die Schweiz neutral?", pic:"peace", o:[["de","Deutschland"],["at","Österreich"],["fr","Frankreich"]], a:"at", why:"Österreich ist seit 1955 neutral."},
      {q:"Womit bezahlt man in Liechtenstein?", pic:"target", o:[["euro","Mit dem Euro"],["lire","Mit Lire"],["chf","Mit dem Schweizer Franken"]], a:"chf", why:"Seit dem Zollvertrag von 1923 gilt der Franken."},
      {q:"Was sind Grenzgänger?", pic:"people", o:[["gg","Menschen, die im Nachbarland wohnen und in der Schweiz arbeiten"],["sold","Soldaten an der Grenze"],["wand","Wanderer in den Alpen"]], a:"gg", why:"Jeden Tag fahren sie über die Grenze zur Arbeit."},
      {q:"Welchen See teilen sich drei Länder?", pic:"river", o:[["gen","Den Genfersee"],["bod","Den Bodensee"],["lug","Den Luganersee"]], a:"bod", why:"Am Bodensee liegen die Schweiz, Deutschland und Österreich."}]},
    /* ---------------- Runde 3: Politik ---------------- */
    {id:"begriffe", g:2, type:"match", mem:true, title:"Politik-Memory", q:"Findet die Paare: Begriff und Erklärung.",
     th:{term:"Die Wörter der Politik", text:"Bei einer Volksinitiative schlägt das Volk eine neue Regel für die Verfassung vor. Mit dem Referendum stimmt das Volk über ein neues Gesetz ab. Der Bundesrat ist die Regierung. Föderalismus heisst: Die Macht ist auf Bund, Kantone und Gemeinden verteilt.", weak:"Referendum und Volksinitiative sind dasselbe.", strong:"Die Initiative schlägt Neues vor, das Referendum prüft ein neues Gesetz."},
     pairs:[["Volksinitiative","Das Volk schlägt eine neue Regel vor"],["Referendum","Abstimmung über ein neues Gesetz"],["Bundesrat","Regierung mit 7 Mitgliedern"],["Föderalismus","Macht auf drei Ebenen verteilt"],["Ständemehr","Die Mehrheit der Kantone sagt Ja"],["Gemeindeversammlung","Alle Stimmberechtigten einer Gemeinde"]]},
    {id:"ebene", g:2, type:"sort", title:"Bund, Kanton oder Gemeinde?", q:"Wer ist zuständig?", cats:[["bund","🇨🇭 Bund"],["kanton","🛡️ Kanton"],["gem","🏘️ Gemeinde"]],
     th:{term:"Wer ist zuständig?", text:"Der Bund regelt, was für die ganze Schweiz gleich sein soll: Armee, Pässe, Autobahnen und das Geld. Die Kantone kümmern sich zum Beispiel um Polizei, Spitäler und Schulen. Die Gemeinden kümmern sich um das, was ganz nahe ist: Abfall, Wasser, Spielplätze.", weak:"Der Bundesrat repariert die Schaukel im Dorf.", strong:"Für den Spielplatz ist die Gemeinde zuständig."},
     items:[
      ["Die Armee","bund","Die Verteidigung betrifft die ganze Schweiz."],
      ["Der Pass für die Ferien","bund","Pässe stellt der Bund aus."],
      ["Die Autobahn A2","bund","Für die Autobahnen ist der Bund zuständig."],
      ["Ein neues Spital","kanton","Die Spitäler sind Sache der Kantone."],
      ["Der Lehrplan der Schule","kanton","Jeder Kanton bestimmt mit, was in der Schule gelernt wird."],
      ["Die Abfallabfuhr","gem","Die Gemeinde organisiert den Abfall."],
      ["Der Spielplatz im Quartier","gem","Spielplätze baut und pflegt die Gemeinde."],
      ["Das Wasser aus dem Hahn","gem","Die Wasserversorgung ist Sache der Gemeinde."]]},
    {id:"zahlen", g:2, type:"mc", title:"Zahlen-Quiz", q:"Welche Zahl stimmt?",
     th:{term:"Zahlen, die man kennen muss", text:"Die Schweiz hat 26 Kantone. Der Bundesrat hat 7 Mitglieder. Abstimmen darf man ab 18 Jahren. Für eine Volksinitiative braucht es 100 000 Unterschriften in 18 Monaten. Frauen dürfen auf Bundesebene seit 1971 mitbestimmen.", weak:"Für eine Initiative reichen 100 Unterschriften.", strong:"Für eine Initiative braucht es 100 000 Unterschriften."},
     qs:[
      {q:"Wie viele Mitglieder hat der Bundesrat?", pic:"people", o:[["5","5"],["9","9"],["7","7"]], a:"7", why:"Der Bundesrat ist die Regierung mit sieben Mitgliedern."},
      {q:"Wie viele Unterschriften braucht eine Volksinitiative?", pic:"scroll", o:[["100000","100 000"],["1000","1000"],["50000","50 000"]], a:"100000", why:"100 000 gültige Unterschriften in 18 Monaten. 50 000 braucht das Referendum."},
      {q:"Seit wann dürfen Frauen in der ganzen Schweiz abstimmen?", pic:"calendar", o:[["1848","Seit 1848"],["1971","Seit 1971"],["2000","Seit 2000"]], a:"1971", why:"Erst seit 1971 dürfen Frauen auf Bundesebene mitbestimmen."},
      {q:"Wie viele Kantone hat die Schweiz?", pic:"map", o:[["22","22"],["13","13"],["26","26"]], a:"26", why:"Seit 1979 sind es 26. Der jüngste ist der Kanton Jura."}]},
    /* ---------------- Finale ---------------- */
    {id:"themen", g:3, type:"pick", title:"Eure Prüfungsthemen", q:"Zu welchen Themen schreibt ihr Prüfungsfragen? Wählt höchstens drei.",
     th:{term:"Jetzt seid ihr die Lehrpersonen", text:"Im Finale schreibt ihr eigene Prüfungsfragen für die anderen Gruppen. Eine gute Prüfungsfrage ist klar und hat genau eine richtige Lösung. Wählt zuerst, zu welchen Themen ihr fragen wollt.", weak:"Was ist Geschichte?", strong:"In welchem Jahr wurde der Bundesbrief geschrieben?"},
     picks:[["eidg","Alte Eidgenossenschaft","swords"],["helv","Helvetik","flagHelv"],["med","Mediation und Napoleon","crown"],["rest","Wiener Kongress","dove"],["nach","Nachbarländer","globe"],["erf","Erfindungen","bulb"],["pol","Politik","ballot"],["ebe","Bund, Kantone, Gemeinden","parliament"]],
     wow:["Welches Thema findet ihr am schwierigsten? Warum?","Am schwierigsten finden wir …, weil …"]},
    {id:"fragen", g:3, type:"product", title:"Prüfungs-Karte", q:"Schreibt drei Prüfungsfragen mit Lösung.",
     th:{term:"Gute Prüfungsfragen", text:"Schreibt drei Fragen. Unter jede Frage kommt die richtige Lösung. Mischt verschiedene Arten: eine Frage nach einer Jahreszahl, eine nach einem Begriff und eine Warum-Frage. Danach tauscht ihr die Karten mit einer anderen Gruppe.", weak:"Frage: Schweiz? Lösung: Ja.", strong:"Frage: Was heisst Mediation? Lösung: Vermittlung."},
     titlePh:"z. B. Die Super-Schweiz-Prüfung", textLabel:"Drei Prüfungsfragen, jeweils mit Lösung", textPh:"1. Frage: …\nLösung: …\n\n2. Frage: …\nLösung: …\n\n3. Frage: …\nLösung: …"}
  ],
  badges:[
    {n:"Zeitreise-Champion", d:"Runde 1 «Zeitreise» als Meisterwerk", i:I.clock},
    {n:"Landkarten-Champion", d:"Runde 2 «Land und Nachbarn» als Meisterwerk", i:I.pin},
    {n:"Politik-Champion", d:"Runde 3 «Politik» als Meisterwerk", i:I.ballot},
    {n:"Schweiz-Meister", d:"Alle 4 Etappen präsentiert", i:I.trophy}],
  lex:{
    "Repetition":"Etwas wiederholen, damit man es gut im Kopf behält.",
    "Turnier":"Ein Wettkampf mit mehreren Runden.",
    "Sage":"Eine alte Geschichte, die nicht durch Quellen belegt ist.",
    "Mediation":"Vermittlung zwischen Streitenden.",
    "Restauration":"Wiederherstellung der alten Ordnung.",
    "Neutralität":"Die Schweiz kämpft in keinem Krieg anderer Länder mit.",
    "Grenzgänger":"Menschen, die im Nachbarland wohnen und in der Schweiz arbeiten.",
    "Volksinitiative":"Ein Vorschlag aus dem Volk, die Verfassung zu ändern.",
    "Referendum":"Das Volk verlangt eine Abstimmung über ein neues Gesetz.",
    "Föderalismus":"Die Macht ist auf Bund, Kantone und Gemeinden verteilt.",
    "Ständemehr":"Die Mehrheit der Kantone sagt Ja.",
    "Einheitsstaat":"Ein Staat, in dem überall die gleichen Gesetze gelten."},
  forms:{"Repetition":["Repetition","Repetitions"],"Turnier":["Turnier","Turniers"],"Sage":["Sage","Sagengestalt"],"Mediation":["Mediation"],"Restauration":["Restauration"],"Neutralität":["Neutralität","neutral"],"Grenzgänger":["Grenzgänger","Grenzgängerinnen"],"Volksinitiative":["Volksinitiative"],"Referendum":["Referendum"],"Föderalismus":["Föderalismus"],"Ständemehr":["Ständemehr"],"Einheitsstaat":["Einheitsstaat"]},
  tips:["Psst: Unterstrichene Wörter kann man antippen!","Tipp: Lest die Theorie bei gLiTCh, bevor ihr antwortet. Das ist gute Prüfungs-Übung!","Jede Runde ist ein Spiel. Im Finale seid ihr die Lehrpersonen!","Zieht mein Essen auf mich, es gibt Bonus-Sterne!"],
  poses:{six7:"Schweiz-Meister? Sechs, sieben … ich zähle die Pokale! 🏆", zen:"Ommm … ich repetiere 1291, 1798, 1848 …", juggle:"Ich jongliere mit Pokal, Landkarte und Stimmzettel!", selfie:"Selfie mit dem Pokal! #SchweizMeister"},
  game:{title:"SCHWEIZ-JAGD", how:"Dinge aus der Schweiz antippen = +1. Dinge von anderswo antippen = −1 Leben. Etwas Schweizerisches verpasst = −1 Leben.",
    items:[["🇨🇭 Schweizer Fahne",1],["🏔️ Matterhorn",1],["🧀 Fondue",1],["🔪 Sackmesser",1],["🍫 Milchschokolade",1],["🐄 Alpkuh",1],["⌚ Uhr",1],["🗼 Eiffelturm",0],["🗽 Freiheitsstatue",0],["🐨 Koala",0],["🦘 Känguru",0],["🌵 Kaktus",0]]}
};
window.GLAB_GE_MODS.meisterschaft = M;
M.badges.forEach((b,k)=>window.GLAB_GE_BADGES.push(Object.assign({id:`meisterschaft_${k+1}`, mod:"meisterschaft"}, b)));

/* ---------- Produkt «Prüfungs-Karte» (Klasse ge-cup): Pokal-Look ---------- */
const st = document.createElement("style");
st.textContent = `
.ge-cup{background:linear-gradient(160deg, color-mix(in srgb, var(--p3) 22%, var(--p1)), var(--p1) 55%); box-shadow:-5px 5px 0 var(--p3), inset 0 0 0 3px color-mix(in srgb, var(--p3) 45%, transparent)}
.ge-cup h3{font-family:"Bricolage Grotesque", system-ui, sans-serif; font-size:1.5rem; padding-right:96px}
.ge-cup .ge-ch-sub{margin:0; font:800 .72rem/1.2 ui-monospace, monospace; letter-spacing:.14em; text-transform:uppercase; color:var(--p3)}
.ge-cup .ge-ch-sub::before{content:"🏆 "}
.ge-cup .ge-stamp{background:var(--p3); color:var(--p1); border-color:var(--p3); transform:rotate(7deg)}
.ge-cup ul{list-style:none; padding:0}
.ge-cup li{position:relative; padding-left:24px}
.ge-cup li::before{content:"★"; position:absolute; left:2px; color:var(--p3)}
.ge-cup .ge-pt{white-space:pre-line}
.ge-swp.ge-cup i:first-child{background:var(--p3)}`;
(document.head || document.documentElement).appendChild(st);
})();
