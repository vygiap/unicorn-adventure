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
3:[['I have wings, but I am not a bird. I glow at night in the forest. What am I?',['a firefly','a fish','a stone']],['I stand by the road all day. When I am red, the cars stop. When I am green, they go. What am I?',['a traffic light','a letter box','a street lamp']],['You press my black and white keys to make music. What am I?',['a piano','a drum','a trumpet']],['I go up when the rain comes down. What am I?',['an umbrella','a kite','a boat']],['I am full of holes, but I can still hold water. What am I?',['a sponge','a cup','a bucket']],['I have a neck but no head. What am I?',['a bottle','a giraffe','a sock']],['I hang in the bathroom. I start out dry, but I get wet when you dry yourself. What am I?',['a towel','a mirror','a tap']]]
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
 ['I have not started yet. When you wake up in the morning, I will be here. What am I?',['tomorrow','yesterday','tonight']],
 ['I am long and thin with a sharp point. I get shorter each time you sharpen me. What am I?',['a pencil','a needle','a ruler']]]},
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
 ['We want to see the view from high up.',['to the top of the hill','to the pit in the mud','to the pond']],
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
 ['🐐','The goat ate my sock.'],['🐜','An ant is on the rug.'],['🏃','We ran to the shop.'],['🌧️','I got wet in the rain.'],['🐖🛁','The pig is in the bath.'],['🎁','This gift is for you.'],['🐶','Can the dog swim?'],['🎩','Is this my red hat?']],
2:[['🍰','Mum made a cake for tea.'],['🐇','The rabbit hid in the grass.'],['🌙⭐','I can see the moon and stars.'],['🚲','He rode his bike to school.'],['🐑','Nine sheep ran down the hill.'],['🏖️','We played on the beach all day.'],['🍓','She ate some sweet strawberries.'],
 ['🐻','The brown bear is fast asleep.'],['🪁','My kite flew over the trees.'],['🧦','Where did you put my socks?'],['❄️','It is too cold to swim.'],['🐦🪹','The bird made a nest of sticks.'],['🐶🦴','Does your big dog like bones?'],['👟','Can you help me find my shoe?'],['🥪','What did you have for lunch?'],['🐸','Do frogs live in this pond?']],
3:[['🌧️☂️','I took my umbrella because it was raining.'],['🍪','May I have another biscuit, please?'],['🐢🐇','The tortoise was slow, but he won the race.'],['🔥🐉','Why did the dragon breathe fire?'],['🌋','Hot lava poured out of the volcano.'],['📚','We borrowed three books from the library.'],['🧙','The wizard forgot how to cast his spell.'],
 ['🐳','A whale swam beside our boat.'],['🕯️','She lit a candle so she could see.'],['🏰👑','The queen lives in an enormous castle.'],['🦔','The hedgehog curled up when it heard us.'],['🎂','Everyone cheered when I blew out the candles.'],['🚀','Would you like to fly to the moon?']]}
};
[[MORE.riddle, RIDDLES], [MORE.path, PATHS], [MORE.build, BUILD]].forEach(([m, bank]) => { for (const t in m) bank[t].push(...m[t]); });
// ---------- the story at three reading levels ----------
// CHAPTERS and BRANCH hold the middle version. Here are the easy (1) and stretch (3) versions, and the questions for all three:
// p = the three pages, b = the page after each of the two choices, q = [question, [right answer, wrong, wrong]]
const TALES = {
c1:{
1:{p:['{U} went into the forest. The trees were big and green. "Help me!" said a little voice.','It was a fox with a sore paw. "I am Pip," he said. "I am lost."','They went past a big tree. "This is my den!" said Pip. He gave {U} a gold acorn.'],
 b:['They went by the stream. Splish, splash! Pip got a shell.','They went into the ferns. The ferns were soft. A hedgehog said hello.'],
 q:[['Who was lost?',['Pip the fox','a hedgehog','a frog']],['What did Pip give the unicorn?',['a gold acorn','a red hat','a green leaf']],['Why did Pip need help?',['He was lost.', 'He was cold.', 'He was hungry.']]]},
2:{q:[['Where did Pip live?',['in a den','in a tree house','in a pond']],['Why did Pip need help?',['he was lost and his paw was sore','he was hungry and wanted some lunch','he was scared of the unicorn']],['How do you think Pip feels about the unicorn now?',['He wants to be friends.','He wants her to go away.','He is still lost and sad.']]]},
3:{p:['The Whispering Forest was so thick that hardly any sunlight reached the ground. {U} stopped at the edge and listened. The leaves rustled. Then a small voice called from behind the ferns, "Is anybody there? Please help me!"','Behind the ferns sat a young fox with a thorn in his paw. "My name is Pip," he said. "I chased a butterfly for so long that I forgot to look where I was going. Now nothing looks the way it should."','Pip limped along bravely until they reached an enormous oak tree. "I know this tree!" he cried. His den was hidden between its roots. Pip was so grateful that he gave {U} his greatest treasure, a golden acorn.'],
 b:['They followed the stream as it twisted between mossy rocks. Pip stopped to cool his sore paw in the water. At the bottom he noticed a shiny shell, and he tucked it carefully behind his ear.','They pushed through ferns that were taller than Pip. Something rustled under the leaves, and they both froze. It was only a sleepy hedgehog, who yawned, waved, and rolled over again.'],
 q:[['How did Pip get lost?',['He was chasing a butterfly.','He was looking for an acorn.','He was running from an owl.']],['Pip limped along. What does "limped" mean?',['walked with a sore leg','ran as fast as he could','hopped for fun']],['How did Pip know that he was nearly home?',['He knew the oak tree.','He could smell his dinner.','He saw a sign with his name on it.']]]}},
c2:{
1:{p:['Pip came to see {U}. "Let us look for the mushrooms that glow," he said. "They glow at night."','The sun went down. It was dark. Then they saw little lights.','The mushrooms were as bright as stars! {U} got one for a lamp. The dark was not scary now.'],
 b:['They went to the lights. The mushrooms were blue and pink!','They sat on a log. The lights came to them. The mushrooms were blue and pink!'],
 q:[['When do the mushrooms glow?',['at night','in the rain','at lunch']],['What will the unicorn do with her mushroom?',['use it as a lamp','eat it','give it to a frog']],['Why was the dark not scary now?',['They had a light.', 'The sun came up.', 'Pip went home.']]]},
2:{q:[['Why did the unicorn pick a mushroom?',['to use as a lamp','to eat it','to give to a frog']],['Why did they have to wait until night?',['the mushrooms only shine at night','Pip had been asleep in his den all day','it was too hot in the day']],['What might the unicorn do next time it is dark?',['use her mushroom lamp','hide under her bed','wait for Pip to find her']]]},
3:{p:['The next afternoon, Pip arrived with an exciting plan. "Somewhere in this forest there are mushrooms that glow," he explained. "Nobody can find them in the daytime, because they only shine when it is completely dark."','They waited while the sky turned orange, then purple, then black. {U} moved a little closer to Pip. Suddenly, one tiny light flickered on the ground, and then another, until the whole path was twinkling.','The mushrooms lit the path like hundreds of little lanterns. {U} chose a small one to keep as a lamp. On the way home she noticed something surprising. The forest was just as dark as before, but she was not frightened any more.'],
 b:['They followed the lights around fallen logs and under low branches. At last they came to a perfect circle of mushrooms, glowing blue and pink. Neither of them said a word for a long time.','They sat as still as stones on a mossy log. Because they were so quiet, the lights crept closer and closer. Soon blue and pink mushrooms were glowing all around their feet.'],
 q:[['Why did the unicorn move closer to Pip?',['She was a bit scared of the dark.','She wanted to push him.','She wanted to look for her lost lamp.']],['What had changed on the way home?',['The unicorn felt braver.','The sun had come up.','The forest had got smaller.']],['The light flickered. What does "flickered" mean?',['went on and off quickly','made a loud crackling noise','fell over']]]}},
c3:{
1:{p:['{U} came to a big field. The sunflowers were so tall! A bunny sat by the gate. She was sad.','"I am Clover," said the bunny. "The wind took my carrots. I cannot find them."','{U} and Clover looked and looked. They got all the carrots back. Clover gave {U} a big hug.'],
 b:['They looked under the sunflowers. They found three carrots and a bee!','They looked in the hay. They found four carrots. The hay stuck to {U}!'],
 q:[['What did Clover lose?',['her carrots','her hat','her map']],['How did Clover feel at the end?',['happy','sad','cross']],['Why was Clover sad?',['The wind took her carrots.', 'She could not find her home.', 'A bee was on her nose.']]]},
2:{q:[['Why was Clover crying?',['the wind blew her carrots away','she was cold','she lost her hat in the tall sunflowers']],['How do we know that they found all the carrots?',['the basket was full to the top','the wind stopped blowing in the field','the sunflowers were very tall']],['Why did Clover give the unicorn a hug?',['to say thank you','to keep warm','to say sorry']]]},
3:{p:['On the other side of the forest, everything was golden. The sunflowers in the field were even taller than {U}, and they all faced the sun. Beside the gate sat a small bunny with tears running down her cheeks.','"My name is Clover," sniffed the bunny. "I spent all morning picking carrots for my grandmother. Then a gust of wind tipped my basket over, and now they are scattered everywhere. I will never find them all!"','{U} had a clever idea. They walked up and down the field in straight lines, so that they did not miss a single row. By lunchtime the basket was full again, and Clover hugged {U} so tightly that they both fell over.'],
 b:['They crawled between the thick green stems of the sunflowers. Three carrots were lying in the shade. A bumblebee was resting on each one, so Clover asked them very politely to move.','{U} pushed her nose deep into the haystack and sneezed. Out flew four carrots! When she stood up, there was so much straw on her horn that she looked like a scarecrow.'],
 q:[['Who were the carrots for?',['Clover\'s grandmother','the hungry bumblebees in the field','the scarecrow']],['Why did they walk in straight lines?',['so they would not miss any carrots','because the path in the field was narrow','to hide from the wind']],['The carrots were scattered. What does "scattered" mean?',['spread all over the place','eaten by birds','washed and cut up into small bits']]]}},
c4:{
1:{p:['A scarecrow stood in the field. He looked grumpy. "Stop!" he said. "You must do my riddles."','{U} did the riddles one by one. The scarecrow had a little smile. "You are good at this," he said.','The scarecrow just wanted a friend. {U} and Clover made him a crown of flowers. They come to see him every day.'],
 b:['{U} sang a song. The scarecrow tapped his foot. A crow sang too!','{U} told a joke. The scarecrow laughed and laughed. Bits of straw fell out!'],
 q:[['What did the scarecrow want?',['a friend','a sandwich','a new hat']],['What did they make for him?',['a crown of flowers','a cake with nuts on top','a bed']],['Why did the scarecrow look grumpy?',['He had no friends.', 'He was hungry.', 'He was cold.']]]},
2:{q:[['Why did the scarecrow seem grumpy?',['he was lonely','he was hungry','he was sleepy']],['What did the scarecrow want them to do?',['answer his riddles','pick his flowers','chase the crows']],['How will the scarecrow feel when they visit tomorrow?',['glad','angry','frightened']]]},
3:{p:['A scarecrow with a crooked hat stood right in the middle of the path. His arms were stretched out wide. "Nobody passes through my field," he grumbled, "unless they can solve my riddles. And nobody ever stays long enough to try."','{U} read every riddle slowly, and then read it again to make sure. With each answer, the corners of the scarecrow\'s mouth crept up a little. "Well, well," he said. "You did not even try to run away."','Now {U} understood. The scarecrow was not bad-tempered at all. Everyone had always hurried past him, and he was lonely. Clover and {U} wove him a crown of flowers, and they promised to visit him every day.'],
 b:['{U} sang about the sun coming up over the hills. At first the scarecrow only tapped one foot. By the last verse he was swaying from side to side, and the crow on his hat was singing louder than anyone.','"Why did the cow jump over the moon?" asked {U}. "To get to the other side!" The scarecrow stared at her. Then he laughed so hard that straw flew out of both his sleeves.'],
 q:[['Why did the scarecrow like these visitors?',['They stayed and did not run away.','They brought him some lunch in a basket.','They were scared of him.']],['How did the unicorn make sure of her answers?',['She read each riddle again.','She asked the crow on his hat for help.','She guessed quickly.']],['What should you do if someone seems grumpy, like the scarecrow?',['Be kind and find out what is wrong.','Hurry past them and do not say anything.','Be grumpy back.']]]}},
c5:{
1:{p:['They came to a river. {U} could see fish in it. But how could they get across?','Pop! Up came an otter. "I am Splash," she said. "Hop on the stones!"','{U} hopped from stone to stone. She got to the other side! "Well done!" said Splash. "Let us be friends."'],
 b:['{U} hopped on the big stones. Boom, boom, boom!','{U} hopped on the little stones. Tip, tap, tip, tap!'],
 q:[['Who is Splash?',['an otter','a fish','a duck']],['How did they get across?',['on the stones','in a boat','on a bike']],['Why did they need the stones?',['to get across the river', 'to make a new home', 'to sit on in the sun']]]},
2:{q:[['How did they cross the river?',['on stepping stones','in a boat with a sail','they swam']],['Why could the unicorn see the fish?',['the water was very clear','the fish hopped onto the stones','Splash showed her where to look']],['Why did Splash clap her paws?',['the unicorn got across','she wanted to scare the fish','her paws were cold']]]},
3:{p:['The Crystal River sparkled in front of them, wide and fast. The water was so clear that {U} could count the pebbles on the bottom. But there was no bridge, and the current looked far too strong for swimming.','With a plop, a whiskery face popped out of the water. "I am Splash, the fastest otter on the river," she announced. "You do not need a bridge! Look for the flat stones, and always test each one before you jump."','{U} tested the first stone with her hoof. It wobbled, so she chose another. Stone by stone, she made her way across. When she reached the bank, Splash did three somersaults. "Hardly anyone listens to my advice," she said. "You can be my friend."'],
 b:['The big stones were as wide as tables. {U} thumped across them like a giant, and every jump sent the fish darting away. Boom, boom, boom!','The little stones were close together and rather slippery. {U} crossed on the very tips of her hooves, as if she were dancing. Tip, tap, tip, tap!'],
 q:[['Why could they not swim across?',['The river was too fast and strong.','The water was too dirty.','Splash told them that they must not get wet.']],['Why did the unicorn not jump on the first stone?',['It wobbled when she tested it.','It was too far away.','A fish was sitting on it.']],['Splash gave some advice. What is "advice"?',['telling someone what they should do','a present that is wrapped up in a box','a kind of swimming']]]}},
c6:{
1:{p:['Splash was sad. "My pearl fell in the river," she said. "Can you help me find it?"','{U} looked down. She saw a white thing by a rock. Splash went down and got it. It was the pearl!','"Thank you!" said Splash. She gave {U} a crystal. It was red, green, blue and gold.'],
 b:['Splash put the pearl in her box. Click! Now it is safe.','Splash put the pearl on a string. It looked so good on her neck!'],
 q:[['Where was the pearl?',['by a rock','in a tree','on the grass']],['Who went down to get it?',['Splash','the unicorn','Pip']],['Why did Splash say thank you?',['They found her pearl.', 'They gave her a fish.', 'They told her a joke.']]]},
2:{q:[['Where was the pearl?',['near a rock','inside a fish','on the grass']],['Why did Splash go down for the pearl, and not the unicorn?',['otters are very good at diving','the unicorn was asleep','Splash was cross and did not want any help']],['Why did Splash give the unicorn a crystal?',['to thank her for helping','because it was broken','because it was too heavy']]]},
3:{p:['The next morning, Splash was sitting on the bank with her head in her paws. "My grandfather gave me a pearl," she said quietly. "I was only polishing it, but it slipped. Now it is somewhere at the bottom of the river."','{U} did not splash about, because that would make the water muddy. She stood perfectly still and searched with her eyes. There! Something round and white was wedged beside a rock. Splash took a deep breath and dived.','Splash came up with the pearl held tightly in both paws. "I looked for hours, and you found it in a minute!" she said. She gave {U} a crystal from the deepest part of the river. When the sun touched it, tiny rainbows danced across the water.'],
 b:['Splash laid the pearl in her shell box, next to a blue button and a very old key. "Everything in here has a story," she said, and she closed the lid with a click.','Splash threaded the pearl onto a string of river weed and wore it around her neck. "Now I will always know where it is," she said, and she swam in a proud circle.'],
 q:[['Why was the pearl so special to Splash?',['Her grandfather gave it to her.','It cost a lot of money.','She found it by herself on her birthday.']],['Why did the unicorn stand still?',['to keep the water clear','because she was cold','because she was stuck']],['The pearl was wedged beside a rock. What does "wedged" mean?',['stuck in a small space','shining brightly in the sun','broken in half']]]}},
c7:{
1:{p:['They went up and up. It was cold and windy. {U} could not see the path.','An owl came down. "I am Hoot," he said. "Read the signs. Then you will not get lost."','{U} read the signs. Up, up, up! Now the clouds were under them. The sky was so blue!'],
 b:['The wind was strong. Hoot held on to a branch. "Whoo-hoo!" he said.','{U} left little prints in the snow. Hoot made an owl out of snow.'],
 q:[['What did Hoot tell them to do?',['read the signs','go home to bed','go to sleep']],['What was under them at the end?',['the clouds','the river','a boat']],['Why did they need the signs?',['They could not see the path.', 'They wanted to go home.', 'Hoot was lost.']]]},
2:{q:[['Why was it hard to see the way?',['thick clouds hid the path','it was night','the sun was too bright to look up']],['How did Hoot help?',['he told them to read the signs','he carried the unicorn','he blew all the clouds away with his wings']],['Why was the sky blue at the end?',['they were above the clouds','the wind had stopped blowing','they had gone back down']]]},
3:{p:['The path into the Cloud Mountains was so steep that {U} had to stop and catch her breath. The higher they climbed, the colder it became. Then a thick cloud rolled over them, and the path simply vanished.','Two round, golden eyes appeared in the mist. "I am Hoot," said a deep voice. "I have lived here for a hundred and one years, and I have never been lost. The secret is simple. Trust the signs, not your guesses."','Sign by sign, {U} found her way. All at once they stepped out into bright sunshine. The clouds were below them now, spread out like soft, white pillows. "Most travellers turn back," said Hoot. "They never find out how close they were."'],
 b:['On the windy path, the wind howled and tugged at the mane of {U}. Hoot gripped a branch with both feet. His feathers stood straight up, and he hooted with delight, "Whoo-hoo!"','On the snowy path, every step made a soft crunch. {U} looked back at her trail of tiny hoof prints. Meanwhile, Hoot rolled two snowballs and built a very small, very serious snow owl.'],
 q:[['What made the path vanish?',['a thick cloud','a big snowball','the bright sun']],['What did Hoot mean by "Trust the signs, not your guesses"?',['Read carefully and do not just guess.','The signs on this mountain are often wrong.','Guessing is the best way.']],['Why do most travellers never see the blue sky?',['They give up too soon.','They climb at night.','They forget to look up.']]]}},
c8:{
1:{p:['They came to an old bridge. It went up and down. A troll lived under it. His name was Grumble.','"Stop!" said Grumble. "Do my riddles or you cannot cross." Hoot said, "Do not rush. Read every word."','{U} got them all right! Grumble laughed a big laugh. "You win!" he said. "You can cross. Take this silver bell."'],
 b:['"Hello!" said {U}. Grumble went pink. He liked that.','{U} gave Grumble a biscuit. He ate it in one bite. "Yum!" he said. "Now do my riddles!"'],
 q:[['Where did Grumble live?',['under the bridge','in a shop','in a nest up a tree']],['What did Grumble give the unicorn?',['a silver bell','a gold coin','a big hat']],['How did they get to cross the bridge?',['They did the riddles.', 'They ran past the troll.', 'They paid a gold coin.']]]},
2:{q:[['What did Grumble give as a prize?',['a silver bell','a gold coin','a hat']],['What did Hoot tell the unicorn to do?',['take her time and read every word','run across the bridge as fast as she could','shout at the troll']],['How did Grumble feel when he lost?',['he thought it was funny','he was very angry','he started to cry']]]},
3:{p:['A wobbly rope bridge swung between the two highest peaks. {U} put one hoof on it, and the whole bridge creaked. "WHO is stepping on my roof?" boomed a voice from below. Up climbed a hairy troll called Grumble.','"Answer my riddles, or turn around and go home," said Grumble, folding his arms. {U} felt her heart thump. Hoot leaned close and whispered, "He wants you to hurry. So take your time, and read every word."','{U} did not hurry, and she did not make a single mistake. Grumble stared. Then he laughed until the bridge shook. "I have been waiting two hundred years for somebody to beat me!" he said. "It was getting dull. Take this silver bell, and come back soon."'],
 b:['"Good morning, Mister Grumble," said {U} politely. "What a lovely bridge." The troll blinked. In two hundred years nobody had ever said good morning to him, and the tips of his ears turned pink.','{U} offered Grumble a biscuit. He sniffed it, turned it over, and swallowed it whole. "Delicious," he admitted. "But a biscuit is not an answer. You still have to solve my riddles!"'],
 q:[['Why did Grumble call the bridge his roof?',['He lived under it.','It was made of tiles.','It kept the rain off the owl.']],['Why did Hoot say to take her time?',['People who rush make mistakes.','The bridge was closed.','He was tired and wanted a nap.']],['Why was Grumble pleased to lose?',['He was bored of always winning.','He wanted to have his silver bell back.','He did not like the unicorn.']]]}},
c9:{
1:{p:['They came to a castle. It shone in the moonlight. The door was shut with a magic spell.','A little dragon looked out. "I am Ember," she said. "I forgot the magic words. Can you spell them?"','{U} did the spells. The door went pop! It was open. Ember did a loop in the sky.'],
 b:['The big door had stars on it. {U} gave it a tap with her horn. The stars lit up!','The little door had leaves on it. {U} had to bend down. Ember giggled.'],
 q:[['Who is Ember?',['a little dragon','a queen with a crown','a cat']],['How did the unicorn open the door?',['she did the spells','she had a big gold key','she kicked it']],['Why was the door shut?',['Ember forgot the magic words.', 'Ember lost her big key.', 'Ember was asleep.']]]},
2:{q:[['Why was the door locked?',['it had a magic spell on it','it was rusty','the key was lost in the river']],['Why could Ember not open the door?',['she forgot the magic words','she was too little to reach the handle','she did not want to']],['How did Ember feel when the door opened?',['very happy','sleepy','cross']]]},
3:{p:['Beyond the mountains stood the Moonlight Castle. Its silver towers were so tall that they seemed to touch the stars. {U} knocked, but nobody answered. There was no handle and no keyhole, only a row of empty spaces where letters should be.','A small dragon peered nervously out of a window. "I am Ember," she said. "I made up a spell to keep the castle safe. It worked so well that I locked myself in! Now I cannot remember how to spell the magic words."','{U} listened to each word and thought about every sound. One by one, the letters slid into place. The door burst open in a shower of sparkles, and Ember zoomed out. "Next time," she laughed, looping through the sky, "I will write it down!"'],
 b:['The front door was as high as a house and covered in silver stars. When {U} touched it with the tip of her horn, the stars woke up, one after another, until the whole door was glowing.','The side door was hidden behind a curtain of ivy, and it was hardly bigger than a rabbit hole. {U} squeezed down on her knees. Ember giggled so much that she puffed out a smoke ring.'],
 q:[['Who put the spell on the door?',['Ember did it herself','Grumble the troll did it for a joke','a wicked witch']],['Why was there no keyhole?',['The door opened with letters.','The door was not real.','Somebody had painted over it.']],['What did Ember learn?',['Write down important words.','Never use a door.','Always sleep outside the castle.']]]}},
c10:{
1:{p:['"Let us have a party!" said Ember. Pip, Clover, Splash and Hoot all came.','They put up flags. They made a big cake. {U} helped them write the cards.','That night there were lights in the sky. Bang! Pop! "Thank you, {U}!" they all said. "You are so brave!"'],
 b:['They hid. {U} found Pip and Clover. But where was Hoot? He was asleep!','They all danced. Splash did a wiggle. Clover did a hop. {U} went round and round!'],
 q:[['What did they make?',['a big cake','a boat','a snowman']],['What did they see in the sky that night?',['lights','a rainbow','a kite']],['What do the friends think of the unicorn?',['She is brave.', 'She is late.', 'She is grumpy.']]]},
2:{q:[['Who wanted to have a party?',['Ember the dragon','Grumble the troll','the scarecrow']],['What did the unicorn help to write?',['the invitations','a song','a shopping list']],['Why did they call her the bravest unicorn?',['she helped everyone, even when it was hard','she ate the most cake and danced until the morning','she had the longest horn']]]},
3:{p:['"This castle has been quiet for much too long," said Ember. "We need a party!" Hoot flew off with the news. By the afternoon, Pip, Clover and Splash had all arrived, and each of them had brought something to share.','Pip hung up flags, Clover stirred the cake mix, and Splash tested the cake mix rather a lot. {U} wrote the invitations in her neatest writing. She made two extra ones, for a troll and a scarecrow who did not get many letters.','When the first firework burst over the towers, everybody cheered. "You found my den," said Pip. "And my carrots," said Clover. "And my pearl," said Splash. "And my words!" said Ember. {U} looked around at her friends. It had been the best adventure of all.'],
 b:['Pip hid behind a flag, and his tail stuck out. Clover hid under the table, and her giggles gave her away. But nobody could find Hoot. He had flown up to the tower and fallen fast asleep.','Music filled the great hall. Splash invented a dance called the Wiggle, and Clover invented one called the Hop. {U} twirled so many times that her mane went fluffy and the room kept spinning after she stopped.'],
 q:[['Who were the two extra invitations for?',['Grumble and the scarecrow','Pip and Clover','two hedgehogs']],['Why did the unicorn write two extra invitations?',['She did not want anyone to be left out.','She made a mistake.','She hoped that she would get two more presents.']],['Splash tested the cake mix "rather a lot". What does that tell you?',['She kept eating it.','She did not like cake.','She was good at reading recipes.']]]}}
};
// a page is spoken sentence by sentence, so that a sentence without the unicorn's name is recorded only once
const sents = s => (s.match(/.+?[.!?]"?(?=\s+["A-Z{]|$)/g) || [s]).map(x => x.trim());
const nkey = (s, n) => 'n:' + norm(s) + ':' + n;

// ---------- level 5: one step past the third set ----------
MORE.path[4] = [
 ['We want a swim, but the little ones must stay where they can stand up.',['to the shallow pool','to the deep lake','to the empty pool']],
 ['We need a bridge that can hold a heavy cart.',['over the strong stone bridge','over the thin rope bridge','under the strong stone bridge']],
 ['We want to eat our lunch outside, but not in the hot sun.',['to the table under the tree','to the table in the sunny field','to the table inside the hut']],
 ['The library closes at five and it is already six. We need somewhere warm to read.',['to the cosy cottage','to the closed library','to the chilly barn']],
 ['Ember wants to look at the stars, but clouds are covering the valley.',['up the mountain, above the clouds','down into the cloudy valley','into the cave in the mountain']],
 ['Hoot said, "Go past the bridge. Do not take the first path. Take the next one."',['past the bridge, then the second path','past the bridge, then the first path','the second path before the bridge']],
 ['Walk towards the setting sun. The sun sets in the west.',['through the west gate','through the east gate','through the north gate']],
 ['Clover may visit the garden, but only if she does not step on any flowers.',['along the garden path','across the flower beds','through the rose bushes']],
 ['The tide covers the sand at noon. It is eleven o\'clock and we need to get across.',['over the sand right now','over the sand after lunch','over the sand at noon']],
 ['We need to ask Hoot something. He is in the old oak. Do not wake the baby birds in the tall pine.',['quietly to the old oak','quietly to the tall pine','noisily to the old oak']],
 ['Pip has a sore paw. The short way is steep, so we will take the other one.',['the long, flat path','the short, steep path','the long, rocky path']],
 ['We have three coins. We would like to ride, not walk.',['to the ferry, two coins','to the train, five coins','to the footpath, no coins']]];
