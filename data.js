// Content for Anna's Unicorn Adventure. Shared by the game page and the audio builder.
var D = (function(){
const norm = s => String(s).replace(/[\u2018\u2019]/g,"'").replace(/[\u201c\u201d]/g,'"').replace(/\s+/g,' ').trim().toLowerCase();
const wkey = s => 'w:' + String(s).toLowerCase().replace(/[\u2018\u2019]/g,"'").replace(/[^a-z']/g,'').replace(/^'+|'+$/g,'').replace(/'s$/,"'s");
const tkey = s => 't:' + norm(s);

// sound key: [IPA sound, keyword]
const SND = {
 a:['æː','apple'],e:['ɛː','egg'],i:['ɪː','insect'],o:['ɒː','octopus'],u:['ʌː','umbrella'],
 a_e:['eɪ','cake'],i_e:['aɪ','bike'],o_e:['əʊ','bone'],u_e:['juː','cube'],
 ai:['eɪ','rain'],ay:['eɪ','play'],ee:['iː','tree'],ea:['iː','leaf'],igh:['aɪ','night'],oa:['əʊ','boat'],ow:['əʊ','snow'],ow2:['aʊ','cow'],ou:['aʊ','cloud'],oo:['uː','moon'],
 ar:['ɑː','car'],or:['ɔː','fork'],er:['ɜː','her'],ir:['ɜː','bird'],oi:['ɔɪ','coin'],oy:['ɔɪ','boy'],aw:['ɔː','paw'],y_ee:['iː','happy'],y_igh:['aɪ','fly'],
 silent:[null,'This e is quiet. It is a magic e.'],
 b:['bə','bat'],c:['kə','cat'],k:['kə','kite'],ck:['kə','duck'],d:['də','dog'],f:['fːː','fish'],ff:['fːː','puff'],g:['gə','goat'],g_j:['dʒə','giraffe'],h:['hə','hat'],j:['dʒə','jam'],
 l:['lːː','leg'],ll:['lːː','bell'],m:['mːː','map'],n:['nːː','net'],p:['pə','pig'],r:['ɹːː','red'],rr:['ɹːː','carrot'],s:['sːː','sun'],s_z:['zːː','rose'],t:['tə','top'],tt:['tə','kitten'],
 v:['vːː','van'],w:['wə','web'],x:['ks','fox'],y:['jə','yes'],z:['zːː','zip'],sh:['ʃːː','ship'],ch:['tʃə','chip'],th:['θːː','thumb'],ng:['ŋːː','ring'],qu:['kwə','queen'],ph:['fːː','phone']
};

// word banks by level: [word, tokens ("g" or "g=soundkey", "|" = syllable break), picture]
const WORDS = {
1:[['cat','c a t','🐱'],['dog','d o g','🐶'],['pig','p i g','🐷'],['hat','h a t','🎩'],['bed','b e d','🛏️'],['sun','s u n','☀️'],['bus','b u s','🚌'],['fox','f o x','🦊'],['box','b o x','📦'],['web','w e b','🕸️'],['map','m a p','🗺️'],['van','v a n','🚐'],['bat','b a t','🦇'],['hen','h e n','🐔'],['bug','b u g','🐛'],['jet','j e t','✈️'],['ship','sh i p','🚢'],['fish','f i sh','🐟'],['chick','ch i ck','🐤'],['duck','d u ck','🦆'],['shell','sh e ll','🐚'],['sock','s o ck','🧦'],['ring','r i ng','💍'],['king','k i ng','🤴']],
2:[['frog','f r o g','🐸'],['crab','c r a b','🦀'],['drum','d r u m','🥁'],['flag','f l a g','🚩'],['sled','s l e d','🛷'],['truck','t r u ck','🚚'],['clock','c l o ck','⏰'],['tent','t e n t','⛺'],['milk','m i l k','🥛'],['plant','p l a n t','🪴'],['snake','s n a=a_e k e=silent','🐍'],['cake','c a=a_e k e=silent','🎂'],['bike','b i=i_e k e=silent','🚲'],['kite','k i=i_e t e=silent','🪁'],['bone','b o=o_e n e=silent','🦴'],['rose','r o=o_e s=s_z e=silent','🌹'],['cube','c u=u_e b e=silent','🧊'],['grapes','g r a=a_e p e=silent s','🍇']],
3:[['rain','r ai n','🌧️'],['train','t r ai n','🚆'],['snail','s n ai l','🐌'],['boat','b oa t','⛵'],['goat','g oa t','🐐'],['coat','c oa t','🧥'],['tree','t r ee','🌳'],['bee','b ee','🐝'],['sheep','sh ee p','🐑'],['moon','m oo n','🌙'],['spoon','s p oo n','🥄'],['night','n igh t','🌃'],['light','l igh t','💡'],['star','s t ar','⭐'],['car','c ar','🚗'],['fork','f or k','🍴'],['cow','c ow=ow2','🐄'],['cloud','c l ou d','☁️'],['bird','b ir d','🐦'],['leaf','l ea f','🍃'],['snow','s n ow','❄️'],['coin','c oi n','🪙'],['shark','sh ar k','🦈'],['queen','qu ee n','👸'],['owl','ow=ow2 l','🦉'],['boy','b oy','👦']],
4:[['sunset','s u n | s e t','🌅'],['rocket','r o ck | e t','🚀'],['rabbit','r a b | b i t','🐇'],['robot','r o=o_e | b o t','🤖'],['pumpkin','p u m p | k i n','🎃'],['dragon','d r a | g o n','🐉'],['unicorn','u=u_e | n i | c or n','🦄'],['rainbow','r ai n | b ow','🌈'],['hotdog','h o t | d o g','🌭'],['sandwich','s a n d | w i ch','🥪'],['picnic','p i c | n i c','🧺'],['laptop','l a p | t o p','💻'],['popcorn','p o p | c or n','🍿'],['cupcake','c u p | c a=a_e k e=silent','🧁'],['snowman','s n ow | m a n','⛄'],['sunflower','s u n | f l ow=ow2 | er','🌻'],['toothbrush','t oo th | b r u sh','🪥'],['butterfly','b u tt | er | f l y=y_igh','🦋']],
5:[['crown','c r ow=ow2 n','👑'],['scarf','s c ar f','🧣'],['splash','s p l a sh','💦'],['string','s t r i ng','🧵'],['strawberry','s t r aw | b e rr | y=y_ee','🍓'],['giraffe','g=g_j i | r a ff e=silent','🦒'],['parrot','p a rr | o t','🦜'],['elephant','e | l e | ph a n t','🐘'],['dolphin','d o l | ph i n','🐬'],['chicken','ch i ck | e n','🐔'],['kitten','k i tt | e n','🐱'],['mushroom','m u sh | r oo m','🍄'],['thunder','th u n | d er','⛈️'],['present','p r e | s=s_z e n t','🎁'],['spider','s p i=i_e | d er','🕷️'],['tiger','t i=i_e | g er','🐯'],['monkey','m o=u n | k ey=y_ee','🐒']]
};
const TILE_POOL = ['a','e','i','o','u','s','t','p','n','m','b','d','r','l','sh','ch','th','ck','ee','ai','oa','igh','ar','or','ow','ou','er','oo'];

const SIGHT = {
1:['said','was','they','you','are','have','like','some','come','here','do','of','what','one','were','there'],
2:['where','could','would','should','because','people','friend','water','again','who','many','any','once','your','their','little'],
3:['laugh','through','thought','enough','beautiful','different','answer','together','know','write','eight','every','great','pretty','after','busy'],
4:['whole','eye','money','half','father','mother','move','sure','sugar','clothes','straight','caught','island','listen','heart','touch']
};

const RIDDLES = {
1:[['I am pink and I say oink. What am I?',['a pig','a cat','a hen']],['I am hot and yellow. I am up in the sky. What am I?',['the sun','the moon','a cloud']],['I have a shell on my back. I am very slow. What am I?',['a snail','a frog','a fox']],['I am green and I can hop. I like ponds. What am I?',['a frog','a bee','a sheep']],['I am white and soft. I say baa. What am I?',['a sheep','a duck','a dog']],['You put me on your head when it is cold. What am I?',['a hat','a sock','a cup']],['I go buzz and I make honey. What am I?',['a bee','a bat','a bug']]],
2:[['I have a long neck and spots. I eat leaves from tall trees. What am I?',['a giraffe','a mouse','a duck']],['I fall from the clouds and make puddles. What am I?',['rain','sand','leaves']],['I have eight legs and I spin a web. What am I?',['a spider','a snail','a fish']],['I have a trunk, but I am not a tree. What am I?',['an elephant','a shark','an owl']],['I come out at night and I say hoot. What am I?',['an owl','a hen','a cow']],['I am cold and white. You can make a man out of me. What am I?',['snow','milk','paper']],['I have hands and a face, but I can not smile. I tell you the time. What am I?',['a clock','a doll','a robot']]],
3:[['I have wings, but I am not a bird. I glow at night in the forest. What am I?',['a firefly','a fish','a stone']],['The more of me you take, the more you leave behind. What am I?',['footsteps','apples','coins']],['I have keys, but I can not open a door. What am I?',['a piano','a car','a chest']],['I go up when the rain comes down. What am I?',['an umbrella','a kite','a boat']],['I am full of holes, but I can still hold water. What am I?',['a sponge','a cup','a bucket']],['I have a neck but no head. What am I?',['a bottle','a giraffe','a sock']],['What gets wetter the more it dries?',['a towel','the sun','a fire']]]
};

const PATHS = {
1:[['We want a drink of water.',['to the pond','to the hill','to the shed']],['We want to pick apples.',['to the apple tree','to the sand','to the rocks']],['It is wet. We need to get out of the rain.',['to the cave','to the pond','to the top of the hill']],['We want to see the ducks.',['to the pond','to the den','to the log']],['We are hungry for carrots.',['to the carrot patch','to the river','to the rocks']],['We want to sleep.',['to the cosy den','to the windy hill','to the wet bog']]],
2:[['The bunny wants to dig a new home.',['to the soft green field','to the hard grey rocks','to the deep river']],['We need to see far away.',['up the tall hill','into the dark cave','down the deep well']],['Brr! We are too cold.',['to the warm fire','to the snowy peak','to the icy lake']],['We want to hear the birds sing.',['to the leafy trees','to the empty cave','to the dusty road']],['We need to cross the river.',['to the wooden bridge','to the old barn','to the flower bed']],['Our boots are muddy. We need to wash them.',['to the clear stream','to the hay barn','to the sandy path']]],
3:[['The sun is too hot. We need some shade.',['under the shady oak tree','across the sunny meadow','along the dry riverbed']],['We are lost. We need someone who knows the way.',['to the wise old owl','to the sleeping bear','to the noisy frogs']],['We want to find shiny crystals.',['into the sparkling cave','through the muddy swamp','past the haystack']],['It will be dark soon. We need some light.',['to the glowing mushrooms','to the shadowy pond','to the sleepy sheep']],['We need to climb the mountain.',['along the rocky trail','through the sunflower field','into the cosy den']],['We want to send a message to the castle.',['to the friendly messenger bird','to the grumpy troll','to the quiet snail']]]
};

const BUILD = {
1:[['🦊📦','The fox is in the box.'],['🐷','A pig can dig.'],['☀️','The sun is hot.'],['🐸','I can see a frog.'],['🐱','The cat sat on a mat.'],['🐔🥚','The hen has an egg.'],['🐶🛏️','The dog is on the bed.']],
2:[['🐌🍃','The snail is on a leaf.'],['🐐🌧️','The goat is in the rain.'],['🐝🌳','A bee is in the tree.'],['🦉🌙','The owl can see at night.'],['🚂','The train is going fast.'],['⛵','My boat can float.'],['🐄','The cow is in the green field.']],
3:[['🐉🏰','The dragon flew over the castle.'],['🐇🥕','Three rabbits are eating carrots.'],['🦄🌈','The unicorn jumped over the rainbow.'],['🧺☀️','We had a picnic in the sunny park.'],['🐱💤','My kitten is sleeping on the bed.'],['🦋🌻','A butterfly landed on the sunflower.'],['🐬','The dolphin splashed in the waves.']]
};
const EXTRA_TILES = ['big','red','ran','is','can','the','a','sad','up'];

const PLACE = [[1,'cat',['cat','cot','cut']],[1,'ship',['ship','shop','chip']],[2,'crab',['crab','crib','grab']],[2,'bike',['bike','bake','back']],[3,'boat',['boat','bat','boot']],[3,'night',['night','nut','knit']],[4,'rocket',['rocket','racket','locket']],[4,'rainbow',['rainbow','rainy','raincoat']],[5,'giraffe',['giraffe','graph','gruff']],[5,'elephant',['elephant','element','eleven']]];

const NAMES = ['Sparkle','Luna','Rosie','Stardust','Daisy','Willow','Twinkle','Moonbeam'];

const SCENES = [
 {id:'forest',n:'Whispering Forest',fly:'fly'},
 {id:'fields',n:'Sunflower Fields',fly:'bubble'},
 {id:'river',n:'Crystal River',fly:'bubble'},
 {id:'mountains',n:'Cloud Mountains',fly:'bubble'},
 {id:'castle',n:'Moonlight Castle',fly:'fly'}
];
const FRIENDS = {pip:['Pip the fox','🦊'],clover:['Clover the bunny','🐰'],splash:['Splash the otter','🦦'],hoot:['Hoot the owl','🦉'],ember:['Ember the dragon','🐉']};
const TREASURES = {acorn:['Golden acorn','🌰'],lamp:['Glowing mushroom','🍄'],crown:['Flower crown','🌸'],crystal:['Rainbow crystal','💎'],bell:['Silver bell','🔔'],medal:['Bravest unicorn medal','🏅']};


// look-alike pictures used only as wrong answers in Stepping Stones
const LOOK = {cat:[['cap','🧢'],['can','🥫']],hat:[['hut','🛖'],['ham','🍖']],bed:[['bag','👜'],['bell','🔔']],fox:[['fog','🌫️'],['fork','🍴']],box:[['bow','🎀'],['bus','🚌']],
 map:[['mop','🧹'],['cap','🧢']],van:[['pan','🍳'],['vest','🦺']],bat:[['bag','👜'],['bath','🛁']],hen:[['pen','🖊️'],['ten','🔟']],bug:[['bag','👜'],['mug','☕']],
 jet:[['net','🥅'],['jam','🍯']],ship:[['shop','🏪'],['chip','🍟']],fish:[['dish','🍽️'],['fist','✊']],sock:[['sack','💰'],['rock','🪨']],dog:[['log','🪵'],['dig','⛏️']],
 pig:[['pin','📌'],['pit','🕳️']],sun:[['nut','🥜'],['bun','🍔']],duck:[['dock','⚓'],['deck','🛳️']],ring:[['rug','🧶'],['rink','⛸️']],web:[['wet','💧'],['wig','💇']],
 shell:[['shed','🛖'],['bell','🔔']],chick:[['chin','🧔'],['chip','🍟']],king:[['kite','🪁'],['kiss','💋']],
 frog:[['fog','🌫️'],['flag','🚩']],crab:[['cab','🚕'],['crib','🛏️']],drum:[['dress','👗'],['drip','💧']],flag:[['frog','🐸'],['flat','🏢']],sled:[['shed','🛖'],['bed','🛏️']],
 truck:[['track','🛤️'],['trunk','🐘']],clock:[['lock','🔒'],['block','🧱']],tent:[['ten','🔟'],['tank','🛢️']],milk:[['mill','🌾'],['mitt','🧤']],plant:[['plane','✈️'],['pants','👖']],
 snake:[['snail','🐌'],['cake','🎂']],cake:[['lake','🏞️'],['cape','🦸']],bike:[['bake','🥧'],['kite','🪁']],kite:[['kit','🧰'],['bite','🍪']],bone:[['cone','🍦'],['phone','📱']],
 rose:[['nose','👃'],['robe','🥋']],cube:[['tube','🧪'],['cub','🐻']],grapes:[['grass','🌱'],['grape','🍇']],
 rain:[['train','🚆'],['ring','💍']],train:[['rain','🌧️'],['tray','🍽️']],snail:[['nail','💅'],['snake','🐍']],boat:[['goat','🐐'],['coat','🧥']],goat:[['boat','⛵'],['gate','🚧']],coat:[['goat','🐐'],['cat','🐱']],
 tree:[['three','3️⃣'],['bee','🐝']],bee:[['tree','🌳'],['bed','🛏️']],sheep:[['ship','🚢'],['sleep','😴']],moon:[['spoon','🥄'],['mop','🧹']],spoon:[['moon','🌙'],['spin','🌀']],
 night:[['light','💡'],['knot','🪢']],light:[['night','🌃'],['lips','👄']],star:[['car','🚗'],['stairs','🪜']],car:[['star','⭐'],['cat','🐱']],fork:[['frog','🐸'],['cork','🍾']],
 cow:[['owl','🦉'],['cat','🐱']],cloud:[['clown','🤡'],['crowd','👥']],bird:[['bed','🛏️'],['beard','🧔']],leaf:[['loaf','🍞'],['leg','🦵']],snow:[['snail','🐌'],['bow','🎀']],
 coin:[['corn','🌽'],['cone','🍦']],shark:[['shirt','👕'],['park','🏞️']],queen:[['green','🟩'],['quilt','🛏️']],owl:[['bowl','🥣'],['cow','🐄']],boy:[['bow','🎀'],['toy','🧸']]};

const RHYMES = [[['cat','🐱'],['hat','🎩'],['bat','🦇']],[['fox','🦊'],['box','📦']],[['ring','💍'],['king','🤴']],[['boat','⛵'],['goat','🐐'],['coat','🧥']],
 [['rain','🌧️'],['train','🚆'],['chain','⛓️']],[['night','🌃'],['light','💡'],['kite','🪁']],[['star','⭐'],['car','🚗'],['jar','🫙']],[['moon','🌙'],['spoon','🥄']],
 [['tree','🌳'],['bee','🐝'],['key','🔑']],[['sock','🧦'],['rock','🪨'],['clock','⏰']],[['bug','🐛'],['mug','☕']],[['hen','🐔'],['pen','🖊️'],['ten','🔟']],
 [['fish','🐟'],['dish','🍽️']],[['cake','🎂'],['snake','🐍']],[['bone','🦴'],['cone','🍦'],['phone','📱']],[['rose','🌹'],['nose','👃']],[['duck','🦆'],['truck','🚚']],
 [['bed','🛏️'],['sled','🛷'],['bread','🍞']],[['frog','🐸'],['log','🪵'],['dog','🐶']],[['shell','🐚'],['bell','🔔']],[['bear','🐻'],['pear','🍐'],['chair','🪑']],
 [['mouse','🐭'],['house','🏠']],[['snail','🐌'],['whale','🐋'],['nail','💅']]];
const SILLY = [['The cat is on the mat.',1],['A fish can swim.',1],['The sun is hot.',1],['Birds can fly in the sky.',1],['We eat cake at a party.',1],['A cow says moo.',1],
 ['You wear a hat on your head.',1],['Snow is cold and white.',1],['A duck can swim in the pond.',1],['We sleep in a bed at night.',1],['Bees make honey.',1],['A clock tells the time.',1],
 ['The pig can fly to the moon.',0],['A fish can ride a bike.',0],['The dog has six legs.',0],['We eat soup with a fork.',0],['The sun is blue and cold.',0],['A cow can drive a car.',0],
 ['You wear socks on your nose.',0],['The cat is bigger than a house.',0],['Snow is hot like fire.',0],['A frog can bake a cake.',0],['The moon is made of cheese.',0],['A snail can run very fast.',0]];
const BRANCH = {
"c1": {
"ask": "\"Which way is my home?\" asked Pip. \"Shall we go by the stream, or through the ferns?\"",
"opts": [
[
"by the stream",
"💧",
"{U} and Pip walked by the stream. The water went splish and splash. Pip found a shiny shell and put it in his pocket."
],
[
"through the ferns",
"🌿",
"{U} and Pip pushed through the ferns. The leaves tickled their noses. A sleepy hedgehog waved hello as they went by."
]
],
"w": [
"{U} helped a {A} fox find his {B}.",
[
"little",
"lost",
"sad"
],
[
"den",
"home",
"way"
]
]
},
"c2": {
"ask": "\"Look!\" whispered Pip. \"Shall we follow the lights, or sit and watch them?\"",
"opts": [
[
"follow the lights",
"✨",
"{U} followed the twinkly lights deeper into the forest. They led to a ring of mushrooms that glowed blue and pink."
],
[
"sit and watch",
"👀",
"{U} and Pip sat on a log and watched. The lights danced closer and closer, until mushrooms glowed all around them."
]
],
"w": [
"The mushrooms glowed {A} like {B}.",
[
"blue",
"pink",
"gold"
],
[
"stars",
"the moon",
"fireflies"
]
],
"echo": {
"from": "c1",
"lines": [
"Pip still had the shiny shell from the stream.",
"Pip said the sleepy hedgehog was his friend now."
]
}
},
"c3": {
"ask": "\"Where shall we look first?\" asked Clover. \"Under the sunflowers, or in the haystack?\"",
"opts": [
[
"under the sunflowers",
"🌻",
"{U} looked under the big sunflowers. Three carrots were hiding in the shade, with a bee buzzing on each one!"
],
[
"in the haystack",
"🌾",
"{U} dug into the haystack with her nose. Out popped four carrots, and lots of straw stuck to her horn!"
]
],
"w": [
"{U} and Clover found {A} carrots in the {B}.",
[
"lots of",
"ten",
"orange"
],
[
"field",
"grass",
"sunflowers"
]
]
},
"c4": {
"ask": "\"He looks sad,\" said Clover. \"Shall we sing him a song, or tell him a joke?\"",
"opts": [
[
"sing a song",
"🎵",
"{U} sang a happy song about the sun. The scarecrow tapped his foot, and a crow on his hat began to sing too."
],
[
"tell a joke",
"😄",
"\"Why did the cow jump over the moon?\" asked {U}. \"To get to the other side!\" The scarecrow laughed so much that straw fell out of his sleeves."
]
],
"w": [
"{U} made the scarecrow a {A} crown of {B}.",
[
"pretty",
"yellow",
"big"
],
[
"flowers",
"daisies",
"leaves"
]
],
"echo": {
"from": "c3",
"lines": [
"Clover still had a sunflower petal on her ear.",
"Clover was still picking straw out of her fur."
]
}
},
"c5": {
"ask": "\"There are big stones and little stones,\" said Splash. \"Which ones will you hop on?\"",
"opts": [
[
"the big stones",
"🪨",
"The big stones were flat and wide. {U} hopped on them like a giant. Boom, boom, boom!"
],
[
"the little stones",
"🐾",
"The little stones were close together. {U} hopped across on tiptoe. Tip, tap, tip, tap!"
]
],
"w": [
"{U} hopped {A} across the {B}.",
[
"fast",
"slowly",
"carefully"
],
[
"river",
"stones",
"water"
]
]
},
"c6": {
"ask": "\"What shall I do with my pearl?\" asked Splash. \"Keep it in my shell box, or wear it on a necklace?\"",
"opts": [
[
"in the shell box",
"🐚",
"Splash put the pearl in her shell box with her other treasures. \"Now it will be safe,\" she said, and shut the lid with a click."
],
[
"on a necklace",
"📿",
"Splash put the pearl on a string of river weed. She wore it as a necklace, and it shone in the sun."
]
],
"w": [
"Splash found her {A} pearl near a {B}.",
[
"shiny",
"white",
"lost"
],
[
"rock",
"fish",
"plant"
]
]
},
"c7": {
"ask": "\"There are two paths,\" said Hoot. \"Shall we take the windy path, or the snowy path?\"",
"opts": [
[
"the windy path",
"🌬️",
"On the windy path, the wind pulled at the mane of {U}. Hoot held on tight to a branch and hooted, \"Whoo-hoo!\""
],
[
"the snowy path",
"❄️",
"On the snowy path, {U} left little hoof prints in the snow. Hoot made a tiny snow owl beside the path."
]
],
"w": [
"{U} climbed {A} the {B} mountain.",
[
"up",
"high up",
"to the top of"
],
[
"cold",
"windy",
"tall"
]
]
},
"c8": {
"ask": "\"Before the riddles,\" said Hoot, \"shall we say hello to Grumble, or give him a snack?\"",
"opts": [
[
"say hello",
"👋",
"\"Hello, Mister Grumble,\" said {U} politely. The troll blinked. \"Nobody ever says hello to me,\" he said, and his ears went pink."
],
[
"give him a snack",
"🍪",
"{U} gave Grumble a cookie. He ate it in one big bite. \"Yum,\" he said. \"But you still need to answer my riddles!\""
]
],
"w": [
"Grumble the troll gave {U} a {A} {B}.",
[
"silver",
"shiny",
"little"
],
[
"bell",
"prize",
"gift"
]
]
},
"c9": {
"ask": "\"There are two doors,\" said Ember. \"Shall we try the big front door, or the little side door?\"",
"opts": [
[
"the front door",
"🚪",
"The front door was huge and covered in stars. {U} touched it with her horn, and the stars began to glow."
],
[
"the side door",
"🗝️",
"The side door was tiny and covered in leaves. {U} had to bend down low, and Ember giggled."
]
],
"w": [
"Ember the {A} dragon did a {B} loop.",
[
"little",
"happy",
"red"
],
[
"big",
"fast",
"happy"
]
]
},
"c10": {
"ask": "\"What shall we play first?\" asked Ember. \"Hide and seek, or a dancing game?\"",
"opts": [
[
"hide and seek",
"🙈",
"Pip hid behind a flag, and Clover hid under the table. {U} found everyone, but nobody could find Hoot. He was asleep on the tower!"
],
[
"a dancing game",
"💃",
"Everyone danced in the great hall. Splash did a wiggle, Clover did a hop, and {U} twirled until her mane went fluffy."
]
],
"w": [
"At the party, we {A} and ate {B}.",
[
"danced",
"sang",
"played"
],
[
"cake",
"jelly",
"cookies"
]
]
}
};
const CHAPTERS = [
 {id:'c1',scene:0,title:'Into the Whispering Forest',pages:[
  '{U} trotted to the edge of the Whispering Forest. The trees were tall and green. Then a little voice said, "Help me, please!"',
  'It was a small fox with a sore paw. "I am Pip," said the fox. "I am lost. Can you help me get home?"',
  '{U} and Pip went past the big oak tree. At last they found Pip\'s den. Pip was so happy that he gave {U} a golden acorn.'],
  q:['Where did Pip live?',['in a den','in a tree house','in a pond']],trials:['path','stones','fly','spell'],friend:'pip',treasure:'acorn'},
 {id:'c2',scene:0,title:'The Glowing Mushrooms',pages:[
  'The next day, Pip came to visit. "Let\'s look for the glowing mushrooms," he said. "They only shine at night."',
  'The sun went down and the forest got dark. Then tiny lights began to twinkle on the ground.',
  'The glowing mushrooms lit up the path like stars. {U} picked one to keep as a lamp. Now the forest did not feel scary at all.'],
  q:['Why did the unicorn pick a mushroom?',['to use as a lamp','to eat it','to give to a frog']],trials:['riddle','stones','fly','build'],treasure:'lamp'},
 {id:'c3',scene:1,title:'The Sunflower Fields',pages:[
  'Past the forest were the Sunflower Fields. The flowers were taller than {U}! A little bunny was sitting by a gate, crying.',
  '"I am Clover," sniffed the bunny. "The wind blew my carrots all over the field. I can not find them."',
  '{U} and Clover hunted high and low. They found every carrot and filled the basket to the top. Clover gave {U} a big hug.'],
  q:['Why was Clover crying?',['the wind blew her carrots away','she was cold','she lost her hat']],trials:['path','build','stones','riddle'],friend:'clover'},
 {id:'c4',scene:1,title:'The Grumpy Scarecrow',pages:[
  'In the middle of the field stood a grumpy scarecrow. "Nobody can pass," he said, "unless you answer my riddles!"',
  '{U} read each riddle carefully. Slowly, the scarecrow began to smile. "You are clever," he said.',
  'The scarecrow was not really grumpy. He was just lonely. Clover and {U} made him a flower crown, and now they visit him every day.'],
  q:['Why was the scarecrow grumpy?',['he was lonely','he was hungry','he was sleepy']],trials:['riddle','spell','riddle','fly'],treasure:'crown'},
 {id:'c5',scene:2,title:'The Crystal River',pages:[
  'Next, they came to the Crystal River. The water was so clear that {U} could see the fish below. But there was no bridge!',
  'An otter popped up out of the water. "I am Splash," she said. "Hop on the stepping stones to get across!"',
  '{U} jumped from stone to stone and got across. Splash clapped her paws. "Well done! You can be my friend."'],
  q:['How did they cross the river?',['on stepping stones','in a boat','they swam']],trials:['stones','spell','path','build'],friend:'splash'},
 {id:'c6',scene:2,title:'The Lost Pearl',pages:[
  'Splash was sad. "My shiny pearl fell into the deep water," she said. "Can you help me find it?"',
  '{U} looked and looked. Then she spotted something white near a rock. Splash dived down and came back with the pearl in her paws.',
  'To say thank you, Splash gave {U} a crystal from the bottom of the river. It shone with every colour of the rainbow.'],
  q:['Where was the pearl?',['near a rock','inside a fish','on the grass']],trials:['fly','riddle','spell','build'],treasure:'crystal'},
 {id:'c7',scene:3,title:'Up the Cloud Mountains',pages:[
  'The path went up and up into the Cloud Mountains. It was cold and windy. Thick clouds hid the path, and {U} could not see the way.',
  'An owl flew down. "I am Hoot," said the owl. "I know these mountains well. Read the signs and you will not get lost."',
  'With Hoot\'s help, {U} climbed above the clouds. The sky was bright blue, and the clouds looked like soft white pillows.'],
  q:['Why was it hard to see the way?',['thick clouds hid the path','it was night','the sun was too bright']],trials:['path','stones','path','riddle'],friend:'hoot'},
 {id:'c8',scene:3,title:'The Troll Bridge',pages:[
  'At the top of the mountain was a wobbly bridge. Under it lived a troll called Grumble.',
  '"Answer my riddles or you can not cross!" said Grumble. Hoot whispered, "Take your time and read every word."',
  '{U} answered every riddle. Grumble laughed a big, booming laugh. "Nobody has ever beaten me! You may cross, and take this silver bell."'],
  q:['What did Grumble give as a prize?',['a silver bell','a gold coin','a hat']],trials:['riddle','spell','riddle','build'],treasure:'bell'},
 {id:'c9',scene:4,title:'The Moonlight Castle',pages:[
  'Over the mountains stood the Moonlight Castle. Its towers shone in the moonlight. But the castle door was locked with a magic spell.',
  'A small dragon peeped out of a window. "I am Ember," she said. "I forgot the magic words. Can you help me spell them?"',
  '{U} spelled every magic word. The door swung open with a sparkle. Ember flapped her wings and did a happy loop in the sky.'],
  q:['Why was the door locked?',['it had a magic spell on it','it was rusty','the key was lost in the river']],trials:['spell','stones','spell','fly'],friend:'ember'},
 {id:'c10',scene:4,title:'The Great Celebration',pages:[
  'Ember wanted to have a party for all the friends. Pip, Clover, Splash and Hoot came to the castle.',
  'They put up flags, baked a big cake and made a list of games. {U} helped to write the invitations.',
  'That night, fireworks lit up the sky. "Thank you, {U}," said all the friends. "You are the bravest unicorn in the land!"'],
  q:['Who wanted to have a party?',['Ember the dragon','Grumble the troll','the scarecrow']],trials:['build','path','riddle','fly'],treasure:'medal'}
];


const ISPY_CLUES = [
 ['It is round and red. You can eat it.','🍎'],['It has eight legs. It makes a web.','🕷️'],['It is yellow and hot. It is up in the sky.','☀️'],
 ['It has a long neck and brown spots.','🦒'],['You wear it on your foot.','👟'],['It hops and says ribbit.','🐸'],
 ['You read it. It has lots of pages.','📖'],['It is cold and white. It has a carrot nose.','⛄'],['It has two wheels and a bell. You ride it.','🚲'],
 ['It lives in the sea and has eight arms.','🐙'],['It has a trunk and big ears.','🐘'],['It flies high on a string when it is windy.','🪁'],
 ['It is sweet and cold. It melts in the sun.','🍦'],['It shines in the sky at night.','🌙'],['It has petals and smells nice.','🌸'],
 ['It tells you the time.','⏰'],['It can swim and fly. It says quack.','🦆'],['You wrap it around your neck when it is cold.','🧣'],
 ['It is a big cat with stripes.','🐯'],['It keeps you dry when it rains.','☂️']];
const FOODS = [['apple','🍎'],['banana','🍌'],['carrot','🥕'],['cake','🍰'],['grapes','🍇'],['corn','🌽'],['bread','🍞'],['cheese','🧀'],['pear','🍐'],['milk','🥛'],['egg','🥚'],['lemon','🍋'],['cherry','🍒'],['pie','🥧'],['honey','🍯'],['strawberry','🍓'],['cookie','🍪'],['pizza','🍕']];
const FEED_CLUES = [['Something long and yellow that monkeys love.','banana'],['Something orange that grows under the ground.','carrot'],['Something sweet and sticky that bees make.','honey'],['Something white to drink that comes from a cow.','milk'],['Something with candles for a birthday.','cake'],['A small red fruit with a stone inside.','cherry'],['Something sour and yellow.','lemon'],['Little round fruit that grow in a bunch.','grapes'],['Something that a hen lays.','egg'],['Something yellow with holes that mice like.','cheese'],['A red fruit with seeds on the outside.','strawberry'],['Something you use to make toast.','bread'],['A round flat food with cheese and tomato on top.','pizza']];
const P = {
 stones:'Help your unicorn hop across the stones. Drag or tap each stone to hear its sound. Then find the picture.',
 spell:'Listen. Then drop the letters into the magic pot to make the word.',
 spellWord:'Spell',
 path:'Read the sign post. Which way should we go?',
 riddle:'Read the riddle. Then choose the answer.',
 build:'Hang the words on the washing line in the right order to make the sentence.',
 fly:'Listen. Then catch the firefly with that word. Tap it, or swipe your jar over it.',
 bubble:'Listen. Then pop the bubble with that word. Tap it, or swipe your wand over it.',
 story:'Read the story. Tap a word if you need help.',
 question:'Read the question. Then choose the answer.',
 place:'Listen to the word. Then tap the word you heard.',
 placeStart:"Let's do a magic test, so I know which adventures are just right for you.",
 placeEnd:'Well done! Your adventure is ready.',
 tapAll:'Tap all the stones first.',
 tryAgain:'Not quite. Try again.',
 wasWord:'The word was',
 floated:'Oh no, it got away!',
 chapterDone:'Chapter complete!',
 newFriend:'You made a new friend!',
 treasure:'You found a treasure!',
 welcome:'Welcome back! Are you ready for an adventure?',
 pickName:'What is your unicorn called?',
 comeBack:'Come back tomorrow for the next chapter!',
 yum:'Yum! Thank you!',
 choose:'What should we do? Read both choices, then pick one.',
 writeIntro:'Now write a page for your book! Choose the words you like.',
 writeOrder:'Now put your sentence in the right order.',
 spellYours:'Can you spell your word?',
 bookPage:'A new page for your book!',
 myBook:'This is your book of adventures. Tap a page to hear it.',
 memory:'Find the pairs! Turn over two cards. Match each word to its picture.',
 pair:'You found a pair!',
 allPairs:'You found all the pairs!',
 ispy:'I spy with my little eye, something beginning with',
 ispyRead:'I spy something! Read my clue, then find it in the picture.',
 feed:'I am so hungry! Please feed me the',
 feedRead:'I am so hungry! Read what I would like, then feed me.',
 feedHow:'Drag the food to me, or tap it.',
 notThat:'Hmm, that is not what I asked for.',
 bonus:'Bonus game!',
 gamesPick:'Which game would you like to play?',
 rhyme:'Which picture rhymes with',
 rhymeIntro:'Rhyming words sound the same at the end, like cat and hat.',
 missing:'Which letter is missing? Drag it into the gap, or tap it.',
 silly:'Read the sentence. Is it sensible, or is it silly?',
 sensible:'Sensible!',
 sillyYes:'Silly!',
 tada:'Ta-da!',
 adventureDone:'You finished the whole adventure! You can play any chapter again with new words.',
 needStars:'You need more stars. Read some more to earn them!',
 mapHint:'Tap a glowing place on the map to start the next chapter.',
 gateOpen:'The gate is open!',
 letsGo:"Let's go!",
 hopAcross:'Hop, hop, hop!',
 locked:'That place is still locked. Finish the chapters before it first.'
};
const FUNNY = [['🐻','Oops! A sleeping bear! Shh, let us tiptoe back.'],['🦨','Pee-yew! A smelly skunk! Back we go.'],['🌧️','Oh no, a big rain cloud! Let us go back.'],['🐊','Yikes, a snappy crocodile! Run back!'],['🕳️','Whoops! A muddy hole! Back we go.'],['🐝','Bzzz! An angry bee hive! Let us go back.']];
const HELPER = ['Blue the bird','🐦'];
const PRAISE = ['Great reading!','Wonderful!','You got it!','Super star!','Magical!','Brilliant!','Well done!','Yes! That is right!'];

// Everything the voice should say, for the audio builder.
function speechList(){
 const items = []; const seen = new Set();
 const add = (key, text, sprite, mode) => { if (!seen.has(key)) { seen.add(key); items.push({key, text, sprite, mode: mode || 'text'}); } };
 const addT = (s, sprite) => add(tkey(s), s, sprite || 'core');
 const addWords = s => String(s).split(/\s+/).forEach(w => { const k = wkey(w); if (k.length > 2) add(k, k.slice(2), 'words'); });
 Object.keys(SND).forEach(k => add('s:' + k, k, 'core', 'sound'));
 Object.values(P).forEach(s => addT(s)); PRAISE.forEach(s => addT(s));
 FUNNY.forEach(f => addT(f[1])); addT(HELPER[0]);
 Object.keys(BRANCH).forEach(id => { const b = BRANCH[id]; addT(b.ask, 'texts'); addWords(b.ask);
  b.opts.forEach((o, k) => { addT(o[0], 'texts'); addWords(o[0]); addWords(o[2].replace(/\{U\}/g, '')); NAMES.forEach(n => add('b:' + id + ':' + k + ':' + n, o[2].replace(/\{U\}/g, n), 'branch-' + n)); });
  if (b.echo) b.echo.lines.forEach(l => { addT(l, 'texts'); addWords(l); });
  addWords(b.w[0].replace(/\{[UAB]\}/g, '')); b.w[1].forEach(addWords); b.w[2].forEach(addWords); });
 RHYMES.flat().forEach(r => addWords(r[0])); SILLY.forEach(x => { addT(x[0], 'texts'); addWords(x[0]); });
 ISPY_CLUES.forEach(c => { addT(c[0], 'texts'); addWords(c[0]); }); FEED_CLUES.forEach(c => { addT(c[0], 'texts'); addWords(c[0]); }); FOODS.forEach(f => addWords(f[0]));
 NAMES.forEach(n => addT(n));
 SCENES.forEach(s => { addT(s.n); addWords(s.n); });
 Object.values(FRIENDS).forEach(f => { addT(f[0]); });
 Object.values(TREASURES).forEach(f => { addT(f[0]); });
 Object.values(WORDS).flat().forEach(w => addWords(w[0]));
 Object.values(SIGHT).flat().forEach(addWords);
 PLACE.forEach(p => addWords(p[1]));
 Object.values(RIDDLES).flat().forEach(r => { addT(r[0], 'texts'); addWords(r[0]); r[1].forEach(o => { addT(o, 'texts'); addWords(o); }); });
 Object.values(PATHS).flat().forEach(r => { addT(r[0], 'texts'); addWords(r[0]); r[1].forEach(o => { addT(o, 'texts'); addWords(o); }); });
 Object.values(BUILD).flat().forEach(b => { addT(b[1], 'texts'); addWords(b[1]); });
 EXTRA_TILES.forEach(addWords);
 CHAPTERS.forEach(c => {
  addT(c.title); addWords(c.title);
  addT(c.q[0], 'texts'); addWords(c.q[0]); c.q[1].forEach(o => { addT(o, 'texts'); addWords(o); });
  c.pages.forEach((p, i) => {
   addWords(p.replace(/\{U\}/g, ''));
   NAMES.forEach(n => add('p:' + c.id + ':' + i + ':' + n, p.replace(/\{U\}/g, n), 'story-' + n));
  });
 });
 NAMES.forEach(n => addWords(n));
 return items;
}

return {norm, wkey, tkey, SND, WORDS, TILE_POOL, SIGHT, RIDDLES, PATHS, BUILD, EXTRA_TILES, PLACE, NAMES, SCENES, FRIENDS, TREASURES, CHAPTERS, P, PRAISE, FUNNY, HELPER, ISPY_CLUES, FOODS, FEED_CLUES, BRANCH, LOOK, RHYMES, SILLY, speechList};
})();
if (typeof module !== 'undefined') module.exports = D;
