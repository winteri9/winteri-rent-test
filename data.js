import { steamMedia } from './media.js';

export const platforms = {
  all: { name: 'Все платформы', color: '#639cc5' },
  steam: { name: 'Steam', color: '#5dcaff' },
  epic: { name: 'Epic Games', color: '#b4c6e4' },
  xbox: { name: 'Xbox', color: '#55e693' },
  playstation: { name: 'PlayStation', color: '#519dff' },
  rockstar: { name: 'Rockstar', color: '#ffb84e' },
  ubisoft: { name: 'Ubisoft', color: '#c4b8ff' }
};

export const terms = { 1: '1 день', 3: '3 дня', 7: '7 дней' };

// Порядок массива задаёт редакционную подборку. Методика описана в SOURCES.md.
const entries = [
  ['gta-vi','GTA VI',null,299,2026,'Открытый мир','playstation xbox',[1,3,7],'Джейсон и Лусия оказываются в центре преступной истории, которая ведёт от неоновых улиц Вайс-Сити до болот и побережья вымышленного штата Леонида.','Grand Theft Auto 6 ГТА 6 ГТА VI','https://www.rockstargames.com/VI/out-now'],
  ['red-dead-redemption-2','Red Dead Redemption 2',1174180,249,2018,'Открытый мир','steam epic xbox playstation rockstar',[1,3,7],'Артур Морган и банда Ван дер Линде скрываются после неудачного ограбления. Путешествуйте по умирающему Дикому Западу, охотьтесь и решайте, кому остаться верным.','RDR2 RDR 2 РДР 2','https://www.rockstargames.com/reddeadredemption2'],
  ['cyberpunk-2077','Cyberpunk 2077',1091500,199,2020,'Ролевые','steam epic xbox playstation',[1,3,7],'Станьте наёмником Ви в Найт-Сити. Выбирайте импланты, стиль боя и союзников в истории о власти, памяти и цене бессмертия.','Киберпанк','https://www.cyberpunk.net/'],
  ['gta-v','GTA V',3240220,149,2013,'Открытый мир','steam epic xbox playstation rockstar',[1,3,7],'Три героя, одна серия ограблений и целый Лос-Сантос для исследования. Переключайтесь между Майклом, Франклином и Тревором по мере развития истории.','Grand Theft Auto 5 ГТА 5 ГТА V','https://www.rockstargames.com/gta-v'],
  ['modern-warfare-4','Call of Duty: Modern Warfare 4',4435490,279,2026,'Шутеры','steam xbox playstation',[1,3,7],'Новая кампания Infinity Ward ведёт от Корейского полуострова до операций капитана Прайса. Помимо кампании, в игре есть сетевые режимы и режим DMZ.','COD MW4 Кол оф Дьюти','https://www.callofduty.com/modernwarfare4'],
  ['elden-ring','Elden Ring',1245620,199,2022,'Ролевые','steam xbox playstation',[1,3,7],'Пройдите через Междуземье среди руин и живых легенд. Исследуйте мир в своём темпе, создайте собственный билд и бросьте вызов полубогам.','Элден Ринг','https://en.bandainamcoent.eu/elden-ring/elden-ring'],
  ['ea-sports-fc-27','EA SPORTS FC 27',4080220,259,2026,'Спорт и гонки','steam xbox playstation',[1,3],'Футбольный симулятор EA SPORTS с клубами и сборными, режимами карьеры и сетевыми матчами.','ФИФА FIFA FC27','https://www.ea.com/games/ea-sports-fc/fc-27'],
  ['forza-horizon-5','Forza Horizon 5',1551360,189,2021,'Спорт и гонки','steam xbox playstation',[1,3,7],'Гоночный фестиваль в открытом мире Мексики. Асфальт, пустыня, джунгли и вулкан дают возможность испытать разные автомобили и классы заездов.','Форза','https://forza.net/horizon5'],
  ['arc-raiders','ARC Raiders',1808500,249,2025,'Шутеры','steam epic xbox playstation',[1,3],'Выходите на поверхность за припасами, избегайте машин ARC и других рейдеров и доберитесь до эвакуации в шутере от третьего лица.','Арк Рейдерс','https://arcraiders.com/'],
  ['hogwarts-legacy','Hogwarts Legacy',990080,199,2023,'Ролевые','steam epic xbox playstation',[1,3,7],'Исследуйте Хогвартс XIX века, изучайте заклинания, приручайте магических существ и разгадывайте тайну древней магии.','Хогвартс Наследие Гарри Поттер','https://www.hogwartslegacy.com/'],
  ['god-of-war','God of War',1593500,149,2018,'Приключения','steam epic playstation',[1,3,7],'Кратос и Атрей отправляются в путешествие сквозь земли скандинавских мифов. Их путь меняет отношения отца и сына.','Год оф Вар Бог войны','https://www.playstation.com/en-us/games/god-of-war/'],
  ['baldurs-gate-3','Baldur’s Gate 3',1086940,249,2023,'Ролевые','steam xbox playstation',[1,3,7],'Соберите отряд в Забытых Королевствах. Пошаговые сражения и решения персонажей определяют ход приключения по правилам Dungeons & Dragons.','Baldurs Gate 3 BG3 Балдурс Гейт','https://baldursgate3.game/'],
  ['battlefield-6','Battlefield 6',2807960,249,2025,'Шутеры','steam epic xbox playstation',[1,3,7],'Командный шутер с пехотой, техникой и разрушаемым окружением. Кроме сетевых сражений доступна сюжетная кампания.','Батлфилд BF6','https://www.ea.com/games/battlefield/battlefield-6'],
  ['rainbow-six-siege','Rainbow Six Siege',359550,149,2015,'Шутеры','steam epic xbox playstation ubisoft',[1,3],'Тактический шутер о противостоянии двух отрядов. У каждого оперативника свой гаджет, а стены и проходы меняют план штурма прямо во время раунда.','R6 Siege X Сидж Радуга','https://www.ubisoft.com/en-us/game/rainbow-six/siege'],
  ['modern-warfare-iii','Call of Duty: Modern Warfare III',2519060,199,2023,'Шутеры','steam xbox playstation',[1,3,7],'Отряд 141 противостоит Владимиру Макарову. Кампания дополняется сетевыми картами и режимом «Зомби» с открытой зоной.','COD MWIII MW3 Кол оф Дьюти','https://www.callofduty.com/modernwarfare3'],
  ['horizon-forbidden-west','Horizon Forbidden West',2420110,189,2022,'Приключения','steam epic playstation',[1,3,7],'Элой отправляется на Запретный Запад, где новые племена и машины становятся частью расследования угрозы всему живому.','Horizon Горизонт','https://www.playstation.com/en-us/games/horizon-forbidden-west/']
];

export const games = entries.map(([id,title,steam,price,year,genre,stores,days,description,aliases,official]) => {
  const media = steamMedia[steam];
  const cover = media?.cover ?? 'assets/gta-vi-card.webp';
  const pictures = media ? [cover, ...media.screens] : [0,1,2,3].map(n => 'assets/gta-vi-'+n+'.webp');
  return { id,title,steam,price,year,genre,platforms:stores.split(' '),days,description,aliases,official,cover,pictures };
});

export const findGame = id => games.find(game => game.id === id);
