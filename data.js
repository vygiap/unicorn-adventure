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
 silent:[null,'This e is quiet. It is a magic e.'],quiet:[null,'This e is quiet.'],
 b:['bə','bat'],c:['kə','cat'],k:['kə','kite'],ck:['kə','duck'],d:['də','dog'],f:['fːː','fish'],ff:['fːː','puff'],g:['gə','goat'],g_j:['dʒə','giraffe'],h:['hə','hat'],j:['dʒə','jam'],
 l:['lːː','leg'],ll:['lːː','bell'],m:['mːː','map'],n:['nːː','net'],p:['pə','pig'],r:['ɹːː','red'],rr:['ɹːː','carrot'],s:['sːː','sun'],s_z:['zːː','rose'],t:['tə','top'],tt:['tə','kitten'],
 v:['vːː','van'],w:['wə','web'],x:['ks','fox'],y:['jə','yes'],z:['zːː','zip'],sh:['ʃːː','ship'],ch:['tʃə','chip'],th:['θːː','thumb'],ng:['ŋːː','ring'],qu:['kwə','queen'],ph:['fːː','phone']
};

// word banks by level: [word, tokens ("g" or "g=soundkey", "|" = syllable break), picture]
const WORDS = {
1:[['cat','c a t','🐱'],['dog','d o g','🐶'],['pig','p i g','🐷'],['hat','h a t','🎩'],['bed','b e d','🛏️'],['sun','s u n','☀️'],['bus','b u s','🚌'],['fox','f o x','🦊'],['box','b o x','📦'],['web','w e b','🕸️'],['map','m a p','🗺️'],['van','v a n','🚐'],['bat','b a t','🦇'],['hen','h e n','🐔'],['bug','b u g','🪲'],['jet','j e t','✈️'],['ship','sh i p','🚢'],['fish','f i sh','🐟'],['chick','ch i ck','🐤'],['duck','d u ck','🦆'],['shell','sh e ll','🐚'],['sock','s o ck','🧦'],['ring','r i ng','💍'],['king','k i ng','🤴']],
2:[['frog','f r o g','🐸'],['crab','c r a b','🦀'],['drum','d r u m','🥁'],['flag','f l a g','🚩'],['sled','s l e d','🛷'],['truck','t r u ck','🚚'],['clock','c l o ck','⏰'],['tent','t e n t','⛺'],['milk','m i l k','🥛'],['plant','p l a n t','🪴'],['snake','s n a=a_e k e=silent','🐍'],['cake','c a=a_e k e=silent','🎂'],['bike','b i=i_e k e=silent','🚲'],['kite','k i=i_e t e=silent','🪁'],['bone','b o=o_e n e=silent','🦴'],['rose','r o=o_e s=s_z e=silent','🌹'],['cube','c u=u_e b e=silent','🧊'],['grapes','g r a=a_e p e=silent s','🍇']],
3:[['rain','r ai n','🌧️'],['train','t r ai n','🚆'],['snail','s n ai l','🐌'],['boat','b oa t','⛵'],['goat','g oa t','🐐'],['coat','c oa t','🧥'],['tree','t r ee','🌳'],['bee','b ee','🐝'],['sheep','sh ee p','🐑'],['moon','m oo n','🌙'],['spoon','s p oo n','🥄'],['night','n igh t','🌃'],['light','l igh t','💡'],['star','s t ar','⭐'],['car','c ar','🚗'],['fork','f or k','🍴'],['cow','c ow=ow2','🐄'],['cloud','c l ou d','☁️'],['bird','b ir d','🐦'],['leaf','l ea f','🍃'],['snow','s n ow','❄️'],['coin','c oi n','🪙'],['shark','sh ar k','🦈'],['queen','qu ee n','👸'],['owl','ow=ow2 l','🦉'],['boy','b oy','👦']],
4:[['sunset','s u n | s e t','🌅'],['rocket','r o ck | e t','🚀'],['rabbit','r a b | b i t','🐇'],['robot','r o=o_e | b o t','🤖'],['pumpkin','p u m p | k i n','🎃'],['dragon','d r a | g o n','🐉'],['unicorn','u=u_e | n i | c or n','🦄'],['rainbow','r ai n | b ow','🌈'],['hotdog','h o t | d o g','🌭'],['sandwich','s a n d | w i ch','🥪'],['picnic','p i c | n i c','🧺'],['laptop','l a p | t o p','💻'],['popcorn','p o p | c or n','🍿'],['cupcake','c u p | c a=a_e k e=silent','🧁'],['snowman','s n ow | m a n','⛄'],['sunflower','s u n | f l ow=ow2 | er','🌻'],['toothbrush','t oo th | b r u sh','🪥'],['butterfly','b u tt | er | f l y=y_igh','🦋']],
5:[['crown','c r ow=ow2 n','👑'],['scarf','s c ar f','🧣'],['splash','s p l a sh','💦'],['string','s t r i ng','🧵'],['strawberry','s t r aw | b e rr | y=y_ee','🍓'],['giraffe','g=g_j i | r a ff e=quiet','🦒'],['parrot','p a rr | o t','🦜'],['elephant','e | l e | ph a n t','🐘'],['dolphin','d o l | ph i n','🐬'],['chicken','ch i ck | e n','🐔'],['kitten','k i tt | e n','🐱'],['mushroom','m u sh | r oo m','🍄'],['thunder','th u n | d er','⛈️'],['present','p r e | s=s_z e n t','🎁'],['spider','s p i=i_e | d er','🕷️'],['tiger','t i=i_e | g er','🐯'],['monkey','m o=u n | k ey=y_ee','🐒']]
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
2:[['I have a long neck and spots. I eat leaves from tall trees. What am I?',['a giraffe','a mouse','a duck']],['I fall from the clouds and make puddles. What am I?',['rain','sand','leaves']],['I have eight legs and I spin a web. What am I?',['a spider','a snail','a fish']],['I have a trunk, but I am not a tree. What am I?',['an elephant','a shark','an owl']],['I come out at night and I say hoot. What am I?',['an owl','a hen','a cow']],['I am cold and white. You can make a man out of me. What am I?',['snow','milk','paper']],['I have hands and a face, but I cannot smile. I tell you the time. What am I?',['a clock','a doll','a robot']]],
3:[['I have wings, but I am not a bird. I glow at night in the forest. What am I?',['a firefly','a fish','a stone']],['The more of me you take, the more you leave behind. What am I?',['footsteps','apples','coins']],['I have keys, but I cannot open a door. What am I?',['a piano','a car','a chest']],['I go up when the rain comes down. What am I?',['an umbrella','a kite','a boat']],['I am full of holes, but I can still hold water. What am I?',['a sponge','a cup','a bucket']],['I have a neck but no head. What am I?',['a bottle','a giraffe','a sock']],['What gets wetter the more it dries?',['a towel','the sun','a fire']]]
};

