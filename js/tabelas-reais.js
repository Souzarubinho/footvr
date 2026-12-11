/* FootVR v4.33 — classificações reais das ligas de fora (temporada 2026-27, ESPN, lidas em 22/11/2026)
   Aplicadas uma vez por save na temporada em andamento: os clubes começam com os jogos, vitórias, empates,
   derrotas e gols reais e, daí em diante, o jogo continua as rodadas normalmente.
   Fonte: espn.com/soccer/standings (eng.1, esp.1, ita.1, ger.1, fra.1, por.1). */
(function(){
  'use strict';
  const DATA = '22/11/2026';
  // [time, j, v, e, d, gp, gc]
  const T = {
    PL: [['Arsenal',11,9,1,1,17,7],['Brighton & Hove Albion',10,7,1,2,26,7],['Manchester City',11,7,1,3,22,14],['AFC Bournemouth',11,5,3,3,18,14],['Liverpool',10,5,3,2,14,10],['Leeds United',11,4,5,2,14,9],['Everton',10,4,4,2,12,10],['Chelsea',11,5,1,5,20,20],['Tottenham Hotspur',11,4,3,4,12,11],['Brentford',10,3,5,2,16,11],['Aston Villa',11,3,5,3,14,17],['Newcastle United',11,3,4,4,15,18],['Coventry City',11,4,0,7,13,21],['Hull City',10,2,5,3,11,11],['Fulham',11,2,5,4,11,13],['Ipswich Town',11,3,2,6,15,22],['Nottingham Forest',11,2,3,6,9,15],['Sunderland',11,2,3,6,8,17],['Manchester United',10,1,5,4,14,19],['Crystal Palace',11,2,1,8,12,27]],
    LL: [['Barcelona',12,11,0,1,48,13],['Real Madrid',13,11,0,2,33,11],['Atlético Madrid',12,9,1,2,23,10],['Real Betis',13,8,3,2,21,16],['Real Sociedad',12,7,1,4,21,20],['Sevilla',13,5,4,4,18,20],['Athletic Club',12,4,4,4,15,12],['Alavés',13,4,4,5,18,18],['Villarreal',12,4,3,5,17,15],['Espanyol',13,4,3,6,14,14],['Deportivo',13,3,6,4,16,17],['Racing Santander',12,4,2,6,17,30],['Celta Vigo',13,2,7,4,11,12],['Rayo Vallecano',12,3,3,6,15,22],['Getafe',12,3,3,6,8,18],['Osasuna',12,3,3,6,12,23],['Valencia',13,3,3,7,9,20],['Levante',12,2,5,5,16,21],['Elche',12,2,4,6,14,20],['Málaga',12,0,5,7,9,23]],
    SA: [['Lazio',12,10,2,0,28,9],['Roma',12,9,3,0,36,11],['Inter',11,9,1,1,28,13],['Como',12,8,2,2,20,10],['Milan',11,7,3,1,23,13],['Frosinone',11,6,2,3,24,15],['Juventus',11,5,3,3,15,12],['Napoli',12,5,3,4,19,14],['Bologna',11,5,2,4,16,14],['Cagliari',12,5,1,6,10,17],['Atalanta',11,4,2,5,17,20],['Torino',12,4,2,6,15,18],['Genoa',11,4,1,6,11,16],['Lecce',12,3,1,8,12,25],['Fiorentina',11,2,3,6,17,25],['Sassuolo',11,2,2,7,16,29],['Parma',12,2,2,8,10,22],['Monza',11,2,1,8,17,25],['Venezia',11,2,0,9,8,21],['Udinese',11,1,2,8,12,25]],
    BL: [['Borussia Dortmund',10,7,3,0,17,7],['Bayern Munich',10,6,4,0,30,10],['SC Freiburg',10,7,1,2,21,10],['RB Leipzig',10,7,0,3,32,14],['Bayer Leverkusen',10,6,1,3,24,17],['Werder Bremen',9,4,3,2,17,15],['Eintracht Frankfurt',10,4,3,3,16,20],['VfB Stuttgart',10,4,1,5,15,15],['SV Elversberg',10,4,1,5,17,19],['TSG Hoffenheim',10,4,0,6,16,18],['Hamburg SV',9,4,0,5,10,20],['Mainz',9,3,1,5,18,19],['FC Cologne',10,2,4,4,11,15],['SC Paderborn 07',10,2,4,4,8,15],['FC Augsburg',9,2,3,4,20,20],['Schalke 04',10,1,4,5,5,11],['1. FC Union Berlin',10,1,4,5,8,26],['Borussia Mönchengladbach',10,1,1,8,12,26]],
    L1: [['Paris Saint-Germain',11,8,2,1,25,12],['Lille',11,6,3,2,14,8],['Paris FC',10,6,2,2,17,10],['Lyon',11,6,2,3,16,9],['Marseille',10,6,0,4,22,14],['Brest',11,5,3,3,19,12],['Nice',11,5,2,4,17,15],['AS Monaco',11,4,5,2,14,12],['Stade Rennais',10,5,1,4,21,21],['Lorient',10,4,3,3,9,8],['Lens',11,4,2,5,18,16],['Toulouse',11,3,5,3,16,15],['Troyes',11,3,2,6,10,18],['AJ Auxerre',11,3,2,6,14,25],['Strasbourg',11,3,1,7,18,23],['Le Mans',10,1,5,4,12,19],['Angers',10,2,2,6,9,19],['Le Havre AC',11,0,2,9,10,25]],
    LP: [['FC Porto',11,11,0,0,27,5],['Benfica',11,9,1,1,30,10],['Sporting CP',11,7,3,1,24,11],['Santa Clara',11,6,3,2,16,8],['Arouca',11,6,2,3,13,8],['Académico de Viseu',11,6,2,3,15,13],['Gil Vicente',11,5,3,3,10,8],['Braga',11,5,2,4,13,11],['Moreirense',11,4,2,5,13,18],['FC Famalicao',11,3,4,4,15,14],['Alverca',11,3,3,5,14,15],['Estrela',11,2,4,5,17,22],['C.D. Nacional',11,3,1,7,11,19],['Vitória de Guimaraes',11,2,3,6,11,12],['Maritimo',10,2,2,6,9,21],['Casa Pia',11,2,2,7,6,20],['Rio Ave',11,2,1,8,9,24],['Estoril',10,0,2,8,5,19]]
  };
  Object.assign(T, {"TR": [["Galatasaray", 12, 10, 1, 1, 29, 16], ["Trabzonspor", 11, 8, 1, 2, 26, 8], ["Amed SFK", 12, 7, 2, 3, 28, 17], ["Besiktas", 11, 7, 1, 3, 23, 12], ["Fenerbahce", 12, 6, 2, 4, 31, 12], ["Kasimpasa", 11, 5, 5, 1, 17, 11], ["Kocaelispor", 12, 6, 2, 4, 15, 11], ["Istanbul Basaksehir", 11, 5, 2, 4, 19, 17], ["Caykur Rizespor", 12, 5, 2, 5, 15, 16], ["Corum FK", 11, 5, 1, 5, 21, 21], ["Goztepe", 11, 4, 3, 4, 22, 19], ["Erzurum BB", 11, 4, 2, 5, 10, 17], ["Genclerbirligi", 12, 4, 2, 6, 13, 21], ["Alanyaspor", 11, 3, 3, 5, 9, 18], ["Konyaspor", 11, 2, 2, 7, 6, 14], ["Gaziantep FK", 12, 2, 2, 8, 9, 20], ["Samsunspor", 12, 2, 1, 9, 12, 28], ["Eyupspor", 11, 1, 0, 10, 3, 30]], "NED": [["PSV Eindhoven", 13, 9, 2, 2, 44, 16], ["Ajax Amsterdam", 12, 7, 4, 1, 32, 15], ["Feyenoord Rotterdam", 13, 7, 4, 2, 38, 20], ["FC Twente", 12, 7, 3, 2, 30, 12], ["Heerenveen", 13, 7, 3, 3, 27, 17], ["AZ Alkmaar", 12, 7, 2, 3, 24, 16], ["Fortuna Sittard", 12, 5, 5, 2, 20, 20], ["SC Cambuur", 13, 5, 3, 5, 28, 29], ["Go Ahead Eagles", 12, 4, 5, 3, 24, 27], ["FC Groningen", 13, 4, 3, 6, 30, 31], ["PEC Zwolle", 13, 4, 3, 6, 16, 25], ["Excelsior", 13, 3, 5, 5, 21, 25], ["NEC Nijmegen", 13, 4, 2, 7, 19, 31], ["Sparta Rotterdam", 12, 3, 3, 6, 21, 29], ["FC Utrecht", 13, 3, 3, 7, 23, 37], ["Telstar", 13, 2, 4, 7, 19, 28], ["ADO Den Haag", 12, 2, 3, 7, 16, 25], ["Willem II", 12, 0, 3, 9, 11, 40]], "BEL": [["Club Brugge", 12, 10, 1, 1, 32, 10], ["Union St.-Gilloise", 11, 9, 2, 0, 30, 7], ["KAA Gent", 11, 9, 1, 1, 20, 6], ["Royal Charleroi SC", 12, 9, 1, 2, 28, 15], ["Anderlecht", 11, 6, 2, 3, 14, 12], ["Racing Genk", 12, 5, 3, 4, 21, 15], ["Lommel SK", 11, 4, 4, 3, 15, 13], ["Standard Liege", 11, 4, 3, 4, 18, 16], ["KVC Westerlo", 12, 4, 2, 6, 26, 31], ["Sint-Truidense", 12, 3, 3, 6, 24, 24], ["Oud-Heverlee Leuven", 11, 3, 3, 5, 12, 17], ["Antwerp", 12, 3, 3, 6, 20, 26], ["Cercle Brugge KSV", 12, 3, 3, 6, 15, 22], ["Zulte-Waregem", 12, 3, 3, 6, 15, 22], ["KV Mechelen", 12, 3, 3, 6, 14, 25], ["Waasland-Beveren", 11, 3, 1, 7, 13, 23], ["RAAL La Louviere", 12, 2, 1, 9, 13, 27], ["KV Kortrijk", 11, 1, 1, 9, 4, 23]], "SCO": [["Celtic", 14, 11, 1, 2, 32, 11], ["Rangers", 13, 9, 3, 1, 23, 10], ["Falkirk", 14, 7, 3, 4, 22, 15], ["Heart of Midlothian", 13, 7, 2, 4, 34, 22], ["Dundee United", 13, 5, 5, 3, 21, 17], ["St Johnstone", 14, 4, 5, 5, 18, 22], ["Dundee", 13, 5, 2, 6, 18, 23], ["Aberdeen", 13, 4, 2, 7, 16, 20], ["St Mirren", 14, 4, 2, 8, 13, 26], ["Motherwell", 14, 3, 4, 7, 16, 23], ["Hibernian", 13, 3, 2, 8, 15, 21], ["Kilmarnock", 14, 2, 3, 9, 15, 33]], "GRE": [["Panathinaikos", 10, 9, 0, 1, 22, 5], ["AEK Athens", 10, 7, 2, 1, 24, 6], ["Olympiacos", 10, 7, 2, 1, 16, 5], ["PAOK", 10, 6, 1, 3, 19, 13], ["Aris", 10, 6, 1, 3, 16, 17], ["OFI Crete", 10, 5, 2, 3, 14, 12], ["Kifisia", 10, 4, 2, 4, 15, 15], ["Kalamata", 11, 3, 3, 5, 15, 20], ["Iraklis", 10, 2, 4, 4, 11, 14], ["Panetolikos", 10, 3, 0, 7, 8, 20], ["Asteras Tripoli", 10, 1, 4, 5, 9, 18], ["Atromitos", 9, 1, 3, 5, 9, 12], ["Levadiakos", 10, 1, 3, 6, 4, 13], ["Volos NFC", 10, 0, 3, 7, 7, 19]], "AUT": [["Rapid Vienna", 13, 12, 0, 1, 42, 9], ["RB Salzburg", 12, 9, 3, 0, 33, 9], ["LASK Linz", 13, 9, 1, 3, 32, 16], ["TSV Hartberg", 13, 6, 2, 5, 24, 21], ["SK Sturm Graz", 12, 5, 4, 3, 22, 17], ["SV Josko Ried", 12, 4, 4, 4, 21, 22], ["Austria Lustenau", 13, 4, 2, 7, 16, 30], ["WSG Swarovski Tirol", 13, 3, 4, 6, 15, 19], ["Grazer AK", 13, 2, 4, 7, 9, 32], ["SC Rheindorf Altach", 12, 3, 1, 8, 11, 20], ["Austria Vienna", 12, 2, 2, 8, 11, 23], ["Wolfsberger", 12, 1, 3, 8, 8, 26]], "DEN": [["F.C. København", 14, 10, 2, 2, 29, 12], ["FC Midtjylland", 14, 9, 5, 0, 29, 17], ["Viborg FF", 14, 8, 2, 4, 22, 13], ["FC Nordsjælland", 14, 6, 5, 3, 26, 18], ["Brøndby IF", 14, 7, 1, 6, 23, 21], ["AGF", 15, 4, 6, 5, 21, 22], ["Odense Boldklub", 14, 4, 5, 5, 16, 19], ["AC Horsens", 14, 4, 4, 6, 23, 23], ["Silkeborg IF", 14, 3, 6, 5, 18, 24], ["Lyngby Boldklub", 15, 2, 5, 8, 20, 31], ["Randers FC", 14, 3, 2, 9, 14, 27], ["Sønderjyske Fodbold", 14, 2, 3, 9, 19, 33]], "SPL": [["Al Hilal", 11, 10, 0, 1, 32, 9], ["Al Qadsiah", 12, 9, 1, 2, 32, 12], ["Al Nassr", 12, 9, 1, 2, 29, 14], ["Al Ahli", 12, 8, 0, 4, 31, 20], ["Al Ittihad", 11, 7, 3, 1, 21, 11], ["Neom SC", 12, 7, 1, 4, 18, 10], ["Al Ettifaq", 12, 5, 4, 3, 18, 17], ["Al Diriyah", 12, 4, 3, 5, 10, 13], ["Al Khaleej", 12, 3, 6, 3, 14, 19], ["Al Shabab", 11, 3, 5, 3, 20, 15], ["Al Kholood", 11, 3, 3, 5, 17, 26], ["Al Riyadh", 11, 3, 3, 5, 11, 25], ["Al Fayha", 12, 2, 5, 5, 16, 20], ["Al Hazem", 12, 2, 4, 6, 14, 20], ["Al Faisaly", 12, 2, 4, 6, 13, 24], ["Al Fateh", 12, 1, 3, 8, 10, 25], ["Al Taawoun", 12, 0, 5, 7, 6, 20], ["Abha", 11, 0, 3, 8, 7, 19]], "MEX": [["Cruz Azul", 16, 10, 2, 4, 37, 26], ["América", 17, 8, 6, 3, 38, 24], ["Guadalajara", 16, 8, 6, 2, 26, 15], ["Atlas", 17, 8, 4, 5, 30, 33], ["Toluca", 17, 7, 6, 4, 35, 23], ["Monterrey", 17, 8, 3, 6, 29, 25], ["León", 17, 7, 5, 5, 25, 22], ["Pachuca", 17, 7, 4, 6, 31, 20], ["Tijuana", 17, 6, 7, 4, 26, 22], ["Santos", 17, 8, 1, 8, 24, 22], ["Pumas UNAM", 17, 5, 6, 6, 24, 28], ["Puebla", 17, 5, 5, 7, 20, 24], ["Atlético de San Luis", 17, 5, 5, 7, 20, 25], ["Querétaro", 16, 6, 2, 8, 18, 24], ["Tigres UANL", 17, 4, 6, 7, 18, 25], ["Necaxa", 17, 3, 5, 9, 16, 27], ["Atlante", 16, 3, 4, 9, 17, 28], ["FC Juárez", 17, 3, 3, 11, 16, 37]], "MLS": [["Nashville SC", 34, 23, 8, 3, 71, 25], ["Inter Miami CF", 34, 16, 12, 6, 80, 59], ["New England Revolution", 34, 18, 4, 12, 55, 47], ["Chicago Fire FC", 34, 16, 7, 11, 64, 54], ["Charlotte FC", 34, 15, 9, 10, 66, 51], ["Philadelphia Union", 34, 14, 8, 12, 66, 52], ["Columbus Crew", 34, 14, 5, 15, 59, 52], ["Orlando City SC", 34, 13, 7, 14, 63, 78], ["FC Cincinnati", 34, 12, 10, 12, 67, 75], ["Red Bull New York", 34, 12, 6, 16, 48, 62], ["New York City FC", 34, 10, 12, 12, 49, 45], ["Toronto FC", 34, 9, 12, 13, 52, 67], ["Atlanta United FC", 34, 9, 6, 19, 43, 60], ["D.C. United", 34, 7, 12, 15, 39, 61], ["CF Montréal", 34, 6, 8, 20, 37, 69], ["Vancouver Whitecaps", 34, 19, 7, 8, 74, 34], ["FC Dallas", 34, 16, 10, 8, 62, 51], ["St. Louis CITY SC", 34, 15, 9, 10, 59, 48], ["San Jose Earthquakes", 34, 14, 10, 10, 57, 51], ["Houston Dynamo FC", 34, 14, 9, 11, 43, 43], ["LAFC", 34, 12, 11, 11, 52, 40], ["Portland Timbers", 34, 13, 7, 14, 62, 61], ["Seattle Sounders FC", 34, 12, 10, 12, 44, 46], ["Real Salt Lake", 34, 13, 6, 15, 53, 52], ["Minnesota United FC", 34, 11, 11, 12, 56, 58], ["LA Galaxy", 34, 11, 11, 12, 50, 57], ["Colorado Rapids", 34, 12, 7, 15, 47, 50], ["San Diego FC", 34, 9, 11, 14, 57, 63], ["Austin FC", 34, 8, 10, 16, 42, 65], ["Sporting Kansas City", 34, 7, 5, 22, 40, 81]], "CH": [["Middlesbrough", 16, 9, 5, 2, 32, 19], ["Stoke City", 16, 10, 2, 4, 25, 18], ["Wolverhampton Wanderers", 16, 9, 4, 3, 28, 19], ["Birmingham City", 16, 8, 5, 3, 28, 15], ["West Bromwich Albion", 16, 8, 5, 3, 25, 17], ["Southampton", 16, 9, 4, 3, 31, 15], ["Queens Park Rangers", 16, 7, 6, 3, 25, 18], ["Swansea City", 16, 8, 3, 5, 24, 20], ["Sheffield United", 16, 7, 4, 5, 25, 19], ["West Ham United", 16, 6, 6, 4, 38, 24], ["Norwich City", 16, 8, 0, 8, 34, 25], ["Portsmouth", 16, 6, 5, 5, 21, 19], ["Blackburn Rovers", 15, 6, 3, 6, 22, 23], ["Wrexham", 16, 5, 6, 5, 19, 20], ["Cardiff City", 16, 4, 6, 6, 28, 29], ["Millwall", 16, 5, 3, 8, 23, 28], ["Bolton Wanderers", 16, 5, 3, 8, 21, 30], ["Bristol City", 16, 5, 3, 8, 16, 26], ["Charlton Athletic", 16, 4, 5, 7, 14, 25], ["Lincoln City", 16, 4, 3, 9, 15, 27], ["Watford", 16, 4, 3, 9, 13, 27], ["Burnley", 15, 1, 7, 7, 22, 31], ["Derby County", 16, 2, 4, 10, 14, 32], ["Preston North End", 16, 2, 3, 11, 14, 31]], "LL2": [["Castellón", 14, 10, 3, 1, 26, 5], ["Almería", 14, 10, 2, 2, 26, 11], ["Granada", 14, 8, 3, 3, 22, 15], ["Girona", 14, 7, 3, 4, 24, 13], ["Mallorca", 14, 6, 6, 2, 18, 10], ["Eibar", 13, 7, 3, 3, 22, 15], ["Burgos", 14, 7, 3, 4, 20, 17], ["Sporting Gijón", 14, 7, 2, 5, 16, 17], ["Real Oviedo", 14, 6, 3, 5, 20, 18], ["Córdoba", 14, 6, 2, 6, 25, 25], ["Las Palmas", 14, 6, 2, 6, 19, 22], ["Tenerife", 14, 4, 7, 3, 17, 17], ["Leganés", 15, 4, 7, 4, 13, 14], ["Real Valladolid", 14, 5, 3, 6, 22, 21], ["CD Sabadell", 15, 5, 3, 7, 17, 25], ["Eldense", 15, 5, 2, 8, 15, 21], ["Cádiz", 15, 3, 5, 7, 20, 19], ["RC Celta Fortuna", 14, 3, 4, 7, 19, 26], ["Real Sociedad II", 15, 3, 4, 8, 17, 27], ["Albacete", 14, 4, 1, 9, 14, 24], ["FC Andorra", 14, 3, 2, 9, 19, 27], ["Ceuta", 14, 1, 2, 11, 10, 32]], "BL2": [["Hertha Berlin", 11, 10, 1, 0, 25, 9], ["1. FC Nürnberg", 12, 7, 3, 2, 27, 15], ["1. FC Magdeburg", 12, 7, 2, 3, 27, 15], ["VfL Wolfsburg", 12, 6, 4, 2, 29, 16], ["Kaiserslautern", 11, 6, 3, 2, 10, 7], ["Arminia Bielefeld", 12, 5, 2, 5, 19, 18], ["1. FC Heidenheim 1846", 12, 4, 4, 4, 20, 23], ["St. Pauli", 12, 3, 6, 3, 15, 16], ["Hannover 96", 12, 4, 3, 5, 14, 19], ["TSV Eintracht Braunschweig", 12, 4, 2, 6, 18, 19], ["VfL Bochum", 12, 4, 2, 6, 11, 15], ["SpVgg Greuther Fürth", 12, 3, 3, 6, 14, 21], ["SV Darmstadt 98", 12, 3, 3, 6, 12, 22], ["Energie Cottbus", 11, 2, 5, 4, 18, 20], ["VfL Osnabrück", 11, 3, 2, 6, 14, 18], ["Dynamo Dresden", 11, 3, 2, 6, 15, 20], ["Karlsruher SC", 11, 3, 2, 6, 15, 24], ["Holstein Kiel", 12, 1, 5, 6, 11, 17]], "SB": [["Palermo", 12, 8, 3, 1, 26, 16], ["Modena", 12, 8, 2, 2, 22, 10], ["Ascoli", 12, 5, 6, 1, 19, 9], ["Mantova", 11, 5, 4, 2, 15, 11], ["Pisa", 12, 5, 4, 3, 21, 17], ["Sudtirol", 12, 4, 6, 2, 14, 12], ["Cesena", 12, 4, 6, 2, 14, 14], ["US Avellino", 11, 4, 4, 3, 16, 11], ["Hellas Verona", 12, 4, 4, 4, 19, 15], ["Benevento", 12, 4, 4, 4, 16, 14], ["Padova", 11, 4, 3, 4, 12, 13], ["Cremonese", 12, 4, 3, 5, 14, 13], ["Sampdoria", 12, 4, 2, 6, 14, 19], ["Carrarese", 12, 4, 1, 7, 10, 14], ["Juve Stabia", 12, 4, 4, 4, 12, 13], ["Arezzo", 11, 3, 2, 6, 9, 20], ["Virtus Entella", 12, 2, 4, 6, 11, 15], ["Vicenza", 12, 2, 4, 6, 16, 26], ["Empoli", 12, 2, 3, 7, 12, 20], ["Catanzaro", 12, 2, 3, 7, 14, 24]], "L2": [["Saint-Étienne", 13, 10, 1, 2, 26, 11], ["AS Nancy Lorraine", 13, 9, 1, 3, 18, 9], ["Montpellier", 13, 7, 3, 3, 18, 10], ["Stade de Reims", 13, 5, 6, 2, 24, 16], ["Metz", 13, 5, 5, 3, 22, 20], ["Pau", 13, 6, 2, 5, 17, 15], ["Red Star FC 93", 13, 6, 2, 5, 16, 18], ["Annecy", 13, 6, 1, 6, 18, 20], ["Dijon FCO", 13, 5, 3, 5, 21, 20], ["Rodez Aveyron", 13, 5, 1, 7, 20, 24], ["Dunkerque", 12, 4, 3, 5, 17, 17], ["Guingamp", 13, 4, 2, 7, 17, 21], ["Boulogne", 13, 2, 7, 4, 11, 10], ["Nantes", 12, 3, 3, 6, 14, 18], ["Stade Laval", 13, 3, 3, 7, 15, 23], ["Clermont Foot", 13, 1, 8, 4, 13, 19], ["Sochaux", 12, 2, 5, 5, 8, 15], ["Grenoble", 12, 3, 2, 7, 13, 22]]});   // v4.33b: demais ligas (ESPN, 22/11/2026). Ucrânia e Portugal 2 não carregaram (site fora do ar).
  const APELIDO = { 'brighton & hove albion': 'brighton', 'afc bournemouth': 'bournemouth', 'newcastle united': 'newcastle', 'tottenham hotspur': 'tottenham',
    'inter': 'internazionale', 'milan': 'ac milan', 'roma': 'as roma', 'bayern munich': 'bayern de munique', 'f.c. kobenhavn': 'copenhague', 'f.c. københavn': 'copenhague', 'guadalajara': 'chivas', 'd.c. united': 'dc united', 'lafc': 'los angeles fc' };
  const nk = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i').replace(/İ/g, 'i').toLowerCase().trim();
  const PARE = new Set(['fc', 'sc', 'sk', 'cf', 'ac', 'afc', 'kv', 'kvc', 'kaa', 'rc', 'royal', 'club', 'de', 'sv', 'tsv', 'vfl', 'vfb', 'spvgg', 'us', 'as', 'ssc', 'cd', 'ud', 'nfc', 'fk', 'if', 'bk', 'al', 'the', 'and', 'of', 'u']);
  const tok = s => nk(s).replace(/ø/g, 'o').replace(/æ/g, 'ae').replace(/å/g, 'a').split(/[^a-z0-9]+/).filter(w => w.length >= 3 && !PARE.has(w));
  const pontos = (a, b) => { const A = tok(a), B = tok(b); let p = 0; A.forEach(x => { if (B.some(y => y === x || (x.length >= 5 && y.length >= 5 && (y.startsWith(x.slice(0, 5)) || x.startsWith(y.slice(0, 5)))))) p++; }); return p; };
  /* v4.37: os dados reais de 22/11/2026 são só para o save que já estava nessa altura.
     Save novo: as ligas de fora começam do zero e jogam as próprias rodadas. Temporadas seguintes também. */
  function liberado(){
    if (!S || S.ligasDoZero || criando) return false;
    if (S.tabReaisTemp == null) S.tabReaisTemp = S.temporada;
    return S.temporada === S.tabReaisTemp;
  }
  let criando = false;
  if (typeof novoJogo === 'function') {
    const _nj = novoJogo;
    window.novoJogo = novoJogo = function(){ criando = true; try { const r = _nj.apply(this, arguments); try { if (S) S.ligasDoZero = true; } catch (e) {} return r; } finally { criando = false; } };
  }
  function aplicar(){
    if (!S || !S.teams || S.tabReais2611 === S.temporada || !liberado()) return false;
    // só aplica com as ligas já criadas (elas nascem quando a aba abre)
    const prontas = Object.keys(T).filter(d => S.teams.filter(t => t.div === d).length >= 10);
    if (!prontas.length) return false;
    S.tabReaisFeitas = S.tabReaisFeitas || {};
    let mexeu = false;
    prontas.forEach(div => {
      if (S.tabReaisFeitas[div] === S.temporada) return;
      const times = S.teams.filter(t => t.div === div), porNome = new Map(times.map(t => [nk(t.name), t]));
      let ok = 0; const usados = new Set(), sobras = [];
      // 1º nome igual/apelido; 2º palavras em comum (ex.: "Ajax Amsterdam" x "Ajax", "Brøndby IF" x "Brondby")
      const pares = [], gravar = (t, l) => { pares.push([t, l]); usados.add(t); ok++; };
      T[div].forEach(l => {
        const k = nk(l[0]), t = porNome.get(k) || porNome.get(APELIDO[k] || '');
        if (t && !usados.has(t)) gravar(t, l); else sobras.push(l);
      });
      sobras.forEach(l => {
        const cand = times.filter(t => !usados.has(t)).map(t => ({ t, p: pontos(l[0], t.name) })).filter(x => x.p > 0).sort((a, b) => b.p - a.p);
        if (cand.length && (cand.length === 1 || cand[0].p > cand[1].p)) gravar(cand[0].t, l);
      });
      S.tabReaisFeitas[div] = S.temporada;
      // só aplica quando a lista de clubes do jogo bate com a real (senão a tabela ficaria meio real, meio inventada)
      if (ok < Math.max(times.length, T[div].length) * .8) { console.info(`FootVR: ${div} mantém os números do jogo (só ${ok} de ${T[div].length} clubes reais existem no jogo).`); return; }
      pares.forEach(([t, l]) => { const [, j, v, e, d, gp, gc] = l; t.st = { j, v, e, d, gp, gc }; t.ult = []; });
      S.ligaIni33 = S.ligaIni33 || {}; S.ligaIni33[div] = S.temporada;   // não rejogar essa liga
      S.tabReaisOk = S.tabReaisOk || {}; S.tabReaisOk[div] = true;
      mexeu = true;
      console.info(`FootVR: ${div} com a classificação real de ${DATA} (${ok}/${T[div].length} clubes).`);
    });
    return mexeu;
  }
  /* v4.35: estatísticas dos jogadores (gols, assistências, cartões, jogos) coerentes com a tabela real:
     os gols de cada time são divididos entre os jogadores dele (atacante e overall maior marcam mais),
     assistências ~70% dos gols, ~1,9 amarelo por jogo e algumas expulsões. Daí em diante os jogos do jogo somam normalmente. */
  const PESO_G = { ATA: 6, CA: 6, SA: 5, PE: 4, PD: 4, MEI: 3, MC: 1.4, VOL: 1, LE: .7, LD: .7, LAT: .7, ALE: .9, ALD: .9, ZAG: .6, GOL: 0 };
  const PESO_A = { MEI: 4.5, PE: 4, PD: 4, SA: 3, ATA: 2.5, CA: 2.2, MC: 2.2, LE: 2, LD: 2, LAT: 2, ALE: 2.4, ALD: 2.4, VOL: 1.1, ZAG: .35, GOL: .05 };
  const PESO_C = { VOL: 3, ZAG: 2.6, LE: 2.1, LD: 2.1, LAT: 2.1, MC: 2, ALE: 1.6, ALD: 1.6, MEI: 1.3, PE: 1.1, PD: 1.1, SA: 1, ATA: 1, CA: 1, GOL: .3 };
  const rnd = (a, b) => a + Math.random() * (b - a);
  // teto: quem não está no ranking real não pode passar do último nome do ranking
  function sortear(lista, peso, n, campo, teto){
    for (let i = 0; i < n; i++) {
      const ok = lista.filter(x => !x.fixo || !x.fixo[campo]).filter(x => teto == null || x.e[campo] < teto);
      const tot = ok.reduce((s, x) => s + peso(x), 0); if (!tot) return;
      let r = Math.random() * tot; for (const x of ok) { r -= peso(x); if (r <= 0) { x.e[campo]++; break; } }
    }
  }
  /* v4.37: artilheiros/assistências REAIS (ESPN 22/11/2026). Quem está no ranking real recebe o número real;
     o resto dos gols do time (tabela real) é dividido entre os outros, sem ninguém passar do último do ranking.
     Cartões: a ESPN só dá o total por time — o total é real, a divisão entre jogadores é do jogo. */
  const R = window.FV_ART_REAIS || {};
  const nomeK = s => nk(s).replace(/ø/g, 'o').replace(/æ/g, 'ae').replace(/å/g, 'a').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, ' ').trim();
  function mapaReal(lista, jogadores){
    const m = new Map(); if (!lista) return { min: null, m };
    const porK = new Map(); jogadores.forEach(p => { const k = nomeK(p.name); if (!porK.has(k)) porK.set(k, []); porK.get(k).push(p); });
    const solto = k => { const w = k.split(' '); return w.length > 1 ? w[0][0] + ' ' + w[w.length - 1] : null; };
    const porSolto = new Map(); jogadores.forEach(p => { const k = solto(nomeK(p.name)); if (k) { if (!porSolto.has(k)) porSolto.set(k, []); porSolto.get(k).push(p); } });
    lista.forEach(([n, v]) => {
      const k = nomeK(n), ex = porK.get(k);
      if (ex && ex.length === 1) { m.set(ex[0], v); return; }
      if (ex) return;   // homônimos: não chuta
      const c = porSolto.get(solto(k)) || [];
      if (c.length === 1 && !m.has(c[0]) && !lista.some(([n2]) => n2 !== n && nomeK(n2) === nomeK(c[0].name))) m.set(c[0], v);
    });
    return { min: Math.min(...lista.map(l => l[1])), m };
  }
  function cartoesDoTime(t, div){
    const c = R[div] && R[div].c; if (!c) return null;
    const k = nk(t.name); let melhor = null, mp = 0;
    c.forEach(l => { const p = nk(l[0]) === k ? 99 : pontos(l[0], t.name); if (p > mp) { mp = p; melhor = l; } });
    return melhor;
  }
  function statsDoTime(t, div, RG, RA){
    RG = RG || { min: null, m: new Map() }; RA = RA || { min: null, m: new Map() };
    const st = t.st, J = st && st.j; if (!J) return false;
    const ps = (t.players || []).filter(Boolean);
    ps.forEach(p => { const o = p.est && p.est.temp === S.temporada && p.est[div]; if (o) { p.goals = Math.max(0, (p.goals || 0) - (o.g || 0)); p.ast = Math.max(0, (p.ast || 0) - (o.a || 0)); } });
    const est = p => { if (!p.est || p.est.temp !== S.temporada) p.est = { temp: S.temporada, liga: { j: 0, g: 0, a: 0, am: 0, vm: 0 }, copa: { j: 0, g: 0, a: 0, am: 0, vm: 0 } }; return p.est[div] = { j: 0, g: 0, a: 0, am: 0, vm: 0 }; };
    const gols = ps.filter(p => p.pos === 'GOL').sort((a, b) => b.ovr - a.ovr), linha = ps.filter(p => p.pos !== 'GOL').sort((a, b) => b.ovr - a.ovr);
    const L = [];
    gols.forEach((p, i) => { const e = est(p); e.j = i === 0 ? J : i === 1 ? Math.round(J * rnd(0, .15)) : 0; L.push({ p, e }); });
    linha.forEach((p, i) => { const e = est(p); e.j = Math.round(J * (i < 10 ? rnd(.75, 1) : i < 17 ? rnd(.3, .65) : rnd(0, .2))); L.push({ p, e }); });
    let gReal = 0, aReal = 0;
    L.forEach(x => {
      const g = RG.m.has(x.p) ? RG.m.get(x.p) : null, a = RA.m.has(x.p) ? RA.m.get(x.p) : null;
      if (g != null || a != null) { x.fixo = {}; if (x.e.j < Math.round(J * .75)) x.e.j = Math.max(1, Math.round(J * rnd(.75, 1))); }
      if (g != null) { x.e.g = g; x.fixo.g = 1; gReal += g; }
      if (a != null) { x.e.a = a; x.fixo.a = 1; aReal += a; }
    });
    const jogou = L.filter(x => x.e.j > 0), f = x => x.e.j / J * Math.max(.3, (x.p.ovr - 50) / 20);
    const real = !!R[div];
    // o que sobrar e não couber (teto) fica como gol contra
    sortear(jogou, x => (PESO_G[x.p.pos] ?? 1.5) * f(x) * f(x), Math.max(0, (st.gp || 0) - gReal), 'g', real ? RG.min : null);
    sortear(jogou, x => (PESO_A[x.p.pos] ?? 1.5) * f(x), Math.max(0, Math.round((st.gp || 0) * rnd(.62, .78)) - aReal), 'a', real ? RA.min : null);
    const cr = cartoesDoTime(t, div);
    sortear(jogou, x => (PESO_C[x.p.pos] ?? 1.5) * x.e.j / J, cr ? cr[1] : Math.round(J * rnd(1.6, 2.2)), 'am');
    sortear(jogou, x => (PESO_C[x.p.pos] ?? 1.5) * x.e.j / J, cr ? cr[2] : Math.round(J * rnd(0, .12)), 'vm');
    L.forEach(({ p, e }) => { p.goals = (p.goals || 0) + e.g; p.ast = (p.ast || 0) + e.a; });
    return true;
  }
  // a liga recebeu a tabela real? (saves de antes da v4.37 não têm a marca: confere pelo nº de jogos, que é bem menor que o do Brasileirão)
  function foiReal(div){
    if (!S || !T[div]) return false;
    if (S.tabReaisOk && S.tabReaisOk[div]) return true;
    if (!S.tabReaisFeitas || S.tabReaisFeitas[div] == null) return false;
    const times = S.teams.filter(t => t.div === div); if (!times.length) return false;
    const js = T[div].map(l => l[1]), mx = Math.max(...js), mn = Math.min(...js);
    const media = times.reduce((s, t) => s + ((t.st && t.st.j) || 0), 0) / times.length;
    const ok = media >= mn - 1 && media <= mx + 6 && times.filter(t => T[div].some(l => t.st && t.st.j >= l[1] && t.st.gp >= l[5])).length >= times.length * .8;
    if (ok) { S.tabReaisOk = S.tabReaisOk || {}; S.tabReaisOk[div] = true; }
    return ok;
  }
  function statsReais(){
    if (!S || !S.tabReaisFeitas || !liberado()) return false;
    S.statsReais437 = S.statsReais437 || {};   // v4.37: refaz uma vez com os artilheiros reais
    let mexeu = false;
    Object.keys(T).forEach(div => {
      if (S.tabReaisFeitas[div] !== S.temporada || S.statsReais437[div] === S.temporada) return;
      S.statsReais437[div] = S.temporada;
      // só nas ligas que receberam a tabela real (as que mantiveram os números do jogo já têm estatística dos próprios jogos)
      const times = S.teams.filter(t => t.div === div);
      if (!foiReal(div)) return;
      const todos = times.flatMap(t => (t.players || []).filter(Boolean));
      const RG = mapaReal(R[div] && R[div].g, todos), RA = mapaReal(R[div] && R[div].a, todos);
      times.forEach(t => { if (statsDoTime(t, div, RG, RA)) mexeu = true; });
      console.info(`FootVR: ${div} com artilheiros, assistências e cartões coerentes com a tabela real.`);
    });
    return mexeu;
  }
  const _r = render;
  window.render = render = function(){
    const r = _r.apply(this, arguments);
    try { const a = aplicar(), b = statsReais(); if (a || b) return render.apply(this, arguments); } catch (e) { console.warn('tabelas reais', e); }
    return r;
  };
  window.FV_TABELAS_REAIS = { T, R, aplicar, DATA, statsReais, liberado, foiReal };
})();
