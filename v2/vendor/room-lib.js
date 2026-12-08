/* Automatisch aus lab/index.html (tools/build_v2.py). Nicht von Hand ändern. */

/* ================= Belohnungen: neue Accessoires, Zimmer-Gegenstände, Emotes ================= */
(function(){
/* Pixel-Helfer: Zeilen aus Zeichen → Rechtecke (gleiche Farbe nebeneinander wird zusammengefasst) */
function PX(x0, y0, rows, pal){
  let out = "";
  rows.forEach((row, y)=>{ let x = 0; while (x < row.length){ const c = row[x]; if (c === "." || !pal[c]){ x++; continue; } let w = 1; while (row[x+w] === c) w++; out += `<rect x="${x0+x}" y="${y0+y}" width="${w}" height="1" fill="${pal[c]}"/>`; x += w; } });
  return out;
}
const ARM = '<rect x="13" y="8" width="2" height="1" fill="#6A3FE0"/>';
const pet = s => `<g class="go-pet">${s}</g>`;
/* lv = Level-Index (0 = Level 1) */
window.GLAB_NEW_OUTFITS = [
  {id:"bandana", slot:"kopf", n:"Bandana", say:"Bandana auf, Prompt-Modus an!", lv:6, svg:PX(2,0,["..RRRRRRR...",".RRWRRRWRRR..","RRRRRRRRRRRRR","...........RR"],{R:"#E53935",W:"#FFFFFF"})},
  {id:"pilot", slot:"augen", n:"Pilotenbrille", say:"Bereit zum Abheben, Tower!", lv:11, svg:PX(1,4,["GGGGGGGGGGGG","GLLLLGGLLLLG",".GLLG..GLLG."],{G:"#C9A227",L:"#5D4037"})},
  {id:"ritter", slot:"kopf", n:"Ritterhelm", say:"Ich verteidige euren Prompt gegen alle Bugs!", lv:13, svg:PX(2,-4,["....RR......","...RR.......","..SSSSSSSS..",".SSSSSSSSSS.","SSSSSSSSSSSS","SDDSSSSSSDDS"],{R:"#E53935",S:"#B0BEC5",D:"#78909C"})},
  {id:"schnorchel", slot:"augen", n:"Schnorchel", say:"Blubb! Ich tauche tief in eure Daten.", lv:15, svg:PX(1,3,["BBBBBBBBBBBB..T","BCCCCBBCCCCB..T","BCCCCBBCCCCB..T","BBBBBBBBBBBBTTT"],{B:"#1E88E5",C:"rgba(189,244,255,.45)",T:"#FFC21A"})},
  {id:"gitarre", slot:"hand", n:"Gitarre", say:"Ein Song für alle Programmierer!", lv:17, svg:ARM+PX(14,1,["....D","...D.","..D..",".OO..","OOOO.","OKKO.","OOOO.",".OO.."],{D:"#5D4037",O:"#FF7A00",K:"#3E2723"})},
  {id:"zylinder", slot:"kopf", n:"Zylinder", say:"Meine Damen und Herren: der Prompt des Jahres!", lv:20, svg:PX(4,-4,["BBBBBB","BBBBBB","BBBBBB","RRRRRR"],{B:"#1A1A1A",R:"#E53935"})+PX(2,0,["BBBBBBBBBB"],{B:"#1A1A1A"})},
  {id:"clown", slot:"mund", n:"Clownsnase", say:"Tröööt! Lachen ist gesund, auch für Computer.", lv:22, svg:PX(5,6,[".RR.","RWRR","RRRR",".RR."],{R:"#E53935",W:"#FF8A80"})},
  {id:"sheriff", slot:"hals", n:"Sheriff-Stern", say:"In dieser Stadt gibt es keine Bugs mehr!", lv:24, svg:PX(5,9,["..G..",".GGG.","GGGGG",".G.G."],{G:"#FFC21A"})},
  {id:"laser", slot:"hand", n:"Laserschwert", say:"Wschuuu! Möge der Code mit euch sein.", lv:26, svg:ARM+`<g class="go-spark">${PX(15,-3,["L","L","L","L","L","L","L","L"],{L:"#3CFF7A"})}</g>`+PX(15,5,["H","H","K"],{H:"#9E9E9E",K:"#424242"})},
  {id:"antennen", slot:"kopf", n:"Robo-Antennen", say:"Empfange Signale … Prompt erkannt!", lv:28, svg:PX(3,-4,["R......R","G......G","G......G","G......G"],{R:"#FF2BD6",G:"#B0BEC5"})},
  {id:"hamster", slot:"haustier", n:"Hamster", say:"Mein Hamster rennt im Rad und erzeugt Strom für mich!", lv:30, svg:pet(PX(14,8,["O...O","OOOOO","OKOKO","OOPOO",".OOO."],{O:"#E0A04A",K:"#14062E",P:"#FF8FAB"}))},
  {id:"visor", slot:"augen", n:"Cyber-Visor", say:"Scan läuft … alles im grünen Bereich.", lv:32, svg:`<g class="go-scan">${PX(1,4,["CCCCCCCCCCCC","CMMMMMMMMMMC"],{C:"#00E5FF",M:"rgba(255,43,214,.75)"})}</g>`},
  {id:"mikro", slot:"hand", n:"Mikrofon", say:"Check, check … ist das Mikro an?", lv:34, svg:ARM+PX(15,3,["GG","GG","K.","K.","K.","K."],{G:"#9E9E9E",K:"#1A1A1A"})},
  {id:"fluegel", slot:"hals", n:"Drachenflügel", say:"Ich kann fliegen! Na ja, fast.", lv:36, svg:PX(-2,3,["G.","GG","GD","G."],{G:"#3CC48A",D:"#1F9D68"})+PX(14,3,[".G","GG","DG",".G"],{G:"#3CC48A",D:"#1F9D68"})},
  {id:"samichlaus", slot:"kopf", n:"Zipfelmütze", say:"Ho ho ho! Hat hier jemand brav programmiert?", lv:38, svg:PX(3,-3,[".....RRW","...RRRR.",".RRRRRR.","WWWWWWWW"],{R:"#E53935",W:"#FFFFFF"})},
  {id:"robo", slot:"haustier", n:"Mini-Roboter", say:"Piep! Mein Mini-Roboter hilft beim Debuggen.", lv:40, svg:pet(PX(14,7,["..A..","GGGGG","GCGCG","GGGGG","G...G"],{A:"#FF2BD6",G:"#B0BEC5",C:"#00E5FF"}))},
  {id:"feuer", slot:"kopf", n:"Feuer-Haare", say:"Achtung, heisser Prompt!", lv:42, svg:PX(2,-4,["O..R..O..R","OR.RO.OR.R","ROYROYROYR","YYYYYYYYYY"],{R:"#FF3B30",O:"#FF7A00",Y:"#FFC21A"})},
  {id:"regenbogen", slot:"hals", n:"Regenbogen-Schal", say:"Alle Farben auf einmal. Warum auch nicht?", lv:44, svg:PX(1,9,["RRRRRRRRRRRR","OOOOOOOOOOOO"],{R:"#E53935",O:"#FF7A00"})+PX(10,11,["YY","GG","BB"],{Y:"#FFC21A",G:"#3CC48A",B:"#2E6BE6"})},
  {id:"drache", slot:"haustier", n:"Mini-Drache", say:"Mein Drache speit Pixel-Feuer!", lv:46, svg:pet(PX(14,7,["G.G..","GGGG.","GKGGG","GGGR.","G.G.."],{G:"#3CC48A",K:"#14062E",R:"#FF7A00"}))},
  {id:"galaxie", slot:"kopf", n:"Galaxie-Krone", say:"Ich regiere jetzt das ganze Internet-Universum!", lv:48, svg:PX(3,-3,["Y..YY..Y","YY.YY.YY","YYYYYYYY","YCYPPYCY"],{Y:"#FFE680",C:"#00E5FF",P:"#FF2BD6"})+`<g class="go-spark">${PX(1,-4,["W"],{W:"#FFFFFF"})}${PX(12,-3,["W"],{W:"#FFFFFF"})}</g>`}
  ,{id:"socken", slot:"fuesse", n:"Weisse Aargauer Socken", say:"Weisse Socken in Sandalen: offizieller Aargauer Style!", lv:1, svg:PX(1,12,[".WW.WW..WW.WW.",".WW..W..W..WW.","BBBB.BBBB.BBBB"],{W:"#FFFFFF",B:"#8B5A2B"})}
  ,{id:"sennenkaeppi", slot:"kopf", n:"Sennenkäppi", say:"Ein echtes Sennenkäppi. Die Kühe erkennen mich sofort!", lv:3, svg:PX(3,-2,["..BBBBBB..",".BBEBBEBB.","BBBBBBBBBB"],{B:"#1A1A1A",E:"#FFFFFF"})}
  ,{id:"edelweiss", slot:"hals", n:"Edelweiss-Hemd", say:"Edelweiss-Hemd an, bereit für die Älplerchilbi!", lv:5, svg:PX(1,9,["WBBBBBBBBBBW","BWBBWBBWBBWB","BBBWBBBBWBBB"],{B:"#2E5FA8",W:"#FFFFFF"})}
  ,{id:"skibrille", slot:"augen", n:"Skibrille", say:"Ab auf die Piste! Hopp, hopp, Pulverschnee!", lv:7, svg:PX(1,4,["KKKKKKKKKKKK","KOOOOKKOOOOK","KOOOOKKOOOOK"],{K:"#1A1A1A",O:"#FF9A1F"})+`<g class="go-scan">${PX(2,5,["WW"],{W:"#FFFFFF"})}</g>`}
  ,{id:"tracht", slot:"hals", n:"Appenzeller Tracht", say:"Rotes Brusttuch, Messingknöpfe: Ich bin bereit für den Alpaufzug!", lv:9, svg:PX(1,8,["YY........YY","YRRRRRRRRRRY","RRGRRRRRRGRR","RRRRGRRGRRRR","..RRRRRRRR.."],{Y:"#F2C94C",R:"#C62828",G:"#E3A300"})}
  ,{id:"treichel", slot:"hals", n:"Treichel", say:"Klong, klong! Jetzt hört mich die ganze Alp.", lv:13, svg:PX(2,8,["LL......LL",".LLDLLDLL.","....GG....","...GGGG...","...GGGG...","..GGGGGG.."],{L:"#5D3A1A",D:"#D52B1E",G:"#C9A227"})}
  ,{id:"alphorn", slot:"hand", n:"Alphorn", say:"Tuuuut! Man hört mich bis zum Säntis.", lv:17, svg:ARM+PX(14,-1,["B....","BR...",".B...",".BR..","..B..","..BB.","..BBB","...BB"],{B:"#8B5A2B",R:"#D52B1E"})}
  ,{id:"wanderschuhe", slot:"fuesse", n:"Wanderschuhe", say:"Rote Socken, feste Schuhe: ab auf den Wanderweg!", lv:19, svg:PX(1,12,[".RR.RR..RR.RR.","BBBBBBB.BBBBBBB"],{R:"#D52B1E",B:"#5D3A1A"})}
  ,{id:"fahnenschwinger", slot:"hand", n:"Schwingerfahne", say:"Hoch damit! Ich bin offiziell Fahnenschwinger.", lv:21, svg:ARM+`<g class="go-float">`+PX(14,-3,["P......","PRRRRRR","PRRWRRR","PRWWWRR","PRRWRRR","PRRRRRR","P......","P......","P......","P......","P......"],{P:"#6B4A2B",R:"#D52B1E",W:"#FFFFFF"})+`</g>`}
  ,{id:"bernhardiner", slot:"haustier", n:"Bernhardiner", say:"Mein Bernhardiner hat ein Fässchen dabei. Für Notfälle in den Bergen!", lv:25, svg:pet(PX(14,6,["BB.BB","WBBBW","WKWKW","WWNWW",".GGG.",".W.W."],{B:"#8B4513",W:"#FFFFFF",K:"#14062E",N:"#3A2410",G:"#C88A4A"}))}
  ,{id:"schwingerhose", slot:"fuesse", n:"Schwingerhosen", say:"Zwilchhosen an! Wer will mit mir ins Sägemehl?", lv:29, svg:PX(1,10,["JJJJJJJJJJJJ","JJJJJJJJJJJJ","J..JJ..JJ..J"],{J:"#B79868"})}
  ,{id:"steinbock", slot:"haustier", n:"Steinbock", say:"Der Steinbock ist das Wappentier von Graubünden. Und mein Freund!", lv:33, svg:pet(PX(13,4,["B....B","BB..BB",".BGGB.",".GKGG.","..GGGG","..G..G"],{B:"#8B5A2B",G:"#9C8670",K:"#14062E"}))}
  ,{id:"sennenhut", slot:"kopf", n:"Sennenhut mit Blumen", say:"Ein Sennenhut mit Blumen und Bändern. Schöner geht's nicht!", lv:37, svg:PX(1,-3,["...YYYYYYYY...","..YRYGYRYGY...","YYYYYYYYYYYYYY"],{Y:"#F2C94C",R:"#D52B1E",G:"#1F9D68"})+PX(12,0,["R","B","R"],{R:"#D52B1E",B:"#2E5FA8"})}
  ,{id:"murmeli", slot:"haustier", n:"Murmeltier", say:"Pfiiiff! Mein Murmeli warnt mich vor jedem Bug.", lv:41, svg:pet(PX(14,6,[".BB..","BKBB.","BBBB.","BWWB.","BBBB.","B..B."],{B:"#A0703A",K:"#14062E",W:"#F4E7C8"}))}
  ,{id:"armbrust", slot:"hand", n:"Tells Armbrust", say:"Wer hat einen Apfel? Kleiner Scherz: Ich ziele nur auf Wissen!", lv:45, svg:ARM+PX(13,1,["BBBBBBB","...W...","...W...","...WGG.","...W...","...W..."],{B:"#5D3A1A",W:"#8B5A2B",G:"#9AA3B5"})}
  ,{id:"tellapfel", slot:"kopf", n:"Tell-Apfel", say:"Bitte stillhalten … ein Apfel auf dem Kopf, ganz wie bei Tell!", lv:47, svg:PX(4,-4,["...G....","..RRR...","RRRRRRAA","RRWRRR..",".RRRR..."],{G:"#2E7D32",R:"#D52B1E",W:"#FF8FA3",A:"#8B5A2B"})}
  ,{id:"brezel", slot:"hand", n:"Laugenbrezel", say:"Eine Brezel aus Deutschland. Knusprig und salzig!", lv:51, svg:ARM+PX(13,0,[".BB.BB.","B..B..B","B.BBB.B",".B...B.","..B.B.."],{B:"#A0612F"})+PX(14,1,["W...W"],{W:"#FFFFFF"})}
  ,{id:"beret", slot:"kopf", n:"Béret", say:"Bonjour ! Mit dem Béret bin ich bereit für Paris.", lv:53, svg:PX(2,-3,["......K...",".BBBBBBBB.","BBBBBBBBBB","BBBBBBBBBB"],{B:"#1E2A4A",K:"#1E2A4A"})}
  ,{id:"pizza", slot:"hand", n:"Pizzastück", say:"Mamma mia! Ein Stück Pizza aus Neapel.", lv:55, svg:ARM+PX(13,-1,["YYYYYY","YRYYRY",".YYGY.",".YRYY.","..YY..","..Y..."],{Y:"#F2C94C",R:"#D52B1E",G:"#2E7D32"})}
  ,{id:"tirolerhut", slot:"kopf", n:"Tirolerhut", say:"Servus! Mit Feder am Hut geht's in die Berge.", lv:57, svg:PX(2,-4,["......F...","..GGGGF...",".GGGGGGG..","GGRRRRRRGG","GGGGGGGGGG"],{G:"#3E5A3A",R:"#C8102E",F:"#F4E7C8"})}
  ,{id:"fuerstenhut", slot:"kopf", n:"Fürstenkrone", say:"Hoheitlich! Eine Krone wie beim Fürsten von Liechtenstein.", lv:59, svg:`<g class="go-float">`+PX(3,-4,["Y..Y..Y.","YRYYYRYY","YYYYYYYY","BBBBBBBB"],{Y:"#FFD83D",R:"#CE1126",B:"#002B7F"})+`</g>`}
  ,{id:"erfinderbrille", slot:"augen", n:"Erfinder-Brille", say:"Mit dieser Brille sehe ich jede Idee schon von Weitem.", lv:61, svg:PX(1,4,["CCCCC..CCCCC","CGGGC..CGGGC","CGGGCCCCGGGC","CCCCC..CCCCC"],{C:"#B8860B",G:"#9EE6C8"})+`<g class="go-scan">${PX(3,5,["W"],{W:"#FFFFFF"})}</g>`}
  ,{id:"sackmesser", slot:"hand", n:"Sackmesser", say:"Messer, Säge, Schere, Lupe: Ich bin für alles bereit!", lv:63, svg:ARM+PX(13,0,["....SS","...SS.","RRRRRR","RRWRRR","RWWWRR","RRWRRR","RRRRRR"],{R:"#D52B1E",W:"#FFFFFF",S:"#C9D1DC"})}
  ,{id:"gluehbirne", slot:"kopf", n:"Ideen-Glühbirne", say:"Pling! Ich habe eine Idee!", lv:65, svg:`<g class="go-float">`+PX(5,-6,["..YYY..",".YYYYY.",".YYWYY.","..YYY..","..GGG..","...G..."],{Y:"#FFE680",W:"#FFFFFF",G:"#9AA3B5"})+`</g>`}
  ,{id:"laborkittel", slot:"hals", n:"Laborkittel", say:"Ab ins Labor! Heute erfinden wir etwas Grossartiges.", lv:67, svg:PX(1,8,["WW..WW..WW..","WWWWWWWWWWWW","WWWWBWWBWWWW","WWWWWWWWWWWW","WWWWBWWBWWWW"],{W:"#F4F7FA",B:"#2E6BE6"})}
  ,{id:"klettschuhe", slot:"fuesse", n:"Klettschuhe", say:"Ratsch! Schuhe mit Klettverschluss, ganz ohne Schnürsenkel.", lv:69, svg:PX(1,12,[".BKB..BKB.",".BKB..BKB.","BBBBB.BBBBB"],{B:"#2E6BE6",K:"#FF7A00"})}
  ,{id:"stimmcouvert", slot:"hand", n:"Stimmcouvert", say:"Abstimmen nicht vergessen! Mein Couvert ist schon bereit.", lv:71, svg:ARM+`<g class="go-float">`+PX(13,0,["WWWWWW","WBWWBW","WWBBWW","WWWWWW"],{W:"#FFFFFF",B:"#8A95A5"})+`</g>`}
  ,{id:"megafon", slot:"hand", n:"Megafon", say:"Achtung, Achtung! Unsere Initiative braucht eure Stimme!", lv:73, svg:ARM+PX(13,0,["....OO","..OOOO","OOOOOO","..OOOO","....OO","..K..."],{O:"#FF7A00",K:"#5A2A00"})}
  ,{id:"jaanstecker", slot:"hals", n:"JA-Anstecker", say:"Ein Anstecker für den Abstimmungskampf. Natürlich fair!", lv:75, svg:PX(1,9,["............","........GGG.","........GWG.","........GGG."],{G:"#1F9D68",W:"#FFFFFF"})}
  ,{id:"feuerwehrhelm", slot:"kopf", n:"Feuerwehrhelm", say:"Tatü-tata! Die Feuerwehr der Gemeinde ist bereit.", lv:77, svg:PX(2,-4,["...YYYY...","..RRRRRR..",".RRRYRRRR.","RRRRRRRRRR","YYYYYYYYYY"],{R:"#D52B1E",Y:"#F2C94C"})}
  ,{id:"postmuetze", slot:"kopf", n:"Postauto-Mütze", say:"Tü-ta-too! Ich fahre euch über jeden Pass.", lv:79, svg:PX(2,-3,["..YYYYYY..",".YYKKKKYY.","YYYYYYYYYY","..KKKKKKKK"],{Y:"#FFCC00",K:"#1A1A1A"})}
  ,{id:"bundesratskrawatte", slot:"hals", n:"Rote Krawatte", say:"Schick wie im Bundeshaus. Die Sitzung kann beginnen!", lv:81, svg:PX(5,8,["WRRW",".RR.",".RR.","RWRR",".RR."],{R:"#D52B1E",W:"#FFFFFF"})}
  ,{id:"baer", slot:"haustier", n:"Berner Bär", say:"Mein Bär kommt direkt aus der Bundesstadt Bern!", lv:83, svg:pet(PX(13,4,["B...B.","BBBBB.","BKBKB.","BBNBB.",".BBBB.","B..B.."],{B:"#6B3A1E",K:"#14062E",N:"#1A1A1A"}))}
  ,{id:"kuh", slot:"haustier", n:"Kuh Rosa", say:"Muuuh! Rosa trägt eine Glocke und begleitet mich überallhin.", lv:87, svg:pet(PX(13,4,["H....H","WBBWWW","WKWWKW","WWPPWW",".WGGW.","W.W.W."],{W:"#FFFFFF",B:"#3A2410",K:"#14062E",P:"#FF8FA3",G:"#C9A227",H:"#F4E7C8"}))}
  ,{id:"goldeuhr", slot:"hand", n:"Goldene Taschenuhr", say:"Pünktlich wie eine Schweizer Uhr!", lv:91, svg:ARM+`<g class="go-float">`+PX(13,-1,["..G..","GGGGG","GWWWG","GWKWG","GWWWG","GGGGG"],{G:"#C9A227",W:"#FFFDF6",K:"#1A1A1A"})+`</g>`}
  ,{id:"edelweisskrone", slot:"kopf", n:"Edelweiss-Krone", say:"Ein Kranz aus Edelweiss: nur für echte Alpen-Legenden.", lv:95, svg:PX(1,-3,["W.....W.....",".WGW.WGW.WGW","GGGGGGGGGGGG"],{W:"#FFFFFF",G:"#2E7D32"})+`<g class="go-scan">${PX(3,-3,["Y"],{Y:"#FFE680"})}</g>`}
  ,{id:"legendencape", slot:"hals", n:"Legenden-Cape", say:"Level 100! Mit diesem Cape bin ich eine echte gLiTCh-Legende.", lv:99, svg:`<g class="go-float">`+PX(0,8,["RRRRRRRRRRRRRR","RRRRRRWRRRRRRR","RRRRRWWWRRRRRR","RRRRRRWRRRRRRR","RRRRRRRRRRRRRR",".RRRRRRRRRRRR."],{R:"#D52B1E",W:"#FFFFFF"})+`</g>`}
];

/* ---- Zimmer: 160 × 100 Pixel, Wand bis y 64, Boden darunter ---- */
/* Rechtecke mit Pixel-Schattierung: Licht oben/links, Schatten unten/rechts (halbe Pixel = doppelte Auflösung) */
const hexAdj = (hex, k)=>{ if (!/^#[0-9a-f]{6}$/i.test(hex)) return null; const n = parseInt(hex.slice(1),16); let r = n>>16, g = (n>>8)&255, b = n&255;
  if (k > 0){ r += (255-r)*k; g += (255-g)*k; b += (255-b)*k; } else { r *= 1+k; g *= 1+k; b *= 1+k; }
  return "#" + [r,g,b].map(v=>Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,"0")).join(""); };
const R = a => a.map(([x,y,w,h,c])=>{
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
  const L = hexAdj(c, .28), L2 = hexAdj(c, .12), D = hexAdj(c, -.28), D2 = hexAdj(c, -.15);
  if (L && w >= 2 && h >= 2){
    s += `<rect x="${x}" y="${y}" width="${w}" height=".5" fill="${L}"/><rect x="${x}" y="${y+.5}" width=".5" height="${h-1}" fill="${L2}"/>`
       + `<rect x="${x}" y="${y+h-.5}" width="${w}" height=".5" fill="${D}"/><rect x="${x+w-.5}" y="${y+.5}" width=".5" height="${h-1}" fill="${D2}"/>`;
  }
  return s; }).join("");
const A = (cls, inner, style="") => `<g class="${cls}"${style ? ` style="${style}"` : ""}>${inner}</g>`;
const ROOM_SLOTS = [{id:"links", n:"Links"}, {id:"rechts", n:"Rechts"}, {id:"wand", n:"Wand"}, {id:"teppich", n:"Teppich"}, {id:"deko", n:"Deko"}, {id:"decke", n:"Decke"}];
const ROOM = [
  {id:"bett", slot:"links", n:"Bauernbett", lv:0, box:[2,52,46,40], svg:R([[4,56,6,34,"#7A4524"],[3,53,8,4,"#A0612F"],[40,64,6,26,"#7A4524"],[39,61,8,4,"#A0612F"],[10,76,30,9,"#8B5A2B"],[10,72,30,6,"#F4F1EA"],[11,66,8,6,"#FFFFFF"],[10,85,3,5,"#5D3A1A"],[37,85,3,5,"#5D3A1A"]])
    + Array.from({length:6},(_,i)=>Array.from({length:3},(_,j)=>`<rect x="${20+i*3.3}" y="${67+j*3}" width="3.3" height="3" fill="${(i+j)%2 ? "#FFFFFF" : "#D52B1E"}"/>`).join("")).join("")
    + `<path d="M5 55h4M41 63h4" stroke="#D9A066" stroke-width=".5"/><path d="M6 60c1-1.5 2-1.5 3 0-1 1.5-2 1.5-3 0z" fill="#D52B1E"/>` + A("rm-bob", `<rect x="13" y="67.5" width="4" height="1.5" fill="#E3A300"/>`)},
  {id:"teppichrot", slot:"teppich", n:"Rot-weisser Teppich", lv:0, box:[46,84,68,12], svg:`<ellipse cx="80" cy="90" rx="33" ry="5.5" fill="#A5161B"/><ellipse cx="80" cy="89.6" rx="30" ry="4.4" fill="#D52B1E"/><ellipse cx="80" cy="89.6" rx="24" ry="3" fill="none" stroke="#FFFFFF" stroke-width=".6" stroke-dasharray="1.2 1.2"/><path d="M78.6 87.6h2.8v1.3h2.6v1.4h-2.6v1.3h-2.8v-1.3H76v-1.4h2.6z" fill="#FFFFFF"/>`},
  {id:"geranien", slot:"rechts", n:"Geranien-Kistli", lv:2, box:[124,56,34,36], svg:R([[128,82,26,3,"#7A4524"],[130,85,3,5,"#5D3A1A"],[149,85,3,5,"#5D3A1A"],[127,72,28,10,"#A0612F"]]) + `<path d="M127 75h28" stroke="#7A4524" stroke-width=".5"/>`
    + A("rm-sway", [130,135,140,145,150].map((x,k)=>`<path d="M${x+1.5} 72v-5" stroke="#2E7D32" stroke-width=".8"/><ellipse cx="${x}" cy="70" rx="2.6" ry="1.2" fill="#3CC48A"/>`).join("") + [131,137,143,149].map((x,k)=>`<circle cx="${x+1}" cy="${64+(k%2)*2}" r="2.6" fill="#E53950"/><circle cx="${x+.4}" cy="${63.4+(k%2)*2}" r=".9" fill="#FF8FA3"/>`).join(""), "transform-origin:141px 72px")},
  {id:"fenster", slot:"wand", n:"Alpenfenster", lv:4, box:[4,22,32,34], svg:R([[5,24,30,28,"#7A4524"]]) + `<rect x="7" y="26" width="26" height="24" fill="#8FD0F5"/><path d="M7 44l6-8 4 4 6-10 5 7 5-4v17H7z" fill="#9AA3B5"/><path d="M19 37l4-7 3 4-2 1z" fill="#FFFFFF"/><path d="M7 46c5-2 10 0 26-2v6H7z" fill="#3CC48A"/>`
    + A("rm-cloud", `<ellipse cx="12" cy="30" rx="3" ry="1.1" fill="#FFFFFF"/><ellipse cx="14" cy="29.4" rx="2" ry="1" fill="#FFFFFF"/>`) + R([[19,26,2,24,"#7A4524"],[7,37,26,2,"#7A4524"],[4,51,32,3,"#A0612F"]])
    + `<path d="M5 24h3v27H5zM32 24h3v27h-3z" fill="#D52B1E" opacity=".9"/><path d="M5 27h3M5 31h3M5 35h3M5 39h3M5 43h3M5 47h3M32 27h3M32 31h3M32 35h3M32 39h3M32 43h3M32 47h3" stroke="#FFFFFF" stroke-width=".7"/>`
    + [8,13,18,23,28].map(x=>`<circle cx="${x+2}" cy="53" r="1.2" fill="#E53950"/>`).join("")},
  {id:"trychel", slot:"deko", n:"Treichel", lv:6, box:[98,64,22,28], svg:R([[100,86,18,4,"#7A4524"]]) + `<path d="M103 66c2 6 10 6 12 0" stroke="#5D3A1A" stroke-width="2.4" fill="none"/><path d="M104 67c2 5 8 5 10 0" stroke="#D52B1E" stroke-width="1" fill="none" stroke-dasharray="1 1"/>`
    + A("rm-bellswing", `<path d="M104 72h10l2 13c0 1.4-2.8 2-7 2s-7-.6-7-2z" fill="#C9A227"/><path d="M105 75h8" stroke="#FFE680" stroke-width=".7"/><path d="M104 80h10" stroke="#9C7A12" stroke-width=".5"/><circle cx="109" cy="87.4" r="1.3" fill="#6B5A20"/>`, "transform-origin:109px 68px")},
  {id:"ofen", slot:"links", n:"Kachelofen", lv:10, box:[2,34,44,58], svg:R([[6,40,34,48,"#2E7D5B"],[4,36,38,5,"#5D3A1A"],[4,86,38,4,"#5D3A1A"],[8,72,30,4,"#7A4524"]])
    + Array.from({length:4},(_,r)=>Array.from({length:4},(_,c)=>`<rect x="${8+c*7.6}" y="${43+r*7}" width="6.8" height="6.2" fill="${(r+c)%2 ? "#3C9A70" : "#348A63"}" stroke="#1F5A40" stroke-width=".3"/><path d="M${10+c*7.6} ${45+r*7}h2.6" stroke="#9AD3B5" stroke-width=".4"/>`).join("")).join("")
    + `<rect x="15" y="77" width="16" height="8" fill="#1A1A1A"/>` + A("rm-flicker", `<path d="M18 85c0-3 2-4 2-6 1 2 3 3 3 6zM24 85c0-2 1.5-3 1.5-4.5 1 1.5 2 2.5 2 4.5z" fill="#FF7A00"/><path d="M19.4 85c0-1.6 1-2.4 1-3.4.6 1 1.6 1.8 1.6 3.4z" fill="#FFC21A"/>`)},
  {id:"alphorn", slot:"rechts", n:"Alphorn", lv:12, box:[112,30,46,62], svg:`<path d="M118 34 L150 84" stroke="#8B5A2B" stroke-width="2.6" stroke-linecap="round"/><path d="M118 34 L150 84" stroke="#C88A4A" stroke-width=".8"/><path d="M147 80 q6 8 2 10 q-6 1 -8 -5z" fill="#8B5A2B" stroke="#5D3A1A" stroke-width=".5"/><path d="M122 40l1.6-1M130 52.4l1.6-1M138 65l1.6-1" stroke="#D52B1E" stroke-width="1.6"/>`
    + R([[140,88,16,3,"#5D3A1A"]]) + A("rm-twinkle", `<text x="124" y="32" font-size="5" fill="#FFE680">♪</text>`)},
  {id:"kuckuck", slot:"wand", n:"Kuckucksuhr", lv:14, box:[6,22,28,34], svg:`<path d="M8 32l12-9 12 9z" fill="#5D3A1A"/>` + R([[10,32,20,16,"#8B5A2B"]]) + `<path d="M11 30h18" stroke="#3E2410" stroke-width=".6"/><circle cx="20" cy="41" r="5" fill="#F6EFDF" stroke="#3E2410" stroke-width=".5"/><path d="M20 41v-3.4M20 41l2.4 1.4" stroke="#3E2410" stroke-width=".6"/><rect x="18" y="33" width="4" height="3.4" fill="#2A1A0A"/>`
    + A("rm-cuckoo", `<path d="M18.6 35c0-1.4 2.6-1.4 2.6 0l1.6-.4-1.6 1.4z" fill="#E3A300"/><circle cx="19.6" cy="34.6" r=".35" fill="#111"/>`) + A("rm-pend", `<path d="M20 48v6" stroke="#C9A227" stroke-width=".5"/><circle cx="20" cy="54.6" r="1.4" fill="#E3A300"/>`, "transform-origin:20px 48px") + `<path d="M15 48v4M25 48v6" stroke="#5D3A1A" stroke-width=".4"/><path d="M14 52h2v3h-2zM24 54h2v3h-2z" fill="#5D3A1A"/>`},
  {id:"lampe", slot:"decke", n:"Wagenrad-Leuchter", lv:16, box:[60,0,40,12], svg:`<g transform="translate(0 -5)"><path d="M80 0v6M70 10l10-4 10 4" stroke="#3E2410" stroke-width=".6" fill="none"/><ellipse cx="80" cy="11" rx="14" ry="2.6" fill="none" stroke="#5D3A1A" stroke-width="1.4"/><path d="M66 11h28M80 8.4v5.2M70 9l20 4M70 13l20-4" stroke="#5D3A1A" stroke-width=".5"/>`
    + [67,73,80,87,93].map((x,k)=>`<rect x="${x-.6}" y="${7.4-(k%2)*.4}" width="1.2" height="3" fill="#FFF6D6"/>` + A("rm-flicker", `<path d="M${x} ${4.6-(k%2)*.4}c-.8 1.2-.8 2 0 2.8.8-.8.8-1.6 0-2.8z" fill="#FFC21A"/>`, `animation-delay:-${k*.3}s`)).join("") + `<ellipse cx="80" cy="12" rx="20" ry="7" fill="#FFD27A" opacity=".08"/>`},
  {id:"kuhfell", slot:"teppich", n:"Kuhfell-Teppich", lv:18, box:[46,82,68,14], svg:`<path d="M52 88c4-4 12-5 18-4 6-2 16-2 22 0 6-1 14 0 18 4-3 3-10 5-18 4-6 2-16 2-22 0-8 1-15 0-18-4z" fill="#FAF6EC" stroke="#D9D0BC" stroke-width=".5"/><path d="M60 86c3-1 5 1 4 3-2 1-5 0-4-3zM74 89c2-2 6-1 6 1-1 2-5 2-6-1zM90 85c3 0 4 2 2 3-2 1-4 0-2-3zM100 89c2-1 4 0 3 2-2 1-3 0-3-2z" fill="#2A2A2A"/>`},
  {id:"schrank", slot:"links", n:"Bemalter Bauernschrank", lv:22, box:[4,26,40,66], svg:R([[6,30,34,58,"#2F6E8E"],[4,27,38,4,"#5D3A1A"],[6,86,34,4,"#5D3A1A"],[9,34,13,48,"#3A85A8"],[24,34,13,48,"#3A85A8"]])
    + [15.5,30.5].map(x=>`<circle cx="${x}" cy="46" r="3.4" fill="#F4E7C8"/><circle cx="${x}" cy="46" r="1.6" fill="#D52B1E"/><path d="M${x} 50v14" stroke="#2E7D32" stroke-width=".7"/><ellipse cx="${x-2}" cy="56" rx="2" ry=".9" fill="#3CC48A"/><ellipse cx="${x+2}" cy="60" rx="2" ry=".9" fill="#3CC48A"/><circle cx="${x}" cy="68" r="1.8" fill="#FFC21A"/>`).join("") + `<rect x="21.6" y="56" width="1" height="5" fill="#C9A227"/><rect x="23.4" y="56" width="1" height="5" fill="#C9A227"/><text x="23" y="31" font-size="2.6" text-anchor="middle" fill="#F4E7C8" font-family="Georgia,serif">1798</text>`},
  {id:"milch", slot:"rechts", n:"Milchkanne & Melkstuhl", lv:24, box:[118,58,40,34], svg:R([[122,82,14,3,"#8B5A2B"],[123,85,2,5,"#5D3A1A"],[133,85,2,5,"#5D3A1A"],[128,85,2,5,"#5D3A1A"]]) + `<path d="M140 66h10l1 3v19c0 1-1 2-2 2h-8c-1 0-2-1-2-2V69z" fill="#B7C0CC"/><rect x="141" y="62" width="8" height="4" fill="#9AA3B5"/><path d="M141 72h10" stroke="#8A94A5" stroke-width=".8"/><rect x="142" y="68" width="1" height="18" fill="#E8EDF3"/>`
    + A("rm-steam", `<path d="M144 60c-1-2 1-3 0-5M147 60c-1-2 1-3 0-5" stroke="#FFFFFF" stroke-width=".6" fill="none" opacity=".7"/>`)},
  {id:"laterne", slot:"deko", n:"Laterne", lv:26, box:[100,66,18,26], svg:R([[103,72,12,16,"#2A2A30"],[102,88,14,2,"#2A2A30"]]) + `<path d="M104 72l5-4 5 4z" fill="#2A2A30"/><rect x="105" y="74" width="8" height="12" fill="#FFE7A3"/>` + A("rm-flicker", `<path d="M109 84c-1.6-2-1.6-4 0-6.4 1.6 2.4 1.6 4.4 0 6.4z" fill="#FF9A1F"/>`) + `<ellipse cx="109" cy="80" rx="10" ry="10" fill="#FFC97A" opacity=".1"/><path d="M107 74v12M111 74v12" stroke="#2A2A30" stroke-width=".5"/>`},
  {id:"scherenschnitt", slot:"wand", n:"Scherenschnitt", lv:28, box:[4,24,32,30], svg:R([[5,26,30,26,"#7A4524"]]) + `<rect x="7" y="28" width="26" height="22" fill="#F7F1E3"/><path d="M20 30c-3 0-5 2-5 4 0 3 5 6 5 6s5-3 5-6c0-2-2-4-5-4z" fill="#D52B1E"/>`
    + `<path d="M8 48h24M10 48v-3h4l1-2h3v2h2v3M22 48v-3h4l1-2h3v2h1v3" fill="#111" stroke="#111" stroke-width=".4"/><path d="M12 42l2-3 2 3M27 42l2-3 2 3" stroke="#111" stroke-width=".6" fill="none"/><path d="M9 33l1 1 1-1M30 33l1 1 1-1" stroke="#111" stroke-width=".5" fill="none"/>`},
  {id:"girlande", slot:"decke", n:"Kantonsfahnen-Girlande", lv:30, box:[0,0,160,10], svg:`<path d="M0 1.5 Q20 4.5 40 1.5 T80 1.5 T120 1.5 T160 1.5" stroke="#5D3A1A" stroke-width=".5" fill="none"/>`
    + A("rm-swing2", Array.from({length:16},(_,i)=>{ const x = 3+i*10, y = 1 + 2.4*Math.abs(Math.sin((x/40)*Math.PI)); const cs = [["#D52B1E","#FFFFFF"],["#FFD200","#111"],["#1F9D68","#FFFFFF"],["#2E6BB8","#FFFFFF"],["#111","#FFFFFF"],["#D52B1E","#FFD200"]][i%6]; return `<path d="M${x} ${y}h6l-3 6z" fill="${cs[0]}"/><path d="M${x+2} ${y+1}h2l-1 2z" fill="${cs[1]}"/>`; }).join(""))},
  {id:"edelweiss", slot:"teppich", n:"Edelweiss-Teppich", lv:32, box:[46,82,68,14], svg:`<ellipse cx="80" cy="90" rx="33" ry="5.5" fill="#1F6B45"/><ellipse cx="80" cy="89.6" rx="29" ry="4.2" fill="#2E8B57"/>` + [62,80,98].map(x=>[0,60,120,180,240,300].map(a=>`<ellipse cx="${x+Math.cos(a*Math.PI/180)*2.4}" cy="${89.6+Math.sin(a*Math.PI/180)*1.1}" rx="1.3" ry=".6" fill="#FFFFFF" transform="rotate(${a} ${x+Math.cos(a*Math.PI/180)*2.4} ${89.6+Math.sin(a*Math.PI/180)*1.1})"/>`).join("") + `<circle cx="${x}" cy="89.6" r=".8" fill="#FFC21A"/>`).join("")},
  {id:"fondue", slot:"rechts", n:"Fondue-Tisch", lv:36, box:[114,54,44,38], svg:R([[116,74,40,4,"#8B5A2B"],[118,78,3,12,"#5D3A1A"],[151,78,3,12,"#5D3A1A"]]) + `<rect x="128" y="70" width="16" height="4" fill="#3A3A44"/>` + A("rm-flicker", `<path d="M134 74c-1-1.6 0-2.6 1-3.6 1 1 2 2 1 3.6z" fill="#FF7A00"/>`)
    + `<path d="M127 64h18l-2 7h-14z" fill="#D52B1E"/><ellipse cx="136" cy="64" rx="9" ry="1.6" fill="#F7D774"/><path d="M127 66h18" stroke="#FFFFFF" stroke-width=".4" stroke-dasharray="1 1"/>` + A("rm-dip", `<path d="M146 56l-7 8" stroke="#9AA3B5" stroke-width=".6"/><rect x="137.4" y="62.6" width="2" height="2" fill="#E3B36A"/>`) + `<rect x="119" y="71" width="6" height="3" fill="#E3B36A"/><rect x="147" y="71" width="6" height="3" fill="#E3B36A"/>`},
  {id:"holzkuh", slot:"deko", n:"Holzkuh", lv:38, box:[96,72,26,20], svg:A("rm-bob", R([[100,78,16,8,"#C88A4A"],[114,74,6,6,"#C88A4A"],[101,86,2,4,"#8B5A2B"],[112,86,2,4,"#8B5A2B"]]) + `<rect x="104" y="80" width="4" height="3" fill="#8B5A2B"/><circle cx="118" cy="76" r=".6" fill="#111"/><path d="M114 74l-1-2M119 74l1-2" stroke="#F4E7C8" stroke-width=".7"/><path d="M100 79l-3 4" stroke="#8B5A2B" stroke-width=".7"/><path d="M114 81c0 2 2 3 3 2" stroke="#C9A227" stroke-width=".6" fill="none"/><circle cx="116" cy="83.4" r="1" fill="#C9A227"/>`) + R([[98,90,22,2,"#7A4524"]])},
  {id:"fahne", slot:"wand", n:"Grosse Schweizer Fahne", lv:40, box:[4,22,32,32], svg:`<rect x="6" y="23" width="28" height="1.4" fill="#5D3A1A"/>` + A("rm-flagwave", R([[7,24,26,26,"#D52B1E"]]) + `<path d="M17.6 29h4.8v6.6H29v4.8h-6.6V47h-4.8v-6.6H11v-4.8h6.6z" fill="#FFFFFF"/>`, "transform-origin:20px 24px")},
  {id:"herzen", slot:"decke", n:"Lebkuchenherzen", lv:48, box:[2,0,40,12], svg:[8,20,32].map((x,k)=>`<path d="M${x} 0v${1+k*1.2}" stroke="#D52B1E" stroke-width=".4"/>` + A("rm-sway", `<path d="M${x} ${9+k*1.2}c-4-3-6-5-6-7 0-2 2-3 3-3s2 .6 3 2c1-1.4 2-2 3-2s3 1 3 3c0 2-2 4-6 7z" fill="#A0612F"/><path d="M${x-3} ${3+k*1.2}c1-1 2-1 3 0 1-1 2-1 3 0" stroke="#FFFFFF" stroke-width=".4" fill="none"/>`, `transform-origin:${x}px 0px; animation-delay:-${k*.6}s`)).join("")}
  ,{id:"eiffel", slot:"deko", n:"Eiffelturm-Modell", lv:52, box:[100,58,18,34], svg:`<path d="M109 60l-6 30h3l3-10 3 10h3z" fill="#6B5B45"/><path d="M104.5 80h9M106 72h6M107.4 66h3.2" stroke="#8A7A60" stroke-width="1"/>` + A("rm-flicker", `<circle cx="109" cy="59" r="1" fill="#FFE680"/>`) + R([[100,90,18,2,"#7A4524"]])}
  ,{id:"europakarte", slot:"wand", n:"Europakarte", lv:56, box:[4,22,32,30], svg:R([[5,23,30,24,"#7A4524"],[6.5,24.5,27,21,"#BFE3F2"]]) + `<path d="M12 30c3-2 6-2 8 0s4 3 7 2l2 5-4 4c-3 0-5-2-8-1s-5 0-6-3z" fill="#E8DCA8"/><path d="M18 36h4v2h-4z" fill="#D52B1E"/><path d="M19.4 36.4h1.2v1.2h-1.2z" fill="#fff"/>` + A("rm-bob", `<circle cx="27" cy="31" r="1" fill="#2E6BE6"/><circle cx="13" cy="33" r="1" fill="#1F9D68"/>`)}
  ,{id:"gondel", slot:"decke", n:"Seilbahn-Gondel", lv:60, box:[100,0,40,22], svg:`<path d="M96 3L144 9" stroke="#3A2410" stroke-width=".6"/>` + A("rm-gtravel", A("rm-gswing", `<path d="M120 6v5" stroke="#3A2410" stroke-width=".8"/><rect x="113" y="11" width="14" height="10" rx="2" fill="#D52B1E"/><rect x="115" y="13" width="4" height="4" fill="#BFE3F2"/><rect x="121" y="13" width="4" height="4" fill="#BFE3F2"/><path d="M118 19.4h4v1h-4z" fill="#fff"/>`))}
  ,{id:"werkbank", slot:"links", n:"Erfinder-Werkbank", lv:64, box:[2,52,46,40], svg:R([[4,70,42,4,"#8B5A2B"],[6,74,3,18,"#5D3A1A"],[41,74,3,18,"#5D3A1A"],[8,80,34,2,"#7A4524"]]) + `<circle cx="12" cy="66" r="3.4" fill="none" stroke="#5A6475" stroke-width="1.4" stroke-dasharray="1.6 1.2"/><rect x="20" y="62" width="10" height="8" rx="1" fill="#E4F6EE" stroke="#18202F" stroke-width=".5"/>` + A("rm-flicker", `<circle cx="38" cy="64" r="3" fill="#FFE680"/><path d="M37 67h2v2h-2z" fill="#9AA3B5"/>`) + A("rm-steam", `<circle cx="25" cy="58" r="1.4" fill="#3CC48A" opacity=".7"/>`)}
  ,{id:"zahnraduhr", slot:"wand", n:"Zahnrad-Uhr", lv:68, box:[6,22,28,30], svg:`<circle cx="20" cy="36" r="11" fill="#C9A227" stroke="#7A5A10" stroke-width="1"/><circle cx="20" cy="36" r="8.4" fill="#FFFDF6"/>` + A("rm-cuckoo", `<circle cx="10" cy="28" r="3.6" fill="none" stroke="#8A95A5" stroke-width="1.6" stroke-dasharray="1.6 1"/>`) + `<path d="M20 36v-6M20 36l4 2" stroke="#1A1A1A" stroke-width="1"/><circle cx="20" cy="36" r="1" fill="#D52B1E"/>`}
  ,{id:"urne", slot:"rechts", n:"Abstimmungs-Urne", lv:72, box:[122,56,32,36], svg:R([[126,70,24,20,"#2E6BE6"],[133,70,10,2,"#10265A"],[124,90,28,2,"#7A4524"]]) + A("rm-bob", `<rect x="134" y="60" width="8" height="9" fill="#fff" stroke="#5A6475" stroke-width=".5"/><path d="M135.6 64.4l1.4 1.4 2.6-2.6" stroke="#1F9D68" stroke-width=".9" fill="none"/>`) + `<path d="M135.4 79h5.2v1.6h-5.2zM137.2 77.2h1.6v5.2h-1.6z" fill="#fff"/>`}
  ,{id:"bundeshausposter", slot:"wand", n:"Bundeshaus-Poster", lv:76, box:[4,22,32,32], svg:R([[5,23,30,28,"#F6EFDF"]]) + `<path d="M12 38c0-6 16-6 16 0" fill="#3E8E73"/><rect x="8" y="38" width="24" height="10" fill="#E7DCC8" stroke="#A89270" stroke-width=".5"/><path d="M11 41v4M15 41v4M25 41v4M29 41v4" stroke="#6B5B45" stroke-width="1.2"/><rect x="19" y="43" width="2" height="5" fill="#6B5B45"/>` + A("rm-flagwave", `<rect x="20" y="27" width="5" height="4" fill="#D52B1E"/>`) + `<path d="M20 27v6" stroke="#3A2410" stroke-width=".4"/>`}
  ,{id:"kartenteppich", slot:"teppich", n:"Schweizerkarten-Teppich", lv:80, box:[46,82,68,14], svg:`<ellipse cx="80" cy="90" rx="33" ry="5.5" fill="#1F7A4A"/><path d="M58 90c3-3 8-4 12-3s7-2 11-1 8 0 11 1 6 2 9 1c2 1 1 3-1 4-4 1-8 0-12 1s-10 1-14 0-9 0-13-1c-2 0-4-1-3-2z" fill="#F6F1E1"/><path d="M58 90c3-3 8-4 12-3s7-2 11-1 8 0 11 1 6 2 9 1c2 1 1 3-1 4-4 1-8 0-12 1s-10 1-14 0-9 0-13-1c-2 0-4-1-3-2z" fill="none" stroke="#D52B1E" stroke-width=".6"/>` + A("rm-bob", `<circle cx="79" cy="89" r="1" fill="#D52B1E"/>`)}
  ,{id:"postauto", slot:"deko", n:"Postauto-Modell", lv:84, box:[96,72,26,20], svg:A("rm-dip", R([[98,76,22,10,"#FFCC00"],[100,78,5,4,"#BFE3F2"],[106,78,5,4,"#BFE3F2"],[112,78,5,4,"#BFE3F2"],[98,84,22,1.4,"#D52B1E"]]) + `<circle cx="102" cy="87" r="2" fill="#1A1A1A"/><circle cx="116" cy="87" r="2" fill="#1A1A1A"/>`) + R([[96,90,26,2,"#7A4524"]])}
  ,{id:"globus", slot:"rechts", n:"Globus", lv:88, box:[124,52,32,40], svg:`<path d="M140 80v8M134 90h12" stroke="#6B4A2B" stroke-width="2"/>` + `<defs><clipPath id="rmGlobeClip"><circle cx="140" cy="68" r="11"/></clipPath></defs><circle cx="140" cy="68" r="11" fill="#8EC5E8"/><g clip-path="url(#rmGlobeClip)"><g class="rm-globespin">${[-22,0,22].map(dx=>`<path transform="translate(${dx} 0)" d="M132 64c3 1 4-1 6 1s-1 4 1 5 4 0 4 3M142 59c-1 2 2 3 4 3M141 76c1-2 4-1 5-3" stroke="#3CC48A" stroke-width="2.6" fill="none" stroke-linecap="round"/>`).join("")}</g><path d="M129 68h22M140 57c-5 4-5 18 0 22M140 57c5 4 5 18 0 22" stroke="#2E6BB8" stroke-width=".4" fill="none" opacity=".6"/><ellipse cx="136" cy="63" rx="4" ry="2.5" fill="#fff" opacity=".35"/></g><circle cx="140" cy="68" r="11" fill="none" stroke="#2E6BB8" stroke-width="1"/>` + `<path d="M128 68a12 12 0 0 0 24 0" fill="none" stroke="#C9A227" stroke-width="1.2"/>`}
  ,{id:"sterne", slot:"decke", n:"Sternen-Lichterkette", lv:92, box:[0,0,160,12], svg:`<path d="M0 3Q40 11 80 4T160 4" stroke="#3A2410" stroke-width=".5" fill="none"/>` + [12,30,48,66,84,102,120,138,154].map((x,k)=>A(k % 2 ? "rm-flicker" : "rm-bob", `<path d="M${x} ${6+(k%3)} l1.2 2.4 2.6.3-1.9 1.8.5 2.6-2.4-1.3-2.4 1.3.5-2.6-1.9-1.8 2.6-.3z" fill="${["#FFE680","#FF4F8B","#00E5FF"][k%3]}"/>`)).join("")}
  ,{id:"thron", slot:"links", n:"Legenden-Sessel", lv:96, box:[4,40,42,52], svg:R([[8,46,30,30,"#B8322A"],[6,74,34,6,"#8B1A12"],[8,80,3,12,"#C9A227"],[35,80,3,12,"#C9A227"],[4,62,6,12,"#C9A227"],[36,62,6,12,"#C9A227"]]) + `<path d="M21 52h4v4h4v4h-4v4h-4v-4h-4v-4h4z" fill="#fff"/>` + A("rm-flicker", `<path d="M14 44l2-4 3 3 4-5 4 5 3-3 2 4z" fill="#FFD83D"/>`)}
];
const EMOTES = [
  {id:"w", n:"Hopp Schwiiz!", d:"gLiTCh hält ein riesiges Schweizer Fähnli hoch und feuert alle an.", ic:"🇨🇭", lv:0},
  {id:"richi", n:"Richi, tuesch di guet hebä!", d:"Das Schweizer Kult-Meme: gLiTCh hängt am wackeligen Sessellift-Bügel und hält sich ganz fest. Gut festhalten, Richi!", ic:"🚡", lv:9},
  {id:"sixseven", n:"Grüezi mitenand", d:"gLiTCh winkt freundlich und grüsst alle auf Schweizerdeutsch.", ic:"👋", lv:19},
  {id:"kaese", n:"Emmentaler", d:"gLiTCh legt ein Stück Emmentaler mit Löchern irgendwo auf den Bildschirm. Nach 15 Sekunden ist es weg.", ic:"🧀", lv:29},
  {id:"aura", n:"Jodel", d:"Holleri-du-dödl-di! gLiTCh jodelt, dass es von den Bergen hallt.", ic:"🎶", lv:39},
  {id:"floss", n:"Fahnenschwinger", d:"gLiTCh wirft die Schweizer Fahne hoch in die Luft und fängt sie wieder.", ic:"🚩", lv:49},
  {id:"dab", n:"Alphorn", d:"gLiTCh bläst ins Alphorn. Tief, laut und sehr schweizerisch.", ic:"📯", lv:59},
  {id:"postauto", n:"Tü-ta-too", d:"Das gelbe Postauto fährt durchs Bild und hupt sein berühmtes Dreiklang-Horn.", ic:"🚌", lv:69},
  {id:"hosenlupf", n:"Hosenlupf", d:"gLiTCh macht einen Schwinger-Wurf, und das Sägemehl fliegt.", ic:"🤼", lv:79},
  {id:"fondue", n:"FIGUGEGL", d:"Fondue isch guet und git e gueti Luune! gLiTCh tunkt Brot ins Caquelon.", ic:"🫕", lv:89},
  {id:"augustfeuer", n:"1.-August-Feuerwerk", d:"Zum Schweizer Nationalfeiertag: ein rot-weisses Feuerwerk über gLiTCh.", ic:"🎆", lv:99},
  // Meme-Emotes aus dem gLiTCh-Lab (M&I)
  {id:"m_w", n:"W", d:"gLiTCh hält ein riesiges, blinkendes W-Schild hoch. W wie «Win»!", ic:"🏆", lv:0},
  {id:"m_sixseven", n:"6 7", d:"gLiTCh macht den 6-7-Move: Hände hoch, runter, hoch, runter …", ic:"🤷", lv:9},
  {id:"m_kaese", n:"Käsiger Michael", d:"gLiTCh legt irgendwo auf den Bildschirm ein Stück Käse. Nach 15 Sekunden ist es weg.", ic:"🧀", lv:19},
  {id:"m_aura", n:"+1000 Aura", d:"Coole Brille, goldenes Leuchten, maximale Aura.", ic:"😎", lv:29},
  {id:"m_floss", n:"Floss-Tanz", d:"Hüften links, Arme rechts – der Floss, so schnell es geht.", ic:"🕺", lv:39},
  {id:"m_dab", n:"Dab", d:"Der legendäre Dab mit Konfetti-Explosion.", ic:"💪", lv:49}
];
const thumb = it => `<svg viewBox="${it.box.join(" ")}" shape-rendering="crispEdges" aria-hidden="true">${it.svg}</svg>`;

/* Zimmer-Szene */
function roomSVGPixel(items){
  const on = ROOM.filter(it=>items[it.slot] === it.id);
  const layer = s => on.filter(it=>it.slot === s).map(it=>it.svg).join("");
  const shadows = on.filter(it=>["links","rechts","deko"].includes(it.slot)).map(it=>{ const [x,y,w,h] = it.box; return `<ellipse cx="${x+w/2}" cy="${y+h-2.2}" rx="${w*.42}" ry="1.8" fill="#14062E" opacity=".35"/>`; }).join("");
  let planks = ""; for (let k=0; k<7; k++){ const y = 64 + k*5.2; planks += `<rect y="${y}" width="160" height=".5" fill="#5A361A" opacity=".8"/><rect y="${y+.5}" width="160" height=".3" fill="#C8894F" opacity=".35"/>`; for (let j=0; j<5; j++){ const x = ((k*29 + j*37) % 160); planks += `<rect x="${x}" y="${y}" width=".5" height="5.2" fill="#5A361A" opacity=".7"/>`; } }
  return `<svg viewBox="0 0 160 100" shape-rendering="crispEdges" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="rmWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#241052"/><stop offset="1" stop-color="#4B2696"/></linearGradient>
      <linearGradient id="rmFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7A4A26"/><stop offset=".35" stop-color="#9C6534"/><stop offset="1" stop-color="#6B3F1F"/></linearGradient>
      <pattern id="rmPat" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M4 2.5l1.2 1.5-1.2 1.5-1.2-1.5z" fill="#B79CFF" opacity=".12"/><rect x="0" y="0" width=".5" height=".5" fill="#fff" opacity=".06"/></pattern>
      <radialGradient id="rmGlow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#B79CFF" stop-opacity=".45"/><stop offset="1" stop-color="#B79CFF" stop-opacity="0"/></radialGradient>
      <radialGradient id="rmVig" cx=".5" cy=".45" r=".75"><stop offset=".6" stop-color="#0B0420" stop-opacity="0"/><stop offset="1" stop-color="#0B0420" stop-opacity=".6"/></radialGradient>
      <linearGradient id="rmSheen" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".09"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    </defs>
    <rect width="160" height="64" fill="url(#rmWall)"/><rect width="160" height="64" fill="url(#rmPat)"/>
    <rect y="47" width="160" height="15" fill="#1E0C46" opacity=".55"/><rect y="47" width="160" height=".8" fill="#8B5CFF" opacity=".7"/><rect y="47.8" width="160" height=".4" fill="#14062E" opacity=".6"/>
    ${Array.from({length:8},(_,k)=>`<rect x="${k*20+3}" y="50" width="14" height="9.5" fill="none" stroke="#6A3FE0" stroke-width=".4" opacity=".55"/>`).join("")}
    <rect y="61.5" width="160" height="2.5" fill="#140632"/><rect y="61.5" width="160" height=".5" fill="#7B5CD6"/>
    <rect y="64" width="160" height="36" fill="url(#rmFloor)"/>${planks}
    <path d="M40 100 L70 64 L82 64 L60 100Z" fill="url(#rmSheen)"/><path d="M100 100 L112 64 L118 64 L110 100Z" fill="url(#rmSheen)"/>
    <ellipse cx="80" cy="66" rx="56" ry="30" fill="url(#rmGlow)"/>
    ${layer("teppich")}${shadows}<g transform="translate(38 4)">${layer("wand")}</g>${layer("decke")}${layer("links")}${layer("rechts")}${layer("deko")}
    <ellipse cx="79.5" cy="89.3" rx="11" ry="2" fill="#14062E" opacity=".4"/>
    <rect width="160" height="100" fill="url(#rmVig)" pointer-events="none"/>
  </svg>`;
}
function roomSVG(items){
  const cb = ((window.GLAB_CUSTOM && window.GLAB_CUSTOM.bgs) || []).find(b=>b.id === window.GLAB_ROOMBG);
  if (cb) return roomSVGCustom(items, cb);
  return (window.GLAB_ROOMBG === "chalet" ? roomSVGChalet : roomSVGPixel)(items); }
/* Eigener Hintergrund: Pixel-Zimmer mit anderen Wand-/Bodenfarben und einer eigenen Zeichnung an der Wand */
function roomSVGCustom(items, b){
  let s = roomSVGPixel(items); const w = b.wand || [], f = b.boden || [];
  const col = c => /^#[0-9a-f]{3,8}$/i.test(String(c || "")) ? c : null;
  if (col(w[0])) s = s.replace('stop-color="#241052"', `stop-color="${w[0]}"`);
  if (col(w[1] || w[0])) s = s.replace('stop-color="#4B2696"', `stop-color="${w[1] || w[0]}"`);
  if (col(f[0])) s = s.replace('stop-color="#7A4A26"', `stop-color="${f[0]}"`);
  if (col(f[1] || f[0])) s = s.replace('stop-color="#9C6534"', `stop-color="${f[1] || f[0]}"`).replace('stop-color="#6B3F1F"', `stop-color="${f[2] || f[1] || f[0]}"`);
  const u = String(b.id).replace(/[^\w-]/g, ""); s = s.replace(/rmWall/g, "rmWall_" + u).replace(/rmFloor/g, "rmFloor_" + u);
  if (b.svg) s = s.replace('<rect width="160" height="64" fill="url(#rmPat)"/>', '<rect width="160" height="64" fill="url(#rmPat)"/>' + b.svg);
  return s;
}
function roomSVGChalet(items){
  const on = ROOM.filter(it=>items[it.slot] === it.id);
  const layer = s => on.filter(it=>it.slot === s).map(it=>it.svg).join("");
  const shadows = on.filter(it=>["links","rechts","deko"].includes(it.slot)).map(it=>{ const [x,y,w,h] = it.box; return `<ellipse cx="${x+w/2}" cy="${y+h-2.2}" rx="${w*.42}" ry="1.8" fill="#2A1608" opacity=".35"/>`; }).join("");
  /* Holzwand aus liegenden Balken */
  let logs = ""; for (let k=0; k<12; k++){ const y = 4 + k*4.6; logs += `<rect y="${y}" width="160" height="4.6" fill="${k%2 ? "#A86E3C" : "#B47A45"}"/><rect y="${y}" width="160" height=".5" fill="#D29A62" opacity=".55"/><rect y="${y+4.1}" width="160" height=".5" fill="#6E4321" opacity=".8"/>`;
    for (let j=0; j<3; j++){ const x = (k*41 + j*57) % 156; logs += `<ellipse cx="${x+2}" cy="${y+2.3}" rx="1.1" ry=".7" fill="#7A4A22" opacity=".7"/>`; } }
  let planks = ""; for (let k=0; k<7; k++){ const y = 64 + k*5.2; planks += `<rect y="${y}" width="160" height=".5" fill="#5A361A" opacity=".8"/><rect y="${y+.5}" width="160" height=".3" fill="#E0A86A" opacity=".35"/>`; for (let j=0; j<5; j++){ const x = ((k*29 + j*37) % 160); planks += `<rect x="${x}" y="${y}" width=".5" height="5.2" fill="#5A361A" opacity=".7"/>`; } }
  const hearts = Array.from({length:16},(_,k)=>{ const x = 5 + k*10; return `<path d="M${x} 50.6c-1.4-1-2.2-1.7-2.2-2.5 0-.7.6-1.1 1.1-1.1.4 0 .8.3 1.1.7.3-.4.7-.7 1.1-.7.5 0 1.1.4 1.1 1.1 0 .8-.8 1.5-2.2 2.5z" fill="#3E2410" opacity=".85"/>`; }).join("");
  return `<svg viewBox="0 0 160 100" shape-rendering="crispEdges" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="rmFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8A5530"/><stop offset=".35" stop-color="#A86E3C"/><stop offset="1" stop-color="#7A4A26"/></linearGradient>
      <radialGradient id="rmGlow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFD58A" stop-opacity=".45"/><stop offset="1" stop-color="#FFD58A" stop-opacity="0"/></radialGradient>
      <radialGradient id="rmVig" cx=".5" cy=".45" r=".75"><stop offset=".6" stop-color="#2A1608" stop-opacity="0"/><stop offset="1" stop-color="#2A1608" stop-opacity=".55"/></radialGradient>
      <linearGradient id="rmSheen" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    </defs>
    <rect width="160" height="64" fill="#A86E3C"/>${logs}
    <rect width="160" height="4" fill="#4A2A12"/><rect y="3.4" width="160" height=".6" fill="#2A1608"/>
    ${[20,80,140].map(x=>`<rect x="${x-3}" y="0" width="6" height="5" fill="#5A341A"/><rect x="${x-3}" y="4.4" width="6" height=".6" fill="#2A1608"/>`).join("")}
    <rect y="45" width="160" height="17" fill="#7A4A22"/><rect y="45" width="160" height=".8" fill="#D29A62"/><rect y="45.8" width="160" height=".5" fill="#3E2410"/>${hearts}
    ${Array.from({length:8},(_,k)=>`<rect x="${k*20+3}" y="52.5" width="14" height="7.5" fill="none" stroke="#5A341A" stroke-width=".5" opacity=".8"/>`).join("")}
    <rect y="61.5" width="160" height="2.5" fill="#4A2A12"/><rect y="61.5" width="160" height=".5" fill="#C88A4A"/>
    <rect y="64" width="160" height="36" fill="url(#rmFloor)"/>${planks}
    <path d="M40 100 L70 64 L82 64 L60 100Z" fill="url(#rmSheen)"/><path d="M100 100 L112 64 L118 64 L110 100Z" fill="url(#rmSheen)"/>
    <ellipse cx="80" cy="60" rx="60" ry="34" fill="url(#rmGlow)"/>
    ${layer("teppich")}${shadows}<g transform="translate(38 4)">${layer("wand")}</g>${layer("decke")}${layer("links")}${layer("rechts")}${layer("deko")}
    <ellipse cx="79.5" cy="89.3" rx="11" ry="2" fill="#2A1608" opacity=".4"/>
    <rect width="160" height="100" fill="url(#rmVig)" pointer-events="none"/>
  </svg>`;
}
/* Diplome: 16 Plätze in zwei Reihen oben an der Wand */
const WALL_SLOTS = [[1.6, 12.3, 7.4, 0], [11.9, 12.1, 7.3, -2], [22.0, 13.2, 6.9, 0], [31.8, 13.8, 7.1, -7], [41.8, 12.4, 7.5, 0], [52.2, 12.1, 7.2, 4], [62.2, 13.6, 7.0, -4], [72.0, 13.9, 7.0, 2], [81.9, 12.0, 6.6, -7], [91.4, 13.0, 7.4, 7]];
/* Diplome: 32 verstreute Plätze an der Chalet-Wand (16 jetzt, 16 für spätere Module) */
function diplomaPos(i){ const [x, y, w, r] = WALL_SLOTS[i % WALL_SLOTS.length]; return {left: x, top: y, w, r}; }

/* ---- Töne (Web Audio, ohne Dateien) ---- */
let AC = null;
function ac(){ if (!AC){ try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch(e){ return null; } } if (AC.state === "suspended") AC.resume(); return AC; }
const soundOn = ()=>{ try { return localStorage.getItem("promptBaukasten.sound") !== "off"; } catch(e){ return true; } };
function tone(f, t, d, type="square", g=.08, f2){
  const c = ac(); if (!c) return; const t0 = c.currentTime + t;
  const o = c.createOscillator(), v = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + d);
  v.gain.setValueAtTime(.0001, t0); v.gain.exponentialRampToValueAtTime(g, t0 + .012); v.gain.exponentialRampToValueAtTime(.0001, t0 + d);
  o.connect(v).connect(c.destination); o.start(t0); o.stop(t0 + d + .05);
}
function noise(t, d, g=.1, f=2000, type="highpass", f2){
  const c = ac(); if (!c) return; const t0 = c.currentTime + t;
  const b = c.createBuffer(1, Math.max(1, Math.floor(c.sampleRate*d)), c.sampleRate), ch = b.getChannelData(0); for (let i=0; i<ch.length; i++) ch[i] = Math.random()*2 - 1;
  const s = c.createBufferSource(); s.buffer = b; const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t0); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t0 + d);
  const v = c.createGain(); v.gain.setValueAtTime(g, t0); v.gain.exponentialRampToValueAtTime(.0001, t0 + d);
  s.connect(fl).connect(v).connect(c.destination); s.start(t0); s.stop(t0 + d);
}
function speak(text, lang="en-US", pitch=1.4, rate=1.1){ try { const u = new SpeechSynthesisUtterance(text); u.lang = lang; u.pitch = pitch; u.rate = rate; u.volume = .9; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch(e){} }
const EMO_SFX = {
  richi(){ for (let k=0; k<5; k++) tone(140 + (k%2)*30, k*.32, .22, "triangle", .05); noise(0, 1.6, .03, 500, "bandpass"); setTimeout(()=>speak("Richi, tuesch di guet hebä!", "de-CH", 1.05, 1.1), 250); tone(988, 2.1, .12, "square", .04); tone(1318, 2.25, .3, "square", .04); },
  w(){ [[392,0,.12],[523,.14,.12],[659,.28,.12],[784,.42,.5]].forEach(([f,t,d])=>{ tone(f, t, d, "sawtooth", .045); tone(f*2, t, d, "square", .02); }); tone(1046, .42, .5, "triangle", .04); noise(.42, .5, .05, 5000); setTimeout(()=>speak("Hopp Schwiiz!", "de-CH", 1.25, .95), 900); },
  sixseven(){ [523,659].forEach((f,k)=>tone(f, k*.18, .2, "triangle", .06)); setTimeout(()=>speak("Grüezi mitenand!", "de-CH", 1.3, .95), 250); },
  kaese(){ noise(0, .45, .12, 600, "bandpass", 3000); tone(900, 0, .5, "triangle", .05, 220); tone(180, .85, .14, "sine", .25, 80); tone(1046, .95, .12, "square", .05); tone(1318, 1.05, .2, "square", .05); setTimeout(()=>speak("Emmentaler!", "de-CH", 1.6, 1), 900); },
  /* Jodel: Sprünge zwischen Brust- und Kopfstimme */
  aura(){ [[392,0,.22],[784,.22,.18],[659,.4,.18],[523,.58,.22],[784,.8,.18],[988,.98,.3],[784,1.28,.2],[659,1.48,.2],[523,1.68,.5]].forEach(([f,t,d])=>{ tone(f, t, d, "triangle", .07); tone(f*1.005, t, d, "sine", .04); }); },
  floss(){ noise(0, .5, .05, 3000, "bandpass", 800); for (let k=0; k<4; k++) tone(330 + k*110, .6 + k*.12, .14, "square", .04); tone(784, 1.6, .4, "triangle", .05); },
  /* Alphorn: tiefe Naturtöne */
  /* Postauto-Dreiklang cis – e – a */
  postauto(){ [[554,.9,.35],[330,1.3,.35],[440,1.7,.6]].forEach(([f,t,d])=>{ tone(f, t, d, "sawtooth", .045); tone(f*2, t, d, "square", .015); }); noise(0, 3, .02, 300, "lowpass"); },
  hosenlupf(){ tone(120, .5, .25, "sine", .3, 50); noise(.5, .5, .12, 1200, "lowpass"); tone(523, .9, .15, "square", .04); tone(784, 1.05, .3, "square", .04); },
  fondue(){ noise(0, 1.2, .03, 800, "bandpass"); [392,440,494,523].forEach((f,k)=>tone(f, .3 + k*.2, .18, "triangle", .05)); setTimeout(()=>speak("Fondue isch guet!", "de-CH", 1.3, .95), 1100); },
  augustfeuer(){ for (let k=0; k<6; k++){ const t = k*.45; tone(300 + k*80, t, .35, "sine", .03, 1200 + k*100); noise(t + .35, .4, .12, 900, "lowpass"); } },
  dab(){ [[98,0,.9],[147,.9,.7],[196,1.6,.6],[247,2.2,.5],[196,2.7,1.2]].forEach(([f,t,d])=>{ tone(f, t, d, "sawtooth", .03); tone(f, t, d, "sine", .12); tone(f*2, t, d, "sine", .03); }); }
};
function emoSound(id){ if (!soundOn()) return; try { (EMO_SFX[id] || (()=>{}))(); } catch(e){} }
const CH_FLAG = (s) => `<svg viewBox="0 0 32 32" width="${s}" height="${s}" aria-hidden="true"><rect width="32" height="32" rx="3" fill="#D52B1E"/><path d="M13 6h6v7h7v6h-7v7h-6v-7H6v-6h7z" fill="#fff"/></svg>`;
function propEl(html, css){ const d = document.createElement("div"); d.setAttribute("aria-hidden", "true"); d.innerHTML = html; d.style.cssText = `position:fixed; z-index:91; pointer-events:none; ${css}`; document.body.appendChild(d); return d; }
/* Emotes abspielen (Web Animations, damit es neben gLiTChs eigenen Animationen läuft) */
function burst(x, y, colors, n, spread, chars){
  for (let i=0; i<n; i++){
    const p = document.createElement("span");
    const c = colors[i % colors.length];
    p.textContent = chars ? chars[i % chars.length] : "";
    p.style.cssText = `position:fixed; left:${x}px; top:${y}px; z-index:90; pointer-events:none; ${chars ? `font-size:${16+Math.random()*10}px; color:${c}` : `width:6px; height:6px; background:${c}; box-shadow:0 0 6px ${c}`}`;
    document.body.appendChild(p);
    const a = Math.random()*Math.PI*2, d = spread*(.5+Math.random()*.6);
    p.animate([{transform:"translate(-50%,-50%) scale(.4)", opacity:1},{transform:`translate(calc(-50% + ${Math.cos(a)*d}px), calc(-50% + ${Math.sin(a)*d - (chars ? 30 : 0)}px)) scale(1)`, opacity:0}], {duration:900+Math.random()*700, easing:"cubic-bezier(.2,.8,.3,1)"}).onfinish = ()=>p.remove();
  }
}
const CHEESE = PX(0,0,["......YY....","....YYYYYY..","..YYYYYYYYYY","YYYYOYYYYOYY","YYYYYYYYYYYY","YYOYYYYYOYYY","YYYYYYYOYYYY","DDDDDDDDDDDD"],{Y:"#FFC21A",O:"#E3A300",D:"#C98A00"});
function swapFace(el, html, ms){
  const t = el.querySelector(":scope > span") || el; const old = t.innerHTML; t.innerHTML = html;
  setTimeout(()=>{ if (t.innerHTML === html) t.innerHTML = old; }, ms);
}
function textPop(x, y, text, color, size=26, dy=-60, ms=1200){
  const p = document.createElement("span"); p.textContent = text;
  p.style.cssText = `position:fixed; left:${x}px; top:${y}px; z-index:90; pointer-events:none; font:900 ${size}px/1 "Bricolage Grotesque", system-ui, sans-serif; color:${color}; -webkit-text-stroke:1.5px #14062E; text-shadow:2px 2px 0 #14062E; white-space:nowrap`;
  document.body.appendChild(p);
  p.animate([{transform:"translate(-50%,0) scale(.4)", opacity:0},{transform:"translate(-50%,-10px) scale(1.15)", opacity:1, offset:.2},{transform:`translate(-50%,${dy}px) scale(1)`, opacity:0}], {duration:ms, easing:"ease-out"}).onfinish = ()=>p.remove();
}
/* Käse auf eine sichtbare Fläche der Oberfläche legen */
function dropCheese(from){
  if (document.querySelectorAll(".glab-cheese").length >= 4) return;
  const sel = ".pt-card, .pt-mod, .pt-btn, .pt-room, .panel, .step, .btn, .gchip, .stepper, .tabs, .lab-title, .copy, .nav-b";
  const vh = innerHeight, vw = innerWidth;
  const cands = Array.from(document.querySelectorAll(sel)).filter(e=>{ if (e.closest(".wd-ov, .pt-ov")) return false; const r = e.getBoundingClientRect(); return r.width > 60 && r.top > 40 && r.top < vh - 40 && r.left >= 0 && r.right <= vw; });
  const tgt = cands.length ? cands[Math.floor(Math.random()*cands.length)] : document.body;
  const tr = tgt.getBoundingClientRect(), W = 36, H = 24;
  const x = tr.left + 8 + Math.random()*Math.max(0, tr.width - W - 16), y = (cands.length ? tr.top : vh/2) - H + 3;
  const c = document.createElement("div"); c.className = "glab-cheese"; c.setAttribute("aria-hidden", "true");
  c.innerHTML = `<svg viewBox="0 0 12 8" width="${W}" height="${H}" shape-rendering="crispEdges">${CHEESE}</svg>`;
  c.style.cssText = `position:absolute; left:${x + scrollX}px; top:${y + scrollY}px; z-index:80; pointer-events:none; filter:drop-shadow(0 2px 0 rgba(20,6,46,.45))`;
  document.body.appendChild(c);
  const fr = from.getBoundingClientRect(), sx = fr.left + fr.width/2 - W/2 - x, sy = fr.top + fr.height/3 - y;
  c.animate([{transform:`translate(${sx}px,${sy}px) scale(.3) rotate(-200deg)`},{transform:`translate(${sx*.5}px,${Math.min(sy, 0)*.5 - 90}px) scale(1.2) rotate(-90deg)`, offset:.5},{transform:"translate(0,0) scale(1) rotate(0)", offset:.85},{transform:"translate(0,-6px) scale(1.05,.9)", offset:.92},{transform:"none"}], {duration:900, easing:"ease-in-out"});
  setTimeout(()=>{ const r = c.getBoundingClientRect(); textPop(r.left + W/2, r.top - 4, "Käse!", "#FFC21A", 16, -30, 1000); }, 850);
  setTimeout(()=>{ c.animate([{opacity:1, transform:"none"},{opacity:0, transform:"scale(.4) translateY(-8px)"}], {duration:600}).onfinish = ()=>c.remove(); }, 15000);
}
const EMO_SFX_MEME = {
  w(){ [[392,0,.12],[523,.14,.12],[659,.28,.12],[784,.42,.5]].forEach(([f,t,d])=>{ tone(f, t, d, "sawtooth", .045); tone(f*2, t, d, "square", .02); }); tone(1046, .42, .5, "triangle", .04); noise(.42, .5, .05, 5000); setTimeout(()=>speak("W!", "en-US", 1.2, .9), 950); },
  sixseven(){ speak("six seven", "en-US", 1.5, 1); for (let k=0; k<7; k++){ const six = k % 2 === 0; tone(six ? 392 : 523, .2 + k*.62, .2, "square", .06, six ? 330 : 587); } },
  kaese(){ noise(0, .45, .12, 600, "bandpass", 3000); tone(900, 0, .5, "triangle", .05, 220); tone(180, .85, .14, "sine", .25, 80); tone(1046, .95, .12, "square", .05); tone(1318, 1.05, .2, "square", .05); setTimeout(()=>speak("Käse!", "de-DE", 1.7, 1), 900); },
  aura(){ [523,659,784,1046,1318,1568].forEach((f,k)=>tone(f, k*.08, .5, "sine", .07)); [261,329,392].forEach(f=>tone(f, .1, 2.2, "triangle", .035)); noise(.05, 1.6, .02, 6000); },
  floss(){ for (let i=0; i<8; i++){ const t = i*.375; tone(150, t, .16, "sine", .35, 45); noise(t + .19, .05, .08, 7000); tone([110,110,147,131][i%4], t + .19, .14, "square", .04); } },
  dab(){ [[0,.17],[.22,.17],[.44,.6]].forEach(([t,d])=>{ tone(466, t, d, "sawtooth", .05); tone(470, t, d, "sawtooth", .05); tone(233, t, d, "sawtooth", .04); }); noise(.3, .3, .1, 1500); }
};
function emoSoundMeme(id){ if (!soundOn()) return; try { (EMO_SFX_MEME[id] || (()=>{}))(); } catch(e){} }
function playEmoteMeme(el, id){
  if (!el || el.dataset.emo) return;
  const G = window.GLAB && GLAB.gsvg ? GLAB.gsvg : null;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.dataset.emo = "1"; emoSoundMeme(id); const r = el.getBoundingClientRect(), cx = r.left + r.width/2, cy = r.top + r.height/2;
  let ms = 1500, anim = null;
  if (id === "w"){
    ms = 3000; if (G) swapFace(el, G("happy", {flex:true}), ms);
    const s = document.createElement("div"); s.setAttribute("aria-hidden", "true"); s.textContent = "W"; const sz = Math.max(54, Math.min(110, r.width*.75));
    s.style.cssText = `position:fixed; left:${cx}px; top:${r.top - sz*.85}px; z-index:91; pointer-events:none; width:${sz*1.15}px; height:${sz}px; display:grid; place-items:center; font:900 ${sz*.8}px/1 "Press Start 2P", "Courier New", monospace; color:#14062E; background:#FFC21A; border:${Math.round(sz/18)}px solid #14062E; border-radius:${sz/8}px; box-shadow:-5px 5px 0 #00E5FF, 5px -5px 0 #FF2BD6, 0 0 24px rgba(255,194,26,.7); transform:translate(-50%,0)`;
    document.body.appendChild(s);
    s.animate([{transform:"translate(-50%,40%) scale(.2) rotate(-20deg)", opacity:0},{transform:"translate(-50%,-6%) scale(1.15) rotate(6deg)", opacity:1, offset:.14},{transform:"translate(-50%,0) scale(1) rotate(-3deg)", offset:.25},{transform:"translate(-50%,-4%) scale(1.05) rotate(3deg)", offset:.5},{transform:"translate(-50%,0) scale(1) rotate(-3deg)", offset:.75},{transform:"translate(-50%,-30%) scale(.6)", opacity:0}], {duration:ms, easing:"ease-in-out"}).onfinish = ()=>s.remove();
    if (!reduce) s.animate([{background:"#FFC21A"},{background:"#3CFF7A"},{background:"#00E5FF"},{background:"#FF2BD6"},{background:"#FFC21A"}], {duration:600, iterations:5, delay:400});
    if (!reduce) anim = el.animate([{transform:"none"},{transform:"translateY(-6%)"},{transform:"none"}], {duration:500, iterations:6});
    setTimeout(()=>{ burst(cx, r.top, ["#FFC21A","#FF2BD6","#00E5FF","#3CFF7A"], 30, 110); textPop(cx, r.top - sz*.6, "WIN!", "#3CFF7A", 22, -50, 1300); }, 450);
  } else if (id === "sixseven"){
    ms = 4600; if (G) swapFace(el, G("happy", {six7:true}), ms);
    for (let k=0; k<7; k++) setTimeout(()=>{ const six = k % 2 === 0; textPop(cx + (six ? -1 : 1)*r.width*.45, cy - r.height*.1, six ? "6" : "7", six ? "#FF2BD6" : "#00E5FF", 30, -50, 900); }, 200 + k*620);
    if (!reduce) anim = el.animate([{transform:"none"},{transform:"translateY(-4%)"},{transform:"none"}], {duration:620, iterations:7});
  } else if (id === "kaese"){
    ms = 1300; if (G) swapFace(el, G("wink", {flex:true}), ms);
    if (!reduce) anim = el.animate([{transform:"none"},{transform:"rotate(-12deg) scale(1.1)", offset:.3},{transform:"rotate(8deg)", offset:.6},{transform:"none"}], {duration:ms});
    setTimeout(()=>dropCheese(el), 250);
  } else if (id === "aura"){
    ms = 2800; if (G) swapFace(el, G("cool", {outfit:{augen:"brille"}}), ms);
    if (!reduce) anim = el.animate([{filter:"none", transform:"none"},{filter:"drop-shadow(0 0 10px #FFC21A) drop-shadow(0 0 22px #FFE680)", transform:"scale(1.12)", offset:.25},{filter:"drop-shadow(0 0 16px #FFC21A) drop-shadow(0 0 30px #FF7A00)", transform:"scale(1.08)", offset:.7},{filter:"none", transform:"none"}], {duration:ms});
    setTimeout(()=>textPop(cx, r.top, "+1000 AURA", "#FFE680", 24, -70, 1800), 300);
    burst(cx, cy, ["#FFC21A","#FFE680","#FFFFFF"], 16, 70);
  } else if (id === "floss"){
    ms = 3000; if (G) swapFace(el, G("happy", {flex:true}), ms);
    if (!reduce) anim = el.animate([{transform:"none"},{transform:"translateX(-10%) skewX(12deg)"},{transform:"translateX(10%) skewX(-12deg)"},{transform:"none"}], {duration:375, iterations:8});
    setTimeout(()=>textPop(cx, r.top, "FLOSS!", "#3CFF7A", 22, -60, 1400), 200);
  } else {
    ms = 2200; if (G) swapFace(el, G("cool", {flex:true, outfit:{augen:"brille"}}), ms);
    if (!reduce) anim = el.animate([{transform:"none"},{transform:"rotate(-28deg) translateY(-6%) scale(1.1)", offset:.15},{transform:"rotate(-28deg) translateY(-6%) scale(1.1)", offset:.8},{transform:"none"}], {duration:ms, easing:"cubic-bezier(.3,1.6,.5,1)"});
    setTimeout(()=>{ textPop(cx, r.top, "DAB!", "#FF2BD6", 30, -60, 1500); burst(cx, cy, ["#FFC21A","#FF2BD6","#00E5FF","#3CFF7A"], 26, 90); }, 280);
  }
  setTimeout(()=>{ delete el.dataset.emo; }, ms + 50);
}
/* Emote aus einem hochgeladenen Modul: Emoji-Effekt + Text + Bewegung */
/* Prestige: Beschwörungs-Emote. Ein Portal öffnet sich, ein Gegenstand erscheint und macht etwas mit gLiTCh. */
function playSummon(el, e){
  if (!el || el.dataset.emo) return; el.dataset.emo = "1";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const r = el.getBoundingClientRect(), cx = r.left + r.width/2, cy = r.top + r.height/2, W = r.width;
  const cols = e.farben && e.farben.length ? e.farben : ["#FFC21A","#FF2BD6","#00E5FF"];
  const G = window.GLAB && GLAB.gsvg ? GLAB.gsvg : null, sz = Math.max(34, Math.min(80, W*.55));
  let ms = 3200;
  const snd = fs => { try { if (soundOn() && typeof tone === "function") fs.forEach((f,k)=>tone(f, k*.1, .14, "square", .03)); } catch(err){} };
  const portal = (x, y, s=1.2, life=1400) => { const p = propEl(`<span class="sm-portal" style="width:${sz*s}px;height:${sz*s*.38}px;--pc:${cols[0]};--pc2:${cols[1] || cols[0]}"></span>`, `left:${x}px; top:${y}px`);
    p.animate([{transform:"translate(-50%,-50%) scale(0)", opacity:0},{transform:"translate(-50%,-50%) scale(1)", opacity:1, offset:.2},{transform:"translate(-50%,-50%) scale(1)", opacity:1, offset:.8},{transform:"translate(-50%,-50%) scale(0)", opacity:0}], {duration:life, easing:"ease-out"}).onfinish = ()=>p.remove(); };
  const item = (x, y, s=1) => propEl(`<span style="font-size:${sz*s}px;line-height:1;display:block">${e.ic}</span>`, `left:${x}px; top:${y}px; transform:translate(-50%,-50%) scale(0)`);
  const fin = (p, a) => { a.onfinish = () => p.remove(); };
  const k = e.sum;
  if (k === "ride" || k === "dragon" || k === "beam" || k === "crown") ms = 3600;
  if (k === "storm" || k === "ultra" || k === "vortex") ms = 3800;
  if (G) swapFace(el, G(e.mood || "happy", {flex:true}), ms);
  if (e.text) setTimeout(()=>textPop(cx, r.top, e.text, cols[0], 24, -55, 1600), 900);
  if (reduce){ burst(cx, cy, cols, 14, 80, [e.ic]); setTimeout(()=>{ delete el.dataset.emo; }, 1500); return; }
  if (k === "smash"){
    const hx = cx + W*.62, hy = r.top; portal(hx, hy - sz*.4, 1, 1200); const h = item(hx, hy);
    const up = "translate(-50%,-50%) scale(1) rotate(-55deg)", dn = `translate(-50%,calc(-50% + ${W*.38}px)) scale(1) rotate(25deg)`;
    fin(h, h.animate([{transform:"translate(-50%,-50%) scale(0)"},{transform:up, offset:.2},{transform:dn, offset:.32},{transform:up, offset:.45},{transform:dn, offset:.57},{transform:up, offset:.7},{transform:dn, offset:.82},{transform:"translate(-50%,-50%) scale(0)"}], {duration:2800, easing:"ease-in-out"}));
    [.32,.57,.82].forEach(o=>setTimeout(()=>{ burst(hx - W*.1, hy + W*.38 + sz*.3, cols, 16, 60); snd([180,120]); el.animate([{transform:"none"},{transform:"scale(1.08,.9)"},{transform:"none"}], {duration:220}); }, 2800*o));
  } else if (k === "ride"){
    const m = item(cx, cy + W*.42), L = innerWidth;
    fin(m, m.animate([{transform:`translate(calc(-50% - ${L}px),-50%) scale(1) rotate(-30deg)`},{transform:"translate(-50%,-50%) scale(1)", offset:.22},{transform:`translate(calc(-50% + ${W*.6}px), calc(-50% - ${W*.7}px)) scale(1) rotate(15deg)`, offset:.48},{transform:`translate(calc(-50% - ${W*.6}px), calc(-50% - ${W*.7}px)) scale(1) rotate(-15deg)`, offset:.7},{transform:"translate(-50%,-50%) scale(1)", offset:.86},{transform:`translate(calc(-50% + ${L}px),-50%) scale(1) rotate(30deg)`}], {duration:ms, easing:"ease-in-out"}));
    el.animate([{transform:"none", offset:0},{transform:"none", offset:.22},{transform:`translate(${W*.6}px, ${-W*.7}px) rotate(8deg)`, offset:.48},{transform:`translate(${-W*.6}px, ${-W*.7}px) rotate(-8deg)`, offset:.7},{transform:"none", offset:.86},{transform:"none"}], {duration:ms, easing:"ease-in-out"});
    for (let i=0; i<7; i++) setTimeout(()=>burst(cx + (Math.random()-.5)*W*2.4, r.top - Math.random()*W*.7, ["#fff", cols[0]], 4, 30), 900 + i*260);
    snd([523,784,1046]);
  } else if (k === "chest"){
    const bx = cx + W*.68, by = cy + W*.2; portal(bx, r.top - sz*.5, 1.1, 1100); const b = item(bx, by);
    fin(b, b.animate([{transform:`translate(-50%, calc(-50% - ${W*1.2}px)) scale(.3)`},{transform:"translate(-50%,-50%) scale(1.1,.85)", offset:.25},{transform:"translate(-50%,-62%) scale(.95,1.05)", offset:.33},{transform:"translate(-50%,-50%) scale(1)", offset:.4},{transform:"translate(-50%,-50%) scale(1)", offset:.85},{transform:"translate(-50%,-50%) scale(0)"}], {duration:3000}));
    setTimeout(()=>{ snd([523,659,784,1046]); el.animate([{transform:"none"},{transform:"translateY(-22%)"},{transform:"none"}], {duration:420, iterations:3});
      for (let i=0; i<24; i++){ const c = propEl(`<span style="font-size:${18+Math.random()*12}px">🪙</span>`, `left:${cx + (Math.random()-.5)*W*3}px; top:${r.top - W}px`); c.animate([{transform:"translateY(0) rotate(0)", opacity:1},{transform:`translateY(${W*1.8 + Math.random()*W}px) rotate(${Math.random()*540}deg)`, opacity:0}], {duration:1200 + Math.random()*800, delay:Math.random()*700, easing:"ease-in", fill:"backwards"}).onfinish = ()=>c.remove(); } }, 800);
  } else if (k === "wand"){
    const wx = cx + W*.58, wy = cy - W*.1; portal(wx, wy + sz*.55, .9, 1100); const w = item(wx, wy);
    fin(w, w.animate([{transform:"translate(-50%,-50%) scale(0) rotate(-40deg)"},{transform:"translate(-50%,-50%) scale(1) rotate(-20deg)", offset:.2},{transform:"translate(-50%,-50%) scale(1) rotate(25deg)", offset:.35},{transform:"translate(-50%,-50%) scale(1) rotate(-25deg)", offset:.5},{transform:"translate(-50%,-50%) scale(1) rotate(25deg)", offset:.65},{transform:"translate(-50%,-50%) scale(1) rotate(-10deg)", offset:.85},{transform:"translate(-50%,-50%) scale(0)"}], {duration:3000}));
    setTimeout(()=>{ snd([784,988,1175,1568]); el.animate([{transform:"rotate(0)"},{transform:"rotate(360deg)"}], {duration:900, easing:"ease-in-out"});
      for (let i=0; i<26; i++){ const s = propEl(`<span style="font-size:16px;color:${cols[i % cols.length]};text-shadow:0 0 6px ${cols[i % cols.length]}">✦</span>`, `left:${cx}px; top:${cy}px`); const an = i*.5, rad = W*(.35 + i*.025);
        s.animate([{transform:`translate(-50%,-50%) translate(${Math.cos(an)*W*.2}px,${Math.sin(an)*W*.2}px) scale(.3)`, opacity:0},{transform:`translate(-50%,-50%) translate(${Math.cos(an+2)*rad}px,${Math.sin(an+2)*rad}px) scale(1)`, opacity:1, offset:.5},{transform:`translate(-50%,-50%) translate(${Math.cos(an+4)*rad*1.4}px,${Math.sin(an+4)*rad*1.4 - W*.4}px) scale(.4)`, opacity:0}], {duration:1400, delay:i*40, fill:"backwards"}).onfinish = ()=>s.remove(); } }, 700);
  } else if (k === "jump"){
    const lx = cx - W*1.15, rx = cx + W*1.15, y = cy + W*.3; portal(lx, y, 1.1, 2300); setTimeout(()=>portal(rx, y, 1.1, 1500), 1000); const d = item(lx, y);
    const fr = []; for (let i=0; i<=12; i++){ const t = i/12; fr.push({transform:`translate(calc(-50% + ${(rx-lx)*t}px), calc(-50% - ${Math.sin(t*Math.PI)*W*1.35}px)) rotate(${(-40 + 80*t).toFixed(1)}deg) scale(-1,1)`}); }
    fr.push({transform:`translate(calc(-50% + ${rx-lx}px), -50%) scale(0)`});
    fin(d, d.animate(fr, {duration:1900, delay:450, easing:"ease-in-out", fill:"backwards"}));
    setTimeout(()=>{ el.animate([{transform:"none"},{transform:"scale(1.12,.72) translateY(14%)", offset:.3},{transform:"scale(1.12,.72) translateY(14%)", offset:.7},{transform:"none"}], {duration:900}); snd([392,523]); }, 950);
    [450, 2250].forEach((t, i)=>setTimeout(()=>burst(i ? rx : lx, y, ["#7FB2FF","#BFE3FF","#fff"], 18, 70, ["💧"]), t));
  } else if (k === "dragon"){
    portal(cx + W*.95, cy, 1, 1200); const d = item(cx + W*.95, cy);
    const fr = [{offset:0, transform:"translate(-50%,-50%) scale(0)"}]; for (let i=0; i<=24; i++){ const t = i/24, an = t*Math.PI*4; fr.push({offset:.05 + t*.65, transform:`translate(calc(-50% + ${(Math.cos(an)-1)*W*.95}px), calc(-50% + ${Math.sin(an)*W*.45}px)) scale(${(.85 + .2*Math.sin(an)).toFixed(2)})`}); }
    fr.push({offset:.95, transform:"translate(-50%,-50%) scale(1)"}); fr.push({offset:1, transform:"translate(-50%,-50%) scale(0)"});
    fin(d, d.animate(fr, {duration:ms}));
    setTimeout(()=>{ snd([110,90,70]); el.animate([{transform:"translateX(0)"},{transform:"translateX(-4%)"},{transform:"translateX(4%)"},{transform:"translateX(0)"}], {duration:160, iterations:5});
      for (let i=0; i<18; i++){ const f = propEl(`<span style="font-size:${18+Math.random()*14}px">🔥</span>`, `left:${cx + W*.95}px; top:${cy - W*.1}px`); f.animate([{transform:"translate(-50%,-50%) scale(.3)", opacity:1},{transform:`translate(calc(-50% + ${W*(.4 + Math.random()*1.2)}px), calc(-50% - ${W*(.5 + Math.random()*1.1)}px)) scale(1.2)`, opacity:0}], {duration:700 + Math.random()*500, delay:i*40, easing:"ease-out", fill:"backwards"}).onfinish = ()=>f.remove(); } }, ms*.72);
  } else if (k === "portal"){
    ms = 3000; const ox = -W*1.1, oy = -W*.9; portal(cx, r.bottom - W*.08, 1.7, 1500); setTimeout(()=>portal(cx + ox, cy + oy + W*.25, 1.5, 1500), 1050);
    el.animate([{transform:"none", opacity:1, offset:0},{transform:"translateY(10%) scale(.9,1.1)", offset:.15},{transform:"translateY(40%) scale(.1,.1)", opacity:0, offset:.35},{transform:`translate(${ox}px, ${oy}px) scale(.1)`, opacity:0, offset:.4},{transform:`translate(${ox}px, ${oy}px) scale(1.1)`, opacity:1, offset:.55},{transform:`translate(${ox*.5}px, ${oy*1.2}px) rotate(-180deg)`, offset:.72},{transform:"translateY(-6%) rotate(-360deg)", offset:.9},{transform:"none", opacity:1}], {duration:ms, easing:"ease-in-out"});
    setTimeout(()=>{ snd([880,440,1320]); burst(cx, r.bottom, cols, 18, 70, [e.ic]); }, 1000); setTimeout(()=>burst(cx + ox, cy + oy, cols, 18, 70), 1600);
  } else if (k === "shield"){
    ms = 3000; portal(cx, r.top - sz*.3, 1, 1000);
    for (let j=0; j<3; j++){ const g = item(cx, cy, .6); const fr = [{offset:0, transform:`translate(-50%, calc(-50% - ${W*.9}px)) scale(0)`}];
      for (let i=0; i<=20; i++){ const t = i/20, an = t*Math.PI*4 + j*2.094; fr.push({offset:.1 + t*.8, transform:`translate(calc(-50% + ${Math.cos(an)*W*.8}px), calc(-50% + ${Math.sin(an)*W*.55}px)) scale(1)`}); }
      fr.push({offset:1, transform:"translate(-50%,-50%) scale(0)"}); fin(g, g.animate(fr, {duration:ms})); }
    el.animate([{filter:"none"},{filter:"drop-shadow(0 0 10px #7FE3FF) drop-shadow(0 0 20px #BFF4FF)", offset:.2},{filter:"drop-shadow(0 0 14px #fff) drop-shadow(0 0 24px #7FE3FF)", offset:.8},{filter:"none"}], {duration:ms});
    snd([1046,1318,1568]); setTimeout(()=>burst(cx, cy, cols, 24, 100), ms - 300);
  } else if (k === "beam"){
    const uy = r.top - W*.85, L = innerWidth; const u = item(cx, uy);
    fin(u, u.animate([{transform:`translate(calc(-50% - ${L*.6}px), calc(-50% - ${W}px)) scale(1) rotate(-15deg)`},{transform:"translate(-50%,-50%) scale(1)", offset:.2},{transform:"translate(-50%,-56%) scale(1) rotate(4deg)", offset:.5},{transform:"translate(-50%,-50%) scale(1) rotate(-4deg)", offset:.78},{transform:`translate(calc(-50% + ${L*.6}px), calc(-50% - ${W}px)) scale(1) rotate(15deg)`}], {duration:ms, easing:"ease-in-out"}));
    const bm = propEl(`<span style="display:block;width:${W*1.1}px;height:${(cy - uy) + W*.55}px;background:linear-gradient(180deg, ${cols[1]}cc, ${(cols[2] || cols[0])}22);clip-path:polygon(40% 0,60% 0,100% 100%,0 100%)"></span>`, `left:${cx}px; top:${uy + sz*.3}px; transform-origin:top`);
    bm.animate([{transform:"translate(-50%,0) scaleY(0)", opacity:0, offset:0},{transform:"translate(-50%,0) scaleY(0)", opacity:0, offset:.22},{transform:"translate(-50%,0) scaleY(1)", opacity:.9, offset:.3},{transform:"translate(-50%,0) scaleY(1)", opacity:.9, offset:.72},{transform:"translate(-50%,0) scaleY(0)", opacity:0, offset:.8},{transform:"translate(-50%,0) scaleY(0)", opacity:0}], {duration:ms}).onfinish = ()=>bm.remove();
    el.animate([{transform:"none", offset:0},{transform:"none", offset:.3},{transform:`translateY(${-W*.55}px) rotate(10deg)`, offset:.5},{transform:`translateY(${-W*.62}px) rotate(-10deg)`, offset:.62},{transform:"none", offset:.76},{transform:"none"}], {duration:ms, easing:"ease-in-out"});
    setTimeout(()=>snd([660,880,660,880]), 900);
  } else if (k === "crown"){
    const hy = r.top + W*.04; portal(cx, r.top - W*.8, 1.3, 1500); const c = item(cx, hy);
    fin(c, c.animate([{transform:`translate(-50%, calc(-50% - ${W*.8}px)) scale(0) rotate(-20deg)`},{transform:`translate(-50%, calc(-50% - ${W*.8}px)) scale(1.2) rotate(10deg)`, offset:.15},{transform:"translate(-50%,-50%) scale(.9)", offset:.35},{transform:"translate(-50%,-62%) scale(.9)", offset:.5},{transform:"translate(-50%,-50%) scale(.9)", offset:.65},{transform:"translate(-50%,-62%) scale(.9)", offset:.8},{transform:"translate(-50%,-50%) scale(0)"}], {duration:ms}));
    setTimeout(()=>{ snd([523,659,784,1046,1318]); }, 1250);
    [1300, 1700, 2100, 2500].forEach((t, i)=>setTimeout(()=>burst(cx + (i % 2 ? 1 : -1)*W*(.6 + i*.15), r.top - W*(.3 + i*.1), cols, 26, 90), t));
  } else if (k === "zap" || k === "storm" || k === "ultra"){
    /* Ultra-Prestige: Blitze schlagen ein (zap: 3 Blitze, storm: Gewitterwolke, ultra: Regenbogen-Blitze + Krone) */
    ms = k === "zap" ? 2400 : 3800;
    const bw = Math.max(22, W*.4);
    const boltSVG = (h, c) => { const p = [[bw/2, 0]]; for (let i=1; i<=7; i++) p.push([i === 7 ? bw/2 : bw/2 + (i % 2 ? -1 : 1)*bw*(.15 + Math.random()*.3), h*i/7]);
      const d = "M" + p.map(q=>q[0].toFixed(1) + " " + q[1].toFixed(1)).join("L");
      return `<svg width="${bw}" height="${h}" viewBox="0 0 ${bw} ${h}" style="display:block;overflow:visible"><path d="${d}" stroke="${c}" stroke-width="9" opacity=".3" fill="none" stroke-linejoin="round"/><path d="${d}" stroke="${c}" stroke-width="3.6" fill="none" stroke-linejoin="round"/><path d="${d}" stroke="#fff" stroke-width="1.3" fill="none" stroke-linejoin="round"/></svg>`; };
    const flash = c => { const f = propEl("", `left:0; top:0; width:100vw; height:100vh; background:${c}`); fin(f, f.animate([{opacity:0},{opacity:.3, offset:.12},{opacity:0, offset:.4},{opacity:.18, offset:.55},{opacity:0}], {duration:380})); };
    const strike = (x, yTop, yEnd, c, t) => setTimeout(()=>{ const b = propEl(boltSVG(Math.max(30, yEnd - yTop), c), `left:${x}px; top:${yTop}px; transform:translateX(-50%)`);
      fin(b, b.animate([{opacity:0},{opacity:1, offset:.06},{opacity:.15, offset:.2},{opacity:1, offset:.32},{opacity:0}], {duration:460})); flash(c); burst(x, yEnd, cols, 10, 60); snd([110, 70, 55]); }, t);
    const top = Math.max(0, r.top - W*1.3), ground = r.bottom - W*.08;
    if (k === "zap"){
      strike(cx - W*.75, top, ground, cols[0], 250); strike(cx + W*.8, top, ground, cols[2] || cols[0], 800); strike(cx, top, r.top + W*.1, cols[0], 1400);
      setTimeout(()=>{ el.animate([{transform:"none", filter:"none"},{transform:"translate(-4px,0)", filter:`brightness(2) drop-shadow(0 0 12px ${cols[0]})`},{transform:"translate(4px,-3px)"},{transform:"translate(-3px,1px)", filter:`brightness(1.6) drop-shadow(0 0 8px ${cols[0]})`},{transform:"translate(2px,0)"},{transform:"none", filter:"none"}], {duration:700}); burst(cx, r.top, cols, 22, 90, ["⚡"]); }, 1450);
    } else {
      const cy0 = top + W*.25; portal(cx, cy0, 1.4, 1200); const cl = k === "ultra" ? propEl(`<span style="font-size:${sz*1.25}px;line-height:1;display:block">⛈️</span>`, `left:${cx}px; top:${cy0}px; transform:translate(-50%,-50%) scale(0)`) : item(cx, cy0, 1.25);
      fin(cl, cl.animate([{transform:"translate(-50%,-50%) scale(0)"},{transform:"translate(-50%,-50%) scale(1.15)", offset:.12},{transform:"translate(calc(-50% - 6px),-50%) scale(1)", offset:.4},{transform:"translate(calc(-50% + 6px),-50%) scale(1)", offset:.7},{transform:"translate(-50%,-50%) scale(0)"}], {duration:ms}));
      const N = k === "ultra" ? 7 : 5;
      for (let i=0; i<N; i++){ const x = cx + (i % 2 ? 1 : -1)*W*(.35 + (i*.37 % 1.1)); strike(x, cy0 + W*.25, ground, k === "ultra" ? cols[i % cols.length] : cols[i % 2 ? 1 : 0], 500 + i*330); }
      for (let i=0; i<26; i++) setTimeout(()=>{ const d = propEl(`<span style="display:block;width:2px;height:${W*.18}px;background:${cols[0]};opacity:.7;border-radius:2px"></span>`, `left:${cx + (Math.random() - .5)*W*1.9}px; top:${cy0 + W*.25}px`);
        fin(d, d.animate([{transform:"translateY(0)", opacity:.8},{transform:`translateY(${ground - cy0}px)`, opacity:.2}], {duration:700, easing:"ease-in"})); }, 400 + i*90);
      if (k === "ultra"){ setTimeout(()=>{ const c = propEl(`<span style="font-size:${sz*.8}px;line-height:1;display:block">👑</span>`, `left:${cx}px; top:${r.top + W*.02}px; transform:translate(-50%,-50%)`);
          fin(c, c.animate([{transform:`translate(-50%, calc(-50% - ${W}px)) scale(0) rotate(-30deg)`},{transform:"translate(-50%,-50%) scale(1.2) rotate(8deg)", offset:.3},{transform:"translate(-50%,-50%) scale(1)", offset:.45},{transform:"translate(-50%,-50%) scale(1)", offset:.9},{transform:"translate(-50%,-50%) scale(0)"}], {duration:1700}));
          snd([523,659,784,1046,1318,1568]); [0, 300, 600].forEach(t=>setTimeout(()=>burst(cx + (Math.random() - .5)*W*1.4, r.top - W*.2, cols, 26, 100, ["⚡","✨"]), t)); }, 2300); }
    }
  } else if (k === "laser"){
    /* Laser aus den Augen, die quer durchs Bild schwenken */
    ms = 2800; const ey = r.top + r.height*.42, L = Math.hypot(innerWidth, innerHeight);
    [[-1, cols[0]], [1, cols[1] || cols[0]]].forEach(([s, c], j)=>{ const b = propEl(`<span style="display:block;width:${L}px;height:4px;border-radius:4px;background:linear-gradient(90deg, #fff, ${c} 6%, ${c}00);box-shadow:0 0 10px ${c}, 0 0 22px ${c}"></span>`, `left:${cx + s*W*.12}px; top:${ey}px; transform-origin:0 50%`);
      const a0 = s < 0 ? 180 : 0; fin(b, b.animate([{transform:`rotate(${a0 + 20*s}deg) scaleX(0)`},{transform:`rotate(${a0 + 20*s}deg) scaleX(1)`, offset:.12},{transform:`rotate(${a0 - 25*s}deg) scaleX(1)`, offset:.45},{transform:`rotate(${a0 + 30*s}deg) scaleX(1)`, offset:.8},{transform:`rotate(${a0}deg) scaleX(0)`}], {duration:ms, easing:"ease-in-out"})); });
    [0, 500, 1000, 1500, 2000].forEach((t, i)=>setTimeout(()=>{ snd([1400 - i*120, 700]); burst(cx + (i % 2 ? 1 : -1)*W*(1 + i*.2), ey + (Math.random() - .5)*W, cols, 8, 50); }, t));
  } else if (k === "nova"){
    /* Druckwellen: gLiTCh lädt sich auf und explodiert in Ringen */
    ms = 3000;
    el.animate([{transform:"none", filter:"none"},{transform:"scale(.9)", filter:`brightness(1.4) drop-shadow(0 0 8px ${cols[0]})`, offset:.3},{transform:"scale(1.25)", filter:`brightness(2.4) drop-shadow(0 0 22px ${cols[0]})`, offset:.42},{transform:"scale(1)", filter:"brightness(1.2)", offset:.6},{transform:"none", filter:"none"}], {duration:ms});
    setTimeout(()=>{ snd([200, 150, 100, 80]); const f = propEl("", `left:0; top:0; width:100vw; height:100vh; background:radial-gradient(circle at ${cx}px ${cy}px, #fff, ${cols[0]}66 30%, transparent 60%)`); fin(f, f.animate([{opacity:0},{opacity:.85, offset:.15},{opacity:0}], {duration:700}));
      [0, 180, 360].forEach((t, i)=>setTimeout(()=>{ const ring = propEl(`<span style="display:block;width:${W}px;height:${W}px;border-radius:50%;border:${4 - i}px solid ${cols[i % cols.length]};box-shadow:0 0 16px ${cols[i % cols.length]}"></span>`, `left:${cx}px; top:${cy}px`);
        fin(ring, ring.animate([{transform:"translate(-50%,-50%) scale(.2)", opacity:1},{transform:"translate(-50%,-50%) scale(5)", opacity:0}], {duration:1100, easing:"ease-out"})); }, t));
      burst(cx, cy, cols, 30, 130, [e.ic, "✨"]); }, 1250);
  } else if (k === "vortex"){
    /* Schwarzes Loch: saugt gLiTCh ein und spuckt ihn wieder aus */
    ms = 3600; const hx = cx + W*1.05, hy = cy;
    const h = propEl(`<span style="display:block;width:${W*.9}px;height:${W*.9}px;border-radius:50%;background:radial-gradient(circle, #000 34%, ${cols[0]} 46%, ${cols[1] || cols[0]} 58%, transparent 70%);box-shadow:0 0 24px ${cols[0]}"></span>`, `left:${hx}px; top:${hy}px`);
    fin(h, h.animate([{transform:"translate(-50%,-50%) scale(0) rotate(0)"},{transform:"translate(-50%,-50%) scale(1) rotate(200deg)", offset:.15},{transform:"translate(-50%,-50%) scale(1.15) rotate(900deg)", offset:.7},{transform:"translate(-50%,-50%) scale(0) rotate(1300deg)"}], {duration:ms}));
    el.animate([{transform:"none", opacity:1, offset:0},{transform:"none", offset:.15},{transform:`translate(${W*.6}px, 0) rotate(-200deg) scale(.6)`, offset:.32},{transform:`translate(${W*1.05}px, 0) rotate(-720deg) scale(0)`, opacity:0, offset:.45},{transform:`translate(${-W*1.2}px, 0) scale(0)`, opacity:0, offset:.62},{transform:`translate(${-W*.4}px, 0) rotate(360deg) scale(1.15)`, opacity:1, offset:.78},{transform:"none", opacity:1}], {duration:ms, easing:"ease-in-out"});
    setTimeout(()=>snd([300, 240, 180, 120, 90]), 500); setTimeout(()=>{ burst(cx - W*1.2, cy, cols, 20, 90, ["✨"]); snd([880, 1320]); }, ms*.62);
  } else { delete el.dataset.emo; return playEmoteCustom(el, Object.assign({}, e, {sum:null})); }
  setTimeout(()=>{ delete el.dataset.emo; }, ms + 50);
}
function playEmoteCustom(el, e){
  if (e && e.sum) return playSummon(el, e);
  if (!el || el.dataset.emo) return; el.dataset.emo = "1";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, r = el.getBoundingClientRect(), cx = r.left + r.width/2, cy = r.top + r.height/2;
  const cols = (e.farben && e.farben.length ? e.farben : ["#FFC21A","#FF2BD6","#00E5FF"]), ic = e.ic || "✨", ms = 2600;
  const G = window.GLAB && GLAB.gsvg ? GLAB.gsvg : null; if (G) swapFace(el, G(e.mood || "happy", {flex: e.anim === "jubeln"}), ms);
  try { if (soundOn() && typeof tone === "function") [523,659,784].forEach((f,k)=>tone(f, k*.12, .16, "square", .03)); } catch(err){}
  const A = {huepfen:[{transform:"none"},{transform:"translateY(-14%)"},{transform:"none"}], drehen:[{transform:"rotate(0)"},{transform:"rotate(360deg)"}], wackeln:[{transform:"rotate(0)"},{transform:"rotate(-10deg)"},{transform:"rotate(10deg)"},{transform:"rotate(0)"}], gross:[{transform:"scale(1)"},{transform:"scale(1.18)"},{transform:"scale(1)"}], jubeln:[{transform:"none"},{transform:"translateY(-8%) scale(1.05)"},{transform:"none"}]};
  if (!reduce && e.anim !== "regen") el.animate(A[e.anim] || A.huepfen, {duration: e.anim === "drehen" ? 900 : 600, iterations: e.anim === "drehen" ? 2 : 4});
  if (e.anim === "regen" && !reduce){ for (let k=0; k<18; k++){ const p = propEl(`<span style="font-size:${22+Math.random()*14}px">${ic}</span>`, `left:${Math.random()*100}vw; top:-40px`); p.animate([{transform:"translateY(0) rotate(0)"},{transform:`translateY(${innerHeight+80}px) rotate(${Math.random()*360-180}deg)`}], {duration:1600+Math.random()*1200, delay:Math.random()*700, easing:"ease-in", fill:"backwards"}).onfinish = ()=>p.remove(); } }
  else burst(cx, cy, cols, 14, 90, [ic]);
  setTimeout(()=>burst(cx, r.top, cols, 24, 110), 300);
  if (e.text) setTimeout(()=>textPop(cx, r.top, e.text, cols[0], 24, -55, 1600), 200);
  setTimeout(()=>{ delete el.dataset.emo; }, ms + 50);
}
function playEmote(el, id){
  const cuE = ((window.GLAB_CUSTOM && window.GLAB_CUSTOM.emotes) || []).find(x=>x.id === id); if (cuE) return playEmoteCustom(el, cuE);
  if (String(id).startsWith("m_")) return playEmoteMeme(el, String(id).slice(2));
  if (!el || el.dataset.emo) return;
  const G = window.GLAB && GLAB.gsvg ? GLAB.gsvg : null;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.dataset.emo = "1"; emoSound(id); const r = el.getBoundingClientRect(), cx = r.left + r.width/2, cy = r.top + r.height/2;
  let ms = 1500;
  if (id === "w"){
    ms = 3000; if (G) swapFace(el, G("happy", {flex:true}), ms);
    const sz = Math.max(54, Math.min(110, r.width*.75));
    const s = propEl(CH_FLAG(sz), `left:${cx}px; top:${r.top - sz*.9}px; transform:translate(-50%,0); filter:drop-shadow(0 4px 0 rgba(0,0,0,.3))`);
    s.animate([{transform:"translate(-50%,40%) scale(.2) rotate(-20deg)", opacity:0},{transform:"translate(-50%,-6%) scale(1.15) rotate(6deg)", opacity:1, offset:.14},{transform:"translate(-50%,0) scale(1) rotate(-4deg)", offset:.3},{transform:"translate(-50%,-4%) scale(1.05) rotate(4deg)", offset:.55},{transform:"translate(-50%,0) scale(1) rotate(-4deg)", offset:.8},{transform:"translate(-50%,-30%) scale(.6)", opacity:0}], {duration:ms, easing:"ease-in-out"}).onfinish = ()=>s.remove();
    if (!reduce) el.animate([{transform:"none"},{transform:"translateY(-6%)"},{transform:"none"}], {duration:500, iterations:6});
    setTimeout(()=>{ burst(cx, r.top, ["#D52B1E","#FFFFFF","#D52B1E","#FFE3E0"], 32, 110); textPop(cx, r.top - sz*.6, "HOPP SCHWIIZ!", "#FFFFFF", 22, -50, 1500); }, 450);
  } else if (id === "richi"){
    ms = 3400; if (G) swapFace(el, G("shock"), ms);
    const bw = Math.max(80, Math.min(160, r.width*1.3));
    const lift = propEl(`<svg viewBox="0 0 60 70" width="${bw}" height="${bw*70/60}" aria-hidden="true"><path d="M-40 4 L100 10" stroke="#3A3A44" stroke-width="1.6"/><rect x="26" y="3" width="8" height="5" rx="1.5" fill="#6B7280"/><path d="M30 8 V44" stroke="#4B5563" stroke-width="2"/><path d="M10 44 H50 M10 44 V52 M50 44 V52" stroke="#D52B1E" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M14 58 H46" stroke="#4B5563" stroke-width="3" stroke-linecap="round"/><path d="M10 52 L14 58 M50 52 L46 58" stroke="#4B5563" stroke-width="2"/></svg>`, `left:${cx}px; top:${r.top - bw*.75}px; transform:translateX(-50%); transform-origin:50% 0`);
    lift.animate(reduce ? [{opacity:0},{opacity:1, offset:.1},{opacity:1, offset:.9},{opacity:0}] : [{transform:"translateX(-50%) rotate(0)", opacity:0},{transform:"translateX(-50%) rotate(-10deg)", opacity:1, offset:.12},{transform:"translateX(-50%) rotate(12deg)", offset:.3},{transform:"translateX(-50%) rotate(-12deg)", offset:.5},{transform:"translateX(-50%) rotate(9deg)", offset:.7},{transform:"translateX(-50%) rotate(-4deg)", opacity:1, offset:.9},{transform:"translateX(-50%) rotate(0)", opacity:0}], {duration:ms, easing:"ease-in-out"}).onfinish = ()=>lift.remove();
    if (!reduce){ el.animate([{transform:"translateY(-28%) rotate(0)"},{transform:"translateY(-28%) rotate(-10deg)", offset:.12},{transform:"translateY(-28%) rotate(12deg)", offset:.3},{transform:"translateY(-28%) rotate(-12deg)", offset:.5},{transform:"translateY(-28%) rotate(9deg)", offset:.7},{transform:"translateY(-28%) rotate(-4deg)", offset:.9},{transform:"none"}], {duration:ms, easing:"ease-in-out"}); }
    setTimeout(()=>textPop(cx, r.top - bw*.6, "Richi,", "#FFE680", 22, -40, 1400), 300);
    setTimeout(()=>textPop(cx, r.top - bw*.6, "tuesch di guet hebä!", "#FFFFFF", 20, -45, 1700), 1500);
    setTimeout(()=>textPop(cx + r.width*.5, r.top, "😱", "#FFFFFF", 28, -50, 1200), 1900);
  } else if (id === "sixseven"){
    ms = 2600; if (G) swapFace(el, G("happy", {hi5:true}), ms);
    if (!reduce) el.animate([{transform:"rotate(0)"},{transform:"rotate(-8deg)"},{transform:"rotate(8deg)"},{transform:"rotate(0)"}], {duration:650, iterations:4});
    setTimeout(()=>textPop(cx, r.top, "Grüezi", "#FFE680", 24, -55, 1300), 150);
    setTimeout(()=>textPop(cx, r.top, "mitenand!", "#FFFFFF", 22, -55, 1300), 1000);
  } else if (id === "kaese"){
    ms = 1300; if (G) swapFace(el, G("wink", {flex:true}), ms);
    if (!reduce) el.animate([{transform:"none"},{transform:"rotate(-12deg) scale(1.1)", offset:.3},{transform:"rotate(8deg)", offset:.6},{transform:"none"}], {duration:ms});
    setTimeout(()=>dropCheese(el), 250);
  } else if (id === "aura"){
    ms = 2600; if (G) swapFace(el, G("love"), ms);
    if (!reduce) el.animate([{transform:"none"},{transform:"translateY(-5%) scale(1.06)"},{transform:"none"}], {duration:430, iterations:6});
    ["♪","♫","♪","♬","♫","♪"].forEach((n,k)=>setTimeout(()=>textPop(cx + (k%2 ? 1 : -1)*r.width*.4, r.top + r.height*.2, n, ["#FFE680","#FFFFFF","#FF8FA3"][k%3], 26, -70, 1400), k*330));
    setTimeout(()=>textPop(cx, r.top - 10, "Holleri-du-dödl-di!", "#FFFFFF", 18, -50, 1600), 900);
  } else if (id === "floss"){
    ms = 2600; if (G) swapFace(el, G("happy", {flex:true}), ms);
    const sz = Math.max(40, Math.min(80, r.width*.55));
    const f = propEl(CH_FLAG(sz), `left:${cx}px; top:${r.top}px; transform:translate(-50%,0)`);
    f.animate(reduce ? [{opacity:0},{opacity:1},{opacity:0}] : [{transform:"translate(-50%,0) rotate(0) scale(.6)", opacity:0},{transform:"translate(-50%,-40px) rotate(360deg) scale(1)", opacity:1, offset:.25},{transform:"translate(-50%,-150px) rotate(900deg) scale(1.1)", offset:.55},{transform:"translate(-50%,-30px) rotate(1440deg) scale(1)", offset:.85},{transform:"translate(-50%,0) rotate(1440deg) scale(.6)", opacity:0}], {duration:ms, easing:"ease-in-out"}).onfinish = ()=>f.remove();
    setTimeout(()=>textPop(cx, r.top - 20, "Hopp!", "#FFFFFF", 24, -40, 1000), 1500);
  } else if (id === "postauto"){
    ms = 3400; if (G) swapFace(el, G("happy"), ms);
    const bw = Math.max(110, Math.min(200, r.width*1.6));
    const bus = propEl(`<svg viewBox="0 0 64 32" width="${bw}" height="${bw/2}" aria-hidden="true"><rect x="2" y="6" width="58" height="20" rx="4" fill="#FFCC00" stroke="#9C7A00" stroke-width="1"/><rect x="6" y="9" width="10" height="7" rx="1" fill="#BFE3F2"/><rect x="19" y="9" width="10" height="7" rx="1" fill="#BFE3F2"/><rect x="32" y="9" width="10" height="7" rx="1" fill="#BFE3F2"/><rect x="47" y="9" width="10" height="9" rx="1" fill="#BFE3F2"/><rect x="2" y="19" width="58" height="2" fill="#D52B1E"/><text x="22" y="25" font-size="4" font-weight="700" font-family="system-ui,sans-serif" fill="#111">POSTAUTO</text><circle cx="14" cy="27" r="4" fill="#222"/><circle cx="50" cy="27" r="4" fill="#222"/><circle cx="14" cy="27" r="1.6" fill="#999"/><circle cx="50" cy="27" r="1.6" fill="#999"/><rect x="58" y="21" width="3" height="2" fill="#FFF6A0"/></svg>`, `left:0; top:${r.bottom - bw/2}px`);
    bus.animate([{transform:`translateX(${innerWidth + 20}px)`},{transform:`translateX(${cx - bw/2}px)`, offset:.35},{transform:`translateX(${cx - bw/2}px)`, offset:.6},{transform:`translateX(${-bw - 20}px)`}], {duration:ms, easing:"ease-in-out"}).onfinish = ()=>bus.remove();
    ["Tü","ta","too!"].forEach((w,k)=>setTimeout(()=>textPop(cx - 40 + k*40, r.bottom - bw/2 - 10, w, "#FFCC00", 24, -40, 1000), 900 + k*400));
  } else if (id === "hosenlupf"){
    ms = 1800; if (G) swapFace(el, G("shock"), ms);
    if (!reduce) el.animate([{transform:"none"},{transform:"translateY(-40%) rotate(-180deg)", offset:.35},{transform:"translateY(-10%) rotate(-340deg)", offset:.6},{transform:"rotate(-360deg)"}], {duration:1100, easing:"ease-in-out"});
    setTimeout(()=>{ burst(cx, r.bottom - 8, ["#E8C77A","#C9A04A","#F4E2B0","#B8863A"], 36, 120); textPop(cx, r.top, "HOSENLUPF!", "#F4E2B0", 24, -60, 1400); }, 600);
  } else if (id === "fondue"){
    ms = 3200; if (G) swapFace(el, G("love"), ms);
    const pw = Math.max(60, Math.min(110, r.width*.8));
    const pot = propEl(`<svg viewBox="0 0 40 30" width="${pw}" height="${pw*.75}" aria-hidden="true"><path d="M30 2 L22 14" stroke="#9AA3B5" stroke-width="1.2"/><rect x="20" y="12" width="4" height="4" fill="#E3B36A" class="emo-dip"/><ellipse cx="20" cy="14" rx="14" ry="3" fill="#F7D774"/><path d="M6 14h28l-3 10H9z" fill="#C0392B"/><path d="M7 17h26" stroke="#fff" stroke-width=".8" stroke-dasharray="2 2"/><path d="M12 24v4M28 24v4M10 28h20" stroke="#3A3A44" stroke-width="1.4"/><path d="M18 28c0-2 2-3 2-4 1 1 2 2 2 4z" fill="#FF7A00"/></svg>`, `left:${cx}px; top:${r.bottom - pw*.4}px; transform:translateX(-50%)`);
    pot.animate([{opacity:0, transform:"translate(-50%,20px)"},{opacity:1, transform:"translate(-50%,0)", offset:.12},{opacity:1, transform:"translate(-50%,0)", offset:.88},{opacity:0, transform:"translate(-50%,20px)"}], {duration:ms}).onfinish = ()=>pot.remove();
    setTimeout(()=>textPop(cx, r.top, "FIGUGEGL!", "#F7D774", 26, -60, 1600), 700);
    setTimeout(()=>textPop(cx, r.top + 20, "Fondue isch guet!", "#FFFFFF", 16, -50, 1500), 1500);
  } else if (id === "augustfeuer"){
    ms = 3400; if (G) swapFace(el, G("love"), ms);
    for (let k=0; k<6; k++) setTimeout(()=>{ const x = cx + (Math.random() - .5)*r.width*2.4, y = r.top - 30 - Math.random()*120; burst(x, y, k % 2 ? ["#FFFFFF","#FFE680"] : ["#D52B1E","#FF8A80"], 28, 70 + Math.random()*40); }, 200 + k*450);
    setTimeout(()=>textPop(cx, r.top - 40, "1. AUGUST!", "#FFFFFF", 26, -50, 1600), 900);
  } else {
    ms = 3800; if (G) swapFace(el, G("cool"), ms);
    const h = Math.max(70, Math.min(150, r.width*1.3));
    const horn = propEl(`<svg viewBox="0 0 120 40" width="${h*1.6}" height="${h*.55}" aria-hidden="true"><path d="M116 6 L22 26" stroke="#8B5A2B" stroke-width="5" stroke-linecap="round"/><path d="M116 6 L22 26" stroke="#C88A4A" stroke-width="1.6"/><path d="M26 22 q-18 2 -20 12 q14 4 24 -6z" fill="#8B5A2B" stroke="#5D3A1A" stroke-width="1"/><path d="M90 12l3-1M66 17l3-1M44 22l3-1" stroke="#D52B1E" stroke-width="4"/></svg>`, `left:${r.left - h*1.25}px; top:${cy - h*.1}px`);
    horn.animate([{opacity:0, transform:"translateX(30px)"},{opacity:1, transform:"none", offset:.12},{opacity:1, transform:"none", offset:.88},{opacity:0, transform:"translateX(30px)"}], {duration:ms}).onfinish = ()=>horn.remove();
    if (!reduce) el.animate([{transform:"none"},{transform:"scale(1.04,.96)"},{transform:"none"}], {duration:950, iterations:4});
    [0,1,2].forEach(k=>setTimeout(()=>textPop(r.left - h*1.1, cy + h*.2, "♪", "#FFE680", 30, -80, 1500), 500 + k*1000));
    setTimeout(()=>textPop(cx, r.top, "Tuuuuut!", "#FFFFFF", 22, -55, 1600), 400);
  }
  setTimeout(()=>{ delete el.dataset.emo; }, ms + 50);
}
function floatMsg(el, text){
  const r = el.getBoundingClientRect(); const p = document.createElement("span");
  p.textContent = text; p.style.cssText = `position:fixed; left:${r.left + r.width/2}px; top:${r.top}px; z-index:90; pointer-events:none; background:#14062E; color:#fff; border:2px solid #FF2BD6; border-radius:12px; padding:6px 10px; font:700 13px/1.2 system-ui, sans-serif; white-space:nowrap`;
  document.body.appendChild(p);
  p.animate([{transform:"translate(-50%,0)", opacity:0},{transform:"translate(-50%,-20px)", opacity:1, offset:.2},{transform:"translate(-50%,-40px)", opacity:0}], {duration:2400}).onfinish = ()=>p.remove();
}
/* Geste: auf gLiTCh tippen und nach unten ziehen oder wischen */
let down = null, lastSwipe = 0;
document.addEventListener("pointerdown", e=>{ const g = e.target.closest && e.target.closest(".pt-room-g, #bAv, .fn-av"); down = g ? {g, x:e.clientX, y:e.clientY, t:Date.now()} : null; }, true);
document.addEventListener("pointerup", e=>{
  if (!down) return; const {g, x, y, t} = down; down = null;
  const dx = e.clientX - x, dy = e.clientY - y;
  if (Date.now() - t > 1500 || Math.hypot(dx, dy) < 40) return;
  lastSwipe = Date.now(); window.__bdSwipe = lastSwipe;
  const em = window.GLAB && GLAB.emote ? GLAB.emote() : null;
  if (em) playEmote(g, em);
  else floatMsg(g, window.GLAB && GLAB.hasEmote && GLAB.hasEmote() ? "Wähle zuerst ein Emote aus!" : "Emotes gibt es ab Level 10!");
}, true);
document.addEventListener("click", e=>{ if (Date.now() - lastSwipe < 400 && e.target.closest && e.target.closest(".pt-room-g, #bAv, .fn-av")){ e.stopPropagation(); e.preventDefault(); } }, true);

/* Streicheln im Zimmer */
(function(){
  let P = null;
  const heart = g => { const r = g.getBoundingClientRect(), h = document.createElement("span"); h.textContent = Math.random() < .5 ? "♥" : "💜";
    h.style.cssText = `position:fixed;left:${r.left + r.width*(.2 + Math.random()*.6)}px;top:${r.top + r.height*.2}px;z-index:9999;pointer-events:none;font-size:20px;color:#FF4F8B;transition:transform 1.2s ease-out, opacity 1.2s`;
    document.body.appendChild(h); requestAnimationFrame(()=>{ h.style.transform = "translateY(-50px) scale(1.3)"; h.style.opacity = "0"; }); setTimeout(()=>h.remove(), 1300); };
  const LINES = ["Hihi! Das kitzelt!","Mehr! Mein Code schnurrt!","Oh, so lieb!","Bzzzt … das tut gut!","Pixel-Kuschelzeit!"];
  const end = () => { if (P && P.on){ P.g.classList.remove("pt-petted"); if (window.GLAB_PET) window.GLAB_PET(P.g, false); } P = null; };
  document.addEventListener("pointermove", e=>{
    const g = e.target.closest && e.target.closest(".pt-room-g"); if (!g){ if (P && !P.on) P = null; return; }
    if (!P || P.g !== g) P = {g, last:null, dir:0, flips:0, dist:0, on:false, t:null};
    if (P.last){ const dx = e.clientX - P.last[0]; P.dist += Math.hypot(dx, e.clientY - P.last[1]); const d = Math.sign(dx); if (d && P.dir && d !== P.dir && Math.abs(dx) > 1) P.flips++; if (d) P.dir = d; }
    P.last = [e.clientX, e.clientY];
    if (P.dist > 160 && P.flips >= 2){
      if (!P.on){ P.on = true; window.__bdSwipe = lastSwipe = Date.now() + 99999; g.classList.add("pt-petted"); if (window.GLAB_PET) window.GLAB_PET(g, true); floatMsg(g, LINES[Math.floor(Math.random()*LINES.length)]); }
      if (Math.random() < .25) heart(g);
    }
    clearTimeout(P.t); P.t = setTimeout(()=>{ end(); lastSwipe = Date.now(); }, 800);
  }, true);
  const css = document.createElement("style"); css.textContent = ".pt-room-g.pt-petted > span{animation:ptPet .35s ease-in-out infinite}@keyframes ptPet{0%,100%{transform:rotate(-4deg) scale(1.03)}50%{transform:rotate(4deg) scale(1.07)}}@media (prefers-reduced-motion: reduce){.pt-room-g.pt-petted > span{animation:none}}"; document.head.appendChild(css);
})();
/* Belohnungen pro Level (für Level-Übersichten) */
function rewardsAt(k){
  return ROOM.filter(it=>it.lv === k && !it.badge && !it.sw).map(it=>({kind:"room", n:it.n, ic:thumb(it)})).concat(EMOTES.filter(x=>x.lv === k).map(x=>({kind:"emote", n:"Emote: " + x.n, ic:x.ic})));
}
/* Aufklappbare Abschnitte (Garderobe, Zimmer) – merkt sich, was offen ist */
const ACC_OPEN = {};
window.GLAB_ACC = (key, id, title, info, first)=>{
  if (!ACC_OPEN[key]) ACC_OPEN[key] = new Set(first ? [id] : []);
  const open = ACC_OPEN[key].has(id);
  return `<details class="wd-slot pt-acc" data-acc="${key}" data-acc-id="${id}"${open ? " open" : ""}><summary><span class="acc-prev${info.glitch ? " glitch" : ""}" aria-hidden="true">${info.prev || ""}</span><span class="acc-t"><b>${title}</b><small>${info.cur ? info.cur : "nichts ausgewählt"} · ${info.n} von ${info.t} frei${info.isNew ? ' · <em>NEU</em>' : ""}</small></span><span class="acc-chev" aria-hidden="true"></span></summary>`;
};
document.addEventListener("toggle", e=>{ const d = e.target; if (!d.matches || !d.matches("details.pt-acc")) return; const s = ACC_OPEN[d.dataset.acc] || (ACC_OPEN[d.dataset.acc] = new Set()); if (d.open){ s.clear(); s.add(d.dataset.accId); document.querySelectorAll(`details.pt-acc[data-acc="${d.dataset.acc}"][open]`).forEach(x=>{ if (x !== d) x.open = false; }); if (d.dataset.user){ delete d.dataset.user; setTimeout(()=>d.scrollIntoView({block:"nearest", behavior:"smooth"}), 50); } } else s.delete(d.dataset.accId); }, true);
document.addEventListener("click", e=>{ const sm = e.target.closest && e.target.closest("details.pt-acc > summary"); if (sm) sm.parentElement.dataset.user = "1"; }, true);

/* ---- Zahlenfeld 1–9 statt Passwortfeld ---- */
window.GLAB_KEYPAD = function(id, okSel){
  return `<div class="kp" data-kp="${id}" data-kp-ok="${okSel || ""}" role="group" aria-label="Lehrpersonen-Code eingeben"><input type="hidden" id="${id}" value="">
    <div class="kp-dots" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
    <div class="kp-grid">${[1,2,3,4,5,6,7,8,9].map(n=>`<button type="button" data-kp-key="${n}">${n}</button>`).join("")}<button type="button" class="kp-del" data-kp-key="del" aria-label="Löschen">⌫</button><button type="${okSel ? "button" : "submit"}" class="kp-ok" data-kp-key="ok" aria-label="Bestätigen">OK ✓</button></div></div>`;
};
function kpDots(kp){ const v = kp.querySelector("input").value, d = kp.querySelector(".kp-dots"); const n = Math.max(4, v.length); d.innerHTML = Array.from({length:n}, (_,i)=>`<i class="${i < v.length ? "on" : ""}"></i>`).join(""); }
function kpPress(kp, k){
  const inp = kp.querySelector("input");
  if (k === "del"){ inp.value = inp.value.slice(0, -1); kpDots(kp); return; }
  if (k === "ok"){
    const sel = kp.dataset.kpOk; if (sel){ const b = document.querySelector(sel); if (b) b.click(); }
    setTimeout(()=>{ if (kp.isConnected){ inp.value = ""; kpDots(kp); kp.classList.remove("bad"); void kp.offsetWidth; kp.classList.add("bad"); } }, 60);
    return;
  }
  if (inp.value.length >= 8) return; inp.value += k; kpDots(kp); try { tone(520 + (+k)*40, 0, .05, "square", .03); } catch(e){}
}
document.addEventListener("click", e=>{ const b = e.target.closest && e.target.closest("[data-kp-key]"); if (!b) return; const kp = b.closest(".kp"); if (!kp) return;
  if (b.dataset.kpKey === "ok" && b.type === "submit"){ setTimeout(()=>{ if (kp.isConnected){ kp.querySelector("input").value = ""; kpDots(kp); } }, 60); return; }
  e.preventDefault(); kpPress(kp, b.dataset.kpKey); }, true);
document.addEventListener("keydown", e=>{ const all = document.querySelectorAll(".kp"); if (!all.length) return; const kp = all[all.length - 1];
  if (/^[1-9]$/.test(e.key)){ e.preventDefault(); e.stopPropagation(); kpPress(kp, e.key); }
  else if (e.key === "Backspace"){ e.preventDefault(); e.stopPropagation(); kpPress(kp, "del"); }
  else if (e.key === "Enter"){ e.preventDefault(); e.stopPropagation(); const ok = kp.querySelector(".kp-ok"); ok.click(); } }, true);
window.GLAB_R = {WALL_SLOTS, PX, ROOM, ROOM_SLOTS, EMOTES, roomSVG, thumb, diplomaPos, playEmote, rewardsAt, soundOn, tone, noise, burst};
})();