const PATHS = {
1:[['We want a drink of water.',['to the tap','to the hill','to the shed']],['We want to pick apples.',['to the apple tree','to the sand','to the rocks']],['It is wet. We need to get out of the rain.',['to the cave','to the pond','to the top of the hill']],['We want to see the ducks.',['to the pond','to the den','to the log']],['We are hungry for carrots.',['to the carrot patch','to the river','to the rocks']],['We want to sleep.',['to the cosy den','to the windy hill','to the wet bog']]],
2:[['The bunny wants to dig a new home.',['to the soft green field','to the hard grey rocks','to the deep river']],['We need to see far away.',['up the tall hill','into the dark cave','down the deep well']],['Brr! We are too cold.',['to the warm fire','to the snowy peak','to the icy lake']],['We want to hear the birds sing.',['to the leafy trees','to the empty cave','to the dusty road']],['We need to cross the river.',['to the wooden bridge','to the old barn','to the flower bed']],['Our boots are muddy. We need to wash them.',['to the clear stream','to the hay barn','to the sandy path']]],
3:[['The sun is too hot. We need some shade.',['under the shady oak tree','across the sunny meadow','along the dry riverbed']],['We are lost. We need someone who knows the way.',['to the wise old owl','to the sleeping bear','to the noisy frogs']],['We want to find shiny crystals.',['into the sparkling cave','through the muddy swamp','past the haystack']],['It will be dark soon. We need some light.',['to the glowing mushrooms','to the shadowy pond','to the sleepy sheep']],['We need to climb the mountain.',['along the rocky trail','through the sunflower field','into the cosy den']],['We want to send a message to the castle.',['to the friendly messenger bird','to the grumpy troll','to the quiet snail']]]
};

const BUILD = {
1:[['🦊📦','The fox is in the box.'],['🐷','A pig can dig.'],['☀️','The sun is hot.'],['🐸','I can see a frog.'],['🐱','The cat sat on a mat.'],['🐔🥚','The hen has an egg.'],['🐶🛏️','The dog is on the bed.']],
2:[['🐌🍃','The snail is on a leaf.'],['🐐🌧️','The goat is in the rain.'],['🐝🌳','A bee is in the tree.'],['🦉🌙','The owl can see at night.'],['🚂','The train is going fast.'],['⛵','My boat can float.'],['🐄','The cow is in the field.']],
3:[['🐉🏰','The dragon flew over the castle.'],['🐇🥕','Three rabbits are eating carrots.'],['🦄🌈','The unicorn jumped over the rainbow.'],['🧺☀️','We had a picnic in the park today.'],['🐱💤','My kitten is sleeping on the bed.'],['🦋🌻','A butterfly landed on the sunflower.'],['🐬','The dolphin splashed in the waves.']]
};
// second question bank: joins RIDDLES, PATHS and BUILD below, with its own audio files (more-*.mp3) loaded only when needed
const MORE = {
riddle:{
1:[
 ['I bark and wag my tail. What am I?',['a dog','a fish','a hen']],
 ['I swim in the sea and I have fins. What am I?',['a fish','a cat','a pig']],
 ['I say moo and I give you milk. What am I?',['a cow','a dog','a duck']],
 ['You sleep in me at night. What am I?',['a bed','a cup','a bus']],
 ['I have wings. I can fly and sing. What am I?',['a bird','a dog','a crab']],
 ['I say quack and I like ponds. What am I?',['a duck','a sheep','a cat']],
 ['You put me on your foot. I am soft. What am I?',['a sock','a hat','a cup']],
 ['I am big. I take lots of kids to school. What am I?',['a bus','a bed','a box']],
 ['I say meow and I chase mice. What am I?',['a cat','a cow','a frog']],
 ['I am long and thin. I hiss. What am I?',['a snake','a pig','a hen']],
 ['You ring me and I go ding dong. What am I?',['a bell','a sock','a map']],
 ['You can read me. I have lots of pages. What am I?',['a book','a drum','a cake']],
 ['You hit me with sticks to make a loud beat. What am I?',['a drum','a bed','a hat']]],
2:[
 ['I have a mane and a loud roar. What am I?',['a lion','a rabbit','a sheep']],
 ['I hop fast and I have long ears. What am I?',['a rabbit','a snake','a whale']],
 ['I am yellow and long. You peel me before you eat me. What am I?',['a banana','an egg','a plum']],
 ['I keep you dry when it rains. You hold me over your head. What am I?',['an umbrella','a scarf','a spoon']],
 ['I have two wheels and pedals. You can ride me. What am I?',['a bike','a boat','a train']],
 ['I run on tracks and I pull lots of people. What am I?',['a train','a kite','a truck']],
 ['I am made of snow. I have a carrot for a nose. What am I?',['a snowman','a rabbit','a cloud']],
 ['I was a caterpillar. Now I have bright wings. What am I?',['a butterfly','a snail','a bat']],
 ['I have lots of teeth, but I cannot eat. I tidy your hair. What am I?',['a comb','a shark','a fork']],
 ['I shine at night with the stars. What am I?',['the moon','the sun','a rainbow']],
 ['I am cold and sweet. If you are slow, I will melt. What am I?',['ice cream','toast','soup']],
 ['I have a pouch to carry my baby. I jump very far. What am I?',['a kangaroo','a horse','a frog']],
 ['I have roots, a trunk and lots of leaves. What am I?',['a tree','an elephant','a flower']]],
3:[
 ['I follow you all day when it is sunny, but I vanish in the dark. What am I?',['your shadow','your brother','your bag']],
 ['I have a spine, but I am not an animal. I am full of stories. What am I?',['a book','a letter','a leaf']],
 ['I get smaller every time you use me in the bath. What am I?',['soap','a towel','a tap']],
 ['I have four legs, but I cannot walk. You sit on me to eat dinner. What am I?',['a chair','a horse','a bed']],
 ['I have an eye, but I cannot see. I help you to sew. What am I?',['a needle','a potato','a button']],
 ['I am tall when I am young and short when I am old. I give you light. What am I?',['a candle','a tree','a lamp']],
 ['I copy everything you say in a cave. What am I?',['an echo','a parrot','a bat']],
 ['I have rivers and roads, but no water and no cars. What am I?',['a map','a city','a boat']],
 ['I am a colourful bridge in the sky, but nobody can cross me. What am I?',['a rainbow','a cloud','a kite']],
 ['You have to break me before you can cook me. What am I?',['an egg','a pan','a carrot']],
 ['I smile when you smile and frown when you frown. I hang on the wall. What am I?',['a mirror','a clock','a picture']],
 ['I am always coming, but I never get here today. What am I?',['tomorrow','a bus','yesterday']],
 ['I belong to you, but other people use me more than you do. What am I?',['your name','your shoes','your toothbrush']]]},
path:{
1:[
 ['We want to swim.',['to the lake','to the hill','to the shed']],
 ['We want to see the pigs.',['to the farm','to the shop','to the sea']],
 ['We want to dig in the sand.',['to the beach','to the pond','to the barn']],
 ['We need to buy some milk.',['to the shop','to the hill','to the log']],
 ['We want to go down the slide.',['to the park','to the well','to the farm']],
 ['The hens are in bed. We want to see them.',['to the hen shed','to the fish pond','to the big rock']],
 ['We want to smell the roses.',['to the garden','to the mud','to the cave']],
 ['We want to catch a bus.',['to the bus stop','to the pond','to the den']],
 ['We want to sit by the fire.',['to the camp','to the lake','to the wet log']],
 ['We want to go up, up, up.',['to the top','to the pit','to the pond']],
 ['The frogs jump and splash. We want to see them.',['to the pond','to the sand','to the shop']],
 ['We want to go home and have a nap.',['to our home','to the shop','to the farm']],
 ['The bees are here. We want some honey.',['to the bee hive','to the hen shed','to the sea']],
 ['We want to go on a boat.',['to the river','to the hill','to the barn']]],
2:[
 ['It is raining hard and we have no coats.',['into the dry barn','across the wet field','up the slippery hill']],
 ['We want to borrow a book.',['to the library','to the bakery','to the beach']],
 ['I can smell fresh bread. Let us get some!',['to the bakery','to the fish shop','to the duck pond']],
 ['The kitten has hurt her paw. She needs help.',['to the vet','to the toy shop','to the playground']],
 ['We are thirsty, but the river water is dirty.',['to the clean well','to the muddy puddle','to the salty sea']],
 ['The baby is asleep. We must be quiet.',['along the quiet path','past the barking dogs','past the noisy band']],
 ['We want to see the boats come in.',['to the harbour','to the desert','to the orchard']],
 ['We want to pick red apples for a pie.',['to the orchard','to the beach','to the harbour']],
 ['We must be home soon and we are late.',['the short way home','the long way home','the way to the beach']],
 ['The wind is strong today. We want to fly our kites.',['to the open field','into the deep cave','into the thick forest']],
 ['We want to post a letter to Grandma.',['to the post box','to the toy box','to the sand box']],
 ['The path ahead is full of thorns. We have bare feet.',['along the soft grass','through the prickly bushes','over the sharp stones']],
 ['We want to see lions and monkeys.',['to the zoo','to the library','to the bakery']],
 ['We need a train to the city.',['to the station','to the harbour','to the vet']]],
3:[
 ['The bridge is broken, but we must reach the other side of the river.',['to the ferry boat','to the broken bridge','to the waterfall']],
 ['A storm is coming and we can hear thunder. We need somewhere safe.',['inside the stone cottage','under the tallest tree','on top of the hill']],
 ['The dragon is asleep. We must not wake her up.',['tiptoe past on the soft moss','march over the crunchy leaves','race across the rattling stones']],
 ['We have a heavy cart, so we cannot use any steps.',['up the gentle ramp','up the steep stairs','up the rope ladder']],
 ['We want to learn how people lived long ago.',['to the museum','to the swimming pool','to the supermarket']],
 ['The snow is melting and the low path is flooded.',['along the high ridge','along the riverbank','through the low valley']],
 ['We followed the footprints, but they stopped at the water. Our friend must have gone for a swim.',['to the edge of the lake','back up the mountain','into the dusty attic']],
 ['It is midnight and everyone is hungry, but the shops are closed.',['to our own kitchen','to the closed bakery','to the empty market']],
 ['We are looking for a treasure that is buried under a palm tree.',['to the sandy island','to the frozen lake','to the pine forest']],
 ['The owl told us that the safe path has no footprints on it.',['along the untouched snow','along the trampled track','along the busy road']],
 ['We want to watch the sun rise over the sea.',['to the cliff facing east','to the windowless cellar','to the middle of the forest']],
 ['Our lantern has gone out and we need to see where we are walking.',['along the moonlit road','through the pitch black tunnel','into the shadowy woods']],
 ['We promised to return the lost puppy to its owner. The tag says Mill Lane.',['towards Mill Lane','towards Hill Lane','towards Mill Street']],
 ['The unicorn is allergic to flowers. She keeps sneezing!',['along the pebble beach','through the blooming meadow','past the rose garden']]]},
build:{
1:[['🐱🎩','The cat has a hat.'],['🐟','A fish can swim.'],['🚌','I went on a big bus.'],['🐸🪵','The frog sat on a log.'],['🦆','The duck is in the pond.'],['🐝','A bee is on my hand.'],['👧🍎','She has a red apple.'],
 ['🐐','The goat ate my sock.'],['🐜','An ant is on the rug.'],['🏃','We ran to the shop.'],['🌧️','I got wet in the rain.'],['🐖🛁','The pig is in the bath.'],['🎁','This gift is for you.']],
2:[['🍰','Mum made a cake for tea.'],['🐇','The rabbit hid in the grass.'],['🌙⭐','I can see the moon and stars.'],['🚲','He rode his bike to school.'],['🐑','Nine sheep ran down the hill.'],['🏖️','We played on the beach all day.'],['🍓','She ate some sweet strawberries.'],
 ['🐻','The brown bear is fast asleep.'],['🪁','My kite flew over the trees.'],['🧦','Where did you put my socks?'],['❄️','It is too cold to swim.'],['🐦🪹','The bird made a nest of sticks.'],['🐶🦴','Does your big dog like bones?']],
3:[['🌧️☂️','I took my umbrella because it was raining.'],['🍪','May I have another biscuit, please?'],['🐢🐇','The tortoise was slow, but he won the race.'],['🔥🐉','Why did the dragon breathe fire?'],['🌋','Hot lava poured out of the volcano.'],['📚','We borrowed three books from the library.'],['🧙','The wizard forgot how to cast his spell.'],
 ['🐳','A whale swam beside our boat.'],['🕯️','She lit a candle so she could see.'],['🏰👑','The queen lives in an enormous castle.'],['🦔','The hedgehog curled up when it heard us.'],['🎂','Everyone cheered when I blew out the candles.'],['🚀','Would you like to fly to the moon?']]}
};
[[MORE.riddle, RIDDLES], [MORE.path, PATHS], [MORE.build, BUILD]].forEach(([m, bank]) => { for (const t in m) bank[t].push(...m[t]); });
// words that do not belong: none of these may fit into a sentence of the hardest set
const EXTRA_TILES = ['ran','can','sat'];
// other word orders that make sense too, for BUILD and the Scouts bridge
const ORDERS = {
 'We had a picnic in the park today.':['We had the picnic in a park today.'],
 'We saw a kangaroo near the creek.':['We saw the kangaroo near a creek.'],
 'Clover tied a rope to the tree.':['Clover tied the rope to a tree.'],
 'The brave Scouts climbed slowly over the slippery rocks.':['The brave Scouts slowly climbed over the slippery rocks.'],
 'We cooked damper on a stick at the campfire.':['We cooked damper on the stick at a campfire.'],
 'Always tell a grown-up before you leave the camp.':['Always tell the grown-up before you leave a camp.'],
 'Hoot heard a possum climbing on the tent roof.':['Hoot heard the possum climbing on a tent roof.']};