MORE.riddle[4] = [
 ['I have a tail and I can fly, but I have no wings and I am not alive. What am I?',['a kite','a bird','a plane']],
 ['I have a bed, but I never sleep. I have a mouth, but I never eat. What am I?',['a river','a baby','a bear']],
 ['I am lighter than a feather, but nobody can hold me for very long. What am I?',['your breath','a stone','a balloon']],
 ['I am made of many steps, but I never walk. People climb me to reach the next floor. What am I?',['a staircase','a road','a lift']],
 ['I have four fingers and a thumb, but I am not alive. What am I?',['a glove','a hand','a monkey']],
 ['I have lots of ears, but I cannot hear. I grow in a field. What am I?',['corn','a rabbit','a potato']],
 ['I can fill a whole room, but I take up no space. You turn me on when it is dark. What am I?',['light','water','a carpet']],
 ['I have pages, but I do not tell a story. I show the days and the months. What am I?',['a calendar','a clock','an atlas']],
 ['You can break me without touching me. Someone gives me to you with their words. What am I?',['a promise','a window','a plate']],
 ['I have no legs, but I travel up and down all day. Press a button and my doors open. What am I?',['a lift','a bus','a staircase']],
 ['Take off my skin and I will not cry, but you might! What am I?',['an onion','a snake','an apple']],
 ['I run all day but I never move from the kitchen. When I am off, I am quiet. What am I?',['a tap','a dog','a runner']]];
// longer sentences with a joining word; the third part is a word that does not belong
MORE.build[4] = [
 ['🌧️','We stayed inside because it was raining.','sat'],['🐢','The tortoise was slow but he never gave up.','can'],['🔔','When the bell rang, everyone ran outside.','sat'],
 ['🥪','I was hungry so I made a sandwich.','can'],['🦉','Hoot sleeps all day because owls hunt at night.','sat'],['🍦','If you are quick, your ice cream will not melt.','sat'],
 ['🐰','Clover hid under the table until Pip found her.','can'],['🧤','Put on your gloves before you go outside.','sat'],['🎂','After we ate the cake, we played a game.','can'],
 ['🐉','Ember is small but she can fly very high.','sat'],['📖','I read my book while Mum cooked dinner.','can'],['🐶','The puppy barked when he heard the doorbell.','sat']];
[[MORE.riddle, RIDDLES], [MORE.path, PATHS], [MORE.build, BUILD]].forEach(([m, bank]) => { bank[4] = m[4]; });

// ---------- harder versions of the fun games ----------
// Silly or Sensible has its own levels: set 1 is SILLY, set 2 is less obvious (and she taps the silly word), set 3 is [sentence, silly word, word that fits]
const SILLY2 = [['The baker put the bread in the oven.',1],['We wore our boots because the path was muddy.',1],['The baby bird waited for a worm.',1],['Dad turned on the lamp when it got dark.',1],['She used a towel to dry her hair.',1],['The farmer milked the cow in the barn.',1],['I put a stamp on the letter.',1],['The river was too deep to walk across.',1],
 ['The ice cream stayed frozen in the oven.',0,'oven','freezer'],['He brushed his teeth with a hammer.',0,'hammer','toothbrush'],['The fish flapped its wings and flew to its nest.',0,'fish','bird'],['Mum poured the milk into a sock.',0,'sock','cup'],['The baby went to sleep in a volcano.',0,'volcano','cot'],['I wrote a dinosaur to Grandma and posted it.',0,'dinosaur','letter'],['I read a sandwich before bed.',0,'sandwich','book'],['The tiny ant carried an elephant home.',0,'elephant','crumb']];
const SILLY3 = [['The chef stirred the hot soup with a pencil.','pencil','spoon'],['The pilot landed the bathtub at the airport.','bathtub','plane'],['We planted seeds in the garden and gave them some lemonade.','lemonade','water'],['The dentist told me to brush my elbows twice a day.','elbows','teeth'],['The caterpillar turned into a beautiful bicycle.','bicycle','butterfly'],
 ['In winter we wear thick coats and warm sandals.','sandals','boots'],['The firefighters put out the flames with a long noodle.','noodle','hose'],['The library was full of interesting pancakes to read.','pancakes','books'],['My grandmother knitted a scarf out of spaghetti.','spaghetti','wool'],['The squirrel hid its nuts because summer was coming and food would be hard to find.','summer','winter'],
 ['The tailor sewed on the button with a needle and a sausage.','sausage','thread'],['The ship sailed across the deep blue desert.','desert','sea'],['She was so thirsty that she drank a whole glass of gravel.','gravel','water'],['The astronaut put on her pyjamas and climbed into the rocket.','pyjamas','spacesuit']];
const OPPOSITES = [['hot','cold'],['big','little'],['up','down'],['day','night'],['wet','dry'],['happy','sad'],['fast','slow'],['open','shut'],['old','new'],['hard','soft'],['empty','full'],['loud','quiet'],['first','last'],['early','late'],['long','short'],['light','dark']];
// two steps: [order, eat this first, then this]
const FEED2 = [['First I would like the apple. Then I would like the cake.','apple','cake'],['Feed me the carrot, and then feed me the milk.','carrot','milk'],['I will have the bread first and the honey after that.','bread','honey'],['Before I eat the pie, I need the corn.','corn','pie'],['After the egg, please give me the cheese.','egg','cheese'],['I want the grapes last. Feed me the pizza first.','pizza','grapes'],
 ['Do not feed me the biscuit yet. Start with the pear.','pear','biscuit'],['I would like the lemon, but only after the cherry.','cherry','lemon'],['Please give me the banana before the strawberry.','banana','strawberry'],['Save the cake for last. I need the bread now.','bread','cake'],['I can only drink the milk when I have eaten the biscuit.','biscuit','milk'],['The corn comes second. The cheese comes first.','cheese','corn']];
// rhymes to read: [word, rhyme, two that only look or start the same]
const RHYME_WORDS = [['bear','chair',['ear','bean']],['train','plane',['tree','trail']],['moon','June',['moan','book']],['night','kite',['knit','eight']],['snail','whale',['snake','small']],['shoe','blue',['show','toe']],['bread','bed',['bead','break']],['door','four',['doom','foot']],['bone','phone',['done','gone']],['key','tree',['they','grey']],['eight','late',['light','height']],['fly','pie',['flag','play']],['cloud','crowd',['could','clown']],['shirt','hurt',['short','shore']],['rose','nose',['lose','rice']],['hair','bear',['hear','hard']]];
// words that do not belong: none of these may fit into a sentence of the hardest set
const EXTRA_TILES = ['ran','can','sat'];
// other word orders that make sense too, for BUILD and the Scouts bridge
const ORDERS = {
 'Never swim in the creek without a grown-up.':['Never swim without a grown-up in the creek.'],
 'If you hear thunder, get out of the water quickly.':['If you hear thunder, quickly get out of the water.'],
 'Hoot waited patiently until everybody had crossed the creek.':['Hoot patiently waited until everybody had crossed the creek.'],
 'We had a picnic in the park today.':['We had the picnic in a park today.'],
 'We saw a kangaroo near the creek.':['We saw the kangaroo near a creek.'],
 'Clover tied a rope to the tree.':['Clover tied the rope to a tree.'],
 'The brave Scouts climbed slowly over the slippery rocks.':['The brave Scouts slowly climbed over the slippery rocks.'],
 'We cooked damper on a stick at the campfire.':['We cooked damper on the stick at a campfire.'],
 'Always tell a grown-up before you leave the camp.':['Always tell the grown-up before you leave a camp.'],
 'Hoot heard a possum climbing on the tent roof.':['Hoot heard the possum climbing on a tent roof.'],
 'Put on your gloves before you go outside.':['Put your gloves on before you go outside.'],
 'Everyone cheered when I blew out the candles.':['Everyone cheered when I blew the candles out.'],
 'I read my book while Mum cooked dinner.':['I cooked dinner while Mum read my book.'],
 'I can see the moon and stars.':['I can see stars and the moon.'],
 'We played on the beach all day.':['We played all day on the beach.'],
 'Ember is small but she can fly very high.':['Ember can fly very high but she is small.'],
 'The tortoise was slow but he never gave up.':['The tortoise never gave up but he was slow.'],
 'The tent is big and green.':['The tent is green and big.']};
// questions that were reworded, so that missed ones can still come back: old words, new words
const REWORDED = {'The tents are by the big log.':'We want to find the tents. They are by the big log.','Pip left his red hat at the pond.':'We want to find Pip\'s hat. He left it at the pond.','Hoot is up in the tree. Pip is on the rock.':'Hoot and Clover are up in the tree. Pip is on the rock.','Pip cannot lift it. ___':'Mum cannot lift it. ___','I have pages, but I am not a tree.':'I have a spine, but I am not an animal.','He looks sad':'He still looks a bit sad'};

const PLACE = [[1,'cat',['cat','cot','cut']],[1,'ship',['ship','shop','chip']],[2,'crab',['crab','crib','grab']],[2,'bike',['bike','bake','back']],[3,'boat',['boat','bat','boot']],[3,'night',['night','nut','knit']],[4,'rocket',['rocket','racket','locket']],[4,'rainbow',['rainbow','rainy','raincoat']],[5,'giraffe',['giraffe','graph','gruff']],[5,'elephant',['elephant','element','eleven']],[1,'fish',['fish','fist','dish']],[2,'flag',['flag','frog','flap']],[3,'train',['train','tray','rain']],[4,'sunset',['sunset','sunny','basket']],[5,'dolphin',['dolphin','doorbell','dungeon']]];

// ---------- the reading part of the magic test: she reads these alone, two of each level, a third after one slip ----------
const READTEST = {
1:[['The cat sat on the bed. The dog sat on the mat.','Where is the cat?',['on the bed','on the mat','in the box']],['Sam has a red hat. Tim has a big bag.','What has Tim got?',['a big bag','a red hat','a big dog']],['Meg had a swim. Then she had a nap in the sun.','What did Meg do first?',['had a swim','had a nap','had a bun']]],
2:[['Ben could not find his shoe. He looked on the chair and in the car. Then he saw it under his bed.','Where was the shoe?',['under the bed','on the chair','in the car']],['Mia put on her coat and boots. She took her umbrella too.','What was the weather like?',['It was wet.','It was hot.','It was sunny.']],['The boys made a cake for Mum. They hid it when she came home.','Why did they hide it?',['It was a surprise.','It was still too hot.','They ate all of it.']]],
3:[['Ella whispered and walked on her toes. The baby was in the next room.','Why was Ella so quiet?',['The baby was asleep.','She had lost her shoes.','She was cross with the baby.']],['Jack packed a towel, a bucket and a spade. He could not wait to build a castle.','Where was Jack going?',['to the beach','to the library',"to a king's house"]],['Zoe picked up a red leaf and a gold one. Soon all the trees would be bare.','What does "bare" mean here?',['with no leaves','like a big animal','full of birds']]],
4:[["Although Tom was nervous, he walked onto the stage. When the clapping began, he could not stop smiling.","How did Tom's feelings change?",['He was worried, then proud.','He was cheerful, then sad.','He was angry, then sleepy.']],["Nina's plant was drooping, so she gave it a drink. By the next morning its leaves stood up straight.",'What had been wrong with the plant?',['It was too dry.','It was in a small pot.','It had too many leaves.']],['Oscar shared his lunch with a new girl who had left hers at home. The next day, she saved him a seat.','Why did she save him a seat?',['to thank him for being kind','to get more of his lunch','because the seats were full']]]
};
// ---------- "my own words": the start of a sentence for each chapter, and some words that may help ----------
const OWN = {
c1:['Pip likes his den because',['it is','warm','safe','he can','sleep','and']],
c2:['In the dark forest, I would feel',['brave','scared','happy','because','lights','and']],
c3:['If I found a giant carrot, I would',['eat it','share it','with','my friends','make','soup']],
c4:['The scarecrow is happy now because',['he has','friends','they','visit him','every day','and']],
c5:['When I crossed the river, I saw',['a fish','a frog','jump','under','the water','and']],
c6:['My special treasure is',['a shell','my teddy','because','I love','it is','and']],
c7:['At the top of the mountain, I can see',['clouds','the sky','birds','snow','little','and']],
c8:['If I met a troll, I would say',['hello','please','can I','cross','your bridge','friend']],
c9:['If I had a little dragon, we would',['fly','play','over','the sea','to a castle','and']],
c10:['The best part of the party was',['the cake','the games','dancing','with','my friends','when']]
};
// everyday words she may write that are not said anywhere else in the game; only used to spot spelling slips
const KNOWN = "a i about above across afraid after afternoon again air alex all almost alone along already also always am an and angry animal animals anna another answer any anyone anything apple april are arm around art as ask asked asleep at ate august aunt auntie australia autumn awake away awesome baby back bad ball balloon balloons bank bark basketball bath bathroom be beach beautiful because become bed bedroom been before began begin behind being believe bell below beside best better between big bike bird birthday bit bite black blew blow blue board boat body book books boot born both bottle bottom bought bowl box boy boys brave bread break breakfast bring broke broken brother brothers brought brown build building built bus busy but butter butterfly buy by call called came camera camp can cannot can't car card care careful carry cat catch caught chair chase cheese chicken child children chips chocolate choose christmas class clean clever climb clock close clothes cloud cold colour colours come comes coming computer cook cookie cool corner cosy cough could couldn't count cousin cousins cow crab crazy cream cried cry cup cute cut dad daddy dance danced dancing dark day days dear december deep did didn't different dig dinner dinosaur dirty do doctor does doesn't dog doing doll done don't door down draw drawing dream dress drew drink drive dry duck each ear early easter easy eat eating egg eight eleven end enough even evening ever every everybody everyone everything excited eye eyes face fairy fall family far farm fast fat favourite february feed feel feeling feet fell felt few fifteen fight find finish fire first fish five fix floor flower flowers fly flying food foot football for forgot found four fox friday friend friendly friends from front fruit full fun funny game games garden gave get getting giant girl girls give glad glass go goes going gold gone good got grandad grandma grandpa grass great green grew grow guess had hair half hand hands happen happened happily happy hard has hat hate have haven't having he head hear heard heart heavy hello help helped helping her here hers herself hi hid hide high hill him himself his hit hold hole holiday home honey hooray hop horn horse hospital hot hour house how hug huge hundred hungry hurt i'd i'll i'm i've ice idea if ill important in inside into is isn't it it's its january jelly job joke july jump jumped jumping june just keep kept kick kid kids kind king kiss kitchen kitten knew know lake last late laugh laughed learn leave left leg lemon let let's letter life light like liked likes line lion listen little live lived lives lollies lolly long look looked looking lost lot lots loud love loved lovely loves lucky lunch made magic magical make makes making man many march mat may maybe me mean melbourne men mermaid messy met middle might milk mine minute miss moment monday money monkey monster month moon more morning most mother mountain mouse mouth move movie much mud mum mummy music must my myself name naughty near nearly need needed neighbour never new next nice night nine no nobody noise noisy none nose not nothing november now number o'clock ocean october of off often oh old on once one only open or orange other others our out outside over own page paint painted painting pancake pancakes paper parents park part party pasta pay pencil people person pet phone photo piano pick picked picnic picture pie pig pillow pink pirate pizza place plant play played playground playing please pony pool poor potato prawn present presents pretend pretty prince princess proud pull puppy purple push put quick quickly quiet quite rabbit race rain rainbow rainy ran read reading ready real really red remember rest rice rich ride right river road robot rock room round run running sad safe said same sand sandwich sat saturday sausage saw say says scared scary school science scooter scout scouts sea seat second secret see seen sell send sent september seven shape share shared she shell shiny shoe shoes shop short should shout shouted show shower shut sick side silly silver sing singing sister sisters sit six skip sky sleep sleeping slept slide slime slow slowly small smell smile smiled snack snail snake sneaky snow so soccer sock soft some somebody someone something sometimes song soon sorry soup space sparkle sparkles sparkly special spider spoon spring star stars start started stay sticker stickers still stone stop stopped storm story strawberry strong stuck stuff such sugar summer sun sunday sunny super supper sure surprise surprised swam sweet swim swimming swing table tail take taken talk talking tall tea teach teacher team teddy teeth tell ten tennis tent than thank thankful thanks that that's the their them then there these they they're thing things think third thirsty this those thought three threw through throw thursday tickle tidy tie tiger time tiny tired to toast today together toilet told tomorrow tongue tonight too took tooth top touch towards town toy toys train trampoline treasure treat tree trees tried trip truck true try tuesday turn twelve twenty two ugly umbrella uncle under underwater unicorn unicorns until up upset upstairs us use used vegetables very visit wait waited wake walk walked walking wall want wanted wants warm was wash wasn't watch water wave way we we'd we'll we're we've wear weather wednesday week weekend well went were wet whale what wheel when where which while white who whole why wife wild will win window windy wing wings winter wish wished with without woke woman won won't wonderful wood word words work world worried worse would wouldn't write writing wrong wrote yard year years yellow yes yesterday yet yoghurt you your yours yourself yucky yum yummy zebra zero zoo";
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
  q:['Where did Pip live?',['in a den','in a tree house','in a pond']],trials:['path','stones','fly','mjar'],friend:'pip',treasure:'acorn'},
 {id:'c2',scene:0,title:'The Glowing Mushrooms',pages:[
  'The next day, Pip came to visit. "Let\'s look for the glowing mushrooms," he said. "They only shine at night."',
  'The sun went down and the forest got dark. Then tiny lights began to twinkle on the ground.',
  'The glowing mushrooms lit up the path like stars. {U} picked one to keep as a lamp. Now the forest did not feel scary at all.'],
  q:['Why did the unicorn pick a mushroom?',['to use as a lamp','to eat it','to give to a frog']],trials:['mstep','torch','fly','build'],treasure:'lamp'},
 {id:'c3',scene:1,title:'The Sunflower Fields',pages:[
  'Past the forest were the Sunflower Fields. The flowers were taller than {U}! A little bunny was sitting by a gate, crying.',
  '"I am Clover," sniffed the bunny. "The wind blew my carrots all over the field. I cannot find them."',
  '{U} and Clover hunted high and low. They found every carrot and filled the basket to the top. Clover gave {U} a big hug.'],
  q:['Why was Clover crying?',['the wind blew her carrots away','she was cold','she lost her hat']],trials:['path','build','stones','mfeast'],friend:'clover'},
 {id:'c4',scene:1,title:'The Grumpy Scarecrow',pages:[
  'In the middle of the field stood a grumpy scarecrow. "Nobody can pass," he said, "unless you answer my riddles!"',
  '{U} read each riddle carefully. Slowly, the scarecrow began to smile. "You are clever," he said.',
  'The scarecrow was not really grumpy. He was just lonely. Clover and {U} made him a flower crown, and now they visit him every day.'],
  q:['Why did the scarecrow seem grumpy?',['he was lonely','he was hungry','he was sleepy']],trials:['riddle','mshop','torch','fly'],treasure:'crown'},
 {id:'c5',scene:2,title:'The Crystal River',pages:[
  'Next, they came to the Crystal River. The water was so clear that {U} could see the fish below. But there was no bridge!',
  'An otter popped up out of the water. "I am Splash," she said. "Hop on the stepping stones to get across!"',
  '{U} jumped from stone to stone and got across. Splash clapped her paws. "Well done! You can be my friend."'],
  q:['How did they cross the river?',['on stepping stones','in a boat','they swam']],trials:['stones','mbridge','path','build'],friend:'splash'},
 {id:'c6',scene:2,title:'The Lost Pearl',pages:[
  'Splash was sad. "My shiny pearl fell into the deep water," she said. "Can you help me find it?"',
  '{U} looked and looked. Then she spotted something white near a rock. Splash dived down and came back with the pearl in her paws.',
  'To say thank you, Splash gave {U} a crystal from the bottom of the river. It shone with every colour of the rainbow.'],
  q:['Where was the pearl?',['near a rock','inside a fish','on the grass']],trials:['fly','riddle','mtorch','build'],treasure:'crystal'},
 {id:'c7',scene:3,title:'Up the Cloud Mountains',pages:[
  'The path went up and up into the Cloud Mountains. It was cold and windy. Thick clouds hid the path, and {U} could not see the way.',
  'An owl flew down. "I am Hoot," said the owl. "I know these mountains well. Read the signs and you will not get lost."',
  'With Hoot\'s help, {U} climbed above the clouds. The sky was bright blue, and the clouds looked like soft white pillows.'],
  q:['Why was it hard to see the way?',['thick clouds hid the path','it was night','the sun was too bright']],trials:['path','stones','torch','mclock'],friend:'hoot'},
 {id:'c8',scene:3,title:'The Troll Bridge',pages:[
  'At the top of the mountain was a wobbly bridge. Under it lived a troll called Grumble.',
  '"Answer my riddles or you cannot cross!" said Grumble. Hoot whispered, "Take your time and read every word."',
  '{U} answered every riddle. Grumble laughed a big, booming laugh. "Nobody has ever beaten me! You may cross, and take this silver bell."'],
  q:['What did Grumble give as a prize?',['a silver bell','a gold coin','a hat']],trials:['riddle','mbridge','torch','build'],treasure:'bell'},
 {id:'c9',scene:4,title:'The Moonlight Castle',pages:[
  'Over the mountains stood the Moonlight Castle. Its towers shone in the moonlight. But the castle door was locked with a magic spell.',
  'A small dragon peeped out of a window. "I am Ember," she said. "I forgot the magic words. Can you help me spell them?"',
  '{U} spelled every magic word. The door swung open with a sparkle. Ember flapped her wings and did a happy loop in the sky.'],
  q:['Why was the door locked?',['it had a magic spell on it','it was rusty','the key was lost in the river']],trials:['mfeast','torch','spell','fly'],friend:'ember'},
 {id:'c10',scene:4,title:'The Great Celebration',pages:[
  'Ember wanted to have a party for all the friends. Pip, Clover, Splash and Hoot came to the castle.',
  'They put up flags, baked a big cake and made a list of games. {U} helped to write the invitations.',
  'That night, fireworks lit up the sky. "Thank you, {U}," said all the friends. "You are the bravest unicorn in the land!"'],
  q:['Who wanted to have a party?',['Ember the dragon','Grumble the troll','the scarecrow']],trials:['build','path','mtorch','fly'],treasure:'medal'}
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
 warm:"Let us warm up with some words you have met before.",placeRead:"Now read these by yourself. Then tap the best answer.",own:"Now finish this sentence with your own words.",ownMore:"Write a little bit more.",ownLook:"Look at this word again. Is it spelled right?",ownStop:"Do not forget the full stop at the end.",ownDone:"You wrote that all by yourself! It is in your book.",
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
 keepRight:"You kept some right! Now fix the rest.",copyWord:"Here is the word. Now you build it.",copySent:"Here is the sentence. Now you build it.",youBuilt:"You built it!",
 look:"Look back at the story if you need to.",twoGaps:"Two parts are missing. Fill both gaps.",sillyTap:"Yes, it is silly! Now tap the silly word.",sillyWord:"One word is silly. Read the sentence, then tap that word.",
 opp:"Find the opposites! Match each word to the word that means the opposite.",oppPair:"You found two opposites!",oppAll:"You found all the opposites!",
 feedTwo:"Read my whole order. Then feed me two things, in the right order.",feedNotYet:"Yes, but not first! Read my order again.",rhymeRead:"Which word rhymes with",letsGo:"Let's go!",
 hopAcross:'Hop, hop, hop!',
 torch:'It is dark! Move your torch to read every word.',torchAll:'You lit up every word!',proofYes:'Yes! Those words prove it!',proofWas:'Here are the words that tell you.',endMark:'What goes at the end of this sentence?',itAsks:'This sentence asks something. Try again.',itTells:'This sentence tells us something. Try again.',
 locked:'That place is still locked. Finish the chapters before it first.'
};
const FUNNY = [['🐻','Oops! A sleeping bear! Shh, let us tiptoe back.'],['🧦','Pee-yew! Smelly old socks! Back we go.'],['🌧️','Oh no, a big rain cloud! Let us go back.'],['🐊','Yikes, a snappy crocodile! Run back!'],['🕳️','Whoops! A muddy hole! Back we go.'],['🐝','Bzzz! An angry bee hive! Let us go back.']];
const HELPER = ['Blue the bird','🐦'];
const PRAISE = ['Great reading!','Wonderful!','You got it!','Super star!','Magical!','Brilliant!','Well done!','Yes! That is right!'];