// questions that were reworded, so that missed ones can still come back: old words, new words
const REWORDED = {'I have pages, but I am not a tree.':'I have a spine, but I am not an animal.','He looks sad':'He still looks a bit sad'};

const PLACE = [[1,'cat',['cat','cot','cut']],[1,'ship',['ship','shop','chip']],[2,'crab',['crab','crib','grab']],[2,'bike',['bike','bake','back']],[3,'boat',['boat','bat','boot']],[3,'night',['night','nut','knit']],[4,'rocket',['rocket','racket','locket']],[4,'rainbow',['rainbow','rainy','raincoat']],[5,'giraffe',['giraffe','graph','gruff']],[5,'elephant',['elephant','element','eleven']],[1,'fish',['fish','fist','dish']],[2,'flag',['flag','frog','flap']],[3,'train',['train','tray','rain']],[4,'sunset',['sunset','sunny','basket']],[5,'dolphin',['dolphin','doorbell','dungeon']]];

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
const LOOK = {cat:[['cap','🧢'],['can','🥫']],hat:[['hand','✋'],['bat','🦇']],bed:[['bag','👜'],['bell','🔔']],fox:[['fog','🌫️'],['box','📦']],box:[['bow','🎀'],['bus','🚌']],
 map:[['man','👨'],['cap','🧢']],van:[['pan','🍳'],['man','👨']],bat:[['bag','👜'],['bath','🛁']],hen:[['pen','🖊️'],['ten','🔟']],bug:[['bag','👜'],['mug','☕']],
 jet:[['net','🥅'],['jeans','👖']],ship:[['shop','🏪'],['chip','🍟']],fish:[['dish','🍽️'],['fist','✊']],sock:[['rock','🪨'],['lock','🔒']],dog:[['log','🪵'],['doll','🪆']],
 pig:[['pin','📌'],['pie','🥧']],sun:[['run','🏃'],['sock','🧦']],duck:[['truck','🚚'],['sock','🧦']],ring:[['king','🤴'],['rat','🐀']],web:[['bed','🛏️'],['wave','🌊']],
 shell:[['bell','🔔'],['ship','🚢']],chick:[['cheese','🧀'],['chip','🍟']],king:[['kite','🪁'],['kiss','💋']],
 frog:[['fog','🌫️'],['flag','🚩']],crab:[['cab','🚕'],['crown','👑']],drum:[['dress','👗'],['thumb','👍']],flag:[['frog','🐸'],['flame','🔥']],sled:[['sleep','😴'],['bed','🛏️']],
 truck:[['track','🛤️'],['duck','🦆']],clock:[['lock','🔒'],['sock','🧦']],tent:[['ten','🔟'],['net','🥅']],milk:[['mask','😷'],['mug','☕']],plant:[['plane','✈️'],['pants','👖']],
 snake:[['snail','🐌'],['cake','🎂']],cake:[['snake','🐍'],['lake','🏞️']],bike:[['bee','🐝'],['kite','🪁']],kite:[['bike','🚲'],['kiss','💋']],bone:[['cone','🍦'],['phone','📱']],
 rose:[['nose','👃'],['rope','🪢']],cube:[['tube','🧪'],['cub','🐻']],grapes:[['grass','🌱'],['apes','🦍']],
 rain:[['train','🚆'],['ring','💍']],train:[['rain','🌧️'],['tree','🌳']],snail:[['mail','📬'],['snake','🐍']],boat:[['goat','🐐'],['coat','🧥']],goat:[['boat','⛵'],['coat','🧥']],coat:[['goat','🐐'],['cat','🐱']],
 tree:[['three','3️⃣'],['bee','🐝']],bee:[['tree','🌳'],['bed','🛏️']],sheep:[['ship','🚢'],['sleep','😴']],moon:[['spoon','🥄'],['mouse','🐭']],spoon:[['moon','🌙'],['spider','🕷️']],
 night:[['light','💡'],['kite','🪁']],light:[['night','🌃'],['kite','🪁']],star:[['car','🚗'],['scarf','🧣']],car:[['star','⭐'],['cat','🐱']],fork:[['frog','🐸'],['four','4️⃣']],
 cow:[['owl','🦉'],['cloud','☁️']],cloud:[['clown','🤡'],['crowd','👥']],bird:[['bed','🛏️'],['beard','🧔']],leaf:[['loaf','🍞'],['leg','🦵']],snow:[['snail','🐌'],['bow','🎀']],
 coin:[['corn','🌽'],['cone','🍦']],shark:[['shirt','👕'],['sheep','🐑']],queen:[['green','🟩'],['bean','🫘']],owl:[['bowl','🥣'],['cow','🐄']],boy:[['bow','🎀'],['toy','🧸']]};

const RHYMES = [[['cat','🐱'],['hat','🎩'],['bat','🦇']],[['fox','🦊'],['box','📦']],[['ring','💍'],['king','🤴']],[['boat','⛵'],['goat','🐐'],['coat','🧥']],
 [['rain','🌧️'],['train','🚆'],['chain','⛓️']],[['night','🌃'],['light','💡'],['kite','🪁']],[['star','⭐'],['car','🚗'],['jar','🫙']],[['moon','🌙'],['spoon','🥄']],
 [['tree','🌳'],['bee','🐝'],['key','🔑']],[['sock','🧦'],['rock','🪨'],['clock','⏰']],[['bug','🪲'],['mug','☕']],[['hen','🐔'],['pen','🖊️'],['ten','🔟']],
 [['fish','🐟'],['dish','🍽️']],[['cake','🎂'],['snake','🐍']],[['bone','🦴'],['cone','🍦'],['phone','📱']],[['rose','🌹'],['nose','👃']],[['duck','🦆'],['truck','🚚']],
 [['bed','🛏️'],['sled','🛷'],['bread','🍞']],[['frog','🐸'],['log','🪵'],['dog','🐶']],[['shell','🐚'],['bell','🔔']],[['bear','🐻'],['pear','🍐'],['chair','🪑']],
 [['mouse','🐭'],['house','🏠']],[['snail','🐌'],['whale','🐋'],['mail','📬']]];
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
"ask": "\"He still looks a bit sad,\" said Clover. \"Shall we sing him a song, or tell him a joke?\"",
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
"ask": "\"Before the next riddles,\" said Hoot, \"shall we say hello to Grumble, or give him a snack?\"",
"opts": [
[
"say hello",
"👋",
"\"Hello, Mister Grumble,\" said {U} politely. The troll blinked. \"Nobody ever says hello to me,\" he said, and his ears went pink."
],
[
"give him a snack",
"🍪",
"{U} gave Grumble a biscuit. He ate it in one big bite. \"Yum,\" he said. \"But you still need to answer my riddles!\""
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
"biscuits"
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
  '"I am Clover," sniffed the bunny. "The wind blew my carrots all over the field. I cannot find them."',
  '{U} and Clover hunted high and low. They found every carrot and filled the basket to the top. Clover gave {U} a big hug.'],
  q:['Why was Clover crying?',['the wind blew her carrots away','she was cold','she lost her hat']],trials:['path','build','stones','riddle'],friend:'clover'},
 {id:'c4',scene:1,title:'The Grumpy Scarecrow',pages:[
  'In the middle of the field stood a grumpy scarecrow. "Nobody can pass," he said, "unless you answer my riddles!"',
  '{U} read each riddle carefully. Slowly, the scarecrow began to smile. "You are clever," he said.',
  'The scarecrow was not really grumpy. He was just lonely. Clover and {U} made him a flower crown, and now they visit him every day.'],
  q:['Why did the scarecrow seem grumpy?',['he was lonely','he was hungry','he was sleepy']],trials:['riddle','spell','riddle','fly'],treasure:'crown'},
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
  '"Answer my riddles or you cannot cross!" said Grumble. Hoot whispered, "Take your time and read every word."',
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
const FOODS = [['apple','🍎'],['banana','🍌'],['carrot','🥕'],['cake','🍰'],['grapes','🍇'],['corn','🌽'],['bread','🍞'],['cheese','🧀'],['pear','🍐'],['milk','🥛'],['egg','🥚'],['lemon','🍋'],['cherry','🍒'],['pie','🥧'],['honey','🍯'],['strawberry','🍓'],['biscuit','🍪'],['pizza','🍕']];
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
 missing2:'Which letters are missing? Drag them into the gap, or tap them.',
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
const FUNNY = [['🐻','Oops! A sleeping bear! Shh, let us tiptoe back.'],['🧦','Pee-yew! Smelly old socks! Back we go.'],['🌧️','Oh no, a big rain cloud! Let us go back.'],['🐊','Yikes, a snappy crocodile! Run back!'],['🕳️','Whoops! A muddy hole! Back we go.'],['🐝','Bzzz! An angry bee hive! Let us go back.']];
const HELPER = ['Blue the bird','🐦'];
const PRAISE = ['Great reading!','Wonderful!','You got it!','Super star!','Magical!','Brilliant!','Well done!','Yes! That is right!'];