// ---------- Unicorn Scouts: the four reading stops of the Camp Site course ----------
// Signs: [what they need, [the right sign, two others]]. Bridge: sentences to put in order. Lists of three are easy, medium, hard.
const SCOUT = {
 signs: {
  1:[['We want to find the tents. They are by the big log.',['to the big log','to the pond','to the hill']],['The wood is wet. We can get dry wood in the shed.',['to the shed','to the pond','to the mud']],['We want to find Pip\'s hat. He left it at the pond.',['to the pond','to the tent','to the hut']],['We can get a drink at the tap.',['to the tap','to the hill','to the pit']],['It is hot. We want to swim.',['to the lake','to the log','to the tents']],['We want to go to bed.',['to the tents','to the lake','to the bus']],['We are cold. Clover can see smoke from the camp fire.',['to the fire','to the river','to the bus']]],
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
  1:[['The sun went down. Pip got a stick. He put it by the fire. Then a frog sat on it!','What sat on the stick?',['a frog','a fox','a bug']],['Clover had a big red tent. The wind was strong. The tent fell on her! Pip got her out.','What fell on Clover?',['the tent','the tree','the rain']],['Splash had a hot bun. She put it on a rock. A duck came and ran off with the bun!','Who took the bun?',['a duck','a dog','Pip']],['Ember had a drum. She hit it at camp. Tap, tap, bang! All the Scouts got up to dance.','What did the Scouts do?',['They got up to dance.','They went to bed.','They had a swim in the creek.']],['It was dark. Hoot lost his map. Pip had a torch. They found the map in a log.','Where was the map?',['in a log','in a tent','in the pond']]],
  2:[['Clover heard a noise outside her tent. Scratch, scratch! She turned on her torch. It was a little possum looking for crumbs.','What was making the noise?',['a possum','a branch','a big bear']],['The Scouts went for a bush walk. Pip stopped to look at a beetle. When he looked up, his friends were gone. He stayed still and called out. Soon Hoot flew down to him.','What did Pip do when he was lost?',['He stayed still and called out.','He ran into the bush to look for them.','He went to sleep.']],['Splash wanted to cross the creek. The rocks were wet, so she held on to a rope. Clover did not hold on. Splosh!','Why did Clover fall in?',['She did not hold the rope.','She wanted to have a swim.','The rope broke.']],['Ember cooked damper on a long stick. She held it too close to the fire and it went black. The next time she held it up high. It was golden and yummy.','How did Ember fix her damper?',['She held it up high.','She used more water.','She asked Pip to eat it.']],['It rained all morning at camp. The Scouts could not go on their walk. They made a cubby with blankets and told funny stories.','Why did they stay in?',['It was raining.','They were tired.','It was too hot.']]],
  3:[['Hoot led the Scouts along the trail at night. Nobody was allowed to use a torch. At first everyone felt nervous, but after a while their eyes got used to the dark. Then they noticed tiny glow worms shining under the bridge.','Why did they notice the glow worms?',['It was dark and nobody used a torch.','Hoot told all the Scouts where to look.','The glow worms were very loud.']],['Pip packed his bag in a hurry. He remembered his pillow, his teddy and six biscuits. That night it was freezing, and Pip shivered. Clover gave him her spare blanket.','What did Pip most likely forget?',['something warm','something to eat','his teddy']],['Ember was sure she could put up the tent by herself. The poles kept slipping and the roof sagged. At last she asked Splash to hold one end. In five minutes the tent was standing.','What did Ember learn?',['Some jobs are easier with help.','Tents are only for otters.','She should never go camping.']],['The Scouts found a baby bird on the ground. Clover wanted to pick it up. Hoot told everyone to step back and wait quietly. Soon the mother bird landed with a worm.','Why did Hoot tell them to step back?',['so the mother bird would come back','because the bird was dangerous and might bite','because it was time for lunch']],['Splash read the sign at the beach. "Swim between the flags, and always with a grown-up watching." The Scout leader was still putting up the sunshade, so Splash sat on the sand and waited.','Why did Splash wait?',['She needed a grown-up to watch her.','The water was too cold early in the day.','She could not read the sign.']]]},
 // ----- Night Hike -----
 // star map: the parts of a direction, joined up by the game; the numbers say how many stars to move
 dirs: ['up','down','left','right'], nums: ['one star','two stars','three stars'],
 // whose tracks: [picture of the animal, its name, the clue]
 tracks: {
  1:[['🦘','kangaroo','It can hop. It has two big feet and a long tail.'],['🦆','duck','It can swim and it can quack.'],['🐍','snake','It has no legs. It left a long bent line in the sand.'],['🐸','frog','It is wet and green. It can jump into the pond.'],['🐕','dog','It has four legs. It can bark and dig.'],['🐜','ant','It is very small. It has six legs.']],
  2:[['🦘','kangaroo','The feet are long and the jumps are far apart. A thick tail helps this animal balance.'],['🐨','koala','This animal climbed down from a gum tree. It has sharp claws and sleeps most of the day.'],['🦉','owl','There is just one feather and no footprints. This animal flies without a sound at night.'],['🦎','lizard','The feet are tiny and a thin tail dragged in the sand. This animal likes to lie in the sun.'],['🦆','duck','The toes are joined with skin, like flippers. The tracks go down to the water.'],['🐍','snake','There are no footprints at all, only a wavy line across the path.']],
  3:[['🦘','kangaroo','The tracks come in pairs with a wide space between them. Whoever made them was bouncing along quickly.'],['🐨','koala','The tracks stop at the bottom of a gum tree, and there are fresh scratches high on the trunk.'],['🦉','owl','Nothing walked here, but a silent hunter dropped a soft feather while it was looking for mice.'],['🐸','frog','The damp prints lead from the creek to the reeds, and something is croaking loudly nearby.'],['🕷️','spider','There are no prints on the ground. Look up, because a sticky web is stretched between two branches.'],['🦎','lizard','A thin tail left a line between the tiny claws. It was probably searching for a warm rock.']]},
 // torch messages, the same shape as TORCH below
 secret: {
  1:[['Go past the tent. Look under the big log. The box is there.','Where is the box?',['under the big log','in the tent','in the pond'],'Shine on the words that tell you what to go past.',['past the tent.']],['There are two keys. The green key is bent. The red key will open the box.','Which key do we need?',['the red key','the green key','both keys'],'Shine on the words that tell you what is wrong with the green key.',['is bent.']],['Tap the lid ten times. Then shut your eyes. The lid will pop up!','What must we do first?',['tap the lid','shut our eyes','pull the lid'],'Shine on the words that tell you how many times to tap.',['ten times.']],['Pip had a map. He hid it in his hat. Now the wind has got his hat!','Where is the map?',['in the hat','in the box','in the tent'],'Shine on the words that tell you what took the hat.',['the wind']],['The gems are in a sock. The sock is in a box. The box is wet. It is near the pond.','What are the gems in?',['a sock','a cup','a hat'],'Shine on the words that tell you where the box is.',['near the pond.']]],
  2:[['Walk past the tall tree, but do not stop there. Go on to the flat rock. Look for a cross made of sticks.','Where should we look?',['at the flat rock','at the tall tree','at the bridge'],'Shine on the words that tell you what marks the place.',['a cross made of sticks.']],['An owl is sleeping on the box. Do not bang or shout. Lift her up gently and put her on the grass.','How should we move the owl?',['quietly','quickly','with a bang'],'Shine on the words that tell you why we must be quiet.',['An owl is sleeping on the box.']],['There are ten gems in this box. Take three gems for your team. Leave the rest for the friends who come after you.','Why should we leave some gems?',['so others get some too','because they are heavy','because they are broken'],'Shine on the words that tell you how many gems to take.',['three gems']],['There are two tents on the hill. One has a blue flag and one has a yellow flag. The treasure is behind the one with the yellow flag.','What colour flag do we want?',['yellow','blue','purple'],'Shine on the words that tell you where the tents are.',['on the hill.']],['First find the lantern. It is hanging in the oak tree. After that, turn the silver key two times.','What should we do first?',['find the lantern','turn the key','climb the hill'],'Shine on the words that tell you where the lantern is.',['in the oak tree.']]],
  3:[['The treasure belongs to anyone who can share it. Greedy hands will find the box empty. Kind hands will find it full.','Who will find the treasure?',['someone who shares','someone who is greedy','someone who runs fast'],'Shine on the words that tell you what greedy people will find.',['the box empty.']],['When the moon is above the hill, the lock will open by itself. Pulling and pushing will only jam it. Be patient.','What does the message tell us to do?',['wait for the moon','break the lock','climb the hill'],'Shine on the words that tell you why we should not pull the lock.',['will only jam it.']],['Every Scout carried one stone to hide this box. Nobody could have moved them all alone. It took a whole team to keep it safe.','How was the box hidden?',['Everyone helped to cover it.','One Scout buried it alone.','It was thrown in the creek.'],'Shine on the words that tell you what each Scout carried.',['one stone']],['The key is not where you slept, but where you cooked your dinner. Look carefully, because the ashes may still be warm.','Where is the key?',['near the campfire','inside the tent','up a tree'],'Shine on the words that tell you there was a fire.',['the ashes may still be warm.']],['Although the box looks old and dusty, do not throw it away. What is inside will make your eyes sparkle.','What is most likely inside?',['shiny gems','old leaves','dirty socks'],'Shine on the words that tell you what the box looks like.',['old and dusty,']]]},
 nightStory: {
  1:[['Pip had a bad dream. He sat up. Hoot sang him a song. Pip went back to sleep.','What did Hoot do?',['He sang a song.','He ran away.','He had a bun.']],['The moon was big. A moth went to the lamp. Flap, flap! Ember let it rest on her hand.','What went to the lamp?',['a moth','a cat','a frog']],['Clover could not sleep. She could hear a pop, pop, pop. It was corn in the pot!','What went pop?',['the corn','the tent','the fire']],['Splash fell in the mud in the dark. Now she was brown from top to toe. The Scouts let out a big laugh.','Where did Splash fall?',['in the mud','in the lake','in the tent']],['Hoot can see at night. He saw Pip\'s lost sock up in a tree. He got it for him.','Where was the sock?',['up in a tree','in the mud','on Pip\'s foot']]],
  2:[['Ember saw two yellow eyes in the dark. She was scared. She held up her lantern. It was only Hoot, bringing hot milk.','Whose eyes did Ember see?',['Hoot\'s eyes','a cat\'s eyes','Pip\'s eyes']],['The Scouts lay on a rug and looked at the stars. One star shot across the sky. Everyone made a wish, but nobody told what it was.','What did everyone do?',['They made a wish.','They went for a swim.','They told a joke.']],['Clover\'s torch went out on the walk. She held Splash\'s paw and they went slowly. They got back to camp safely.','Why did Clover hold Splash\'s paw?',['Her torch went out.','She was cold.','She wanted to dance.']],['A possum climbed into the food box. In the morning all the bread was gone. Now the Scouts always shut the lid.','Why do the Scouts shut the lid now?',['to keep the possum out','to keep the bread warm','to hide it from Pip']],['Pip wanted to stay up all night. He sat by the fire and told jokes. When Hoot looked again, Pip was snoring.','What happened to Pip?',['He fell asleep.','He got lost.','He ran out of wood.']]],
  3:[['Splash thought the forest was silent at night. Hoot asked her to close her eyes and listen. Soon she could hear frogs, crickets, and leaves rustling in the breeze.','What did Splash find out?',['The forest is full of sounds at night.','Frogs only croak in the morning.','Hoot was secretly afraid of sleeping in the dark.']],['Ember was in charge of the campfire. Before bed she poured water on the coals and stirred them until they were cold. Only then did she go to her tent.','Why did Ember wait until the coals were cold?',['so the fire could not start again','because she wanted to cook one more marshmallow','because she was not tired']],['Clover counted the Scouts at the end of the hike. There were only five. She counted again, and then she laughed. She had forgotten to count herself!','Why did Clover laugh?',['Nobody was really missing.','Someone told a joke.','She had won a race.']],['The clouds covered the moon, and Pip could not read the map. Instead of guessing, he stopped and waited. When the moon came out, he saw that a deep hole was just ahead.','Why was it a good idea to wait?',['He might have fallen in the hole.','He wanted the hike to go on for longer.','The map was wrong.']],['Everyone was grumpy after the long, wet walk. Then Splash began to hum. One by one the others joined in, and soon nobody was thinking about their soggy socks.','How did Splash help?',['Her song cheered everyone up.','She dried their socks.','She found a way to make the rain stop.']]]},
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

// ---------- Unicorn Scouts: the harder trails, Creek Trail and Rocky Trail ----------
// Every list is easy, medium, hard, and the text is a step longer than on the first two courses.
SCOUT.trails = {
 // where the trail splits (turns[0] is the first fork): the routes, then [sign for the first way, sign for the second, clue for the first way, clue for the second]
 turns: {
  creek: [{ways:['lily','falls'],
   1:[['Hop on the big green lily pads.','Run on the path by the waterfall.','Pip did not go near the waterfall. He went hop, hop, hop.','Pip has wet fur. A lot of water fell on his head!'],
      ['Frogs sit on the flat green pads.','The water falls down with a splash!','Pip had to jump from pad to pad.','Pip went past a high rock with water falling down it.']],
   2:[['Leap from one lily pad to the next, all the way across the pond.','Take the path that goes behind a wall of falling water.','Pip never touched the path. He crossed the pond without a boat.','Pip needed his raincoat, even though it was a sunny day.'],
      ['Pink flowers float beside the giant leaves on this pond.','Loud water tumbles over the cliff and splashes the path.','It was very quiet, and Pip stopped to smell the flowers.','It was so noisy that Pip had to cover his ears.']],
   3:[['The lake is calm, and its floating leaves are strong enough to carry a unicorn.','Spray drifts across this track, and the rocks behind the falls are always slippery.','Pip would rather balance on a leaf than walk behind a curtain of water.','Before Pip reached the first rock, his whiskers were already dripping.'],
      ['Choose your landing place carefully, because some of the pads are missing.','You will hear this track long before you see it.','Pip looked for gaps before every jump, and nothing roared at him.','Pip followed the roaring sound until he found its source.']]},
   {ways:['swamp','ferns'],
   1:[['Mind the crocodiles! Snap, snap!','Wombats nap in the green ferns.','Pip had to run past some big teeth.','Pip did not see a crocodile. He went on tiptoe past the wombats.'],
      ['Get on the raft to cross the mud.','Duck under the long green vines.','Pip got a ride on some logs.','Pip bent down low so he did not hit his head.']],
   2:[['Crocodiles rest beside this wooden path, so jump quickly.','Creep past the wombats and try not to wake them.','Pip kept away from the water, but he still heard jaws snapping shut.','Pip whispered the whole way, because someone was snoring.'],
      ['A raft slides from side to side. Wait for it, then step on.','Tall ferns keep this path cool and shady.','Pip stood on something that moved, but it was not an animal.','Pip was hot, so he chose the way with the most shade.']],
   3:[['What looks like a floating log in this swamp may have eyes and teeth.','Watch your step among the ferns, where furry sleepers block the track.','Pip thought he saw a log, until it blinked at him.','Pip stepped around something furry instead of jumping over something scaly.'],
      ['The boardwalk stops at the water, so you will need good timing to catch the raft.','Vines hang across this leafy track like green curtains.','Pip could not go on until the raft had drifted back to him.','Pip pushed through the leaves and never needed to cross any water.']]}],
  reef: [{ways:['coral','current'],
   1:[['Swim past the pink and red coral.','The water runs fast. Hang on!','Pip went slowly. He saw a fish pop up and say hello.','Whoosh! Pip did not have to kick his legs at all.'],
      ['Clownfish hide in here.','Swim with the big green turtles.','Pip saw some orange and white stripes.','Pip saw shells, but they had legs and a head!']],
   2:[['Swim under the coral arches and look for clownfish.','A fast stream of warm water flows along here.','Pip had to bend down, and then he saw something orange hide.','Pip stopped swimming, but he still moved very fast.'],
      ['It is crowded here, so take care not to bump the coral.','Sea turtles use this stream to travel without getting tired.','Pip kept his paws close to his sides and swam slowly.','Pip overtook somebody who carries a house on its back.']],
   3:[['Every colour of the rainbow grows in this quiet garden, although nobody planted it.','Turtles save their energy here, because the ocean does the work for them.','Pip thought he was looking at flowers, until one of them closed.','Pip lost his hat, and the water carried it away before he could turn around.'],
      ['Look closely at the waving arms, because somebody small may be peeping out.','Stay in the middle, or the rushing water will sweep you to the side.','Pip played hide-and-seek with someone wearing orange and white.','Pip leaned hard to the left, but he was still pushed to the right.']]},
   {ways:['sands','kelp'],
   1:[['Rays nap in the sand here. Swim up!','The green kelp is tall. Go under it!','Pip saw flat things pop up from the sand.','Pip went in and out of long green plants.'],
      ['Not much grows here. It is just sand.','Come and play with the seals.','Pip looked for a plant, but he did not see one.','Pip met a wet friend who can bark.']],
   2:[['Stingrays hide under this sand, so look for their eyes.','Swim low, because the long leaves hang down.','Pip thought nobody was there, until the sand looked back at him.','Pip had to bend down again and again to get past the leaves.'],
      ['This way is flat, wide and empty.','Seals play hide-and-seek between the tall plants.','Pip could see a long way, because nothing grew there.','Pip could not see far, but he heard somebody bark.']],
   3:[['What looks like an empty desert may suddenly flap its wings.','Sunlight flickers through a forest that sways without any wind.','Pip was sure he was alone, until the ground beneath him moved.','Pip looked up at the treetops, although there was not a single tree.'],
      ['Keep above the sea floor, where flat fish lie buried up to their eyes.','Sea dragons look so much like leaves that most swimmers never notice them.','Pip swam over something that was hiding under a blanket of sand.','Pip reached out to touch a leaf, and it swam away.']]}],
   // Deep Sea Trail
   deep: [{ways:['ship','jelly'],
    1:[['Swim into the old ship.','Jellyfish live in this cave.','Pip went in at a door. He saw a big wheel and a flag.','Pip saw soft pink things. They had no legs and no eyes.'],
       ['Mind the ship! It has a door that swings.','It is dark in the cave, but look at the lights!','Pip had to wait for a door to open.','Pip had rocks on top of him and rocks at his side.']],
    2:[['An old ship sank here long ago. Swim right through it.','Glowing jellyfish float up and down in this cave.','Pip found a captain\'s hat and a rusty bell.','Pip did not need his torch, because his friends were shining.'],
       ['Watch out for the doors, because they swing in the water.','The cave walls are full of shiny crystals.','Pip waited until the way was open, and then he swam in quickly.','Pip was inside a rock, but it was as pretty as a night sky.']],
    3:[['Nobody has steered this ship for a hundred years, but an octopus keeps the deck tidy.','Creatures without bones drift through this cave like tiny lamps.','Pip bumped into a mast, and somebody with eight arms waved at him.','Pip looked up and thought he saw stars, until one of them floated past his nose.'],
       ['The wood creaks and the doors swing, although no sailor is on board.','No sunlight has ever reached this cave, and yet it is never dark.','Pip swam past beds, barrels and a very old wheel.','Pip had to wait until the glowing bells had floated above his head.']]},
    {ways:['whale','race'],
    1:[['Swim with the big whale.','Can you go as fast as a dolphin?','Pip saw a tail as big as a bus!','Pip went so fast that his hat fell off!'],
       ['Shh! You can hear a whale sing.','Go, go, go! Jump in the hoops!','Pip heard a long, low song.','Pip had a race, and he came last!']],
    2:[['A whale and her baby travel along this road.','The dolphins are having a race, and you can join in.','Pip swam next to somebody much bigger than a house boat.','Pip heard clicks and whistles, and then somebody rushed past him.'],
       ['Swim slowly and listen to the long, deep songs.','Swim through the hoops as fast as you can.','Pip felt very small, but the giant beside him was gentle.','Pip was out of breath, because his friends never slowed down.']],
    3:[['A gentle giant passes this way each winter to have her baby in warmer water.','Hold on tightly, because nobody on this track likes to go slowly.','Pip thought an island was moving, until it opened one kind eye.','Pip came fourth, although there were only four in the race.'],
       ['The song you can hear may have started hundreds of kilometres away.','Clicks and whistles tell the team when it is time to turn.','Pip did not understand the words, but the slow music made him sleepy.','Pip had to keep up, so there was no time to look at the view.']]}],
  rocky: [{ways:['canyon','tunnel'],
   1:[['Run in the gap. The rocks go up and up!','It is black in the tunnel. Bats hang from the top.','Pip could see the sky, but the rocks on each side were very tall.','Pip could not see the sun or the sky.'],
      ['Big round rocks roll down this path.','Pink and blue rocks shine in the dark.','Pip had to jump out of the way. A big rock came at him!','Pip did not need a lamp. The rocks lit up the path.']],
   2:[['Strong winds blow between the tall red cliffs.','Bats sleep in this tunnel, deep under the hill.','Pip held on to his hat so it would not blow away.','Pip was out of the wind, but he had to be quiet and not wake anyone.'],
      ['Listen for boulders rolling down the canyon.','Follow the glowing crystals under the ground.','Pip looked up and saw a thin strip of blue sky.','When Pip came out, the sunlight hurt his eyes.']],
   3:[['The canyon walls are so high that the sun only reaches the path at lunch time.','Crystals light this passage, because the sun has never shone here.','Pip felt a sudden gust of wind and grabbed the cliff beside him.','It could have been midnight or midday. Pip had no way to tell.'],
      ['Shout your name between these cliffs and the echo will answer you.','Keep your head low where the roots have broken through the ceiling.','Pip heard a boulder coming and pressed himself against the canyon wall.','Pip bumped his head on a root, although there were no trees around.']]},
   {ways:['steam','bridge'],
   1:[['Hot water shoots up from the rocks!','The bridge is up high. It can tip!','Pip got hot, and he did not go up high.','Pip did not look down. It was a long way to fall.'],
      ['Puff! Hot steam comes out of the ground.','Hang on to the ropes and jump the gaps.','Pip saw the ground puff and hiss at him.','Pip held a rope in each paw.']],
   2:[['Steam hisses out of the ground, so wait until it stops.','Planks are missing from this long rope bridge.','Pip stayed on the ground, but his fur got warm and damp.','Pip saw the river far below his feet.'],
      ['Orange and blue pools bubble beside this path. They are too hot to touch.','The bridge swings when the wind blows.','Pip wanted a swim, but the water was much too hot.','Pip felt as if he was on a swing.']],
   3:[['Between each burst of steam there is just enough time to dash past.','Lean against the tilt, or this old bridge will slide you to the edge.','Pip counted slowly, waited for the hissing to stop, and then he ran.','Pip moved to the left each time the ropes on the right dipped.'],
      ['Deep under these colourful pools, hot rocks heat the water until it boils.','Only ropes and planks lie between you and the valley below.','Pip could have cooked an egg beside the track.','A bird flew past, and Pip was surprised that it was underneath him.']]}]},
 // Reef Trail 1: who is hiding? [clue, [the animal, two others]]
 sea: {
  1:[['I have a hard shell on my back. I swim with my flippers.',['sea turtle','dolphin','crab']],['I am orange with white stripes. I live in soft, wavy arms.',['clownfish','stingray','sea turtle']],['I am as flat as a mat. I have a long, thin tail.',['stingray','whale','crab']],['I have two big claws. I run to the side, not to the front.',['crab','seahorse','dolphin']],['I am very, very big. I sing songs in the sea.',['whale','clownfish','crab']]],
  2:[['People think I am a fish, but I must swim up to breathe. I leap out of the waves with my family.',['dolphin','stingray','clownfish']],['My body is as flat as a pancake, so I can hide under the sand.',['stingray','sea turtle','whale']],['When I am scared, I fill up with water like a balloon. Then I am too big to eat!',['pufferfish','crab','seahorse']],['I am a slow swimmer, so I hold on to the sea grass with my curly tail.',['seahorse','stingray','dolphin']],['I live in the sea, but I dig a nest on the beach for my eggs.',['sea turtle','whale','clownfish']]],
  3:[['Stinging arms keep other fish away from my home, but they never hurt me.',['clownfish','pufferfish','sea turtle']],['In my family, the father carries the eggs in his pouch until they hatch.',['seahorse','stingray','whale']],['When my shell gets too tight, I climb out of it and wait for the new one to go hard.',['crab','sea turtle','seahorse']],['I travel thousands of kilometres every year, and my song carries far across the ocean.',['whale','dolphin','pufferfish']],['Although I seem to fly, I have never left the water. My wings carry me just above the sand.',['stingray','sea turtle','dolphin']]]},
 // tap the steps in order
 order: {
  1:[['First, get in the boat.','Next, pick up the paddle.','Last, row to the big rock.'],['The egg sat in the nest.','Crack! The egg split.','Out came a wet little chick.'],['Pip sat on a log.','The log went crack!','Pip fell in the mud.'],['Splash dug a hole.','She put a seed in the hole.','Then a green plant came up.']],
  2:[['Find a flat place for the tent.','Lay the tent out on that flat place.','Push the poles in so the tent stands up.','Crawl inside your tent and have a rest.'],['A frog laid her eggs in the pond.','Tiny tadpoles wriggled out of the eggs.','The tadpoles grew legs.','Now they were frogs, and they hopped onto the land.'],['Splash dropped her paddle in the creek.','She called out for help.','Pip heard her and threw a rope.','Splash held the rope and Pip pulled her in.'],['Collect some dry sticks.','Put the sticks in a pile.','Ask a grown-up to light the pile.','Toast your marshmallow over the hot coals.']],
  3:[['Before you touch the canoe, put on your life jacket.','Once your jacket is done up, carry the canoe to the water.','Climb in slowly while a buddy holds the canoe still.','When everyone is sitting down, push away from the bank.'],['Rain fell on the mountains all night long.','By morning, the creek had begun to rise.','Soon the water was flowing right over the path.','The Scouts had to wait until the flood went down.'],['Mix flour and water to make a sticky dough.','Wrap the dough around the end of a long stick.','Hold the stick over the coals until the dough is golden.','Let it cool, then fill the hole with jam.'],['Clover noticed that her water bottle was missing.','She tried to remember where she had last used it.','She walked back to the lookout where she had stopped for a drink.','There was her bottle, sitting on the bench.']]},
 // Reef Trail 2: a torn message from a bottle
 bottle: {
  1:[['First, get a big shell.','Next, put it to your ear.','Last, hear the sea!'],['First, dig in the sand.','Next, find the box.','Last, open it up!'],['One fish came to play.','Then there were two fish.','Then there were three fish!'],['I was a little egg.','Then I was a little turtle.','Now I am a big turtle!']],
  2:[['Dear Scouts, I am Shelly the turtle.','I lost my red hat in the sand.','If you see it, please bring it to me.'],['Hello! I live on a small island.','On my island there is one tree.','In that tree there is a nest.'],['First, swim to the big rock.','Next, look under the rock.','You will see a box there. It is for you!'],['Help! My boat has a hole in it.','The hole let the water in.','Now the boat is full of water.']],
  3:[['Dear finder of this bottle,','My name is Captain Finn and I am on an island.','It has plenty of coconuts, but no chocolate.','Please send some chocolate soon. From Captain Finn'],['Start at the beach and walk to the tallest palm tree.','From that tree, take ten steps to the sea.','Dig a hole where your ten steps end.','Inside the hole you will find my treasure.'],['Yesterday I saw a baby whale near my boat.','At first it was shy and stayed next to its mother.','Then it swam closer and splashed me.','I was so wet that I had to go home and get dry.'],['Dear Scouts, please come to my party.','It is on Saturday, when the sun goes down.','Bring something to eat and a torch.','When the party is over, your torch will help you get home.']],
  4:[['To whoever finds this bottle, I need your help.','A storm broke my ship, and I swam to a tiny island.','For three days I have eaten nothing but coconuts.','If you can read this, please send a boat and a sandwich!'],['Long ago, my grandmother hid a box of pearls.','She drew a map so that nobody would forget where it was.','Unfortunately, a goat ate half of the map.','That is why I have searched only half of the island.'],['Every evening a dolphin visited our bay.','One night it did not come, so we took the boat out to look.','We found it tangled in an old fishing net.','As soon as we cut the net, it leapt out of the water with joy.'],['Before you dive, check that your helmet is closed.','Once you are under the water, follow the yellow fish.','They will lead you to a cave with two doors.','Knock on the smaller door, because a grumpy crab lives behind the other one.']]},
 bridge: {
  1:['Splash can jump from log to log.','I can see a crab in the sand.','Pip fell off the raft with a splash.','The frog is on top of the lily pad.','We had to run when it began to rain.'],
  2:['Splash dived under the raft to find her hat.','The turtle hid its head inside its shell.','Never swim in the creek without a grown-up.','Pip was wet because he fell off the log.','The ducklings followed their mother across the pond.'],
  3:['Although the water looked calm, a crocodile was hiding below.','Hoot waited patiently until everybody had crossed the creek.','If you hear thunder, get out of the water quickly.','The heron stood so still that the fish swam closer.','Splash could not paddle because her canoe was full of water.']},
 // read, then decide if each line is true: [passage, [line, true or not] three times]
 facts: { reef: {
  1:[['A crab has ten legs. It runs to the side.',[['A crab has two legs.',0],['A crab can run to the side.',1]]],['A whale is very big. It comes up to get air.',[['A whale needs air.',1],['A whale is little.',0]]],['A sea turtle has a hard shell. It lays eggs in the sand.',[['The shell is soft.',0],['The eggs are in the sand.',1]]],['An octopus has eight arms. It can hide in a small gap.',[['It has ten arms.',0],['It can hide.',1]]],['A seahorse is a small fish. The dad looks after the eggs.',[['A seahorse is a fish.',1],['The mum looks after the eggs.',0]]]],
  2:[['A crab has ten legs. The two at the front are claws. It runs to the side.',[['A crab has ten legs.',1],['The claws are at the back.',0],['A crab can run to the side.',1]]],['A clownfish lives in soft arms that can sting. The sting does not hurt the clownfish. It is safe in there.',[['The soft arms can sting.',1],['The clownfish gets hurt.',0],['It is a safe home for the clownfish.',1]]],['A baby turtle digs up out of the sand. It runs down to the sea. It has to be quick!',[['The baby turtle starts in the sand.',1],['It runs up a hill.',0],['It must be fast.',1]]]],
  3:[['A whale is not a fish. It breathes air, so it must come up to the top of the water. It blows the old air out of a hole on its head.',[['A whale can breathe under the water.',0],['The hole is on its head.',1],['A whale is a kind of fish.',0]]],['A seahorse is a fish, but it is not a good swimmer. It holds on to sea grass with its tail so the water does not carry it away. The father looks after the eggs.',[['A seahorse is a very fast swimmer.',0],['Its tail helps it to stay in one place.',1],['The mother looks after the eggs.',0]]],['Clover made a sandcastle close to the water. She put six shells on it. A wave came and took half of the shells. The next wave took the castle.',[['Three shells were left after the first wave.',1],['The castle was far from the sea.',0],['The castle was washed away.',1]]]],
  4:[['Coral looks like a plant, but it is made by tiny animals. Each one builds a hard cup around itself. Over hundreds of years the cups join up and become a reef.',[['Coral is a kind of plant.',0],['A reef takes a very long time to grow.',1],['The animals that build a reef are huge.',0]]],['A stingray has a flat body and hides under the sand. Its eyes are on top, but its mouth is underneath. It cannot see its food while it eats, so it uses smell and touch.',[['A stingray watches its food as it eats.',0],['Its mouth is on the side that faces the sand.',1],['Its shape helps it to hide.',1]]],['Weedy sea dragons live along the south coast of Australia and nowhere else. They have no teeth, so they suck in tiny shrimps through a long snout. The father carries the eggs under his tail.',[['You can find them in every ocean.',0],['They chew their food slowly.',0],['The father looks after the eggs.',1]]]]},
  creek: {
  1:[['A frog can live in a pond and on the land. It has a long tongue. It gets bugs with its tongue. Yum!',[['A frog can live on the land.',1],['A frog has a short tongue.',0],['Frogs like to eat bugs.',1]]],['Splash has a red raft. She let Pip and Clover get on it. Then Hoot sat on it too. The raft sank!',[['The raft was red.',1],['Hoot was the first to get on.',0],['The raft went under the water.',1]]],['The sun was hot. The mud in the swamp was cool. A big crocodile had a nap in the mud all day.',[['The mud was hot.',0],['The crocodile was asleep.',1],['It was a cold day.',0]]]],
  2:[['The platypus lives in creeks. It has fur like an otter and a bill like a duck. It shuts its eyes under the water and uses its bill to find food.',[['A platypus has feathers.',0],['It finds food with its bill.',1],['It keeps its eyes open under the water.',0]]],['A crocodile looks slow when it rests on the bank. But it can move very fast to catch its lunch. That is why we stay well away from the water.',[['Crocodiles are always slow.',0],['We should not go close to the water.',1],['Crocodiles rest on the bank.',1]]],['Clover packed four sandwiches for the raft trip. A pelican took one, and one fell in the creek. She shared the rest with Splash.',[['The pelican took all the sandwiches.',0],['Two sandwiches were left to share.',1],['Clover ate her lunch alone.',0]]]],
  3:[['Most frogs lay their eggs in water, but not every tadpole becomes a frog. Fish, birds and insects eat many of them. That is why a frog lays hundreds of eggs at a time.',[['Every tadpole grows into a frog.',0],['Some birds eat tadpoles.',1],['Frogs lay many eggs because lots of tadpoles are eaten.',1]]],['Saltwater crocodiles have a confusing name. They often live in rivers and swamps where the water is fresh. Mother crocodiles guard their nests and may carry their babies in their mouths.',[['Saltwater crocodiles only live in the sea.',0],['Mothers look after their nests.',1],['A mother may carry her babies without eating them.',1]]],['The Scouts planned to paddle at nine, but fog covered the creek. Hoot made them wait until they could see the other bank. They set off at ten and were home before dark.',[['The fog made them start late.',1],['They paddled through thick fog.',0],['They got home at night.',0]]]]},
  rocky: {
  1:[['An emu is a big bird. It cannot fly, but it can run very fast. Dad emu sits on the eggs.',[['An emu can fly.',0],['An emu runs fast.',1],['Mum emu sits on the eggs.',0]]],['Ember got to the top of the hill. She could see the camp. It was so far away that the tents looked like dots.',[['Ember was up high.',1],['The tents were close to her.',0],['Ember could see the camp.',1]]],['Hoot and Pip went up the red rock. Pip had a drink. Hoot did not. Then Hoot felt hot and sick.',[['Hoot had a drink.',0],['Pip had a drink.',1],['Hoot did not feel well.',1]]]],
  2:[['Emus are too heavy to fly, but they can run as fast as a car in the street. The father sits on the eggs for eight weeks. He hardly eats or drinks in all that time.',[['The mother emu sits on the eggs.',0],['The father eats a lot while he sits.',0],['Emus cannot fly because they are too heavy.',1]]],['Shout in a canyon and you may hear your own voice again. This is called an echo. The sound hits the rock wall and bounces back to you.',[['An echo is a sound that bounces back.',1],['Another person is copying you.',0],['The rock wall helps to make an echo.',1]]],['Blue found a smooth stone with a leaf shape in it. Hoot said it was a fossil. The leaf was alive long ago, when dinosaurs walked on the land.',[['The stone was smooth.',1],['Hoot drew the leaf on the stone.',0],['The leaf grew a very long time ago.',1]]]],
  3:[['A geyser is a hole in the ground that shoots out hot water and steam. Hot rocks deep below heat the water until it bursts upwards. Then the geyser rests while it fills again.',[['The sun heats the water in a geyser.',0],['A geyser shoots out water all the time.',0],['The rocks far below are hot.',1]]],['Canyons are carved by rivers. The water carries sand and stones, which slowly rub the rock away. It takes millions of years, so nobody has ever watched a whole canyon form.',[['Moving water can wear rock away.',1],['A canyon can form in one summer.',0],['Sand and stones help to carve the canyon.',1]]],['Ember wanted to reach the top first, so she left without her water. Halfway up she had to rest in the shade. Pip, who had walked slowly and drunk often, waved as he went past.',[['Ember had planned well for the climb.',0],['Pip passed Ember on the way up.',1],['Pip was the fastest walker at the start.',0]]]]}},
 // Deep Sea Trail 1: the captain's log, read with the torch. Like SCOUT.secret: [text, question, [the answer, two others], what to look for, [the proof]]
 log: {
  1:[['Day one. We have a big red ship. My cat is on the ship with me.','Who is with the captain?',['his cat','his dog','his mum'],'Shine on the words that tell you who is on the ship.',['My cat is on the ship']],
     ['Day two. The sun is hot. We had fish for lunch. Yum!','What did they eat?',['fish','eggs','cake'],'Shine on the words that tell you what was for lunch.',['We had fish']],
     ['Day three. The wind is strong. My hat fell in the sea!','What fell in the sea?',['his hat','his cat','the flag'],'Shine on the words that tell you what fell in.',['My hat fell in the sea!']],
     ['Day four. We can see land! It has a tall hill and lots of trees.','What can they see?',['land','a whale','a storm'],'Shine on the words that tell you what they can see.',['We can see land!']],
     ['Day five. I hid the gold in a box. The box is under my bed.','Where is the box?',['under the bed','on the deck','in the sea'],'Shine on the words that tell you where the box is.',['under my bed.']]],
  2:[['Monday. We ran out of apples, so we stopped at a small island. The people there gave us six bags of oranges.','Why did they stop at the island?',['They had no apples left.','The ship had a hole.','They were lost.'],'Shine on the words that tell you why they stopped.',['ran out of apples,']],
     ['Tuesday. A strange noise woke me up. I thought it was a monster, but it was only the cook. He snores!','What made the noise?',['the cook','a monster','the wind'],'Shine on the words that tell you who made the noise.',['it was only the cook.']],
     ['Friday. The ship hit a rock in the fog. Water came in, but we all got into the little boat. Nobody was hurt.','Why did the ship hit the rock?',['It was hard to see.','The captain was asleep.','The wind was too strong.'],'Shine on the words that tell you why it was hard to see.',['in the fog.']],
     ['Sunday. An octopus climbed on the deck today. It took my spoon and went back into the sea. I had to eat my soup with a cup.','Why did the captain eat with a cup?',['The octopus had his spoon.','The soup was too hot.','He had no bowl.'],'Shine on the words that tell you what the octopus did.',['It took my spoon']]],
  3:[['12 March. For two days the sea has been as flat as a mirror. The sails hang down and we have not moved. The crew are whistling, because they believe it calls the wind.','Why is the ship not moving?',['There is no wind.','The crew are asleep.','It is stuck on a rock.'],'Shine on the words that show there is no wind.',['The sails hang down']],
     ['3 June. Our map shows an island here, but there is nothing except water. Either the map is wrong, or the island has sunk. I have asked the cook to stop using the map as a tablecloth.','Why might the map be hard to read?',['It has been on the dinner table.','It is too dark on the ship.','It was drawn by a child.'],'Shine on the words that tell you what the cook did with it.',['using the map as a tablecloth.']],
     ['20 July. We are leaving the ship. She is old and tired, and the water is up to my knees. The octopus who lives below may have her now. I hope he likes the curtains.','Why are they leaving the ship?',['It is sinking.','It is too small.','The octopus was rude.'],'Shine on the words that show the ship is sinking.',['the water is up to my knees.']]]},
 // Deep Sea Trail 2: how deep is the submarine? [the story, where it starts, [each move, + is down], the end of the line, two wrong answers]; the answer is start plus moves
 depth: {
  1:[['The submarine is at 2. It goes down 3 more. How deep is it now?',2,[3],10,[1,8]],['The submarine is at 4. It goes down 2 more. How deep is it now?',4,[2],10,[2,9]],['The submarine is at 1. It goes down 6 more. How deep is it now?',1,[6],10,[5,3]],['The submarine is at 5. It goes up 2. How deep is it now?',5,[-2],10,[7,1]],['The submarine is at 8. It goes up 3. How deep is it now?',8,[-3],10,[10,2]],['The submarine is at 5. It goes down 5 more. How deep is it now?',5,[5],10,[0,7]]],
  2:[['The submarine is at 10. It goes down 6 more. How deep is it now?',10,[6],20,[4,14]],['The submarine is at 12. It goes down 5 more. How deep is it now?',12,[5],20,[7,19]],['The submarine is at 18. It goes up 6. How deep is it now?',18,[-6],20,[20,14]],['The submarine is at 15. It goes up 7. How deep is it now?',15,[-7],20,[12,6]],['The submarine is at 5. It goes down 4, then down 1 more. How deep is it now?',5,[4,1],20,[9,12]]],
  3:[['The submarine is at 9. It goes down 8, then comes up 3. How deep is it now?',9,[8,-3],20,[17,20]],['The submarine is at 16. It comes up 9, then goes down 4. How deep is it now?',16,[-9,4],20,[7,3]],['The submarine is at 7. It goes down 7, then down 5 more. How deep is it now?',7,[7,5],20,[14,12]],['The submarine is at 20. It comes up 5, then up 5 more. How deep is it now?',20,[-5,-5],20,[15,5]]]},
 // Deep Sea Trail 3: the treasure map, five squares by four. at: what is drawn on it, [column, row] from the top left. dig: [the directions, the square to dig in]
 map: { cols: 5, rows: 4, at: { ship: [0, 0], crab: [3, 0], shell: [2, 1], octopus: [0, 2], anchor: [4, 2], rock: [2, 3] }, pics: { ship: '🚢', crab: '🦀', shell: '🐚', octopus: '🐙', anchor: '⚓', rock: '🪨' }, dig: {
  1:[['Dig in the square below the crab.',[3,1]],['Dig in the square above the rock.',[2,2]],['Dig in the square below the ship.',[0,1]],['Go to the shell. Then go left one square.',[1,1]],['Go to the octopus. Then go right one square.',[1,2]],['Go to the anchor. Then go up one square.',[4,1]]],
  2:[['Start at the crab. Go down two squares, then go left one square.',[2,2]],['Start at the ship. Go right one square, then go down three squares.',[1,3]],['Start at the rock. Go right two squares, then go up two squares.',[4,1]],['Start at the shell. Go up one square, then go left one square.',[1,0]],['Start at the anchor. Go left three squares, then go up one square.',[1,1]]],
  3:[['The treasure is halfway between the octopus and the anchor.',[2,2]],['Find the animal with claws. The treasure is two squares below it.',[3,2]],['The treasure is below the anchor, and in the same row as the rock.',[4,3]],['Start at the animal with eight arms. Go down one square, then go right one square.',[1,3]],['Go right one square from the shell. The treasure is not there, but it is one square below.',[3,2]]]}},
 // the missing word: [sentence with ___, [the word that fits, look-alikes and near misses]]
 gap: {
  1:[['The rock is too ___ to pick up.',['big','bag','bit']],['We went up to the ___ of the hill.',['top','tap','stop']],['Ember ___ up the path.',['ran','run','rain']],['The emu has two long ___.',['legs','leg','logs']],['It is hot, so I will sit in the ___.',['shade','sheep','shape']],['Mum cannot lift it. ___ needs help.',['She','He','They']],['I got a ___ in my sock.',['stone','stand','store']],['We ___ see the camp from here.',['can','car','cat']]],
  2:[['The path was so ___ that we held the rope.',['steep','steam','sleep']],['Blue ___ over the canyon yesterday.',['flew','flies','flower']],['Pip drank some water ___ he was thirsty.',['because','but','so']],['The Scouts carried ___ own bags.',['their','there','they']],['This rock is ___ than that one.',['smoother','smooth','smoothly']],['Drink some water ___ you start to climb.',['before','below','behind']],['The boulder rolled down the hill very ___.',['quickly','quietest','quick']],['The wind is ___ through the gap.',['blowing','blew','blow']]],
  3:[['___ it was windy, Ember kept climbing.',['Although','But','So']],['The cliff was dangerous, so we walked ___.',['carefully','careless','careful']],['Hoot has never ___ such a deep canyon.',['seen','saw','sees']],['We will turn back ___ the storm gets closer.',['if','so','but']],['Neither Pip ___ Clover wanted to look down.',['nor','not','and']],['The echo was so clear that it ___ like a real voice.',['sounded','surrounded','shouted']],['Of all the rocks, this one is the ___.',['heaviest','heavier','heavy']],['The Scouts were proud of ___ for reaching the top.',['themselves','himself','itself']]]},
 // who has the key to the hidden bridge? [clues, [the answer, two others]]
 who: {
  1:[['The key is not in a bag. Pip has a bag. Hoot has a bag. Ember has no bag.',['Ember','Pip','Hoot']],['The one with the key has a red hat. Clover has a red hat. Splash has a blue hat. Pip has no hat.',['Clover','Splash','Pip']],['Hoot and Clover are up in the tree. Pip is on the rock. The key is not up in the tree.',['Pip','Hoot','Clover']],['Splash had the key. She gave it to Ember. Ember gave it to Pip.',['Pip','Splash','Ember']]],
  2:[['Pip is taller than Clover. Hoot is taller than Pip. The tallest one has the key.',['Hoot','Pip','Clover']],['The key is with someone who can fly. Splash cannot fly. Hoot can fly, but he lost his key last week. Blue can fly too.',['Blue','Hoot','Splash']],['Clover reached the top first. Ember came next, and Splash was last. The one in the middle has the key.',['Ember','Clover','Splash']],['Pip gave the key to Hoot. Hoot put it down, and Clover picked it up. She still has it.',['Clover','Hoot','Pip']]],
  3:[['Either Splash or Ember has the key. The one who has it is not wearing boots. Splash never takes her boots off.',['Ember','Splash','Pip']],['Hoot finished after Clover but before Pip. The key was given to whoever finished first.',['Clover','Hoot','Pip']],['Ember has more badges than Blue, but fewer than Clover. The Scout with the fewest badges looks after the key.',['Blue','Ember','Clover']],['Pip said, "Clover does not have it." Clover said, "It is not with Pip." Both were telling the truth, and it had to be Pip, Clover or Splash.',['Splash','Clover','Pip']]]},
 // the sea trails have four sets of stories, facts and bottles; set 1 is the shortest. pics: an answer or a line with a picture beside it.
 // look: which sentence of the text (from 0) answers a question; it turns yellow and is read out after a wrong answer
 pics: {'a hat':'👒','a shoe':'👟','a ball':'⚽','a wave':'🌊','a bird':'🐦','a dog':'🐕','a whale':'🐋','a shark':'🦈','a crab':'🦀','It sang a song.':'🎵','It ate a bun.':'🍔','It went to sleep.':'😴','a cake':'🍰','an apple':'🍎','an egg':'🥚','a cat':'🐈','the crab':'🦀','the turtle':'🐢','the fish':'🐟','the whale':'🐋','in the sand':'🏖️','in the snow':'⛄','in the garden':'🌻','a boot':'🥾','some gold':'🏆','a shell':'🐚','the octopus':'🐙','in a box':'📦','in a bed':'🛏️','in a boat':'⛵','a fish':'🐟','in a ship':'🚢','in a tent':'⛺','in a house':'🏠','sad':'😢','cross':'😠','happy':'😀','his ball':'⚽','his hat':'👒','his shoe':'👟','two eyes':'👀','two stars':'⭐⭐','two lamps':'🔦🔦','an octopus':'🐙',
  'First, get a big shell.':'🐚','Next, put it to your ear.':'👂','Last, hear the sea!':'🌊','First, dig in the sand.':'🏖️','Next, find the box.':'📦','Last, open it up!':'🎁','One fish came to play.':'🐟','Then there were two fish.':'🐟🐟','Then there were three fish!':'🐟🐟🐟','I was a little egg.':'🥚','Then I was a little turtle.':'🐢','Now I am a big turtle!':'🐢'},
 look: {'What did the crab find?':0,'What took the hat?':2,'What did Pip see?':0,'What did the whale do?':{'Pip saw a whale.':2,'A little fish was lost.':4},'What did Splash have for lunch?':0,'Who took it?':1,'Who was asleep?':1,'Who did the turtle play with?':2,'Where did Clover dig?':0,'What did she find?':2,'Who had a lamp?':1,'Where was the ball?':2,'Who was in the bed?':1,'Where was the bed?':0,'Who had the key?':1,'What was in the box?':{'Ember had a box with a lock.':3,'A crab had a red box.':5},'How did the baby whale feel?':0,'What did he lose?':1,'What did Clover see in the cave?':0,'What was it?':2,
  'Why did the fish hide?':1,'What was in the shell?':2,'Why did Pip put the shell back?':2,'What broke the fort?':1,'Why will they go up on the grass?':1,'Why did the fish hide from the stingray at first?':1,'How did the stingray help them?':3,'What did Hoot miss?':3,'Why did he turn around?':2,'Why did the starfish need help?':1,'Why did Clover walk slowly?':2,'Why had Crab never answered?':3,'How did Crab feel at the end?':5,'Why did Ember breathe fire at the window?':1,'Who most likely left the fish?':4,'What does "boasted" mean?':0,'What did Splash find out?':8,
  'Why was it dark?':0,'How did the jellyfish help?':3,'Who opened the box?':2,'What did Splash lose?':0,'Where was the fish?':4,'Why did the others go home?':2,'Why did Octopus leave one arm out?':5,'Why could the baby not sleep?':1,'Who sang back?':3,'Why did the jellyfish swim away?':1,'Why did they come back?':3,'Why did Clover leave the coin?':3,'What did she do before she put it back?':4,'Why could Turtle find the way?':3,'Why did the dolphins make the new rule?':4,'What did Splash mean?':5,'What was behind Hoot?':3,
  'A crab has two legs.':0,'A crab can run to the side.':{'A crab has ten legs. It':1,'A crab has ten legs. The':2},'A whale needs air.':1,'A whale is little.':0,'The shell is soft.':0,'The eggs are in the sand.':1,'It has ten arms.':0,'It can hide.':1,'A seahorse is a fish.':0,'The mum looks after the eggs.':1,
  'A crab has ten legs.':0,'The claws are at the back.':1,'The soft arms can sting.':0,'The clownfish gets hurt.':1,'It is a safe home for the clownfish.':2,'The baby turtle starts in the sand.':0,'It runs up a hill.':1,'It must be fast.':2,'A whale can breathe under the water.':1,'The hole is on its head.':2,'A whale is a kind of fish.':0,'A seahorse is a very fast swimmer.':0,'Its tail helps it to stay in one place.':1,'The mother looks after the eggs.':2,'Three shells were left after the first wave.':2,'The castle was far from the sea.':0,'The castle was washed away.':3,'Coral is a kind of plant.':0,'A reef takes a very long time to grow.':2,'The animals that build a reef are huge.':0,'A stingray watches its food as it eats.':2,'Its mouth is on the side that faces the sand.':1,'Its shape helps it to hide.':0,'You can find them in every ocean.':0,'They chew their food slowly.':1,'The father looks after the eggs.':2},
 // campfire stories with two questions: [story, [question, [the answer, two others]] twice]
 story: { reef: {
  1:[['A crab found a big hat. He put it on. A wave took the hat away!',['What did the crab find?',['a hat','a shoe','a ball']],['What took the hat?',['a wave','a bird','a dog']]],['Pip saw a whale. It was as big as a bus. It sang Pip a song.',['What did Pip see?',['a whale','a shark','a crab']],['What did the whale do?',['It sang a song.','It ate a bun.','It went to sleep.']]],['Splash had a cake for lunch. A bird came down. It took the cake and flew off!',['What did Splash have for lunch?',['a cake','an apple','an egg']],['Who took it?',['a bird','a crab','a cat']]],['The turtle wanted to play. The crab was asleep. So the turtle went to play with a fish.',['Who was asleep?',['the crab','the turtle','the fish']],['Who did the turtle play with?',['the fish','the crab','the whale']]],['Clover dug in the sand. She did not find gold. She found an old boot!',['Where did Clover dig?',['in the sand','in the snow','in the garden']],['What did she find?',['a boot','some gold','a shell']]]],
  2:[['A little fish was lost. A big whale came by. The fish hid from her. But the whale said, "Get on my back." She took him home to his mum.',['Why did the fish hide?',['The whale was so big.','It was a game.','He was asleep.']],['What did the whale do?',['She took him home.','She ate his lunch.','She hid in the sand.']]],['Pip got a shell and put it to his ear. "Go away!" said the shell. A crab was in it! Pip put the shell back on the sand.',['What was in the shell?',['a crab','a frog','a fish']],['Why did Pip put the shell back?',['It was the home of the crab.','It was too big for him.','It had a bad smell.']]],['Splash and Clover made a fort of sand next to the sea. Then a big wave came. No more fort! "Next time we will make it up on the grass," said Clover.',['What broke the fort?',['a wave','a dog','the wind']],['Why will they go up on the grass?',['The waves will not get there.','The grass is soft to sit on.','Clover wants to eat it.']]]],
  3:[['The stingray wanted to play, but the little fish always hid when he came. "They think I am scary," he said. One day a net dropped into the water. The stingray spread his wings wide, and all the little fish hid under him until the net was gone. Now they play every day.',['Why did the fish hide from the stingray at first?',['They thought he was scary.','They were playing a game.','They did not like his colour.']],['How did the stingray help them?',['He hid them under his wings.','He cut a hole in the net.','He swam away to get help.']]],['Hoot wanted to see a whale. He sat on the beach all morning and looked at the sea. At lunch time he turned around to get his sandwich. Splash! "Wow!" yelled the other Scouts. "What did I miss?" asked Hoot.',['What did Hoot miss?',['a whale jumping','his lunch','a race on the beach']],['Why did he turn around?',['He was hungry.','Somebody called him.','The sun was in his eyes.']]],['Clover found a starfish on the hot sand. It was far from the water and it hardly moved. She filled her bucket with sea water, put the starfish in it and walked slowly to the rock pool. An hour later, the starfish was holding on to a rock.',['Why did the starfish need help?',['It was too hot and dry.','It was stuck in a bucket.','It had lost an arm.']],['Why did Clover walk slowly?',['So the water did not spill.','She had a sore foot.','She did not want to go home.']]]],
  4:[['Every morning the clownfish called, "Good morning, Crab!" Every morning Crab marched past without a word. "How rude," they said. One day Seahorse swam right up to Crab and shouted it. Crab jumped. "Good morning to you too!" he said with a huge smile. "Nobody has spoken to me for years!"',['Why had Crab never answered?',['He could not hear them well.','He was angry with the clownfish.','He had lost his voice in a storm.']],['How did Crab feel at the end?',['delighted','annoyed','frightened']]],['The old lighthouse had been dark for years. On the night of the storm, Ember saw a small boat heading for the rocks. She climbed two hundred steps, stood at the top window and breathed the longest flame of her life. The boat turned. In the morning there was a basket of fish at the lighthouse door, and no note.',['Why did Ember breathe fire at the window?',['to warn the people in the boat','to keep herself warm at the top','to cook the basket of fish']],['Who most likely left the fish?',['the people from the boat','the builder of the lighthouse','a seagull that liked Ember']]],['Splash boasted that she could hold her breath longer than anyone. Turtle said nothing and sank to the sandy floor. Splash came up after two minutes, gasping. She waited. She ate an apple. She read a chapter of her book. At last a wrinkled head rose out of the water. "Sorry," said Turtle. "I fell asleep."',['What does "boasted" mean?',['talked proudly about herself','whispered a secret to a friend','asked a very polite question']],['What did Splash find out?',['Turtle could stay under far longer.','Turtle had gone home to bed.','Apples help you to swim.']]]]},
  deep: {
  1:[['Pip lost his ball in the dark. An octopus had a lamp. They found the ball in a box.',['Who had a lamp?',['the octopus','the crab','the whale']],['Where was the ball?',['in a box','in a bed','in a boat']]],['There was a bed in the old ship. A big fish was asleep in it. "Shh!" said Splash.',['Who was in the bed?',['a fish','a cat','a crab']],['Where was the bed?',['in a ship','in a tent','in a house']]],['Ember had a box with a lock. The crab had the key. Click! There was a cake in the box.',['Who had the key?',['the crab','the fish','the whale']],['What was in the box?',['a cake','an apple','a hat']]],['The baby whale was sad. He could not find his ball. It was on top of his head!',['How did the baby whale feel?',['sad','cross','happy']],['What did he lose?',['his ball','his hat','his shoe']]],['Clover saw two eyes in the cave. She did not run. It was just a little fish.',['What did Clover see in the cave?',['two eyes','two stars','two lamps']],['What was it?',['a fish','a shark','an octopus']]]],
  2:[['Pip had a lamp, but it went out. It was so dark! Then a jellyfish came. She lit up like a lamp. "I will go with you," she said.',['Why was it dark?',['The lamp went out.','Pip shut his eyes.','Pip was in bed.']],['How did the jellyfish help?',['She made a light.','She got a new lamp.','She sang a song.']]],['A crab had a red box. He could not open it. The octopus had a go. He has eight arms! Pop! In the box was a bun for the crab.',['Who opened the box?',['the octopus','the crab','the unicorn']],['What was in the box?',['a bun','a ring','a fish']]],['Splash lost her sock in the old ship. She looked under the bed. She looked in a pot. Then she saw a little fish. He was asleep in the sock!',['What did Splash lose?',['a sock','a pot','a fish']],['Where was the fish?',['in the sock','in the pot','on the bed']]]],
  3:[['Octopus loved to hide. He could turn red, green or as grey as a rock. One day he hid so well that nobody could find him. The others got tired and went home. Octopus waited and waited. The next day he left one arm out where they could see it.',['Why did the others go home?',['They could not find him.','They were angry with him.','It was time for lunch.']],['Why did Octopus leave one arm out?',['He wanted to be found.','His arm was sore.','He forgot about it.']]],['The baby whale could not sleep. "It is too quiet," she said. So her mother sang a long, low song. Far away, another whale heard it and sang back. Soon the whole sea was singing. When the song ended, the baby was asleep.',['Why could the baby not sleep?',['It was too quiet.','It was too bright.','She was hungry.']],['Who sang back?',['a whale far away','the baby whale','a dolphin']]],['Ember took a photo of the glowing jellyfish. The flash was so bright that they all swam away. "Sorry!" said Ember. She put her camera in her bag and sat still. One by one, the lights came back.',['Why did the jellyfish swim away?',['The flash was too bright.','Ember shouted at them.','They saw a shark.']],['Why did they come back?',['Ember was quiet and still.','Ember gave them food.','Ember turned on a lamp.']]]],
  4:[['Clover found a gold coin inside the sunken ship. "We should keep it," said Pip. Clover turned it over. On the back, somebody had scratched a small heart and two names. She rubbed it until it shone, put it back exactly where it had been, and swam on.',['Why did Clover leave the coin?',['It was special to somebody.','It was too heavy to carry.','It was not real gold.']],['What did she do before she put it back?',['She cleaned it.','She counted it.','She hid it from Pip.']]],['The dolphins never let Turtle join their races. "You are too slow," they laughed. One night thick clouds covered the moon and the dolphins lost their way. Turtle had swum home in the dark for sixty years. "Follow me," she said, "but not too fast." Next morning there was a new rule. The winner was whoever finished last.',['Why could Turtle find the way?',['She had done it many times before.','She could see better than a dolphin.','She had a map under her shell.']],['Why did the dolphins make the new rule?',['to thank Turtle','to make the race shorter','because they were tired']]],['Hoot had read eleven books about the deep sea, and he told everybody so. "Nothing lives down here," he announced. "It is far too dark." Behind him, forty glowing eyes opened. Splash tapped him on the wing. "Hoot," she whispered, "you may need a twelfth book."',['What did Splash mean?',['Hoot still had something to learn.','Hoot had lost one of his books.','Hoot should read more quietly.']],['What was behind Hoot?',['sea creatures','forty lamps','a pile of books']]]]},
  creek: {
  1:[['Splash and Pip had a race on the creek. Pip had a fast boat. But he went to sleep in the sun! Splash did not stop. She got to the end first.',['Who won the race?',['Splash','Pip','nobody']],['Why did Pip not win?',['He went to sleep.','His boat was slow.','He fell in.']]],['Clover lost her hat in the creek. A duck swam up. The hat was on the duck! Clover let the duck have it. She made a new hat from a lily pad.',['Where did Clover see her hat?',['on the duck','in the mud','on Pip']],['What was the new hat made from?',['a lily pad','a duck','an old red sock']]],['Hoot saw a log in the swamp. He sat on it to rest. The log had teeth! Hoot flew up as fast as he could.',['What was the log?',['a crocodile','a raft','a fish']],['How did Hoot get away?',['He flew up.','He swam.','He hid in the mud.']]]],
  2:[['A baby turtle was stuck in an old net. Splash wanted to pull, but Hoot said that might hurt it. Pip got the scissors and cut the net bit by bit. The turtle swam away, then lifted its head as if to say thank you.',['Why did they not pull the net?',['It might hurt the turtle.','The net was too heavy.','They wanted to keep it.']],['How did they free the turtle?',['They cut the net.','They called its mother.','They waited for rain.']]],['Ember was the only Scout who could not swim. She sat on the bank and said she was not hot. Splash saw her sad face. Every day after lunch, Splash gave her a lesson. By the end of camp, Ember could float.',['Why did Ember really stay on the bank?',['She could not swim.','She was not hot.','She was hungry.']],['Which word best describes Splash?',['kind','bossy','sleepy']]],['The Scouts made boats from bark. Clover made hers big, with lots of flowers on top. Pip made his small and flat. Clover\'s boat looked the best, but it tipped over. Pip\'s boat floated all the way to the bridge.',['Why did Clover\'s boat tip over?',['It had too much on top.','It was too small.','Pip pushed it with a long stick.']],['Whose boat went the furthest?',['Pip\'s boat','Clover\'s boat','Hoot\'s boat']]]],
  3:[['Every morning, somebody left muddy footprints on the canoe. Pip blamed Splash, because she was always muddy. That night Splash stayed awake to watch. At midnight a platypus climbed up, shook itself and slid back into the creek. The next day Pip made Splash a pancake.',['Why did Splash stay awake?',['to find out who made the prints','to clean the mud out of the canoe','to eat a pancake']],['Why did Pip make her a pancake?',['He was sorry that he had blamed her.','She had asked him for breakfast.','It was her birthday and she loved pancakes.']]],['Old Heron never joined the games. "I am too busy fishing," he said. One stormy evening, Clover\'s raft broke loose. Without a word, Heron grabbed the rope in his beak and held on until help came. The next day there was a chair by the fire with his name on it.',['What did Heron do in the storm?',['He stopped the raft from floating away.','He went fishing.','He flew home to his nest so he could stay dry.']],['What did the chair show?',['The Scouts wanted Heron to join them.','Heron had bought some furniture.','The Scouts were getting ready to move camp.']]],['Hoot told the Scouts to pack light for the canoe trip. Ember packed her drum, her books and her biggest pillow. At the first bend, her canoe sat so low that water began to trickle in. Ember looked at her drum, then at the bank. "Perhaps," she said, "I will collect it on the way home."',['What did "pack light" mean?',['Do not bring too much.','Bring a torch.','Only bring white things.']],['What was Ember going to do with the drum?',['leave it on the bank','play it in the canoe','throw it at Hoot']]]]},
  rocky: {
  1:[['Ember and Clover went up the hill. Clover got a stone in her boot. She had to sit down. Ember did not run off. She sat with Clover and got the stone out.',['Why did Clover sit down?',['She had a stone in her boot.','She was asleep.','She was sad that she lost Ember.']],['What did Ember do?',['She helped Clover.','She ran off.','She hid the boot in a log.']]],['Pip yelled, "Who is there?" A voice yelled back, "Who is there?" Pip hid in his tent. Hoot said, "That was you, Pip! The rocks sent it back."',['Whose voice did Pip hear?',['his own','Hoot\'s','a bear\'s']],['How did Pip feel when he hid?',['scared','hungry','proud']]],['A little emu could not find his dad. Blue flew up high to look. She saw a big emu by the red rock. The little emu ran to him.',['Who was lost?',['the little emu','Blue','the big emu']],['How did Blue help?',['She looked from up high.','She sang a song.','She dug a big hole with her feet.']]]],
  2:[['The Scouts were halfway up the mountain when dark clouds came. Pip wanted to go on. Hoot said the rocks would soon be slippery. They all went down, and Pip was cross. That night, thunder shook the tents. Pip looked at Hoot and said, "Thank you."',['Why did Hoot want to go down?',['The wet rocks would not be safe.','He was hungry and wanted some dinner.','He was cross with Pip.']],['Why did Pip say thank you?',['Hoot had kept them safe.','Hoot gave him a tent.','Hoot carried his bag.']]],['Clover found a shiny gold rock. "I am rich!" she said. She carried it all day, and her arms ached. Hoot looked at it closely. "This is called fool\'s gold," he said. "It is pretty, but you cannot buy a carrot with it."',['Why did her arms ache?',['The rock was heavy.','She had climbed a tree.','She waved at Hoot.']],['What did Hoot tell her?',['It was not real gold.','She was very rich.','The rock was a carrot.']]],['Blue was the smallest Scout, and she hated it. She could not see over the rocks. Then the map blew into a thin crack in the cliff. Nobody could reach it. Blue slipped inside and came out with the map in her beak.',['Why could only Blue get the map?',['She was small enough to fit.','She was the best reader of them all.','She was the tallest.']],['How do you think Blue felt at the end?',['proud','angry','bored']]]],
  3:[['Ember told everyone she had climbed Red Rock a hundred times. When they came to the first ledge, her paws shook and she would not let go of the rope. Nobody laughed. Clover stood beside her and said, "I am scared too. Shall we count the steps together?"',['What was most likely true about Ember?',['She had not climbed it before.','She was not afraid of anything.','She climbed it every day.']],['Why did Clover say that she was scared too?',['so Ember would not feel alone','to make everyone laugh','because she wanted to hold the rope first']]],['Hoot gave each Scout one piece of a map. Pip ran off with his piece and got lost. Splash guessed, and ended up back at camp. The other three sat down and fitted their pieces together. There was still a hole in the map, but they could see where the treasure was.',['Why did three of the Scouts do better?',['They shared what they had.','They ran the fastest.','They had better guesses.']],['Why was there still a hole in the map?',['Two pieces were missing.','A mouse had eaten it.','Hoot had burned it.']]],['For a week the rock pool shrank in the heat. The Scouts were thirsty, but they saw tracks around the edge: wallaby, lizard, emu. That evening they walked an extra hour to fill their bottles at the tap. In the morning there were fresh tracks, and the pool was a little smaller.',['Why did the Scouts walk to the tap?',['to leave the pool for the animals','because the water in the pool was too deep','because they wanted to run']],['How do we know that animals drank in the night?',['There were fresh tracks.','The Scouts heard them splashing.','The tap was broken.']]]]}},
 say: {
  creekStart:'Welcome to Creek Trail! It is wet, wild and tricky. Read every clue with care.', rockyStart:'Welcome to Rocky Trail! It is steep, windy and tricky. Read every clue with care.',
  clue:'Pip hid ten gems on one of these paths. Read his clue and both signs. Which way did Pip go?', clueYes:'You worked it out! Here are ten more gems!', clueNo:'His clue fits the green sign. Now Pip has moved, and he has a new clue!', clueNew:'Read his new clue and both signs. Which way did Pip go?', clueFive:'Yes, you found him! Here are five more gems!', together:'Let us read it together.', lookLine:'Look at the yellow words.',
  order:'The steps are all mixed up. Tap them in order to open the gate.', facts:'Read this page. Then say if each line is true or not true.', gap:'A word has blown away! Which word fits?', who:'Someone has the key to the hidden bridge. Read the clues. Who is it?', story:'Come and sit by the campfire. Read the story, then answer two questions.',
  orderNo:'Not yet. Look for what must come before it.', factsNo:'Look back at the page.', bridgeOut:'The hidden bridge is glowing! Over we go!', chest:'You read that so well! The treasure chest is open!',
  creekFire:'You made it to the campfire! You finished Creek Trail.', rockyFire:'You made it to the campfire! You finished Rocky Trail.', creekBadge:'You earned the Creek Trail badge!', rockyBadge:'You earned the Rocky Trail badge!',
  reefStart:'Welcome to Reef Trail! Put on your bubble helmet. We are going under the sea!', reefWho:'Someone is hiding in the reef. Read the clue. Who am I?', reefBar:'You found me! The way is open!',
  bottle:'Look! A message in a bottle! But the paper is torn. Tap the lines in order.', bottleDone:'Now we can read the message! The way is open!', reefFire:'You made it to the campfire! You finished Reef Trail.', reefBadge:'You earned the Reef Trail badge!',
  deepStart:'Welcome to Deep Sea Trail! The sun is going down. Put on your bubble helmet. We are going to the bottom of the sea!', log:'Look! A book from the old ship. It is very dark. Move your torch over it to read it.', logDone:'You read the captain\'s book! The way is open!',
  depth:'Here is a submarine! Read the note. How deep is it now?', depthDone:'You found the right number! Down it goes!', map:'A treasure map! Read where to dig, then tap that square.', mapNo:'No gold there. Read it again.', mapDone:'You found the treasure! Five more gems!',
  deepFire:'You made it to the camp in the big bubble! You finished Deep Sea Trail.', deepBadge:'You earned the Deep Sea Trail badge!',
  goShip:'Into the sunken ship!', goJelly:'Into the jellyfish cave!', goWhale:'Off along the whale road!', goRace:'Here come the dolphins! Go, go, go!',
  octo:'An octopus is playing here! Swim around him!', door:'Swinging doors! Go when they open!', mast:'A mast is in the way! Dive under it!', jelly:'Jellyfish! Go when they float up!', jrow:'A row of jellyfish! Swim over them!',
  goSands:'Over the stingray sands!', goKelp:'Into the kelp forest!', sandray:'Stingrays pop out of the sand! Swim up!', seal:'A seal is playing here! Swim around it!',
  swimUp:'Tap to swim up!', diveDown:'Swipe down to dive!', goCoral:'Into the coral garden!', goCurrent:'Hold on! Into the turtle current!',
  stingray:'A stingray! Swim up and over!', puffer:'Pufferfish! Swim around!', turtle:'Slow turtles! Swim around them!', clam:'Giant clams! Go when they shut!', crab:'A crab is going past!', push:'The water is pushing! Swim the other way!', ring:'Bubble rings! Swim through them!', dolphin:'Catch a ride on the dolphin!',
  goLily:'Hop onto the lily pads!', goSwamp:'Into the crocodile swamp!', goCanyon:'Into the windy canyon!', goSteam:'Off to the steamy springs!',
  croc:'A crocodile! Jump!', raft:'Get onto the raft!', pad:'Some lily pads are missing! Go around!', padj:'No lily pads! Jump!', boulder:'A boulder! Get out of its way!', stone:'Rocks are falling! Keep off the circles!', emu:'An emu is racing past!', geyser:'Hot steam! Go around!', wind:'A strong wind! Move the other way!' }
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

// ---------- torch stories: the words only show in the light of the torch ----------
// Lists of three are easy, middle and stretch: [text, question, [the answer, two others], what to find in the text, [the words that prove it]]
const TORCH = {
1:[
 ['Pip went to the pond. He saw a duck with six chicks. The last chick was stuck!','Who was stuck?',['the last chick','the big duck','Pip'],'Shine on the words that tell you how many chicks there were.',['six chicks.']],
 ['Mum put the cake on the top shelf. Ben got a chair. Then he got a big spoon.','What does Ben want?',['some cake','a new chair','a nap'],'Shine on the words that tell you where the cake was.',['on the top shelf.']],
 ['It was a hot day. Meg left her ice cream in the sun. Now it is pink milk in a cup.','What happened to the ice cream?',['It melted.','It got lost.','Meg ate it.'],'Shine on the words that tell you why it melted.',['a hot day.','in the sun.']],
 ['The dog dug and dug. He put his bone in the hole. Then he sat on top of it.','Why did the dog dig?',['to hide his bone','to find a frog','to make a bed'],'Shine on the words that tell you what the dog did last.',['he sat on top of it.']],
 ['Sam ran to the bus stop. The bus was going up the hill. Sam had to walk to school.','Why did Sam walk?',['Sam missed the bus.','Sam likes to walk.','The bus was full.'],'Shine on the words that tell you where the bus was.',['going up the hill.']],
 ['Pip has a red kite and a blue kite. The red kite is stuck in a tree. He plays with the other one.','Which kite does Pip play with?',['the blue kite','the red kite','both kites'],'Shine on the words that tell you what is wrong with the red kite.',['stuck in a tree.']],
 ['The cat sat by the tap. Drip, drip, drip! She put out her tongue and shut her eyes.','What did the cat want?',['a drink','a fish','a bath'],'Shine on the words that tell you where the cat sat.',['by the tap.']],
 ['Nan cannot find her glasses. She looks in the car. She looks in her bag. They are on her nose!','Where are the glasses?',['on her nose','in her bag','in the car'],'Shine on the words that tell you where Nan looked first.',['in the car.']]],
2:[
 ['Mia put on her boots and took her umbrella. She jumped in every puddle on the way to school. Her teacher gave her some dry socks.','What was the weather like?',['wet','snowy','hot'],'Shine on the words that tell you how Mia got wet feet.',['jumped in every puddle']],
 ['Pip heard a loud crack in the night. He pulled the blanket over his ears. In the morning, a big branch was lying across the path.','What made the noise?',['a falling branch','a barking dog','a slamming door'],'Shine on the words that tell you Pip was scared.',['pulled the blanket over his ears.']],
 ['Every day, Grandpa throws crumbs to one small brown bird. Today he was late. The bird sat at the window and tapped on the glass.','Why did the bird tap on the glass?',['It wanted its crumbs.','It had lost its nest.','It saw another bird.'],'Shine on the words that tell you why the bird had to wait.',['he was late.']],
 ['Lily planted a seed and gave it water. A week went by and nothing came up. She did not give up. On Sunday she saw a tiny green tip.','What was the green tip?',['a new plant','a lost button','a small frog'],'Shine on the words that tell you Lily kept trying.',['did not give up.']],
 ['The snowman had a carrot nose when we went to bed. In the morning his nose was gone. Little footprints went from the snowman to the rabbit hole.','Who took the nose?',['a rabbit','a bird','a dog'],'Shine on the words that tell you how we know who took it.',['Little footprints went from the snowman to the rabbit hole.']],
 ['Tom sang his song in the bath, in the car and in bed. At the show his hands shook, but he sang every word. Everyone stood up and clapped.','How did the show go?',['It went very well.','Tom forgot the words.','Nobody liked the song.'],'Shine on the words that tell you Tom was nervous.',['his hands shook,']],
 ['Zoe put gold paper around the box and hid it under her bed. "Do not go in my room!" she told Dad. It was his birthday the next day.','What was in the box?',['a present for Dad','a present for Zoe','an old pair of shoes'],'Shine on the words that tell you where the box was.',['under her bed.']],
 ['A snail and a beetle had a race to the gate. The beetle kept stopping to chat. The snail did not stop once. Guess who got there first!','Who won the race?',['the snail','the beetle','nobody'],'Shine on the words that tell you why the beetle was slow.',['kept stopping to chat.']],
 ['The tree by our house was full of red leaves. Then a strong wind blew all night. Now we have a red garden and a bare tree.','Why is the garden red?',['The leaves fell down.','Dad painted the grass.','Red flowers grew.'],'Shine on the words that tell you how long the wind blew.',['all night.']],
 ['Max took one bite of the soup and ran to the tap. He drank three cups of water. "Too much pepper!" he said.','What was wrong with the soup?',['It was too spicy.','It was too cold.','It was too sweet.'],'Shine on the words that tell you what was in the soup.',['"Too much pepper!"']],
 ['The duckling would not get in the water. Its mother swam a little way and waited. It dipped in one toe, then one foot. Splash!','What happened at the end?',['The duckling got in.','The mother got out.','The duckling ran away.'],'Shine on the words that tell you what the mother did.',['swam a little way and waited.']],
 ['The moon was hiding behind a cloud. Pip held his lantern up high and took tiny steps. He did not want to wake the bear in the cave.','Why did Pip take tiny steps?',['to be very quiet','to keep his feet dry','to count his steps'],'Shine on the words that tell you why it was so dark.',['The moon was hiding behind a cloud.']]],
3:[
 ['The library was about to close, but Ava could not put her book down. She read while she waited. She read while she walked. She read until she bumped into a lamp post and said sorry to it.','What does this tell you about the book?',['It was very exciting.','It was very heavy.','It was very old.'],'Shine on the words that tell you Ava was not looking where she was going.',['bumped into a lamp post']],
 ['Leo told everyone he was not afraid of the dark. When the lights went out, he suddenly needed to hold his sister\'s hand. "It is only so you will not be scared," he whispered.','Who was really scared?',['Leo','his sister','nobody'],'Shine on the words that tell you what Leo did when it went dark.',['hold his sister\'s hand.']],
 ['The baker woke while the stars were still shining. By the time the town was yawning, warm bread filled every shelf. By lunch, only crumbs remained.','What does "remained" mean?',['were left','were burnt','were baked'],'Shine on the words that tell you the baker got up very early.',['while the stars were still shining.']],
 ['Nobody wanted the crooked little pumpkin. Shoppers picked the round ones and walked away. Then a girl stopped and smiled. "This one already has a funny face," she said.','Why did the girl like the pumpkin?',['It looked different.','It was the biggest.','It was the roundest.'],'Shine on the words that tell you which pumpkins most people picked.',['the round ones']],
 ['For three days the ants carried food past the old grasshopper. "Why work so hard?" he laughed. When the cold rain came, the grasshopper knocked politely on the ants\' door.','What did the grasshopper want?',['some food and a dry home','a game with the ants','a bag to carry the food'],'Shine on the words that tell you what the weather was like.',['the cold rain came,']],
 ['The river had been low all summer, and the old boat sat on dry mud. One night, rain hammered on the roof. In the morning the boat was gently rocking.','What had happened to the river?',['It had filled up.','It had dried out.','It had frozen.'],'Shine on the words that tell you the boat was floating.',['was gently rocking.']],
 ['Nina\'s tower of blocks was taller than her brother. She held her breath and reached up with the last one. The dog ran in, wagging his tail. Nina looked at the blocks on the floor and sighed.','What most likely happened?',['The dog knocked it over.','Nina finished the tower.','Her brother helped her.'],'Shine on the words that tell you Nina was being very careful.',['held her breath']],
 ['Owls have soft edges on their feathers. This lets them fly without making a sound. A mouse has very good ears, but it may not hear an owl until it is too late.','Why is quiet flying useful to an owl?',['It can surprise a mouse.','It can fly much higher.','It can hear other owls.'],'Shine on the words that tell you what makes an owl so quiet.',['soft edges on their feathers.']]]
};

// ---------- maths ----------
// The numbers for the picture games are made up in index.html. These are the number stories to read by torch: [story, question, answer, number sentence]
const MATH = {
 torch: {
 1:[['Pip has 6 nuts. He finds 3 more.','How many nuts does Pip have now?',9,'6 + 3 = 9'],['There are 8 frogs on a log. 2 frogs hop off.','How many frogs are left on the log?',6,'8 − 2 = 6'],['Meg has 10 pegs. She gives 4 pegs to Sam.','How many pegs does Meg have now?',6,'10 − 4 = 6'],['5 red fish swim by. Then 5 blue fish swim by.','How many fish swim by?',10,'5 + 5 = 10'],['A hen has 7 eggs. 3 eggs hatch.','How many eggs have not hatched yet?',4,'7 − 3 = 4'],['Pip has 4 shells. Mia has 3 shells.','How many shells do they have in all?',7,'4 + 3 = 7'],['There are 9 bugs. 1 bug is red. The rest are black.','How many bugs are black?',8,'9 − 1 = 8'],['Ben has 2 socks on. He puts 2 more on top!','How many socks does Ben have on?',4,'2 + 2 = 4']],
 2:[['Pip has 8 gems in his bag. He finds 5 more by the log.','How many gems does Pip have now?',13,'8 + 5 = 13'],['14 ducks are on the pond. A dog barks and 6 ducks fly away.','How many ducks are left on the pond?',8,'14 − 6 = 8'],['Mia needs 12 candles for a cake. She has 9 candles in a box.','How many more candles does Mia need?',3,'9 + 3 = 12'],['There are 12 berries in a bowl. 3 friends share them. They all get the same.','How many berries does each friend get?',4,'4 + 4 + 4 = 12'],['A bus has 11 people on it. At the next stop, 4 people get on and nobody gets off.','How many people are on the bus now?',15,'11 + 4 = 15'],['Ben had some stickers. He gave away 5 stickers. Now he has 10 left.','How many stickers did Ben have at the start?',15,'15 − 5 = 10'],['There are 4 bikes by the shed. Each bike has 2 wheels.','How many wheels are there?',8,'2 + 2 + 2 + 2 = 8'],['Zoe is 7 years old. Her brother is 6 years older than she is.','How old is her brother?',13,'7 + 6 = 13'],['Pip picked 9 red apples. Then he picked 9 green apples.','How many apples did Pip pick?',18,'9 + 9 = 18'],['There were 20 biscuits on the plate. The dog ate 3 of them when nobody was looking.','How many biscuits are left?',17,'20 − 3 = 17'],['Tom has 3 shelves. He puts 5 books on each shelf.','How many books does Tom have?',15,'5 + 5 + 5 = 15'],['A snail climbs 6 steps on Monday. It climbs 8 more steps on Tuesday.','How many steps does the snail climb?',14,'6 + 8 = 14']],
 3:[['There are 26 pencils in a box. Dad puts in 10 more.','How many pencils are in the box now?',36,'26 + 10 = 36'],['There are 5 plates on the table. Each plate has 4 buns on it.','How many buns are there?',20,'5 × 4 = 20'],['There are 16 unicorns. Half of them are asleep. The rest are eating grass.','How many unicorns are eating grass?',8,'8 + 8 = 16'],['Lily has 20 dollars. She buys a kite for 12 dollars.','How many dollars does Lily have left?',8,'20 − 12 = 8'],['There are 35 people at the camp. 5 go home on Friday and 10 more go home on Saturday.','How many people are still at the camp?',20,'35 − 5 − 10 = 20'],['Pip has 8 nuts. He finds 7 more, but then he drops 5 of them.','How many nuts does Pip have now?',10,'8 + 7 − 5 = 10'],['2 friends find 18 shells. They share them so that they both get the same.','How many shells does each friend get?',9,'9 + 9 = 18'],['There are 42 birds on the roof. Then 20 birds fly away.','How many birds are still on the roof?',22,'42 − 20 = 22']]},
 // bigger numbers for the Challenge questions in Gem Jars
 big: [102,105,110,113,118,120,124,130,136,142,150,157,163,170,189,201,204,210,215,226,235,240,248,253,260,300,304,312,325,340],
 // the starting check, easiest first: [what to say, what to show, right answer, two others]
 check: {
  1:[['How many is this?','4 + 3',7,[6,8]],['Which number is one more?','19',20,[18,21]],['How many is this?','9 − 2',7,[8,6]]],
  2:[['Which number comes next?','10, 20, 30, ?',40,[31,50]],['How many is this?','8 + 5',13,[12,14]],['Which number comes next?','25, 30, 35, ?',40,[36,45]]],
  3:[['How many is this?','14 − 6',8,[9,7]],['How many tens are in this number?','68',6,[8,14]],['Which number is missing?','9 + ? = 15',6,[5,7]]],
  4:[['How many is this?','26 + 10',36,[27,46]],['What is half of this number?','16',8,[6,9]],['How many is this?','45 − 20',25,[43,35]]]},
 say: {
  check:'Now a little number test, so I can pick maths that is just right for you.',c1:'How many is this?',c2:'Which number is one more?',c3:'Which number comes next?',c4:'How many tens are in this number?',c5:'Which number is missing?',c6:'What is half of this number?',ready:'Your maths adventures are ready!',
  count:'How many gems are there? Each jar holds ten.',countBig:'How many gems are there? Each box holds one hundred, and each jar holds ten.',make:'Put this many gems in the chest.',order:'Tap the numbers in order. Start with the smallest.',
  step:'One stone has lost its number. Which number fits?',back:'The numbers are going down. Which number fits?',
  more:'The bridge is not long enough. Add the planks that it still needs.',needs:'It needs this many planks.',has:'It has this many now.',fall:'Some planks fall in the river. How many are left?',pair:'Tap two planks that make this number.',add:'Here are some planks. Then we get more. How many is that?',lose:'Here are some planks. Then we lose some. How many are left?',
  share:'Share the berries so that everyone gets the same. Tap a plate to give it a berry.',each:'How many berries does each friend get?',all:'How many berries are there in all?',half:'Give away half of these berries. How many is half?',notFair:'That is not fair yet. Everyone must get the same.',
  torch:'It is a number story in the dark! Read every word with your torch.',count1:'Count the jars in tens. Then count on the gems.',tryPic:'Try again. Use the picture to help you.',well:'Great counting!',was:'The answer is'},
 numbers: [],
 // Camp Shop and Camp Clock: what the voice says, the things to buy, and the times of a day at camp [words, likely hours, picture]
 shop: {
  dollar:'dollar',dollars:'dollars',cents:'cents',count:'How much money is this?',big:'Try again. Start with the biggest coins.',pay:'Pay for it. Put the right money on the counter.',costs:'It costs',pays:'You pay with',more:'Which purse has more money in it?',both:'You buy both of them. How much do you pay?',change:'How much money do you get back?',thanks:'Thank you for shopping!',oneWay:'Here is one way to make',tooMuch:'That is too much money. Try again.',tooLittle:'That is not enough money. Try again.',
  time:'What time is it?',set:'Turn the hands to show',shows:'This clock shows',which:'Which clock shows that time?',ends:'What time does it end?',hour:'It takes one hour.',hours:'It takes two hours.',half:'It takes half an hour.',
  starts:['The bush walk starts at','The swim starts at','The ball game starts at','The puppet show starts at']},
 goods: {d:['🧢','🔦','⚽','📘','🪁','🎒','🧸','🕶️'],c:['🍎','🍌','✏️','🍬','🥕','🍪','🎈','🖍️']},
 day: [['We wake up at',[6,7],'🌞'],['Breakfast is at',[7,8],'🥣'],['Snack time is at',[10,11],'🍎'],['Lunch is at',[12,1],'🥪'],['Craft time is at',[2,3],'🎨'],['The swim starts at',[3,4],'🏊'],['Dinner is at',[5,6],'🍲'],['The campfire starts at',[6,7],'🔥'],['Bed time is at',[7,8],'🌙']],
 times: []
};
for (let h = 1; h <= 12; h++) MATH.times.push(h + " o'clock", 'quarter past ' + h, 'half past ' + h, 'quarter to ' + h);
for (let n = 0; n <= 130; n++) MATH.numbers.push(n);
MATH.big.forEach(n => { if (n > 130) MATH.numbers.push(n); });

// ---------- Torch Detective ----------
// Each case has friends with three facts each, and two endings with a different friend behind the mystery, so a solved case can be played again.
// ending: who, clues [text, number of the fact it is about, why (said after the answer), [question, answer, number sentence] if it is a maths clue],
// say [what the friend says, what to find in it, [the words that give it away]], end (the last page).
// A clue rules out every friend whose fact differs from the one of "who". tools/check_cases.js checks that each case works out.
const DETECT = {
 names: {pip:'Pip',clover:'Clover',splash:'Splash',hoot:'Hoot',ember:'Ember',blue:'Blue',grumble:'Grumble',scarecrow:'Scarecrow',frog:'Frog'},
 say: {pick:'Pick a case, detective!',meet:'Read about the friends. One of them is behind this mystery.',torch:'Here is a clue! Read it with your torch.',sum:'This clue has a number in it. Work it out.',
  out:'Who does not fit the clue? Tap them, then tap Check.',look:'Not quite. Read the yellow line on each card again.',was:'Here is the answer.',last:'Only one friend is left! Tap the friend who did it.',
  talk:'Read what your friend says. One part gives the secret away!',proof:'Great detective work! Those words prove it.',solved:'Case solved!',again:'You can solve this case again. Next time it is a different friend!'},
 cases: [
 {id:'cake',n:'The Missing Cake',e:'🎂',lv:1,intro:'Grumble made a big cake. He put it on the table. Now the plate is empty! Who has the cake?',
  who:{hoot:['has a red hat','was at the pond','sleeps in tent 7'],splash:['has a blue hat','was at the pond','sleeps in tent 7'],clover:['has a red hat','was at the gate','sleeps in tent 7'],pip:['has a red hat','was at the pond','sleeps in tent 4']},
  ends:[
  {who:'hoot',clues:[['I see some red wool on the plate. It is from a hat.',0,'Splash has a blue hat, so it was not Splash.'],['The mat is wet. It has pond weed on it. Drip, drip, drip!',1,'Clover was at the gate, so it was not Clover.'],['The crumbs go to a tent. To get the tent number, add 5 and 2.',2,'Pip sleeps in tent 4, so it was not Pip.',['What is the tent number?',7,'5 + 2 = 7']]],
   say:['I did not see the cake. I was in bed. I had a good sleep. The pink bits on top were yum!','Hoot did see the cake! Shine on the words that tell you.',['The pink bits on top were yum!']],
   end:'Hoot hid the cake from the ants. He only ate the pink bits. Now we can all have some!'},
  {who:'pip',clues:[['There are wet footprints by the table. They smell like the pond.',1,'Clover was at the gate, so it was not Clover.'],['I can see a hat under the table. It is red.',0,'Splash has a blue hat, so it was not Splash.'],['The crumbs stop at a tent. The tent number is 9 take away 5.',2,'Hoot sleeps in tent 7, so it was not Hoot.',['What is the tent number?',4,'9 − 5 = 4']]],
   say:['Cake? What cake? I was in my tent all day. I did not get jam on my nose!','Nobody said there was jam! Shine on the words that tell you.',['I did not get jam on my nose!']],
   end:'Pip hid the cake for a party. It is Blue\'s birthday today! Happy birthday, Blue!'}]},
 {id:'bang',n:'The Noisy Night',e:'🥁',lv:1,intro:'Bang, bang, bang! A loud noise woke up the camp. It was still dark. Who made the noise?',
  who:{frog:['wears big boots','likes to sing','has 10 pans'],grumble:['has bare feet','likes to sing','has 10 pans'],clover:['wears big boots','likes to dance','has 10 pans'],ember:['wears big boots','likes to sing','has 6 pans']},
  ends:[
  {who:'frog',clues:[['Look at the mud! I can see big boot prints.',0,'Grumble has bare feet, so it was not Grumble.'],['Blue was awake in bed. She heard a song after each bang.',1,'Clover likes to dance, not sing, so it was not Clover.'],['The pans are in two rows. There are 5 pans in each row.',2,'Ember has 6 pans, so it was not Ember.',['How many pans are there?',10,'5 + 5 = 10']]],
   say:['It was not me. I was in bed. I did not hear a thing. And I only hit the pans three times!','Frog gave it away! Shine on the words that tell you.',['I only hit the pans three times!']],
   end:'Frog wants to start a band. Now we can all play. Bang, bang, bang!'},
  {who:'clover',clues:[['I found a lace in the grass. It came from a boot.',0,'Grumble has bare feet, so it was not Grumble.'],['There are pans in the grass. I can see 7 big pans and 3 little pans.',2,'Ember has 6 pans, so it was not Ember.',['How many pans are there?',10,'7 + 3 = 10']],['Look at the marks in the sand. Hop, skip, spin! It was a dance.',1,'Frog likes to sing, not dance, so it was not Frog.']],
   say:['I was asleep all night. I had a good dream. Then I fell over the pans. Oops!','Clover was not asleep! Shine on the words that tell you.',['Then I fell over the pans.']],
   end:'Clover was doing a dance for the camp show. It was so dark that she fell over the pans.'}]},
 {id:'ball',n:'The Lost Ball',e:'⚽',lv:1,intro:'We want to play a game. But the ball is not in the box! Who took the ball?',
  who:{pip:['has a green bag','went up the hill','is in team 8'],ember:['has a red bag','went up the hill','is in team 8'],blue:['has a green bag','went to the creek','is in team 8'],grumble:['has a green bag','went up the hill','is in team 6']},
  ends:[
  {who:'pip',clues:[['Someone left a bag by the ball box. It is as green as the grass.',0,'Ember has a red bag, so it was not Ember.'],['The ball left marks in the mud. They go up, up, up to the top.',1,'Blue went to the creek, so it was not Blue.'],['A team flag fell in the mud. It has 4 big dots and 4 small dots. The dots show the team number.',2,'Grumble is in team 6, so it was not Grumble.',['How many dots are on the flag?',8,'4 + 4 = 8']]],
   say:['I do not have the ball. I had a nap in the sun. I did not see it roll into a log!','How does Pip know where it went? Shine on the words that tell you.',['I did not see it roll into a log!']],
   end:'The ball was stuck in a log. Pip was too sad to tell us. We got it out with a long stick.'},
  {who:'ember',clues:[['I can see the ball! It is on top of the hill. But who put it up there?',1,'Blue went to the creek, so it was not Blue.'],['Someone put a team number on the ball. It is 2 less than 10.',2,'Grumble is in team 6, so it was not Grumble.',['What is the team number?',8,'10 − 2 = 8']],['There is a bag next to the ball. It is as red as a ripe plum.',0,'Pip has a green bag, so it was not Pip.']],
   say:['I did not play with the ball. I sat in the sun. I drew a cat. I only gave it one little kick!','Ember did play with the ball! Shine on the words that tell you.',['I only gave it one little kick!']],
   end:'Ember gave the ball one kick. It went all the way up the hill! Next time we will all play with her.'}]},
 {id:'gift',n:'The Secret Present',e:'🎁',lv:2,intro:'There is a box outside your tent. It has a big bow on it, but it does not have a name. Who left it for you?',
  who:{blue:['paints with purple paint','gets up early','has 12 ribbons'],pip:['paints with green paint','gets up early','has 12 ribbons'],ember:['paints with purple paint','gets up late','has 12 ribbons'],scarecrow:['paints with purple paint','gets up early','has 8 ribbons']},
  ends:[
  {who:'blue',clues:[['There is a picture on the box. The paint is still wet, and it left a purple spot on my hand.',0,'Pip paints with green paint, so it was not Pip.'],['The box was here before the sun came up. Somebody did not sleep in today!',1,'Ember gets up late, so it was not Ember.'],['There is a note under the bow. It says, "I had 10 ribbons. Then I got 2 more."',2,'Scarecrow has 8 ribbons, so it was not Scarecrow.',['How many ribbons is that?',12,'10 + 2 = 12']]],
   say:['What a nice box! I have never seen it before. I wonder who it is from. Do you like the whistle inside it?','The box is still shut! Shine on the words that only the giver could say.',['Do you like the whistle inside it?']],
   end:'Blue wanted to thank you for being a good friend. Now you can whistle just like a bird!'},
  {who:'scarecrow',clues:[['The cook got up first today. It was still dark, but she saw somebody walk away from your tent.',1,'Ember gets up late, so it was not Ember.'],['I found a brush behind the box. The end of it is purple and sticky.',0,'Pip paints with green paint, so it was not Pip.'],['Somebody used every ribbon they had to make the bow. I can count 4 on the top and 4 on the side.',2,'Blue has 12 ribbons, so it was not Blue.',['How many ribbons are in the bow?',8,'4 + 4 = 8']]],
   say:['I did not leave that box. I stood in my field all morning. I hope the hat keeps the sun off your face.','The box is still shut! Shine on the words that only the giver could say.',['I hope the hat keeps the sun off your face.']],
   end:'Scarecrow made you a straw hat, just like his own. He was too shy to tell you.'}]},
 {id:'jokes',n:'The Joke Tree',e:'🌳',lv:2,intro:'Somebody is leaving notes in the old tree. Each note has a joke on it, but it does not have a name. Who is writing them?',
  who:{hoot:['writes with a pen','goes out at night','has 15 cards'],clover:['writes with a crayon','goes out at night','has 15 cards'],splash:['writes with a pen','goes out in the morning','has 15 cards'],scarecrow:['writes with a pen','goes out at night','has 25 cards']},
  ends:[
  {who:'hoot',clues:[['The words on the note are thin and neat. There is a drop of ink in the corner.',0,'Clover writes with a crayon, and a crayon has no ink.'],['The tree was empty when we went to bed. When we woke up, there was a new note!',1,'Splash goes out in the morning, so it was not Splash.'],['The jokes are on little cards. There were 5 on Monday, 5 on Tuesday and 5 today. That was the last card!',2,'Scarecrow has 25 cards, so it was not Scarecrow.',['How many cards is that?',15,'5 + 5 + 5 = 15']]],
   say:['Jokes in a tree? I have not seen any jokes. I was looking at the stars. But the one about the cow on the moon is very funny.','Hoot says he has not seen the jokes! Shine on the words that show he has.',['the one about the cow on the moon is very funny.']],
   end:'Hoot knew that Blue was feeling sad, so he wrote a joke for her every day. It worked! Blue could not stop laughing.'},
  {who:'scarecrow',clues:[['The moon was up when Pip walked past the tree. He heard a rustle, and a hand popped a note inside.',1,'Splash goes out in the morning, so it was not Splash.'],['The writer spelled a word wrong and crossed it out. You cannot rub out ink!',0,'Clover writes with a crayon, and a crayon has no ink.'],['There is a box of cards behind the tree. It had 30 cards in it, but 5 are gone.',2,'Hoot has 15 cards, so it was not Hoot.',['How many cards are left?',25,'30 − 5 = 25']]],
   say:['I do not know any jokes. I just stand in my field. I have never been to that tree. I think you will love the one for tomorrow!','How does he know about the next joke? Shine on the words that tell you.',['I think you will love the one for tomorrow!']],
   end:'The crows told Scarecrow so many jokes that he wanted to share them. Now the Scouts write jokes for him too.'}]},
 {id:'map',n:'The Missing Map',e:'🗺️',lv:2,intro:'The Scouts are ready for a long walk, but the map is gone! It was on the hook last night. Who took it?',
  who:{splash:['eats apples','has a blue bag','sleeps in cabin 20'],hoot:['eats nuts','has a blue bag','sleeps in cabin 20'],frog:['eats apples','has a yellow bag','sleeps in cabin 20'],grumble:['eats apples','has a blue bag','sleeps in cabin 15']},
  ends:[
  {who:'splash',clues:[['Somebody left a snack under the hook. It is not a nut. It is round and red, with one big bite out of it.',0,'Hoot eats nuts, so it was not Hoot.'],['Clover saw somebody run past in the rain. She could not see a face, but she did see a blue bag.',1,'Frog has a yellow bag, so it was not Frog.'],['Muddy prints go past cabin 5, then cabin 10, then cabin 15. They stop at the next cabin.',2,'Grumble sleeps in cabin 15, so it was not Grumble.',['What number is the next cabin?',20,'5, 10, 15, 20']]],
   say:['I have not looked at the map. I was drying my fur by the fire. You should ask Hoot. Anyway, that map shows the creek in the wrong place.','Splash did look at the map! Shine on the words that tell you.',['that map shows the creek in the wrong place.']],
   end:'Splash knows the creek better than anyone. She took the map so that she could fix it. Now nobody will get lost!'},
  {who:'grumble',clues:[['The hook is sticky and it smells sweet. Somebody had apple juice on their fingers.',0,'Hoot eats nuts, so it was not Hoot.'],['A bit of cloth is stuck on the door. It came from a bag, and it is the same colour as the sky.',1,'Frog has a yellow bag, so it was not Frog.'],['The prints start at cabin 20. They go back past 5 cabins, and then they stop.',2,'Splash sleeps in cabin 20, so it was not Splash.',['What number is the cabin where they stop?',15,'20 − 5 = 15']]],
   say:['Maps are boring. I went to bed early and slept all night. I did not draw a big red cross by the bridge!','Nobody said there was a cross! Shine on the words that give Grumble away.',['I did not draw a big red cross by the bridge!']],
   end:'Grumble drew a cross on the map to show where the best berries grow. He wanted to surprise us with a pie.'}]},
 {id:'light',n:'The Light in the Woods',e:'🕯️',lv:3,intro:'Every night at bedtime, a small light moves between the trees. Nobody knows who is out there. Tonight the Scouts want to find out.',
  who:{ember:['wears a long coat','carries a basket','has 16 candles'],pip:['wears a short coat','carries a basket','has 16 candles'],clover:['wears a short coat','carries a stick','has 16 candles'],blue:['wears a long coat','carries a stick','has 16 candles'],hoot:['wears a long coat','carries a basket','has 12 candles']},
  ends:[
  {who:'ember',clues:[['There is a wide mark in the dust, all along the path. Something was dragging behind the person with the light, right down on the ground.',0,'Pip and Clover wear short coats. A short coat does not touch the ground.'],['Something is caught on a thorn bush. It is not a splinter of wood. It is a piece of straw, woven like the side of a basket.',1,'Blue carries a stick, so it was not Blue.'],['Somebody dropped a box of candles. Half of them rolled out, and I counted 8. The other half are still in the box.',2,'Hoot has 12 candles, so it was not Hoot.',['How many candles are there altogether?',16,'8 + 8 = 16']]],
   say:['I never go out after dark. It is far too cold for a dragon. I stay in my tent and read. Baby possums cannot feed themselves, you know.','Nobody had said a word about babies! Shine on the words that give Ember away.',['Baby possums cannot feed themselves, you know.']],
   end:'Three baby possums had lost their mother. Ember kept them warm and brought them fruit every night. Now all the Scouts take turns to help.'},
  {who:'pip',clues:[['This box held 20 candles when it was new. Somebody has already used 4 of them.',2,'Hoot has 12 candles, so it was not Hoot.',['How many candles are left?',16,'20 − 4 = 16']],['Berries are lying along the path, one here and two there. They must have bounced out of something that was too full.',1,'Clover and Blue carry sticks. You cannot fill a stick with berries.'],['Two coats are hanging by the fire. The one that reaches the floor is dry. The other one is soaking wet, so it was out in the rain.',0,'Ember wears a long coat, and the long coat was dry.']],
   say:['A light? I did not see a light. I was fast asleep with a blanket over my head. Besides, glow worms hide if you talk too loudly.','Nobody had said a word about glow worms! Shine on the words that give Pip away.',['glow worms hide if you talk too loudly.']],
   end:'Pip had found a cave full of glow worms. He was leaving a trail of berries, so that everyone could find the way.'}]},
 {id:'boat',n:'The Boat That Moved',e:'🛶',lv:3,intro:'Last night the little boat was tied up at the jetty. This morning it is tied to a tree instead, and there is sand inside it. Who took it out?',
  who:{grumble:['has a green rope','went out after dinner','came back at 9 o\'clock'],frog:['has a white rope','went out after dinner','came back at 9 o\'clock'],splash:['has a white rope','went out before dinner','came back at 9 o\'clock'],scarecrow:['has a green rope','went out before dinner','came back at 9 o\'clock'],clover:['has a green rope','went out after dinner','came back at 8 o\'clock']},
  ends:[
  {who:'grumble',clues:[['The boat is tied up with a clever knot. The rope is the same colour as the leaves, so I nearly missed it.',0,'Frog and Splash have white ropes, so it was not Frog or Splash.'],['The cook looked out of the window while she was washing the dinner plates. The boat was still at the jetty.',1,'Scarecrow went out before dinner, but the boat was still there after dinner.'],['There is a broken watch in the boat. It stopped at 7 o\'clock, when the trip began. The trip took two hours.',2,'Clover came back at 8 o\'clock, so it was not Clover.',['What hour did the boat come back?',9,'7 + 2 = 9']]],
   say:['Me, in a boat? I do not even like water. I spent the evening knitting a scarf. That island was full of mosquitoes!','Nobody had said a word about an island! Shine on the words that give Grumble away.',['That island was full of mosquitoes!']],
   end:'Grumble had rowed to the island to pick up rubbish. He filled three big bags, but he did not want to boast about it.'},
  {who:'splash',clues:[['Hoot looked at the clock when it was 10 o\'clock. The boat had come back one hour before that.',2,'Clover came back at 8 o\'clock, so it was not Clover.',['What hour did the boat come back?',9,'10 − 1 = 9']],['The knot has been pulled very tight. Against the dark tree, the rope looks like a line of snow.',0,'Grumble and Scarecrow have green ropes, so it was not Grumble or Scarecrow.'],['When everyone sat down for dinner, one chair was empty. The boat had already gone.',1,'Frog went out after dinner, but the boat had already gone.']],
   say:['I would tell you if I had taken it. I was teaching the ducks to dive. It was a lovely evening. The turtle is safely back in the lake now.','Nobody had said a word about a turtle! Shine on the words that give Splash away.',['The turtle is safely back in the lake now.']],
   end:'A turtle was caught in an old net on the far side of the lake. Splash rowed over, cut the net and set it free.'}]}]
};

// Unicorn Builders: the house Anna builds room by room (myHouse() in index.html, drawings in camp.js).
// Six kinds of job, three questions in each. Giap wanted the questions easier (December 2026): set 1 is short sentences and small numbers,
// set 2 is Year 1 and set 3 is the end of Year 1. Everybody starts on set 1. Every question starts with its own text, which is how a missed one is remembered.
const HOUSE = {
 // the lines for building the outside, in order: floor, downstairs walls, upstairs, roof, door and windows
 build: {
  1: ['First, put down the floor.', 'Next, put the walls on the floor.', 'Then put the top rooms on the walls.', 'After that, put on the roof.', 'Last, put in the door.'],
  2: ['Start with a strong floor on the ground.', 'Build the downstairs walls on the floor.', 'When those walls are up, build the upstairs rooms.', 'Put the roof on top to keep out the rain.', 'Finish with the door, the windows and some flowers.'],
  3: ['Before anything else, the ground needs a strong, flat floor.', 'The downstairs walls stand on that floor.', 'Once those walls are dry, the upstairs rooms can sit on them.', 'Only when both storeys are up can the roof go on.', 'Finally, hang the door, fit the windows and plant some flowers.']
 },
 rooms: ['Bedroom', 'Playroom', 'Living room', 'Kitchen'],
 // the rooms she can add (the walls and floors are in place.js)
 kinds: { bath: 'Bathroom', books: 'Book room', music: 'Music room', art: 'Art room', dress: 'Dress-up room', star: 'Star room' },
 // the shop: where each thing is listed, and how many questions it costs (0 is free)
 shop: {
  house: ['bed', 'rug', 'teddy', 'pillows', 'stool', 'blocks', 'picture', 'lamp', 'nightstand', 'moonlamp', 'mirror', 'beanbag', 'drum', 'train', 'teaset', 'fruit', 'cake', 'shelf', 'basin', 'guitar', 'table', 'clock', 'armchair', 'easel', 'sofa', 'dresser', 'wardrobe', 'bath', 'rocker', 'teepee', 'fridge', 'dining', 'lights', 'mobile', 'telescope', 'chandelier', 'dollhouse', 'fireplace', 'kitchen', 'piano', 'bunk', 'canopy'],
  yard: ['ball', 'pot', 'plant', 'hay', 'duck', 'lantern', 'chair', 'birdbath', 'bench', 'patch', 'sign', 'arch', 'picnic', 'popcorn', 'fountain', 'icecream'],
  play: ['sandpit', 'springy', 'hoop', 'swing', 'seesaw', 'pool', 'trampoline', 'roundabout', 'climber', 'swingset', 'bigslide']
 },
 price: { bed: 0, rug: 0, teddy: 0, pillows: 0, stool: 0, blocks: 0, ball: 0, pot: 0, plant: 0, hay: 0, sandpit: 0,
  picture: 1, lamp: 1, nightstand: 1, moonlamp: 1, mirror: 1, beanbag: 1, drum: 1, train: 1, teaset: 1, fruit: 1, cake: 1, shelf: 1, basin: 1, guitar: 1, duck: 1, lantern: 1, chair: 1, birdbath: 1, bench: 1, springy: 1, hoop: 1, swing: 1,
  table: 2, clock: 2, armchair: 2, easel: 2, sofa: 2, dresser: 2, wardrobe: 2, bath: 2, rocker: 2, teepee: 2, fridge: 2, dining: 2, lights: 2, mobile: 2, telescope: 2, patch: 2, sign: 2, arch: 2, picnic: 2, popcorn: 2, seesaw: 2, pool: 2, trampoline: 2, roundabout: 2,
  chandelier: 3, dollhouse: 3, fireplace: 3, kitchen: 3, piano: 3, bunk: 3, canopy: 3, fountain: 3, icecream: 3, climber: 3, swingset: 3, bigslide: 3 },
 // before version 22 a finished room gave one of these; whoever finished a room keeps it
 gift: { 0: 'mobile', 1: 'swing', 2: 'chandelier', 3: 'icecream' },
 // found on Reef Trail: they are in the house once she has its badge
 sea: ['shelllamp', 'fishtank'], deep: ['whalepic', 'treasure'], saigon: ['paperlamp', 'motorbike'], hoian: ['toybike', 'roundboat'], cholon: ['lionhead', 'giraffe'], mekong: ['rowboat', 'coconuttree'], hanoi: ['waterpuppet', 'goldturtle'], quangngai: ['waterwheel', 'volcano'], // from Reef Trail, Deep Sea Trail and the Vietnam rides
 names: { swingset: 'swing set', bigslide: 'big slide', seesaw: 'seesaw', climber: 'climbing frame', sandpit: 'sandpit', roundabout: 'roundabout', springy: 'springy unicorn', pool: 'paddling pool', hoop: 'ball hoop', bench: 'bench', picnic: 'picnic table', fountain: 'fountain', basin: 'sink', guitar: 'guitar', telescope: 'telescope', arch: 'flower arch', waterwheel: 'water wheel', volcano: 'toy volcano', rowboat: 'wooden boat', coconuttree: 'coconut tree', waterpuppet: 'water puppet', goldturtle: 'golden turtle', toybike: 'toy bike', roundboat: 'round boat', lionhead: 'lion head', giraffe: 'toy giraffe', paperlamp: 'paper lantern', motorbike: 'toy motorbike', whalepic: 'whale picture', treasure: 'treasure chest', sofa: 'sofa', table: 'table', bunk: 'bunk bed', bath: 'bath', lamp: 'lamp', kitchen: 'cooker', fireplace: 'fireplace', piano: 'piano', clock: 'tall clock', armchair: 'armchair', plant: 'plant', mirror: 'mirror', beanbag: 'beanbag', chandelier: 'chandelier', canopy: 'princess bed', wardrobe: 'wardrobe', dresser: 'dressing table', nightstand: 'bedside table', moonlamp: 'moon lamp', pillows: 'pillows', mobile: 'star mobile', rocker: 'rocking horse', dollhouse: 'doll house', train: 'train', blocks: 'blocks', teepee: 'play tent', drum: 'drum', easel: 'easel', trampoline: 'trampoline', swing: 'swing', fridge: 'fridge', dining: 'dinner table', stool: 'stool', cake: 'cake', teaset: 'tea set', fruit: 'fruit bowl', popcorn: 'popcorn machine', icecream: 'ice cream cart', shelllamp: 'shell lamp', fishtank: 'clownfish tank' },
 // kind: [name on the card, picture, reading or maths, the line at the top]
 jobs: {
  hfind: ['Find the right one', '🔎', 'hread', 'Read the note. Which one is it?'], hcount: ['Count them', '🔢', 'hmaths', 'Look at the pictures.'],
  hplan: ['Read the plan', '📐', 'hread', 'Read the note. Which plan is right?'], hmeas: ['Measure it', '📏', 'hmaths', 'Use the ruler.'],
  htool: ['Find the right tool', '🧰', 'hread', 'Read the riddle. Which tool is it?'], htile: ['Tile the floor', '🟫', 'hmaths', 'Count the tiles.'],
  htorch: ['Look in the dark cupboard', '🔦', 'hread', 'Somebody left a note in here. Shine your torch on every word.'], hpat: ['Paint the pattern', '🎨', 'hmaths', 'Look at the pattern.']
 },
 say: {
  site: 'Let us build a house! Read the lines. Tap them in the right order.', siteNo: 'Not yet. Something else comes first.', siteDone: 'The house is up! Come inside.',
  hello: 'Look! Now you can put things in the yard too!', move: 'Drag your things anywhere you like.', shop: 'Welcome to the shop! What would you like?', none: 'All your things are out. Look in the shop for more!', none2: 'You have everything from this shelf!',
  free: 'This one is free!', pay: { 1: 'Answer one question to get it.', 2: 'Answer two questions to get it.', 3: 'Answer three questions to get it.' }, stop: 'Your stars are safe. Come back any time.',
  addRoom: 'Add a room', upRoom: 'Add a room on top', addPlay: 'Playground', kind: 'Which room would you like?', roomUp: 'Your new room is up! Time to decorate!', playUp: 'Your playground is open! Time to play!', full: 'You have built everything!', paintTip: 'Tap a room to paint it.',
  look: 'Look at these words.', tapIt: 'Tap the right answer.', byRow: 'Let us count row by row.', extraBit: 'Both planks start at zero. Now count the extra bit.', along: 'Let us count along it.', furthest: 'Look which one goes the furthest.',
  place: 'Put it anywhere you like.', clean: 'All three right the first time! Ten extra gems!',
  sea: 'The sea gave you two presents: a shell lamp and a clownfish tank!', deep: 'You have two new presents from the deep sea: a whale picture and a treasure chest!', saigon: 'You have two new presents from Sai Gon: a paper lantern and a toy motorbike!', hoian: 'You have two new presents from the lantern town: a toy bike and a round boat!', cholon: 'You have two new presents from the big city: a lion head and a toy giraffe!', mekong: 'You have two new presents from the big river: a wooden boat and a coconut tree!', hanoi: 'You have two new presents from the lake city: a water puppet and a golden turtle!', quangngai: 'You have two new presents from the big blue sea: a water wheel and a toy volcano!'
 },
 tools: { hammer: '🔨', saw: '🪚', brush: '🖌️', ladder: '🪜', broom: '🧹', torch: '🔦', ruler: '📏', bucket: '🪣', scissors: '✂️', gloves: '🧤', screwdriver: '🪛', helmet: '⛑️', needle: '🪡', spanner: '🔧', rope: '🪢', magnet: '🧲' },
 q: {
  // [the note, the right plan, two wrong plans, the words that tell]. A plan lists thing:place. Places: 1 2 3 on the floor from left to right,
  // w on the wall above, t on top of what stands there, u under it, r on the floor in front of it.
  hplan: {
   1: [
    ['I see a sofa and a lamp.', 'sofa:1 lamp:3', 'sofa:1 plant:3', 'table:1 lamp:3', 'a sofa and a lamp'],
    ['The teddy is on the bed.', 'bed:1 teddy:t1', 'bed:1 teddy:3', 'bed:1 ball:t1', 'on the bed'],
    ['The ball is on the bed.', 'bed:1 ball:t1', 'bed:1 ball:3', 'bed:1 teddy:t1', 'The ball is on the bed'],
    ['There are two lamps.', 'lamp:1 lamp:3', 'lamp:2', 'lamp:1 plant:3', 'two lamps'],
    ['There are three plants.', 'plant:1 plant:2 plant:3', 'plant:1 plant:3', 'plant:2', 'three plants'],
    ['I see a clock and a plant.', 'clock:1 plant:3', 'clock:1 lamp:3', 'sofa:1 plant:3', 'a clock and a plant'],
    ['There is a picture on the wall.', 'sofa:2 picture:w2', 'sofa:2', 'sofa:2 rug:r2', 'a picture on the wall'],
    ['Ted is in the big chair.', 'armchair:1 teddy:t1', 'armchair:1 teddy:3', 'sofa:1 teddy:t1', 'in the big chair'],
    ['There is a bed and a rug.', 'bed:2 rug:r2', 'bed:2', 'sofa:2 rug:r2', 'a bed and a rug'],
    ['There is one ball.', 'sofa:1 ball:2', 'sofa:1 ball:2 ball:3', 'sofa:1 teddy:2', 'one ball'],
    ['I see a fire and a sofa.', 'fireplace:1 sofa:3', 'fireplace:1 table:3', 'lamp:1 sofa:3', 'a fire and a sofa'],
    ['There is no teddy in the room.', 'bed:1 ball:3', 'bed:1 teddy:3', 'bed:1 teddy:t1', 'no teddy']
   ],
   2: [
    ['The lamp is next to the sofa.', 'sofa:1 lamp:2 table:3', 'sofa:1 table:2 lamp:3', 'lamp:1 table:2 sofa:3', 'next to'],
    ['The teddy is on the sofa.', 'sofa:1 armchair:3 teddy:t1', 'sofa:1 armchair:3 teddy:t3', 'sofa:1 armchair:3 teddy:2', 'on the sofa'],
    ['The ball is under the table.', 'table:1 plant:3 ball:u1', 'table:1 plant:3 ball:t1', 'table:1 plant:3 ball:2', 'under'],
    ['The picture is above the sofa.', 'sofa:1 table:3 picture:w1', 'sofa:1 table:3 picture:w3', 'sofa:1 table:3 picture:w2', 'above the sofa'],
    ['The clock is between the lamp and the plant.', 'lamp:1 clock:2 plant:3', 'clock:1 lamp:2 plant:3', 'lamp:1 plant:2 clock:3', 'between'],
    ['The rug is in front of the fireplace.', 'fireplace:1 sofa:3 rug:r1', 'fireplace:1 sofa:3 rug:r3', 'fireplace:3 sofa:1 rug:r1', 'in front of the fireplace'],
    ['There is no rug in the room.', 'sofa:1 lamp:2 plant:3', 'sofa:1 lamp:2 plant:3 rug:r1', 'sofa:1 lamp:2 plant:3 rug:r3', 'no rug'],
    ['The mirror is above the table.', 'table:3 piano:1 mirror:w3', 'table:3 piano:1 mirror:w1', 'table:1 piano:3 mirror:w3', 'above the table']
   ],
   3: [
    ['The lamp is next to the sofa, and the clock is on the other side of the lamp.', 'sofa:1 lamp:2 clock:3', 'lamp:1 sofa:2 clock:3', 'sofa:1 clock:2 lamp:3', 'on the other side of the lamp'],
    ['Put the teddy on the armchair and the ball under the table.', 'armchair:1 table:3 teddy:t1 ball:u3', 'armchair:1 table:3 ball:t1 teddy:u3', 'armchair:1 table:3 teddy:t1 ball:t3', 'the ball under the table'],
    ['The picture is above the piano, not above the sofa.', 'piano:1 sofa:3 picture:w1', 'piano:1 sofa:3 picture:w3', 'sofa:1 piano:3 picture:w1', 'above the piano'],
    ['The plant is on the left of the fireplace, and the clock is on the right.', 'plant:1 fireplace:2 clock:3', 'clock:1 fireplace:2 plant:3', 'plant:1 clock:2 fireplace:3', 'on the left'],
    ['The rug is in front of the sofa, and the teddy is on the sofa.', 'sofa:1 armchair:3 rug:r1 teddy:t1', 'sofa:1 armchair:3 rug:r1 teddy:t3', 'sofa:1 armchair:3 rug:r3 teddy:t1', 'the teddy is on the sofa'],
    ['The mirror hangs between the two lamps.', 'lamp:1 lamp:3 mirror:w2', 'lamp:1 lamp:2 mirror:w3', 'lamp:2 lamp:3 mirror:w1', 'between the two lamps'],
    ['Nothing is on the table. The ball is on the floor next to it.', 'table:1 ball:2 plant:3', 'table:1 ball:t1 plant:3', 'table:1 teddy:t1 ball:2 plant:3', 'Nothing is on the table'],
    ['The sofa is in the middle, with a plant on each side.', 'plant:1 sofa:2 plant:3', 'sofa:1 plant:2 plant:3', 'plant:1 sofa:2 lamp:3', 'a plant on each side']
   ]
  },
  // [the note, the right picture, two wrong ones, the words that tell]. The pictures show the thing she is buying: a colour, big or small, one or two.
  hfind: {
   1: [
    ['I want a blue one.', 'blue', 'pink', 'green', 'blue'], ['I want a pink one.', 'pink', 'yellow', 'blue', 'pink'], ['I want a green one.', 'green', 'purple', 'orange', 'green'],
    ['I want a yellow one.', 'yellow', 'green', 'pink', 'yellow'], ['I want an orange one.', 'orange', 'blue', 'purple', 'orange'], ['I want a purple one.', 'purple', 'orange', 'yellow', 'purple'],
    ['I want two.', 'two blue', 'big blue', 'small blue', 'two'], ['I want a small one.', 'small pink', 'big pink', 'big green', 'small'], ['I want a big one.', 'big blue', 'small blue', 'small yellow', 'big'],
    ['It is not blue.', 'pink', 'big blue', 'small blue', 'not blue']
   ],
   2: [
    ['I want a small pink one.', 'small pink', 'big pink', 'small blue', 'small pink'], ['I want a big green one.', 'big green', 'small green', 'big orange', 'big green'], ['I want two blue ones.', 'two blue', 'two pink', 'big blue', 'two blue'],
    ['I want a big yellow one.', 'big yellow', 'small yellow', 'big purple', 'big yellow'], ['It is small and it is purple.', 'small purple', 'big purple', 'small green', 'small and it is purple'], ['It is not pink and it is not green.', 'blue', 'pink', 'green', 'not pink and it is not green'],
    ['I would like two orange ones.', 'two orange', 'two green', 'big orange', 'two orange'], ['It is big, but it is not blue.', 'big yellow', 'big blue', 'small yellow', 'big, but it is not blue'], ['It has the same colour as grass.', 'green', 'blue', 'orange', 'the same colour as grass'],
    ['It has the same colour as the sun.', 'yellow', 'purple', 'green', 'the same colour as the sun']
   ],
   3: [
    ['Please find a big one, but not a purple one.', 'big blue', 'big purple', 'small blue', 'big one, but not a purple one'], ['I need two of them, and they should be pink.', 'two pink', 'two green', 'big pink', 'two of them, and they should be pink'],
    ['My room is tiny, so I need a small blue one.', 'small blue', 'big blue', 'small orange', 'small blue one'], ['I like green and orange, but today I want orange.', 'orange', 'green', 'purple', 'today I want orange'],
    ['Do not send me the small one or the yellow one.', 'big green', 'small green', 'big yellow', 'not send me the small one or the yellow one'], ['Clover has a pink one. I want a different colour.', 'blue', 'big pink', 'small pink', 'a different colour'],
    ['One is not enough for me. Send another one too, both in blue.', 'two blue', 'big blue', 'two yellow', 'another one too, both in blue'], ['Its colour is the same as a carrot, and it is small.', 'small orange', 'big orange', 'small green', 'the same as a carrot, and it is small']
   ]
  },
  // [the text, the question, [how many, how many more, 1 when the second number goes away], the answer, a likely mistake, why]
  hcount: { 1: [], 2: [], 3: [] },
  // [the riddle, [the right tool, two others], the words that tell]
  htool: {
   1: [
    ['I cut wood.', ['saw', 'bucket', 'torch'], 'cut wood'],
    ['I hit nails.', ['hammer', 'brush', 'bucket'], 'hit nails'],
    ['Dip me in the paint.', ['brush', 'saw', 'ladder'], 'in the paint'],
    ['You can go up me.', ['ladder', 'torch', 'hammer'], 'go up me'],
    ['I am a light for the dark.', ['torch', 'broom', 'saw'], 'a light'],
    ['I can sweep the floor.', ['broom', 'hammer', 'ruler'], 'sweep the floor'],
    ['Fill me up with water.', ['bucket', 'ladder', 'ruler'], 'with water'],
    ['I can cut paper.', ['scissors', 'bucket', 'broom'], 'cut paper'],
    ['Put us on your hands.', ['gloves', 'ladder', 'brush'], 'on your hands'],
    ['Put me on your head.', ['helmet', 'saw', 'broom'], 'on your head'],
    ['I am long and I have numbers on me.', ['ruler', 'gloves', 'bucket'], 'numbers on me'],
    ['I am long and soft. You can tie me.', ['rope', 'hammer', 'torch'], 'You can tie me']
   ],
   2: [
    ['I have teeth, but I do not bite. I cut wood.', ['saw', 'hammer', 'brush'], 'I cut wood'],
    ['I hit the nails. Bang, bang, bang!', ['hammer', 'ladder', 'broom'], 'I hit the nails'],
    ['You go up me, step by step.', ['ladder', 'rope', 'bucket'], 'step by step'],
    ['Dip me in the red paint. Then I make the wall red.', ['brush', 'broom', 'saw'], 'Dip me in the red paint'],
    ['I light up the dark.', ['torch', 'hammer', 'ruler'], 'light up'],
    ['I sweep the dust off the floor.', ['broom', 'brush', 'gloves'], 'sweep the dust'],
    ['Fill me up. I can hold a lot of water.', ['bucket', 'broom', 'torch'], 'hold a lot of water'],
    ['I have numbers on me. I tell you how long it is.', ['ruler', 'saw', 'rope'], 'how long it is']
   ],
   3: [
    ['The picture needs a nail in the wall, and the nail needs something to hit it.', ['hammer', 'saw', 'brush'], 'something to hit it'],
    ['The light is too high for you to reach. Stand on me, but ask a friend to hold me still.', ['ladder', 'broom', 'bucket'], 'too high for you to reach'],
    ['I have two sharp arms that open and shut. I cut paper and string.', ['scissors', 'saw', 'spanner'], 'open and shut'],
    ['Rough wood can hurt your hands, so put us on before you start.', ['gloves', 'scissors', 'helmet'], 'hurt your hands'],
    ['Turn me round and round, and the screw goes in.', ['screwdriver', 'hammer', 'ruler'], 'the screw goes in'],
    ['Check me twice before you cut, or the plank will be too short.', ['ruler', 'ladder', 'gloves'], 'too short'],
    ['Rain is dripping through the roof. Put me under the drip.', ['bucket', 'broom', 'brush'], 'under the drip'],
    ['Somebody dropped sawdust all over the floor. I am just what you need.', ['broom', 'saw', 'bucket'], 'all over the floor']
   ]
  },
  // [the note in the dark cupboard, the question, [the right answer, two others], the words that tell]
  htorch: {
   1: [
    ['The key is in the red box.', 'Where is the key?', ['In the red box', 'In the bath', 'On the bed'], 'in the red box'],
    ['Pip is in the tent.', 'Where is Pip?', ['In the tent', 'In the pond', 'Up the tree'], 'in the tent'],
    ['Do not run. The floor is wet!', 'What is wet?', ['The floor', 'The dog', 'The hat'], 'The floor is wet'],
    ['Hoot has a big green hat.', 'What does Hoot have?', ['A green hat', 'A red cup', 'A blue bed'], 'a big green hat'],
    ['The cake is for Clover.', 'Who is the cake for?', ['Clover', 'Hoot', 'Pip'], 'for Clover'],
    ['Please shut the door.', 'What must you shut?', ['The door', 'The box', 'The book'], 'shut the door'],
    ['Splash lost a red sock.', 'What did Splash lose?', ['A red sock', 'A big ball', 'A toy fish'], 'a red sock'],
    ['We have ten eggs but no milk.', 'What do we need?', ['Milk', 'Eggs', 'Jam'], 'no milk'],
    ['A frog sat in my cup!', 'Who sat in the cup?', ['A frog', 'A cat', 'A duck'], 'A frog sat'],
    ['Ember went to bed at six.', 'Where did Ember go?', ['To bed', 'To the shop', 'To the pond'], 'went to bed'],
    ['Put the lamp on the desk.', 'Where does the lamp go?', ['On the desk', 'On the rug', 'In the bath'], 'on the desk'],
    ['The paint is pink, not blue.', 'What colour is the paint?', ['Pink', 'Blue', 'Green'], 'pink']
   ],
   2: [
    ['Hoot hid the key in a pot. The pot is red.', 'Where is the key?', ['In the red pot', 'In the blue pot', 'Under the red mat'], 'in a pot'],
    ['Do not sit on the big chair yet. The paint is wet!', 'What is wrong with the chair?', ['It has wet paint', 'It is too small', 'It has a bad leg'], 'The paint is wet'],
    ['Splash put the lamp by the bed. Then Splash took it to the sofa.', 'Where is the lamp now?', ['By the sofa', 'By the bed', 'By the bath'], 'took it to the sofa'],
    ['Clover made six buns. Pip ate them all!', 'Who ate the buns?', ['Pip', 'Clover', 'Hoot'], 'Pip ate them all'],
    ['The rug got wet, so I hung it in the sun.', 'What happened to the rug?', ['It got wet', 'It got lost', 'It got a hole'], 'The rug got wet'],
    ['A little mouse sleeps in here. Please be quiet!', 'What must you do?', ['Be quiet', 'Wake the mouse', 'Bring some cheese'], 'Please be quiet']
   ],
   3: [
    ['Dear builder, the blue paint is for the door. The pink paint is for the walls. Please do not mix them up!', 'What colour will the door be?', ['Blue', 'Pink', 'Purple'], 'the blue paint is for the door'],
    ['I looked for the hammer in the shed, in the kitchen and even in the bath. It was on the roof all the time.', 'Where was the hammer?', ['On the roof', 'In the shed', 'In the bath'], 'It was on the roof'],
    ['Leave the window open tonight. Blue the bird comes home late and has no key.', 'How will Blue get in?', ['Through the window', 'Through the front door', 'Down the chimney'], 'Leave the window open'],
    ['The cake on the table is for the party. If you eat it now, there will be nothing for the guests.', 'When can we eat the cake?', ['At the party', 'Right now', 'Before the guests come'], 'for the party'],
    ['Grumble moved in first. Then came Clover, and Hoot was the last.', 'Who moved in second?', ['Clover', 'Hoot', 'Grumble'], 'Then came Clover'],
    ['Please feed the fish in the morning, not at night. One small spoon is enough.', 'When do the fish eat?', ['In the morning', 'In the evening', 'In the night'], 'in the morning, not at night']
   ]
  },
  // [the text, the question, the numbers for the picture, the answer, a likely mistake, why]
  hmeas: { 1: [], 2: [], 3: [] },
  htile: { 1: [], 2: [], 3: [] },
  // [the text, the question, the pattern (? is the gap), the answer, two others, why]. h heart, s star, m moon, f flower
  hpat: {
   1: ['h s h s ?|h|m f|heart, star', 'm f m f ?|m|s h|moon, flower', 'h f h f h ?|f|s m|heart, flower', 's m s m s ?|m|h f|star, moon', 'h m h m ?|h|s f|heart, moon', 's f s f ?|s|h m|star, flower', 's s h s s ?|h|m f|star, star, heart', 'f f m f f ?|m|h s|flower, flower, moon', '1 2 3 4 ?|5|3 8|1 more', '4 5 6 7 ?|8|5 10|1 more', '2 3 4 5 ?|6|4 9|1 more', '6 7 8 9 ?|10|7 12|1 more'],
   2: ['h s h s h ?|s|h m|heart, star', 'h s s h s ?|s|h f|heart, star, star', 'm m f m m ?|f|m h|moon, moon, flower', 'h s m h s ?|m|h s|heart, star, moon', 'f f h f f ?|h|f s|flower, flower, heart', 's m m s m m ?|s|m f|star, moon, moon', 'f m f m f ?|m|f s|flower, moon', 'h h s s h h ?|s|h m|heart, heart, star, star'],
   3: ['h s ? h s m|m|h s|heart, star, moon', 'm f f ? f f|m|f h|moon, flower, flower', 's ? m s h m|h|s m|star, heart, moon', 'h h f ? h f|h|f s|heart, heart, flower', '2 4 6 8 ?|10|9 12|2 more', '5 10 15 ?|20|16 25|5 more', '10 20 30 ?|40|31 50|10 more', '10 9 8 7 ?|6|5 8|1 less']
  }
 }
};
{ const C = HOUSE.q.hcount, plus = (a, b) => [`Add ${a} and ${b}`, 'How many are there altogether?', [a, b, 0], a + b, a, `${a} and ${b} make ${a + b}.`], less = (a, b) => [`${a} take away ${b}`, 'Some go away. How many are left?', [a, b, 1], a - b, a, `${a} take away ${b} is ${a - b}.`];
 C[1] = [[2, 1], [2, 2], [3, 1], [3, 2], [4, 1], [4, 2], [3, 3], [5, 1], [5, 2], [4, 3]].map(x => plus(...x)); C[2] = [...[[5, 4], [6, 3], [5, 5], [7, 3], [8, 2], [6, 5]].map(x => plus(...x)), ...[[5, 2], [6, 1], [7, 2], [8, 3], [10, 1], [6, 3]].map(x => less(...x))];
 C[3] = [...[[8, 4], [7, 6], [9, 5], [8, 7], [6, 6]].map(x => plus(...x)), ...[[10, 4], [12, 3], [10, 5], [14, 4], [12, 6]].map(x => less(...x))]; }
{ const M = HOUSE.q.hmeas, T = HOUSE.q.htile, K = HOUSE.q.hpat, add = (o, t, r) => o[t].push(r), thing = ['plank', 'shelf', 'plank', 'pipe'];
 const runs = (r, c) => `Count the rows: ${Array.from({ length: r }, (_, i) => (i + 1) * c).join(', ')}.`;
 // a seventh part lists the answers to choose from, when they are not numbers
 [2, 3, 4, 5, 6, 7, 8, 9].forEach((n, i) => add(M, 1, [`A short one: ${n} cm`, `How long is the ${thing[i % 4]}?`, [[0, n, i % 4]], n, 0, `It ends at ${n}.`]));
 [['pink', 8, 'blue', 5, 'yellow', 3], ['blue', 9, 'yellow', 6, 'pink', 4], ['yellow', 7, 'pink', 4, 'blue', 2], ['pink', 10, 'blue', 7, 'yellow', 5]].forEach(x => add(M, 1, [`Which is the longest? (${x[0]}, ${x[1]} cm)`, 'Which plank is the longest?', [[0, x[3], x[2]], [0, x[1], x[0]], [0, x[5], x[4]]], x[0], 0, `The ${x[0]} plank is the longest.`, [x[0], x[2], x[4]]]));
 [3, 4, 5, 6, 7, 8, 9, 10].forEach((n, i) => add(M, 2, [`How long is it? (${n} cm)`, `How long is the ${thing[i % 4]}?`, [[0, n, i % 4]], n, 0, `It starts at 0 and ends at ${n}.`]));
 [12, 15, 18].forEach((n, i) => add(M, 3, [`How long is it? (${n} cm)`, `How long is the ${thing[i]}?`, [[0, n, i]], n, 0, `It starts at 0 and ends at ${n}.`]));
 [[9, 6], [10, 4], [8, 5], [12, 7], [11, 3]].forEach(([a, b]) => add(M, 3, [`How much longer? (${a} and ${b} cm)`, 'How much longer is the pink plank than the blue one?', [[0, a, 'pink'], [0, b, 'blue']], a - b, a, `${a} take away ${b} is ${a - b}.`]));
 [[1, 5], [1, 6], [1, 7], [1, 8], [2, 2], [2, 3], [2, 4], [2, 5], [3, 2], [3, 3], [4, 2], [5, 2]].forEach(([r, c]) => add(T, 1, [`Count the tiles: ${r} by ${c}`, 'How many tiles are there?', [r, c, ''], r * c, 0, r === 1 ? `There are ${c} tiles.` : runs(r, c)]));
 [[2, 3], [2, 4], [2, 5], [3, 3], [3, 4], [4, 2], [3, 5], [2, 6]].forEach(([r, c]) => add(T, 2, [`${r} rows with ${c} tiles in each`, `There are ${r} rows with ${c} tiles in each row. How many tiles?`, [r, c, ''], r * c, r + c, runs(r, c)]));
 [[4, 5], [3, 6], [4, 4], [5, 2], [3, 10], [5, 5], [4, 3]].forEach(([r, c]) => add(T, 3, [`${r} rows of ${c}, some hidden`, `The rug hides some tiles. There are ${r} rows with ${c} tiles in each row. How many tiles?`, [r, c, 'rug'], r * c, r + c, runs(r, c)]));
 [1, 2, 3].forEach(t => { K[t] = K[t].map(s => { const [seq, a, o, why] = s.split('|'), num = /\d/.test(seq), gap = seq.endsWith('?'); return [seq.replace(/[hsmf]/g, x => ({ h: 'heart', s: 'star', m: 'moon', f: 'flower' })[x]), gap ? num ? 'What number comes next?' : 'What comes next?' : 'What is missing?', seq.split(' '), a, o.split(' '), num ? `It is ${why} each time.` : `It goes: ${why}. Then it starts again.`]; }); }); }

// ---------- Sài Gòn Food Ride: the unicorn is the guide (3D world in saigon3d.js) ----------
// A line is a list of pieces: English text, or {vi} for words that the Vietnamese voice says. This trail is for fun: nothing here
// is marked and nothing moves a level. talk[i] is told at TALKS[i] in saigon3d.js. Where the facts come from is in tools/README.md.
const vi = (s, said) => ({vi: s, said}); // said: what the voice reads when that sounds clearer
const SAIGON = {name: 'Sài Gòn Food Ride',
 start: ["Hop on! I am your guide today. Let's look for yummy food!"],
 // what she tells before the roundabout, then on the left and on the right way
 talk: {main: [["Look at all the motorbikes! This city has more than eight million of them."],
   ["This city has two names. One is Ho Chi Minh City. The other is", vi('Sài Gòn.')],
   ["Sniff, sniff! I can smell something warm. Let's stop!"],
   ["See the tall, thin houses? Many families have a shop downstairs and live upstairs."]],
  left: [["Look up at the two tall towers! The red bricks of this church came from France."],
   ["See the big yellow building? It is the post office. People send cards from here."],
   ["This street is just for books! I could read here all day."]],
  right: [["This is the Opera House. People come here for music and shows."],
   ["This is City Hall. The sun is going down, so the lights come on!"],
   ["Look at that tall glass tower! It has the shape of a lotus flower."]]},
 fork: {tell: ["This is", vi('Chợ Bến Thành.'), "It is a big market. It is more than one hundred years old!"], ask: "Which way should we go?",
  left: "Turn left to see the big red church.", right: "Turn right to see the city lights."},
 hello: [vi('Xin chào!'), "That means hello. Can you say it too?"],
 // the stops where she makes something: read one line, tap what goes in next
 make: {
  bao: {what: ["This cart sells", vi('bánh bao.', 'Bánh bao, bánh bao.'), "It is a soft, round bun. Let's make one!"],
   steps: [['Put in the meat.', 'meat'], ['Put in a tiny egg.', 'egg'], ['Close the bun.', 'bun'], ['Cook it in hot steam.', 'steam']],
   fact: ["Did you know? The tiny egg comes from a quail. That is a very small bird."],
   yum: [vi('Ồ, ngon quá!'), "That means so yummy!"]},
  com: {what: ["Lunch time! This is", vi('cơm sườn.'), "It is rice with grilled pork. Let's fill a plate!"],
   steps: [['Put the rice on the plate.', 'rice'], ['Add the hot pork.', 'pork'], ['Put a fried egg on top.', 'egg'], ['Add some red tomato.', 'tomato']],
   fact: ["Did you know? This rice is broken into tiny bits. Long ago, farmers kept it to eat at home."],
   yum: [vi('Cảm ơn!'), "That means thank you!"]},
  bunbo: {what: ["Mmm, soup! This is", vi('bún bò Huế.', 'Món bún bò Huế.'), "Let's make a big bowl!"],
   steps: [['Put the noodles in the bowl.', 'noodles'], ['Add the beef.', 'beef'], ['Pour in the hot soup.', 'soup'], ['Put green leaves on top.', 'leaves']],
   fact: ["Did you know? This soup comes from", vi('thành phố Huế.'), "That is a city where kings lived long ago!"],
   yum: [vi('Nóng quá!'), "That means it is so hot! Blow on it."]}},
 drinks: {what: ["I am so thirsty! Let's make", vi('nước mía.', 'Ly nước mía.'), "It is juice from a tall, sweet plant."], press: "Tap the big wheel to squeeze out the juice!",
  now: "Now give our friends a drink.", ask: [['Cat wants the orange juice.', 'orange', '🐱'], ['Dog wants the green juice.', 'green', '🐶'], ['Rabbit wants a coconut.', 'coconut', '🐰']],
  fact: ["You can drink coconut water right out of the coconut!"], yum: [vi('Bao nhiêu tiền?'), "That means how much is it?"]},
 dinner: {what: [vi('Mời cả nhà ăn cơm!'), "That means enjoy the meal, everyone!"], tap: "Tap the food to eat it.", sushi: "Surprise! Sushi! It comes from Japan.",
  foods: [['bao', vi('Bánh bao.', 'Bánh bao, bánh bao.')], ['com', vi('Cơm sườn.')], ['bunbo', vi('Bún bò Huế.', 'Món bún bò Huế.')], ['green', vi('Nước mía.', 'Ly nước mía.')], ['orange', vi('Nước cam.')], ['coconut', vi('Nước dừa.')], ['sushi', null]], full: "I am so full! That was yummy."},
 look: "Have another look. Which one is it?",
 ends: {left: ["We made it to Book Street! There is a book here for everyone."],
  right: ["This is the river,", vi('sông Sài Gòn.'), "The tall tower far away is the tallest in", vi('Việt Nam!')]},
 badge: "Hooray! You earned the food badge!",
 other: "Shall we go the other way too?", end: ["What a fun ride! You are a real food explorer!"]};

// ---------- Hội An Lantern Ride: the same kind of ride, on a bicycle (3D world in hoian3d.js) ----------
const HOIAN = {name: 'Hội An Lantern Ride',
 start: ["Hop on the bicycle! Today we ride through a town full of lanterns."],
 talk: {main: [["This old town is called", vi('Hội An.'), "Look at all the yellow houses!"],
   ["Long ago, big ships came here from far away. People came to buy silk and cups."],
   ["Mmm, I can smell warm bread! Let's stop."],
   ["The big gate is close now. Which way will we go?"]],
  left: [["Ding ding! Let's ride to the beach!"],
   ["These are rice fields. The little green plants will give us rice to eat."],
   ["Look, a water buffalo! It sits in the mud to stay cool."]],
  right: [["People here make lanterns from silk and bamboo."],
   ["See the bridge with a roof? It is about four hundred years old. A dog and a monkey look after it."],
   ["The sun is going down. Now the lanterns shine!"]]},
 fork: {tell: ["Look at this pretty gate! Long ago, sailors met in the hall behind it."], ask: "Which way should we go?",
  left: "Turn left to see the beach.", right: "Turn right to see the lantern river."},
 hello: [vi('Chào bạn!'), "That means hello, friend. Can you say it too?"],
 make: {
  banhmi: {what: ["This is", vi('bánh mì.', 'Ổ bánh mì.'), "It is bread with yummy things inside. Let's make one!"],
   steps: [['Take the long bread.', 'bread'], ['Put in the meat.', 'meat'], ['Add the green cucumber.', 'cucumber'], ['Add the orange carrot.', 'carrot']],
   fact: ["Did you know? This long bread first came from France. Then people here made it their own."],
   yum: [vi('Ngon tuyệt!'), "That means it tastes great!"]},
  che: {what: ["Time for something sweet! This is", vi('chè bắp.', 'Ly chè bắp.'), "We make it with corn."],
   steps: [['Put the yellow corn in the cup.', 'corn'], ['Pour in the coconut milk.', 'milk'], ['Add some cold ice.', 'ice'], ['Now put in a spoon.', 'spoon']],
   fact: ["Did you know? Sweet corn can be a dessert here!"],
   yum: [vi('Ngọt quá!'), "That means it is so sweet!"]},
  caolau: {what: ["I am hungry! This is", vi('cao lầu.', 'Món cao lầu.'), "It comes from this town."],
   steps: [['Put the thick noodles in the bowl.', 'noodles'], ['Add the pork.', 'pork'], ['Put in some green leaves.', 'leaves'], ['Put the crunchy bits on top.', 'crisps']],
   fact: ["People tell a story that the noodles need water from one very old well!"],
   yum: [vi('No quá!'), "That means I am so full!"]}},
 boat: {what: ["Look at this round boat! It is called", vi('thúng chai.', 'Cái thúng chai.')], press: "Tap the boat to make it spin!",
  fact: ["Fishermen use these boats. They are made of bamboo, like a big basket."], yum: [vi('Vui quá!'), "That means this is so much fun!"]},
 lamps: {now: "Let's give our friends a lantern.", ask: [['Cat wants the red lantern.', 'red', '🐱'], ['Dog wants the long yellow lantern.', 'yellow', '🐶'], ['Rabbit wants the blue lantern.', 'blue', '🐰']],
  fact: ["When the moon is full, people turn off the lights here. Then only the lanterns shine."], yum: [vi('Đẹp quá!'), "That means it is so pretty!"]},
 look: SAIGON.look,
 ends: {left: ["We made it to the beach! Can you see the round boats on the sea?"],
  right: ["Paper lanterns float on the river. You can make a wish!"]},
 badge: "Hooray! You earned the lantern badge!",
 other: SAIGON.other, end: ["What a lovely ride! You found so many lanterns!"]};

// ---------- Sài Gòn Ride 2: other streets of the same city (3D world in cholon3d.js) ----------
const CHOLON = {name: 'Sài Gòn Ride 2',
 start: ["Helmets on! Today we find new streets in this big city."],
 talk: {main: [["Look up! A train rides over the street. This is the first metro in the city."],
   ["See the tall trees? They keep the street nice and cool."],
   ["Are you hungry? I can see a snack cart!"],
   ["I can see something very pink. Can you guess what it is?"]],
  left: [["Off to the zoo! What will we see there?"],
   ["This zoo is one of the oldest in the world."],
   ["Look, giraffes! They eat leaves from the tall trees."]],
  right: [["This part of the city is called", vi('Chợ Lớn.'), "That means big market."],
   ["This is a very old temple. See the tiny people on the roof?"],
   ["The sun is going down. The red lanterns are on!"]]},
 fork: {tell: ["Wow, a pink church! It is pink on the inside too."], ask: "Which way should we go?",
  left: "Turn left to see the zoo.", right: "Turn right to see the lion dance."},
 hello: [vi('Bạn khỏe không?', 'Bạn có khỏe không?'), "That means how are you? Can you say it too?"],
 make: {
  goicuon: {what: ["This is", vi('gỏi cuốn.', 'Món gỏi cuốn.'), "It is a fresh spring roll. Let's make one!"],
   steps: [['Take the thin rice paper.', 'paper'], ['Put in the pink prawns.', 'prawns'], ['Add the soft noodles.', 'noodles'], ['Add some green leaves.', 'leaves']],
   fact: ["You do not need to cook this roll. Just roll it up and dip it!"],
   yum: [vi('Tươi ngon quá!'), "That means so fresh and yummy!"]},
  banhtrang: {what: ["This is", vi('bánh tráng nướng.', 'Món bánh tráng nướng.'), "Some people call it pizza!"],
   steps: [['Put the rice paper on the grill.', 'paper'], ['Add the egg.', 'egg'], ['Add the green onion.', 'onion'], ['Put the red sauce on top.', 'sauce']],
   fact: ["This pizza is made with rice paper, not bread. Hear it crunch!"],
   yum: [vi('Bánh giòn quá!'), "That means it is so crunchy!"]},
  hacao: {what: ["This is", vi('há cảo.', 'Món há cảo.'), "It is a little dumpling with a prawn inside."],
   steps: [['Take the round white dough.', 'dough'], ['Put in the pink prawn.', 'prawn'], ['Close the dumpling.', 'dumpling'], ['Cook it in hot steam.', 'steam']],
   fact: ["The basket is made of bamboo. The hot steam goes up and cooks the dumplings."],
   yum: [vi('Thơm ngon quá!'), "That means it smells and tastes so good!"]}},
 feed: {now: "It is lunch time at the zoo!", ask: [['The elephant wants the yellow banana.', 'banana', '🐘'], ['The giraffe wants the green leaves.', 'leaves', '🦒'], ['The monkey wants the red apple.', 'apple', '🐒']],
  fact: ["An elephant picks up food with its long nose."], yum: [vi('Dễ thương quá!'), "That means they are so cute!"]},
 lion: {what: ["Look, a lion dance! It is called", vi('múa lân.', 'Đi xem múa lân.')], press: "Tap the drum to make the lion jump!",
  fact: ["Two people hide inside the lion. The dance brings good luck."], yum: [vi('Hay quá!'), "That means that was great!"]},
 look: SAIGON.look,
 ends: {left: ["What a fun day at the zoo! Goodbye, elephant! Goodbye, giraffe!"],
  right: ["This is the big old market. The lion danced just for us!"]},
 badge: "Hooray! You earned the lion badge!",
 other: SAIGON.other, end: ["What a great ride! You saw so much of this big city!"]};

// ---------- Mekong Boat Ride: a little wooden boat on the big river (3D world in mekong3d.js) ----------
const MEKONG = {name: 'Mekong Boat Ride',
 start: ["Hop in the boat! Today we ride on a very big river."],
 talk: {main: [["This is the Mekong River. It goes through six countries!"],
   ["People here call it", vi('Cửu Long.', 'Đây là sông Cửu Long.'), "That means nine dragons."],
   ["Can you see the eyes on the boats? People say they help a boat find the way."],
   ["Look, trees in the middle of the water! What could it be?"]],
  left: [["Row, row, row! The floating market is a market on boats."],
   ["See the tall pole? A pumpkin on the pole means this boat sells pumpkins!"],
   ["People come here very early, when the sun comes up."]],
  right: [["This stream is thin. Big palm leaves grow on both sides."],
   ["Look up! That is a monkey bridge. It is made of bamboo. Hold on tight!"],
   ["It is getting dark. Can you see little lights in the trees?"]]},
 fork: {tell: ["It is a green island! The river goes around it."], ask: "Which way should we go?",
  left: "Turn left to see the floating market.", right: "Turn right to see the little lights."},
 hello: [vi('Chào buổi sáng!'), "That means good morning. Can you say it too?"],
 make: {
  hutieu: {what: ["This boat is a tiny kitchen! It sells", vi('hủ tiếu.', 'Món hủ tiếu.'), "It is noodle soup."],
   steps: [['Put the thin noodles in the bowl.', 'noodles'], ['Add the pork.', 'pork'], ['Put in a pink prawn.', 'prawn'], ['Pour in the hot soup.', 'soup']],
   fact: ["People eat breakfast right here on the water. The soup boat comes to you!"],
   yum: [vi('Ngon lắm!', 'Ngon lắm, ngon lắm!'), "That means it is very yummy!"]},
  sinhto: {what: ["It is hot today! Let's make", vi('sinh tố.', 'Đây là sinh tố.'), "It is a cold mango drink."],
   steps: [['Put the yellow mango in the cup.', 'mango'], ['Pour in the milk.', 'milk'], ['Add some cold ice.', 'ice'], ['Now put in a straw.', 'straw']],
   fact: ["Lots of fruit grows near this river. The farmers bring it here by boat."],
   yum: [vi('Mát lạnh quá!'), "That means it is so nice and cold!"]},
  keodua: {what: ["Mmm, something sweet! This is", vi('kẹo dừa.', 'Đây là kẹo dừa.'), "It is coconut candy."],
   steps: [['Press the milk out of the coconut.', 'coconut'], ['Add the sugar.', 'sugar'], ['Cook it in a big, hot pot.', 'pot'], ['Wrap the candy in thin paper.', 'candy']],
   fact: ["Did you know? You can eat the thin paper too! It is made of rice."],
   yum: [vi('Con thích ăn kẹo dừa!'), "That means I like to eat coconut candy!"]}},
 shop: {now: "Let's shop for our friends!", ask: [['Cat wants the big green melon.', 'melon', '🐱'], ['Dog wants the spiky pineapple.', 'pineapple', '🐶'], ['Rabbit wants the orange pumpkin.', 'pumpkin', '🐰']],
  fact: ["You do not need a street to go shopping here. You row from boat to boat!"], yum: [vi('Con muốn mua cái này!'), "That means I want to buy this one!"]},
 bugs: {what: ["Look at the little lights! They are fireflies, or", vi('đom đóm.', 'Đây là con đom đóm.')], press: "Tap the tree to wake the fireflies!",
  fact: ["A firefly is a tiny beetle. It has a light in its tail."], yum: [vi('Lung linh quá!'), "That means it twinkles so much!"]},
 look: SAIGON.look,
 ends: {left: ["We made it to the floating market! So many boats, so much fruit!"],
  right: ["The fireflies light up the trees for us. Good night, river!"]},
 badge: "Hooray! You earned the river badge!",
 other: SAIGON.other, end: ["What a great boat ride! You are a real river explorer!"]};

// ---------- Hà Nội Ride: a cyclo in the capital, and the unicorn pedals (3D world in hanoi3d.js) ----------
const HANOI = {name: 'Hà Nội Ride',
 start: ["Take a seat! Today I pedal and you look around."],
 talk: {main: [["This is", vi('Hà Nội.', 'Thành phố Hà Nội.'), "It is the capital city of Viet Nam."],
   ["We ride through an old gate! It is the last old gate of this city."],
   ["The old streets have fun names, like Silver Street and Paper Street. The name tells you what people sold there."],
   ["I can see water and tall trees. What could it be?"]],
  left: [["Off we go to find the train!"],
   ["These houses are thin and very long. People call them tube houses."],
   ["Shh, listen! A train goes right past the houses here."]],
  right: [["There is an old story about this lake. Long ago, a king had a magic sword."],
   ["One day a golden turtle came up and asked for the sword. The king gave it back!"],
   ["See the red bridge? Its name means morning sunlight."]]},
 fork: {tell: ["It is a lake! The little tower in the water is called Turtle Tower."], ask: "Which way should we go?",
  left: "Turn left to see the train.", right: "Turn right to see the water puppets."},
 hello: [vi('Con chào bà!'), "That means hello, grandma. Can you say it too?"],
 make: {
  pho: {what: ["Grandma makes", vi('phở.', 'Món phở bò.'), "It is a very famous noodle soup!"],
   steps: [['Put the flat noodles in the bowl.', 'noodles'], ['Add the thin beef.', 'beef'], ['Pour in the hot soup.', 'soup'], ['Put green onion on top.', 'onion']],
   fact: ["The soup cooks for a long time. A spice that looks like a little star goes in too!"],
   yum: [vi('Con cảm ơn bà!'), "That means thank you, grandma!"]},
  buncha: {what: ["Lunch time! This is", vi('bún chả.', 'Món bún chả.'), "It is noodles with grilled pork."],
   steps: [['Cook the pork on the grill.', 'pork'], ['Put white noodles on the plate.', 'noodles'], ['Add some green leaves.', 'leaves'], ['Now add the bowl of sweet sauce.', 'sauce']],
   fact: ["This lunch comes from this city. You dip the noodles in the sauce."],
   yum: [vi('Món này thơm quá!'), "That means this food smells so good!"]},
  banhran: {what: ["Look, round donuts! This is", vi('bánh rán.', 'Đây là bánh rán.'), "It is crunchy and sweet."],
   steps: [['Take some white dough.', 'dough'], ['Put in the yellow beans.', 'beans'], ['Roll it in tiny seeds.', 'seeds'], ['Fry it in the hot pan.', 'pan']],
   fact: ["Shake it next to your ear! The sweet ball inside can rattle."],
   yum: [vi('Cho con một cái nữa!'), "That means one more for me, please!"]}},
 train: {what: ["Here comes", vi('tàu hỏa.', 'Đoàn tàu hỏa.'), "That is the train!"], press: "Ring the bell, so everybody knows!",
  fact: ["When the train comes, people move their chairs and stand close to the wall."], yum: [vi('Tàu đến rồi!'), "That means the train is here!"]},
 show: {what: ["This is a puppet show on the water! It is called", vi('múa rối nước.', 'Đi xem múa rối nước.')], press: "Tap the drum to make the puppets dance!",
  fact: ["People stand in the water behind the screen. Long ago, farmers did this show in the rice fields."], yum: [vi('Tuyệt vời!', 'Tuyệt vời quá!'), "That means wonderful!"]},
 look: SAIGON.look,
 ends: {left: ["The train went right past us! That was so exciting!"],
  right: ["The dragon and the turtle danced just for us!"]},
 badge: "Hooray! You earned the puppet badge!",
 other: SAIGON.other, end: ["What a lovely ride! My legs are tired, but I am so happy!"]};

// ---------- Quảng Ngãi Ride: an open buggy along the river to the sea (3D world in quangngai3d.js) ----------
const QUANGNGAI = {name: 'Quảng Ngãi Ride',
 start: ["Jump in the buggy! Today we ride along a river, all the way to the sea."],
 talk: {main: [["This is", vi('Quảng Ngãi.', 'Đây là Quảng Ngãi.'), "It has a long river, green fields and a blue sea."],
   ["Look at the giant wheels! Long ago, people made them from bamboo. The river turns them, and they lift water up to the fields."],
   ["See the hill with the flat top? It looks like a stamp. Its name means a stamp from the sky!"],
   ["Sniff, sniff! I can smell the sea. We are nearly there!"]],
  left: [["This tall grass is sugar cane. It is sweet inside!"],
   ["First we had sweet, now comes salty! These flat ponds are full of sea water."],
   ["The sun dries up the water. The salt stays behind. It is like magic!"]],
  right: [["Toot toot! The ferry takes our buggy over the sea."],
   ["We are on", vi('Lý Sơn.', 'Đây là đảo Lý Sơn.'), "People call it Garlic Island. Can you see the rows of green garlic?"],
   ["That big green hill is an old volcano. Shh, it is asleep!"]]},
 fork: {tell: ["It is the harbour! The boats are blue, green and red."], ask: "Which way should we go?",
  left: "Turn left to see how people make salt.", right: "Turn right to see the volcano island."},
 hello: [vi('Con chào cô!'), "That means hello, auntie. Can you say it too?"],
 make: {
  don: {what: ["Auntie makes soup with", vi('con don.', 'Đây là món don.'), "They are tiny clams from the river."],
   steps: [['Put the tiny clams in the bowl.', 'clams'], ['Pour in the hot soup.', 'soup'], ['Put green onion on top.', 'onion'], ['Now add a crunchy rice cracker.', 'cracker']],
   fact: ["Each little clam is only as big as your fingernail! They hide in the sand."],
   yum: [vi('Ngon quá cô ơi!'), "That means it is so yummy, auntie!"]},
  keoguong: {what: ["Look, candy like glass! It is called", vi('kẹo gương.', 'Đây là kẹo gương.'), "That means mirror candy."],
   steps: [['Cook the sugar in the pot.', 'sugar'], ['Drop in the nuts.', 'nuts'], ['Add the tiny seeds.', 'seeds'], ['Roll it flat and thin.', 'roller']],
   fact: ["The candy is so thin and clear that you can nearly see through it!"],
   yum: [vi('Giòn quá!', 'Kẹo giòn quá!'), "That means it is so crunchy!"]},
  rongbien: {what: ["Lunch by the sea! This is", vi('rong biển.', 'Đây là rong biển.'), "It is a salad made of seaweed."],
   steps: [['Put the green seaweed in the bowl.', 'seaweed'], ['Add the orange carrot.', 'carrot'], ['Squeeze the lime.', 'lime'], ['Put the nuts on top.', 'nuts']],
   fact: ["Seaweed grows in the sea, not in a garden. Fish like to eat it too!"],
   yum: [vi('Con muốn ăn thêm nữa!'), "That means I want to eat more!"]}},
 salt: {what: ["The white hills are", vi('muối.', 'Đây là hạt muối.'), "That is salt!"], press: "Tap the salt to make a big hill!",
  fact: ["People here have made salt from the sea for a very long time."], yum: [vi('Mặn quá!', 'Muối mặn quá!'), "That means it is so salty!"]},
 boats: {what: ["Look at the rock like a gate! Hot lava made it long ago. And here come the", vi('thuyền.', 'Những chiếc thuyền.'), "They are fishing boats."], press: "Tap the boat to turn on its lights!",
  fact: ["Some people go fishing at night. The bright lights help them to find the fish."], yum: [vi('Đẹp quá!', 'Biển đẹp quá!'), "That means it is so beautiful!"]},
 look: SAIGON.look,
 ends: {left: ["We made a big hill of salt! Yum, now I want some chips!"],
  right: ["All the boats are shining! Good night, volcano!"]},
 badge: "Hooray! You earned the volcano badge!",
 other: SAIGON.other, end: ["What a great ride by the sea! My hair is full of wind!"]};

// Everything the voice should say, for the audio builder.
function speechList(){
 const items = []; const seen = new Set(); const isMore = (k, r) => Object.values(MORE[k]).some(a => a.includes(r));
 const add = (key, text, sprite, mode) => { if (!seen.has(key)) { seen.add(key); items.push({key, text, sprite, mode: mode || 'text'}); } };
 const addT = (s, sprite) => add(tkey(s), s, sprite || 'core');
 const addWords = s => String(s).split(/\s+/).forEach(w => { const k = wkey(w); if (k.length > 2) add(k, k.slice(2), 'words'); });
 Object.keys(SND).forEach(k => add('s:' + k, k, 'core', 'sound'));
 Object.values(P).forEach(s => addT(s)); Object.values(OWN).forEach(o => { addT(o[0]); addWords(o[0]); o[1].forEach(addWords); }); PRAISE.forEach(s => addT(s));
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
 Object.values(SCOUT.signs).flat().concat(Object.values(SCOUT.story).flat().map(x => [x[0], [x[1], ...x[2]]]), [SCOUT.secret, SCOUT.nightStory].flatMap(o => Object.values(o).flat()).map(x => [x[0], [x[1], ...x[2], ...x.slice(3, 4)]])).forEach(x => { sc(x[0]); x[1].forEach(sc); });
 Object.values(SCOUT.tracks).flat().forEach(x => { sc(x[1]); sc(x[2]); }); SCOUT.dirs.forEach(a => SCOUT.nums.forEach(n => { sc('Go ' + a + ' ' + n + '.'); sc('Then go ' + a + ' ' + n + '.'); }));
 // the harder trails: one sound file for each trail, one for the words and lines they share
 { const X = SCOUT.trails, T3 = [1, 2, 3], line = (s, f) => { addT(s, 'more-trail-' + f); String(s).split(/\s+/).forEach(w => { const k = wkey(w); if (k.length > 2) add(k, k.slice(2), 'more-trail'); }); };
  Object.values(X.say).forEach(s => line(s, 'say')); T3.forEach(t => {
   X.order[t].flat().forEach(s => line(s, 'creek')); X.bridge[t].forEach(s => line(s, 'creek')); X.who[t].forEach(w => { line(w[0], 'rocky'); line(w[1][0], 'rocky'); });
   X.gap[t].forEach(g => { line(g[0].replace('___', g[1][0]), 'rocky'); g[1].forEach(w => add(wkey(w), wkey(w).slice(2), 'more-trail')); });
   X.sea[t].forEach(w => { line(w[0], 'reef'); w[1].forEach(q => line(q, 'reef')); });
   X.log[t].forEach(x => { [x[0], x[1], x[2][0], x[3]].forEach(s => line(s, 'deep')); x[2].forEach(q => q.split(/\s+/).forEach(w => add(wkey(w), wkey(w).slice(2), 'more-trail'))); }); X.depth[t].forEach(x => line(x[0], 'deep')); X.map.dig[t].forEach(x => line(x[0], 'deep'));
   ['creek', 'rocky', 'reef', 'deep'].forEach(c => { X.turns[c].forEach(f => f[t].flat().forEach(s => line(s, c))); }); });
  Object.values(X.bottle).flat(2).forEach(s => line(s, 'reef'));
  // on the sea trails every sentence also has its own clip, so it can turn yellow while it is read
  ['creek', 'rocky', 'reef', 'deep'].forEach(c => { const sea = /reef|deep/.test(c), text = s => { line(s, c); if (sea) sents(s).forEach(x => line(x, c)); };
   Object.values(X.facts[c] || {}).flat().forEach(f => { text(f[0]); f[1].forEach(q => line(q[0], c)); }); Object.values(X.story[c]).flat().forEach(s => { text(s[0]); [s[1], s[2]].forEach(q => { line(q[0], c); line(q[1][0], c); if (sea) q[1].forEach(o => o.split(' ').forEach(w => { const k = wkey(w); if (k.length > 2) add(k, k.slice(2), 'more-trail'); })); }); }); }); }
 const cp = s => { addT(s, 'more-camp'); addWords(s); };
 Object.values(CAMP.say).forEach(cp); Object.values(CAMP.things).forEach(t => { cp(t[0]); t[3].forEach(cp); }); cp(CAMP.stable[0]); CAMP.build.flat().forEach(cp); CAMP.tools.forEach(cp);
 [CAMP.feed, CAMP.brush, CAMP.bed, CAMP.sleepy].forEach(o => Object.values(o).flat().forEach(x => cp(Array.isArray(x) ? x[0] : x)));
 // story levels: sentences with the unicorn's name are recorded once for each name
 const tale = (id, t, s) => sents(s).forEach(x => { addWords(x.replace(/\{U\}/g, '')); if (x.includes('{U}')) NAMES.forEach(n => add(nkey(x, n), x.replace(/\{U\}/g, n), 'tale' + t + '-' + n)); else addT(x, 'tale-' + id); });
 for (const id in TALES) for (const t in TALES[id]) { const x = TALES[id][t]; [...(x.p || []), ...(x.b || [])].forEach(s => tale(id, t, s)); x.q.forEach(q => { addT(q[0], 'tale-' + id); addWords(q[0]); addT(q[1][0], 'tale-' + id); q[1].forEach(addWords); }); }
 Object.values(BUILD[4]).forEach(b => addWords(b[2]));
 SILLY2.forEach(x => { addT(x[0], 'texts'); addWords(x[0]); if (x[3]) addWords(x[3]); }); SILLY3.forEach(x => { addT(x[0], 'texts'); addWords(x[0]); addWords(x[2]); });
 OPPOSITES.flat().forEach(addWords); FEED2.forEach(f => { addT(f[0], 'texts'); addWords(f[0]); }); RHYME_WORDS.forEach(r => { addWords(r[0]); addWords(r[1]); r[2].forEach(addWords); });
 Object.values(TORCH).flat().forEach(x => { [x[0], x[1], x[2][0], x[3]].forEach(s => addT(s, 'more-torch')); [x[0], x[1], x[3], ...x[2]].forEach(addWords); });
 Object.values(MATH.say).forEach(s => { addT(s, 'more-maths'); addWords(s); }); Object.values(MATH.torch).flat().forEach(x => { addT(x[0], 'more-maths'); addT(x[1], 'more-maths'); addWords(x[0]); addWords(x[1]); });
 [...Object.values(MATH.shop).flat(), ...MATH.day.map(d => d[0]), ...MATH.times].forEach(s => addT(s, 'more-shop'));
 MATH.numbers.forEach(n => add('m:' + n, String(n), 'more-maths'));
 // Unicorn Builders: every note, question and right answer, and why it is right
 const hq = s => { addT(s, 'more-house'); addWords(s); };
 [HOUSE.say, HOUSE.say.pay, HOUSE.names, HOUSE.rooms, HOUSE.kinds].forEach(o => Object.values(o).filter(x => typeof x === 'string').forEach(hq)); Object.values(HOUSE.build).flat().forEach(hq); Object.values(HOUSE.jobs).forEach(j => { hq(j[0]); hq(j[3]); });
 [HOUSE.q.hplan, HOUSE.q.hfind].forEach(q => Object.values(q).flat().forEach(x => hq(x[0]))); Object.values(HOUSE.q.htool).flat().forEach(x => { hq(x[0]); x[1].forEach(hq); }); Object.values(HOUSE.q.htorch).flat().forEach(x => { hq(x[0]); hq(x[1]); hq(x[2][0]); x[2].forEach(addWords); });
 ['hmeas', 'hcount', 'htile', 'hpat'].forEach(k => Object.values(HOUSE.q[k]).flat().forEach(x => { hq(x[1]); hq(x[5]); }));
 for (let n = 1; n <= 30; n++) addT(String(n), 'more-house'); // counting along a plank and row by row
 // Torch Detective: more-detect holds the shared lines and the words, -a the first four cases, -b the others
 const dw = s => String(s).split(/\s+/).forEach(w => { const k = wkey(w); if (k.length > 2) add(k, k.slice(2), 'more-detect'); });
 [...Object.values(DETECT.names), ...Object.values(DETECT.say)].forEach(s => { addT(s, 'more-detect'); dw(s); });
 DETECT.cases.forEach((c, i) => [c.n, c.intro, ...Object.values(c.who).flat(), ...c.ends.flatMap(e => [...e.clues.flatMap(x => [x[0], x[2], ...(x[3] || []).slice(0, 1)]), e.say[0], e.say[1], e.end])].forEach(s => { addT(s, 'more-detect-' + (i < 4 ? 'a' : 'b')); dw(s); }));
 // Sài Gòn Food Ride: the Vietnamese pieces have their own voice (mode 'vi')
 [[SAIGON, 'more-saigon'], [HOIAN, 'more-hoian'], [CHOLON, 'more-cholon'], [MEKONG, 'more-mekong'], [HANOI, 'more-hanoi'], [QUANGNGAI, 'more-quangngai']].forEach(([G, sp]) => { const say = l => l.forEach(p => { if (p.vi) return add('v:' + p.vi, p.said || p.vi, sp, 'vi'); if (p.length < 2) return; addT(p, sp); p.split(/\s+/).forEach(w => { const k = wkey(w); if (k.length > 2) add(k, k.slice(2), sp); }); });
  [G.start, ...Object.values(G.talk).flat(), G.fork.tell, [G.fork.ask, G.fork.left, G.fork.right, G.other], ...Object.values(G.ends), G.hello, ...Object.values(G.make).flatMap(m => [m.what, m.fact, m.yum, ...m.steps]), ...(G.drinks ? [G.drinks.what, [G.drinks.press, G.drinks.now], ...G.drinks.ask.map(x => x.slice(0, 2)), G.drinks.fact, G.drinks.yum] : []), ...(G.dinner ? [G.dinner.what, [G.dinner.tap, G.dinner.sushi, G.dinner.full, ...G.dinner.foods.map(f => f[1] || 'sushi')]] : []),
   ...[G.boat, G.lion, G.bugs, G.train, G.show, G.salt, G.boats].filter(Boolean).flatMap(b => [b.what, [b.press], b.fact, b.yum]), ...[G.lamps, G.feed, G.shop].filter(Boolean).flatMap(b => [[b.now], ...b.ask.map(x => x.slice(0, 2)), b.fact, b.yum]), [G.look, G.badge], G.end].forEach(say); });
 return items;
}

return {VERSION: 25, TORCH, DETECT, MATH, ORDERS, REWORDED, TALES, sents, nkey, SILLY2, SILLY3, OPPOSITES, FEED2, RHYME_WORDS, norm, wkey, tkey, SND, WORDS, TILE_POOL, SIGHT, RIDDLES, PATHS, BUILD, EXTRA_TILES, PLACE, READTEST, OWN, KNOWN, NAMES, SCENES, FRIENDS, TREASURES, CHAPTERS, P, PRAISE, FUNNY, HELPER, ISPY_CLUES, FOODS, FEED_CLUES, BRANCH, LOOK, RHYMES, SILLY, SCOUT, SAIGON, HOIAN, CHOLON, MEKONG, HANOI, QUANGNGAI, CAMP, HOUSE, speechList};
})();
if (typeof module !== 'undefined') module.exports = D;