// ---------- Unicorn Scouts: the four reading stops of the Camp Site course ----------
// Signs: [what they need, [the right sign, two others]]. Bridge: sentences to put in order. Lists of three are easy, medium, hard.
const SCOUT = {
 signs: {
  1:[['The tents are by the big log.',['to the big log','to the pond','to the hill']],['The wood is wet. We can get dry wood in the shed.',['to the shed','to the pond','to the mud']],['Pip left his red hat at the pond.',['to the pond','to the tent','to the hut']],['We can get a drink at the tap.',['to the tap','to the hill','to the pit']],['It is hot. We want to swim.',['to the lake','to the log','to the tents']],['We want to go to bed.',['to the tents','to the lake','to the bus']],['Clover can see smoke from the camp fire.',['to the fire','to the river','to the bus']]],
  2:[['We are hungry and it is time for lunch.',['to the camp kitchen','to the rope bridge','to the bird hide']],['The Scouts want to look at the birds without scaring them.',['to the bird hide','to the drum hut','to the car park']],['It is getting dark and everyone feels sleepy.',['to the sleeping tents','to the swimming beach','to the climbing wall']],['We want to cross the creek without getting wet.',['to the rope bridge','to the deep pool','to the camp kitchen']],['Splash cut her paw and needs a bandage.',['to the first aid tent','to the flying fox','to the picnic tables']],['We need to fill our water bottles.',['to the water tank','to the fire pit','to the lookout']],['Hoot wants to see the whole camp from up high.',['to the lookout','to the cave','to the creek']]],
  3:[['Dark clouds are rolling in and we left our raincoats behind.',['to the picnic shelter','to the open field','to the top of the hill']],['The map says to turn away from the creek and climb until you can see the sea.',['to the hilltop lookout','to the creek crossing','to the boat shed']],['A buddy is missing, so the Scouts must go to the place where everybody meets.',['to the meeting point','to the bush track','to the swimming hole']],['The torches are flat, and spare batteries are kept with the tools.',['to the equipment shed','to the campfire circle','to the shower block']],['We have finished our sandwiches and need to throw away the scraps.',['to the rubbish bins','to the tent sites','to the nature trail']],['Hoot wants to find out which animals made these footprints.',['to the wildlife display','to the canoe ramp','to the camp kitchen']],['The old path is flooded, so choose the longer way that stays dry.',['to the high track','to the river path','to the wetland walk']]]},
 bridge: {
  1:['We can camp by the log.','The Scouts ran up the hill.','Pip has a red hat.','The tent is big and green.','I can jump on the log.','We got wet in the pond.','A frog sat in the mud.'],
  2:['The Scouts sat around the warm fire.','We saw a kangaroo near the creek.','Splash can swim across the deep river.','Pack your torch before it gets dark.','The brown owl is awake at night.','We helped each other cross the bridge.','Clover tied a rope to the tree.'],
  3:['The brave Scouts climbed slowly over the slippery rocks.','We cooked damper on a stick at the campfire.','Always tell a grown-up before you leave the camp.','Hoot heard a possum climbing on the tent roof.','After the rain stopped, we followed the muddy trail.','Remember to fill your bottle before a long walk.','The stars were so bright that nobody needed a torch.']},
 extra: ['because','what','they'],
 // things to pack: [word, picture, a short phrase, a clue to work out]
 bag: [['hat','👒','a hat for the sun','something to keep the sun off your face'],['map','🗺️','a map of the camp','something that shows you the way'],['torch','🔦','a torch for the night','something to help you see in the dark'],['socks','🧦','two warm socks','something to keep your feet warm'],['cup','🥤','a cup for your drink','something to hold your drink'],['soap','🧼','some soap for your hands','something to wash your hands with'],['apple','🍎','a red apple to eat','a crunchy fruit for a snack'],['book','📕','a book for bed time','something to read before you sleep'],['coat','🧥','a coat for the rain','something to wear when it rains'],['rope','🪢','a rope to tie up','something you can tie in a knot'],['brush','🪥','a brush for your teeth','something to clean your teeth with'],['boots','🥾','big boots for the mud','something to wear on a muddy walk'],['compass','🧭','a compass for the walk','something that points to the north']],
 notBag: ['📺','🪑','🎹','🛁','🧸','🚲','🎂','🪀'],
 // the signs where the trail splits. Both turns are right: she reads what each route is like and picks one
 forks: {
  tunnel: {
   1:['Go in the dark tunnel. Duck under the bats!','It is dark in here! Your horn can be the lamp.','Run past the pink rocks. Mind your head!'],
   2:['This way goes under the hill. It is very dark, and bats sleep in the roof.','Follow the glowing crystals through the tunnel. Duck when you see the roots!','Are you brave in the dark? Your horn will light the way under the hill.'],
   3:['Deep under the hill, crystals sparkle and sleepy bats swoop low. Your horn will be your only light.','Tree roots have grown right through the roof of this tunnel, so be ready to duck.','Nobody has painted this cave, but its walls shine pink, purple and blue.']},
  falls: {
   1:['Run past the big waterfall. You will get wet!','Hop on the wet rocks. Do not slip in!','Frogs live here. They hop and hop!'],
   2:['Run behind the waterfall. Jump over the streams and hop across the wet rocks.','Listen to the water splash! Watch out for jumping frogs on this path.','You may get wet this way. The path goes behind a wall of water.'],
   3:['A secret path runs behind the roaring waterfall. The stepping stones are slippery, so jump carefully.','Pack your raincoat! Water tumbles from the high cliff and frogs leap across the track.','Cool spray fills the air on this track, and several small streams need a big jump.']},
  bridge: {
   1:['Run on the long rope bridge. Jump the gaps!','The bridge can tip. Hang on!','Look down! The river is a long way down.'],
   2:['Cross the swinging bridge high above the river. Some planks are missing!','This bridge tips from side to side. Steer the other way to stay in the middle.','Do you like high places? Jump over the holes in this long bridge.'],
   3:['The old bridge sways high above the river. Steer against each tip and leap over the missing planks.','Hold your balance! When the ropes creak and the bridge leans left, move to the right.','From the middle of this bridge you can see the whole valley, but watch where you step.']},
  ferns: {
   1:['Go in the green ferns. A wombat naps on the path!','Duck under the vines. Hop on past the logs!','It is green and damp here. Can you see a wombat?'],
   2:['Walk through the giant ferns. Go around the wombats while they are asleep.','Long vines hang over this path, so duck down low. Kangaroos live here too.','This forest is full of tall green ferns. Tread softly past the sleepy wombats!'],
   3:['Giant ferns make a leafy roof over this shady track. Step around the snoring wombats without waking them.','Vines dangle across the path and kangaroos bound out of the ferns, so stay alert.','This is the quietest part of the forest, where wombats doze in the middle of the track.']}},
 // campfire stories: [story, question, [the answer, two others]]
 story: {
  1:[['The sun went down. Pip got a stick. He put it by the fire. Then a frog sat on it!','What sat on the stick?',['a frog','a fox','a bug']],['Clover had a big red tent. The wind was strong. The tent fell on her! Pip got her out.','What fell on Clover?',['the tent','the tree','the rain']],['Splash had a hot bun. She put it on a rock. A duck came and ran off with the bun!','Who took the bun?',['a duck','a dog','Pip']],['Ember had a drum. She hit it at camp. Tap, tap, bang! All the Scouts got up to dance.','What did the Scouts do?',['They got up to dance.','They went to bed.','They had a swim.']],['It was dark. Hoot lost his map. Pip had a torch. They found the map in a log.','Where was the map?',['in a log','in a tent','in the pond']]],
  2:[['Clover heard a noise outside her tent. Scratch, scratch! She turned on her torch. It was a little possum looking for crumbs.','What was making the noise?',['a possum','a branch','a big bear']],['The Scouts went for a bush walk. Pip stopped to look at a beetle. When he looked up, his friends were gone. He stayed still and called out. Soon Hoot flew down to him.','What did Pip do when he was lost?',['He stayed still and called out.','He ran into the bush.','He went to sleep.']],['Splash wanted to cross the creek. The rocks were wet, so she held on to a rope. Clover did not hold on. Splosh!','Why did Clover fall in?',['She did not hold the rope.','She wanted to swim.','The rope broke.']],['Ember cooked damper on a long stick. She held it too close to the fire and it went black. The next time she held it up high. It was golden and yummy.','How did Ember fix her damper?',['She held it up high.','She used more water.','She asked Pip to eat it.']],['It rained all morning at camp. The Scouts could not go on their walk. They made a cubby with blankets and told funny stories.','Why did they stay in?',['It was raining.','They were tired.','It was too hot.']]],
  3:[['Hoot led the Scouts along the trail at night. Nobody was allowed to use a torch. At first everyone felt nervous, but after a while their eyes got used to the dark. Then they noticed tiny glow worms shining under the bridge.','Why did they notice the glow worms?',['It was dark and nobody used a torch.','Hoot told them where to look.','The glow worms were very loud.']],['Pip packed his bag in a hurry. He remembered his pillow, his teddy and six biscuits. That night it was freezing, and Pip shivered. Clover gave him her spare blanket.','What did Pip most likely forget?',['something warm','something to eat','his teddy']],['Ember was sure she could put up the tent by herself. The poles kept slipping and the roof sagged. At last she asked Splash to hold one end. In five minutes the tent was standing.','What did Ember learn?',['Some jobs are easier with help.','Tents are only for otters.','She should never go camping.']],['The Scouts found a baby bird on the ground. Clover wanted to pick it up. Hoot told everyone to step back and wait quietly. Soon the mother bird landed with a worm.','Why did Hoot tell them to step back?',['so the mother bird would come back','because the bird was dangerous','because it was time for lunch']],['Splash read the sign at the beach. "Swim between the flags, and always with a grown-up watching." The Scout leader was still putting up the sunshade, so Splash sat on the sand and waited.','Why did Splash wait?',['She needed a grown-up to watch her.','The water was too cold.','She could not read the sign.']]]},
 // ----- Night Hike -----
 // star map: the parts of a direction, joined up by the game; the numbers say how many stars to move
 dirs: ['up','down','left','right'], nums: ['one star','two stars','three stars'],
 // whose tracks: [picture of the animal, its name, the clue]
 tracks: {
  1:[['🦘','kangaroo','It can hop. It has two big feet and a long tail.'],['🦆','duck','It can swim and it can quack.'],['🐍','snake','It has no legs. It left a long bent line in the sand.'],['🐸','frog','It is wet and green. It can jump into the pond.'],['🐕','dog','It has four legs. It can bark and dig.'],['🐜','ant','It is very small. It has six legs.']],
  2:[['🦘','kangaroo','The feet are long and the jumps are far apart. A thick tail helps this animal balance.'],['🐨','koala','This animal climbed down from a gum tree. It has sharp claws and sleeps most of the day.'],['🦉','owl','There is just one feather and no footprints. This animal flies without a sound at night.'],['🦎','lizard','The feet are tiny and a thin tail dragged in the sand. This animal likes to lie in the sun.'],['🦆','duck','The toes are joined with skin, like flippers. The tracks go down to the water.'],['🐍','snake','There are no footprints at all, only a wavy line across the path.']],
  3:[['🦘','kangaroo','The tracks come in pairs with a wide space between them. Whoever made them was bouncing along quickly.'],['🐨','koala','The tracks stop at the bottom of a gum tree, and there are fresh scratches high on the trunk.'],['🦉','owl','Nothing walked here, but a silent hunter dropped a soft feather while it was looking for mice.'],['🐸','frog','The damp prints lead from the creek to the reeds, and something is croaking loudly nearby.'],['🕷️','spider','There are no prints on the ground. Look up, because a sticky web is stretched between two branches.'],['🦎','lizard','A thin tail left a line between the tiny claws. It was probably searching for a warm rock.']]},
 // torch messages: [the message, question, [the answer, two others]]
 secret: {
  1:[['Look for the box under the big log.','Where is the box?',['under the big log','on top of the tent','in the pond']],['The red key will open the box.','Which key will open the box?',['the red key','the green key','the black key']],['Tap the lid ten times.','What must we tap?',['the lid','the drum','the tree']],['The gems are hidden in the box.','What is in the box?',['gems','frogs','socks']],['Pip hid the map in his hat.','Who hid the map?',['Pip','Hoot','Clover']]],
  2:[['Walk past the tall tree, then stop at the flat rock.','Where should we stop?',['at the flat rock','at the tall tree','at the bridge']],['Do not wake the owl. Open the box without a sound.','How should we open the box?',['quietly','loudly','with a drum']],['Take three gems and leave the rest for your friends.','How many gems should we take?',['three','all of them','none']],['The treasure is behind the tent with the yellow flag.','What colour is the flag?',['yellow','blue','purple']],['First find the lantern. After that, turn the silver key.','What should we do first?',['find the lantern','turn the key','go to sleep']]],
  3:[['The treasure belongs to anyone who can share it. Greedy hands will find the box empty.','Who will find the treasure?',['someone who shares','someone who is greedy','someone who runs fast']],['When the moon is above the hill, the lock will open by itself. Be patient.','What does the message tell us to do?',['wait for the moon','break the lock','climb the hill']],['Every Scout carried one stone to hide this box, so it took a whole team to keep it safe.','How was the box hidden?',['Everyone helped to cover it.','One Scout buried it alone.','It was thrown in the creek.']],['The key is not where you slept, but where you cooked your dinner.','Where is the key?',['near the campfire','inside the tent','up a tree']],['Although the box looks old and dusty, what is inside will make your eyes sparkle.','What is most likely inside?',['shiny gems','old leaves','dirty socks']]]},
 nightStory: {
  1:[['Pip had a bad dream. He sat up. Hoot sang him a song. Pip went back to sleep.','What did Hoot do?',['He sang a song.','He ran away.','He had a bun.']],['The moon was big. A moth went to the lamp. Flap, flap! Ember let it rest on her hand.','What went to the lamp?',['a moth','a cat','a frog']],['Clover could not sleep. She could hear a pop, pop, pop. It was corn in the pot!','What went pop?',['the corn','the tent','the fire']],['Splash fell in the mud in the dark. Now she was brown from top to toe. The Scouts let out a big laugh.','Where did Splash fall?',['in the mud','in the lake','in the tent']],['Hoot can see at night. He saw Pip\'s lost sock up in a tree. He got it for him.','Where was the sock?',['up in a tree','in the mud','on Pip\'s foot']]],
  2:[['Ember saw two yellow eyes in the dark. She was scared. She held up her lantern. It was only Hoot, bringing hot milk.','Whose eyes did Ember see?',['Hoot\'s eyes','a cat\'s eyes','Pip\'s eyes']],['The Scouts lay on a rug and looked at the stars. One star shot across the sky. Everyone made a wish, but nobody told what it was.','What did everyone do?',['They made a wish.','They went for a swim.','They told a joke.']],['Clover\'s torch went out on the walk. She held Splash\'s paw and they went slowly. They got back to camp safely.','Why did Clover hold Splash\'s paw?',['Her torch went out.','She was cold.','She wanted to dance.']],['A possum climbed into the food box. In the morning all the bread was gone. Now the Scouts always shut the lid.','Why do the Scouts shut the lid now?',['to keep the possum out','to keep the bread warm','to hide it from Pip']],['Pip wanted to stay up all night. He sat by the fire and told jokes. When Hoot looked again, Pip was snoring.','What happened to Pip?',['He fell asleep.','He got lost.','He ran out of wood.']]],
  3:[['Splash thought the forest was silent at night. Hoot asked her to close her eyes and listen. Soon she could hear frogs, crickets, and leaves rustling in the breeze.','What did Splash find out?',['The forest is full of sounds at night.','Frogs only croak in the morning.','Hoot was afraid of the dark.']],['Ember was in charge of the campfire. Before bed she poured water on the coals and stirred them until they were cold. Only then did she go to her tent.','Why did Ember wait until the coals were cold?',['so the fire could not start again','because she wanted to cook','because she was not tired']],['Clover counted the Scouts at the end of the hike. There were only five. She counted again, and then she laughed. She had forgotten to count herself!','Why did Clover laugh?',['Nobody was really missing.','Someone told a joke.','She had won a race.']],['The clouds covered the moon, and Pip could not read the map. Instead of guessing, he stopped and waited. When the moon came out, he saw that a deep hole was just ahead.','Why was it a good idea to wait?',['He might have fallen in the hole.','He wanted a longer hike.','The map was wrong.']],['Everyone was grumpy after the long, wet walk. Then Splash began to hum. One by one the others joined in, and soon nobody was thinking about their soggy socks.','How did Splash help?',['Her song cheered everyone up.','She dried their socks.','She made the rain stop.']]]},
 say: {
  title:'Unicorn Scouts', pickCourse:'Where shall we go today?', pickLevel:'Pick your Scout level.', hearts:'You have three hearts. Try not to bump into things!',
  faint:'Oops! Let us try that part again.', heart:'You won a heart back!',
  tyre:'Watch the swinging tyre!', roo:'Look out for the kangaroo!', nut:'Gum nuts are falling! Keep off the circles!', roll:'A rolling log! Jump over it!', possum:'A possum is crossing!', owl:'Here comes an owl! Duck!', gap:'Jump over the gap!',
  nightStart:'It is time for the Night Hike. Your horn will light the way.', stars:'Read the star map. Start at the moon, then tap the star where you finish.', tracks:'The bridge is hidden. Read the clue. Which animal came this way?', secret:'It is a secret message! Move your torch over it to read it.',
  starsDone:'You found the right star! The gate is open.', tracksDone:'Yes! The hidden bridge is glowing.', secretDone:'The treasure chest is open! Five more gems!', nightFire:'You made it to the campfire! You finished the Night Hike.', nightBadge:'You earned the Night Hike badge!', start:'Welcome to Unicorn Scouts! Run along the trail, collect gems, and read at every stop.',
  fork:'The trail splits! Read both signs. Which way will you go?', forkBoth:'Both ways lead to the camp.', goTunnel:'Into the dark tunnel we go!', goFalls:'Off to the waterfall!', goBridge:'Over the swinging bridge!', goFerns:'Into the fern forest!',
  bat:'Bats! Duck!', bird:'A cockatoo! Duck!', stream:'Jump over the water!', stones:'Hop along the stones and jump the gap!', rocks:'Hop along the stones!', frog:'Watch out for the jumping frog!', hole:'Planks are missing! Go around or jump!', chasm:'A big gap! Jump!', tip:'The bridge is tipping! Steer the other way!', wombat:'Shh! Sleepy wombats. Go around!', crystal:'Go around the crystals!',
  newWay:'You found a new way to camp!', allWays:'You found every way to camp!',
  steer:'Swipe left or right to go around!', jump:'Tap to jump over!', duck:'Swipe down to duck under!', beam:'Swipe to get onto the beam!',
  sign:'The gate is shut. Read the clue. Which sign should we follow?', bridge:'The bridge is broken! Put the words in order to fix it.', bag:'Read the packing list. Tap the things to put in the bag.', story:'Come and sit by the campfire. Read the story, then answer the question.',
  gate:'Up goes the gate!', crossed:'You fixed the bridge! Over we go!', packed:'The bag is packed. Off we go!', fire:'Look at the campfire glow! You finished the Camp Site course.',
  notBag:'That is not on the list.', splash:'Splash! The planks fell in. Try again!', badge:'You earned the Camp Site badge!', more:'Can you find more gems next time?'}
};

// My camp: the home Anna builds for her unicorn. Lists of three are easy, medium, hard.
const CAMP = {
 // id: [name, price in gems, where it belongs (see SPOTS in camp.js), [the three instructions]]
 things: {
  bed:['bed',0,'in',['Put the bed in the home.','The bed goes inside, where it is warm and dry.','Rain would soak the blankets, so choose somewhere with a roof.']],
  rug:['rug',15,'in',['Put the rug on the floor in the home.','Lay the soft rug inside, in the middle of the floor.','Cold hooves need something soft to stand on when they come indoors.']],
  ball:['ball',10,'tree',['Put the ball under the tree.','Leave the ball in the shade, next to the tree trunk.','Roll the ball to the shadiest place in the yard, ready for a game.']],
  pot:['flowers',15,'front',['Put the pot in front of the home.','Stand the flowers on the grass in front of the home.','Let these flowers welcome visitors before they step inside.']],
  teddy:['teddy',15,'in',['Ted gets to sleep in the home.','Teddy is scared of the dark, so take him inside.','Teddy hates getting wet fur, so find him some shelter.']],
  lantern:['lantern',20,'water',['Put the lamp by the pond.','Put the lantern next to the pond, so nobody falls in at night.','Somebody nearly stepped in the water last night. Make that spot easier to see.']],
  picture:['picture',20,'wall',['Hang it up on the wall in the home.','Hang the picture inside, high up on the wall.','Hang it indoors, well above the floor, where everyone can admire it.']],
  hay:['hay',20,'tree',['Put the hay under the tree.','Stack the hay beside the tree, out of the hot sun.','Find the coolest spot outside for this hay, beneath the leaves.']],
  duck:['toy duck',20,'water',['Put the duck in the pond.','Let the toy duck float on the pond.','This toy is happiest where it can bob up and down.']],
  chair:['chair',25,'fire',['Put the seat by the camp fire.','Put the chair next to the campfire, so you can toast marshmallows.','Place the chair where you could warm your hooves on a chilly night.']],
  birdbath:['bird bath',30,'tree',['Put the bird bath by the tree.','Birds live in the branches, so put their bath close by.','The birds should not have to fly far from their nest to wash.']],
  shelf:['bookshelf',30,'in',['Put the books in the home.','Keep the books inside, so the pages stay dry.','Paper and rain do not mix, so give these books some shelter.']],
  patch:['garden',35,'front',['Dig the garden in front of the home.','Plant the carrots on the grass in front of the home.','Plant this where you can see it as soon as you step out of the door.']],
  sign:['name sign',35,'front',['Put the sign in front of the home.','Stand the sign outside, in front of the home.','Everyone who walks up to the door should know who lives here.']],
  lights:['fairy lights',40,'wall',['Hang the lights up on the wall in the home.','Hang the fairy lights inside, up near the roof.','Fairy lights look best up high, just beneath the roof.']]},
 stable: ['stable',100],
 // building the stable: always floor, walls, roof, door
 build: [['First, lay the floor.','Next, put up the walls.','Then, put on the roof.','Last, hang the door.'],['Start at the bottom with the floor.','After that, the walls go up.','The roof sits on top of the walls.','The door goes on at the end.'],['Never start with the roof, because it needs walls to hold it up.','The walls must stand on a floor.','The door is the finishing touch.']],
 // notes from the unicorn: [note, what it wants]
 feed: {
  1:[['I want a red apple.','🍎'],['Can I have a carrot?','🥕'],['I wish for a cupcake!','🧁'],['I want a red berry with a green top.','🍓']],
  2:[['I am hungry for something orange that grows under the ground.','🥕'],['Today I want a sweet treat with icing on top.','🧁'],['I want a crunchy fruit that grows on a tree.','🍎'],['I want a little red fruit with tiny seeds on the outside.','🍓']],
  3:[['Rabbits love this snack too, and people say it helps you see in the dark.','🥕'],['Something baked would be lovely, but please leave off the candles.','🧁'],['If you planted the pips from my snack, a whole tree might grow.','🍎'],['My snack wears its seeds on its skin and tastes wonderful with cream.','🍓']]},
 brush: {
  1:['I am so dusty!','I ran in the mud.','My mane has a big knot in it.'],
  2:['I rolled on the ground and now my coat is full of dust.','The wind blew my mane into a tangle. Can you help?','There are leaves and mud all over my back.'],
  3:['Friends are coming to visit, but my coat has lost its shine.','I slid down a slippery bank and now I look like a chocolate pony.','Nobody can see my sparkle under all this dirt.']},
 bed: {
  1:['I am sleepy. I need to rest.','It is late. Can you tuck me in?','Yawn! I need a nap.'],
  2:['I keep yawning and my eyes will not stay open.','The sun has gone down and my legs are tired.','I played all day. Now I need my soft blanket.'],
  3:['The stars are out, my eyelids are heavy and my hooves ache.','I galloped so far today that I could curl up right here.','Please whisper good night and let me dream.']},
 // read together before the unicorn falls asleep
 sleepy: {
  1:['The moon is up. The owl is up too. You can rest now.','Hush, little fox. Hush, little frog. It is time to nap.','The stars wink. The wind is soft. Good night, camp.'],
  2:['One by one the stars came out. Each star said good night to the quiet camp.','The river sang a slow song. The ducks tucked their heads under their wings.','Far above the trees, the moon smiled. She promised to watch until morning.'],
  3:['The last spark of the campfire floated up and became a star. Now it shines over everyone who sleeps below.','Somewhere in the ferns a wombat began to snore. The whole forest listened, and then it snored along.','Dreams arrive on quiet wings. If you lie very still, one might land on your pillow.']},
 tools: ['brush','bed time'],
 say: { welcome:'Welcome to your camp! This is a home for you and your unicorn.', note:'Read the note. What does your unicorn need?', place:'Read where it goes. Then drag it there.', placed:'Perfect! That looks lovely.', again:'Not quite. Read it again.', yum:'Yum! Thank you!', rub:'Rub the brush all over your unicorn.', shiny:'So clean and shiny!', sleepy:'Read the bedtime story, then say good night.', morning:'Good morning! What a lovely sleep.', gems:'You need more gems. Run a Scout trail to find some!', build:'Read the steps. Which part comes next?', built:'You built a stable! What a lovely home.', locked:'Finish the Camp Site trail to open your camp.', pick:'What would you like for your camp?' }
};

// Everything the voice should say, for the audio builder.
function speechList(){
 const items = []; const seen = new Set(); const isMore = (k, r) => Object.values(MORE[k]).some(a => a.includes(r));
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
 Object.values(RIDDLES).flat().forEach(r => { const m = isMore('riddle', r); addT(r[0], m ? 'more-riddle' : 'texts'); addWords(r[0]); (m ? r[1].slice(0, 1) : r[1]).forEach(o => { addT(o, m ? 'more-riddle' : 'texts'); addWords(o); }); });
 Object.values(PATHS).flat().forEach(r => { const m = isMore('path', r); addT(r[0], m ? 'more-path' : 'texts'); addWords(r[0]); (m ? r[1].slice(0, 1) : r[1]).forEach(o => { addT(o, m ? 'more-path' : 'texts'); addWords(o); }); });
 Object.values(BUILD).flat().forEach(b => { addT(b[1], isMore('build', b) ? 'more-build' : 'texts'); addWords(b[1]); });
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
 const sc = s => { addT(s, 'more-scout'); addWords(s); };
 Object.values(SCOUT.say).forEach(sc); SCOUT.extra.forEach(addWords); Object.values(SCOUT.bridge).flat().forEach(sc); Object.values(SCOUT.forks).forEach(w => Object.values(w).flat().forEach(sc)); SCOUT.bag.forEach(b => { sc(b[0]); sc(b[2]); sc(b[3]); });
 Object.values(SCOUT.signs).flat().concat(Object.values(SCOUT.story).flat().map(x => [x[0], [x[1], ...x[2]]]), [SCOUT.secret, SCOUT.nightStory].flatMap(o => Object.values(o).flat()).map(x => [x[0], [x[1], ...x[2]]])).forEach(x => { sc(x[0]); x[1].forEach(sc); });
 Object.values(SCOUT.tracks).flat().forEach(x => { sc(x[1]); sc(x[2]); }); SCOUT.dirs.forEach(a => SCOUT.nums.forEach(n => { sc('Go ' + a + ' ' + n + '.'); sc('Then go ' + a + ' ' + n + '.'); }));
 const cp = s => { addT(s, 'more-camp'); addWords(s); };
 Object.values(CAMP.say).forEach(cp); Object.values(CAMP.things).forEach(t => { cp(t[0]); t[3].forEach(cp); }); cp(CAMP.stable[0]); CAMP.build.flat().forEach(cp); CAMP.tools.forEach(cp);
 [CAMP.feed, CAMP.brush, CAMP.bed, CAMP.sleepy].forEach(o => Object.values(o).flat().forEach(x => cp(Array.isArray(x) ? x[0] : x)));
 return items;
}

return {ORDERS, REWORDED, norm, wkey, tkey, SND, WORDS, TILE_POOL, SIGHT, RIDDLES, PATHS, BUILD, EXTRA_TILES, PLACE, NAMES, SCENES, FRIENDS, TREASURES, CHAPTERS, P, PRAISE, FUNNY, HELPER, ISPY_CLUES, FOODS, FEED_CLUES, BRANCH, LOOK, RHYMES, SILLY, SCOUT, CAMP, speechList};
})();
if (typeof module !== 'undefined') module.exports = D;
