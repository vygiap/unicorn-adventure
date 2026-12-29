Audio rebuild: voice is Kokoro (kokoro-onnx, voice bf_emma, lang en-gb). Model files come from
github.com/thewh1teagle/kokoro-onnx releases (model-files-v1.0). Steps:
1. node -e "const D=require('../data.js');fs=require('fs');fs.writeFileSync('/tmp/abuild/items.json',JSON.stringify(D.speechList()));fs.writeFileSync('/tmp/abuild/snd.json',JSON.stringify(D.SND))"
2. python gen_audio.py  -> /tmp/abuild/out (sprites + manifest.json); copy into ../audio/
Any new text in data.js needs a rebuild, or the game falls back to the iPad voice for it.

Unicorn Scouts (3D): scouts.js draws the world with three-2.min.js, a small copy of three.js 0.188 (MIT licence, three.js authors).
To rebuild it: npm i three esbuild, then
npx esbuild three-entry.js --bundle --minify --format=iife --global-name=THREE --target=es2020 --outfile=../three-2.min.js

three.js is kept on the iPad for good, so after a rebuild give it the next number (three-3.min.js) and change the name in index.html.

3D look: kit3d.js holds everything both 3D parts share (the unicorn, friends, trees, grass, flowers, sky, materials). story3d.js draws
the story places; STORY_PLACES lists them (all five are ready). A place or a friend without a 3D version keeps its flat drawing
(sceneSVG in index.html, characters.js), and so does a device that can't draw 3D. To add a place, write a function like forest()
and add it to PLACES and STORY_PLACES; to add a friend, add it to FRIENDS in kit3d.js under the same id as in characters.js.

Every release: raise VERSION in index.html and in data.js to the same new number. If an iPad holds files from two versions,
the page sees that the numbers differ and fetches everything again before the game starts.

Offline copy: sw.js keeps sounds on the iPad for good, so never change an mp3 under its old name. Put new or changed lines
in a new sprite (gen_audio_incremental.py, for example extra11) and let manifest.json point to it, or raise the number in CACHE in sw.js.
When a question is reworded, add the old and new words to REWORDED in data.js, so missed ones still come back.

The story has three reading levels. Level 2 is the text in CHAPTERS and BRANCH, spoken page by page (story-<name>, branch-<name>).
Levels 1 and 3 are in TALES, spoken sentence by sentence: tale-<chapter> holds the sentences without the unicorn's name,
tale1-<name> and tale3-<name> the ones with it. TALES also holds the questions for all three levels.

Creek Trail and Rocky Trail (SCOUT.trails in data.js) have their own sound files: more-trail (words), more-trail-say,
more-trail-creek and more-trail-rocky. Each trail loads only its own, to save memory on the iPad.

Missed questions: A.rev holds them as "<bank>|<text>" (BANK in index.html says where to find them). They come back the same day,
then after 1, 3 and 7 days, and the first Continue of the day starts with up to five of them. record() moves the levels.
READTEST is the reading part of the magic test, OWN the sentence starts for "My own words", and KNOWN the extra words its
spelling check accepts. extra12 and more-scout4 hold the voice lines added with them.

Easy and hard mix: pickMix() in index.html deals each activity a bag of ten questions, eight at the usual level and two one step up
(MIX says which sets a level draws from). The two show a Challenge star. A miss on one never lowers the level. A set that an
activity does not have is skipped, so a bank with three sets is fine.

Torch stories: TORCH in data.js has three sets of [text, question, [right answer, wrong, wrong], find prompt, [proof phrases]].
Every proof phrase must be in the text, word for word. The torch only counts a word as read when the light rests on it.

Maths: Gem Jars, Number Stones, Mend the Bridge and Fair Feast make their own numbers in index.html (jarItem, stepItem, bridgeItem,
feastItem); MATH in data.js holds the voice lines, the torch number stories and the number test. Numbers are single clips, up to 130
or so, so a game must not ask for a bigger one. Chapters list their steps in "trials"; when a chapter is played again
the number game changes. The maths levels come from the number test, which can be redone on the Parents page.

more-maths, more-torch, more-build3, more-path3, more-riddle3, more-scout5 and more-trail-rocky2 are loaded only when needed;
extra13 is always loaded.

Camp Shop and Camp Clock (shopItem, clockItem) also make their own questions. KINDS lists the coins, notes and amounts for each
level; dollars and cents are never mixed in one question. MINS lists the minutes she reads at each level: Year 1 is the hour, Year 2 adds
the half hour and the quarter hour. Their voice lines are in MATH.shop, MATH.day and MATH.times, sound file more-shop.mp3.

Torch Detective: DETECT in data.js holds the cases. Every friend has three facts, and a clue rules out the friends whose fact differs
from the one behind the mystery. Run node tools/check_cases.js after any change: it checks that each ending leaves one friend, that the
sums are right and that the proof words are in the text. The answers count in the statistics (detectNote in index.html) but move no level.
Voice: more-detect.mp3 (shared lines and words), more-detect-a.mp3 (the first four cases) and more-detect-b.mp3 (the others), loaded only when needed.

Under the sea: sea3d.js holds the sea animals, corals and water, and scouts.js uses it for the course "reef" (Reef Trail). It starts on a
beach, goes under the water and comes up at a camp at sunset: shore(d) is the height of the sand and SURF the height of the water. Two
forks (coral or current, sands or kelp) give four ways to camp. Stops: scoutSea, scoutBottle, scoutFacts, scoutStory2. Texts are in SCOUT
in data.js (sea, trails.bottle, facts.reef, story.reef, turns.reef). Voice: more-trail-reef.mp3, more-trail-say2.mp3, more-trail2.mp3.
Deep Sea Trail is the course "deep" in the same files. It starts on a beach at sunset and stays under the water: gloom(d) is how dark it is
(TOP and LOW are the light at the two ends), her horn lights the way, and the camp is inside a big bubble (inBubble, domeMat). Forks: ship or
jelly, whale or race. A swimmer with keep stays that far in front of her. Stops: scoutLog (torch), scoutDepth (number line), scoutMap (grid),
scoutStory2. Texts: log, depth, map, turns.deep, story.deep in SCOUT.trails. Its badge gives HOUSE.deep to the house. Voice:
more-trail-deep.mp3, more-trail-say3.mp3, more-trail3.mp3, more-house2.mp3.
Speeds: all trails have three, Joeys (1, the gentlest), Explorer (2) and Star Ranger (4), in LEVELS in index.html. Older saves with 3 are moved to 4.
Private try-out page: give index.html window.FIRSTLOOK = 1 before data.js. It opens on firstLook(), shows the pictures per second and
keeps its own save.
Unicorn Builders (house, yard and playground in one wide place): myHouse() in index.html, opened from My camp; once the house is up, My camp
opens it straight away. Drawings: place.js (the place, new rooms, new things, rich() for the shading) and camp.js (older furniture, question
pictures). Words, prices and questions: HOUSE in data.js. State: A.camp.in. The first four rooms keep their old coordinates, new rooms get x below 0,
the yard starts at PLACE.YARD and the playground at PLACE.PLAY, so things already placed never move. houseMove() brings a house from version 21 or
older over once and keeps a copy of the old state in A.camp.in.before.
Shop: HOUSE.price is 0 to 3 questions, HOUSE.shop says on which shelf. A new thing needs a drawing in PLACE (add), a name, a price and a shelf, and a
place in SEAT if small things can sit on it. A room costs 3 and the playground 2 (price() in index.html). Many first questions show
the thing itself: hfind (which picture does the note mean) only for things with one clear colour (ONECOLOUR in index.html), and hcount; the rest
take turns, reading and maths.
Everybody starts on the easiest set. Answers given are kept when she stops (b.pay). window.houseTest(kind, question, index of the right answer)
helps tests. window.FIRSTLOOK=['house'] makes a try-out page of it.
The voice is more-house.mp3 to more-house8.mp3, loaded with lazyAudio('house'). New or changed lines need a new file name (more-house9). New script files also
go in the list at the top of index.html that is fetched again after an update, and in sw.js.

Friends come to stay: friends.js holds the words (FRIENDSTAY) and the game (createStay), which housePlace() starts and lends its helpers to.
State: A.camp.stay (now: the visit she is in and its step, done: finished visits with a small picture of the room, here: who is in the house,
lv: how hard the letters are, 1 to 3). A visit: letter, room, maths, story, reply, present. A letter is right when one room (or, with out, the yard
or the playground) grants all its wishes; judge() looks at every room and takes the one with the most wished things. After the four visits comes the party.
A new friend needs a letter, a number job and a story at three levels, three notes to send, a present, a picture in characters.js and a line in
SCENES, and its voice file in LAZY. Run node tools/check_friends.js after any change to the words. Voice: tools/friends_items.js lists the
lines that are not recorded yet; more-friends.mp3 is shared, more-friends-<name>.mp3 is loaded only for that friend's visit.

Play log: log.js writes one line per answer, activity and trail into localStorage (ua-log:DATE, 60 days), and nothing leaves the iPad unless a grown-up copies the report or turns on sending.
The hooks in index.html start with PL. New questions that use pickMix, record() and scoutDone() are logged with no extra work; for
anything else worth knowing, such as a new thing in the house, call PL.note('house','sofa in the bedroom'). The Parents page shows a
summary, and Copy report gives plain text to paste to Claude (made in report() in log.js, where each column is named).
A line: k activity, l level, r 1 right first try / 0 miss / 'h' right with help, id the question, w wrong picks, a right answer if
shown, s seconds to the first answer, h times she listened, n words tapped, c Challenge, o an old question that came back.

Sài Gòn Food Ride: the course "saigon" in Unicorn Scouts (COURSES), but with its own world and its own steps. The badge comes after both ways
(A.scout.routes.saigon) and gives HOUSE.saigon to the house (more-house3.mp3, more-house4.mp3). saigon3d.js draws the streets, the
motorbike and the stops, saigon-places3d.js the famous places and the painted house fronts. The main street ends at the roundabout by the market (J);
there world.choose('left' or 'right') picks one of the two WAYS, lists of points made from straight pieces and bends. A new way is one more list,
a row0() with houses and the places beside it. TALKS says where the unicorn tells something. ROUTE lists the stops on each way; stall() draws
a food cart, SAIGON.make in data.js holds the ones where she makes a dish (sgMake), the drinks (sgDrinks) and the dinner (sgDinner) have their own steps. The right way slowly turns to evening (evening(), P.glow()).
The city is made smaller: the places are real, but not as far apart and not in the true order. ridePlay() and the sg... functions in index.html run it; the words are
in SAIGON in data.js. It is a trail for fun: nothing is marked, no level moves, no hearts are lost. Voice: more-saigon.mp3, made with
gen_audio_vi.py. A piece {vi} is said by a Vietnamese voice; {said} is what that voice reads when one short word alone sounds unclear.
The Vietnamese voice is Piper vi_VN-vais1000-medium, from the VAIS-1000 recordings, CC BY 4.0: https://ieee-dataport.org/documents/vais-1000-vietnamese-speech-synthesis-corpus
Facts: more than 8 million motorbikes (VnExpress, 2025: 8.4 million), quail egg in a bánh bao (vietnamtourism.com), Bến Thành Market's building from 1912-1914,
the cathedral's red bricks from Toulouse, the Bitexco tower shaped after a lotus, Landmark 81 the tallest in Viet Nam (all four Wikipedia).

The Vietnam rides share one engine: ride3d.js has the ride, the camera, the street, the people, the food carts and the evening. A city file (saigon3d.js,
hoian3d.js) has only its streets and places and hands them over in createRide3D(holder, opts, city). RIDES in index.html joins a ride to its words, files,
steps and signs. A new ride is a city file, its words in data.js (like HOIAN), one line in RIDES, a badge, and its files in SHELL in sw.js.
window.FIRSTLOOK=['hoian'] (names from RIDES) makes a private try-out page that shows only those rides.
Hội An ride (hoian3d.js, more-hoian.mp3), presents in more-house5.mp3. Stops: bánh mì, the
square; left chè bắp and a round boat to spin, right cao lầu and lanterns to give. Hang nothing lower than 4.7 over the road: the camera rides at 4.2.
Facts: trading port from the 15th to the 19th century, UNESCO 1999, the Japanese Bridge about 400 years old with a dog and a monkey (Wikipedia, localvietnam.com);
lanterns on the 14th lunar day (vinpearl.com); round boats of woven bamboo (saigoneer.com); corn chè is a Hội An sweet (vinwonders.com).

Sài Gòn Ride 2 (cholon3d.js, more-cholon.mp3) uses the houses and riders of saigon3d.js (saigonStreets). Stops: gỏi cuốn, the pink church; left bánh tráng nướng
and the zoo (give the animals their lunch), right há cảo and the big market with a lion dance (world.lion() makes it jump). The train passes when she comes near.
Facts: the first metro line opened in December 2024 (Bloomberg, JICA); Tân Định church, pink since 1957, also inside (Wikipedia); the zoo is one of the oldest
still open, since the 1860s (Wikipedia); Bình Tây market 1928-1930, the Thiên Hậu temple from about 1760 with porcelain figures on the roof (both Wikipedia); bánh tráng nướng is called Vietnamese pizza (vietnamtourism.com, localvietnam.com).

Mekong Boat Ride (mekong3d.js, more-mekong.mp3) and Hà Nội Ride (hanoi3d.js, more-hanoi.mp3, needs saigon3d.js), presents in more-house6.mp3. What a city that is
not made of streets can change (water, hats, low, shop, things) is described at the top of ride3d.js. sgTap in index.html is the "tap it five times" game.
Mekong stops: hủ tiếu from a boat, the green island; left sinh tố and shopping at the floating market, right kẹo dừa and the fireflies (world.bugs()).
Hà Nội stops: phở, the lake; left bún chả and the train street (world.train()), right bánh rán and the water puppets (world.show()).
Both draw more than the other rides (400,000 to 700,000 triangles), so the river is cut in patches of 45 m that are hidden when far away.
Facts, Mekong: a pole with the goods on it, breakfast boats, early morning (localvietnam.com, Cai Rang); painted eyes on boats (fishbio.com/eyes-afloat);
the monkey bridge and coconut candy in rice paper that can be eaten (Wikipedia: Cầu khỉ, Kẹo dừa); Cửu Long means nine dragons (mekong-delta.com).
Facts, Hà Nội: phở and star anise (vietnam.travel); streets named after what they sold, and tube houses (localvietnam.com/hanoi/hanoi-36-streets); the last old gate
(vietnamdiscovery.com, Old East Gate); the sword, the turtle and the red bridge called morning sunlight (vietnamtourism.com, Ngọc Sơn temple); the train street,
bánh rán that rattles, water puppets with the people behind a screen in the water, bún chả from Hà Nội (Wikipedia).

Quảng Ngãi Ride (quangngai3d.js, more-quangngai.mp3), presents in more-house7.mp3. An open buggy. Stops: don soup, the harbour; left kẹo gương and the salt fields
(world.salt() makes the hill grow), right the ferry, seaweed salad and the lava gate with fishing boats (world.boats() lights one more). The river bank with the flat
hill and the island stand in nearly the same place, so only one of them is shown at a time (home, left and isle in the file). hull() for boats is now in ride3d.js.
Facts: don, tiny clams under the sand, size of a fingernail, eaten with rice crackers (vnexpress.net, "Don, đặc sản của Quảng Ngãi"); kẹo gương, clear as glass, from sugar and
peanuts (vinwonders.com, dienmayxanh.com); bamboo water wheels on the Trà Khúc and Vệ rivers, 110 rows of them in 1960 (znews.vn); Thiên Ấn, "Heaven's Seal", round with a flat
top (originvietnam.com); Lý Sơn, Garlic Island, volcanoes that sleep, the Tò Vò gate made by lava (e.vnexpress.net); the ferry from Sa Kỳ and seaweed dishes
(vietnamtourism.com); Sa Huỳnh salt, dried by sun and wind (vietnamnews.vn). In the game the ferry trip is only a few metres long.

Looks of the Vietnam rides (all in ride3d.js, handed to a city file in R): heaven() paints the sky with drifting clouds; sea(colour, calm) is water with ripples
that mirrors the sky and glitters under the sun; growPalms() has curved trunks and feather leaves, frond() and frondMat() make one such leaf; clump(place, size,
leaf colour, flower colour or false, width) is a bush or a flower bed and grass(from, to, side, side, how many, height) a strip of grass, both only collected while
the city is built and then drawn together; at3() turns a place next to a building into a place in the world; person({dress: true}) wears an áo dài; lantern()
has ribs; faraway(list, towers) puts hazy hills and towers with lit windows behind the city. luck() is a second row of random numbers just for looks,
so it does not move the streets. The food cart's sign hangs in front of the roof: keep it there, or the marks on the Vietnamese letters are hidden.

Sea stories (version 24): facts.reef, bottle, story.reef and story.deep have four sets, the other trails three. Set 1 is the shortest: two or three
sentences and picture answers. MIX.sea says which sets a level draws from. pics (SCOUT.trails) gives an answer its picture; the pictures show only
when all three answers have one. look says which sentence answers a question: after a miss it turns yellow and is read out. So a new question needs a line
in look, and every sentence its own clip (speechList does that). Read to me reads sentence by sentence and marks the one being read (readText).
Voice: more-trail-reef2, more-trail-deep2, more-trail-say4, more-trail4.
Signs with a clue (scoutClue): a wrong sign does not go on. She sees which sign it was, then gets a new clue about either path, and the third clue is read
to her. Only the first answer counts for the level. A swipe or a tap left over from the run is not an answer (turn in scoutPlay, .wake in scoutPanel).
Lengths and rows in the house: walk and steps() in ask() count step by step, after a miss or with Show me (that counts as help). The pictures are
CAMPART.ruler(planks, end, 0, [from, how many]) and CAMPART.tiles(rows, columns, kind, 1, rows counted so far). Numbers 1 to 30: more-house9.mp3.
Play log: up to version 23 a missed house question was written down twice. once() in log.js leaves the second line out of old days.
Sending (version 26): off until a sending code is pasted on the Parents page. The code is the address of tools/play-sheet.gs, which runs inside the
grown-up's own private Google Sheet. Never write that address, the sheet's address or any results in this repository. sendAll() in log.js sends each day that
has changed, whole, as one POST: at the start, every 5 minutes and when the game is put away. The sheet replaces that day's lines, so sending twice does no
harm. The columns are LOG and DAYS in play-sheet.gs and rows() and pack() in log.js: change them together, add new ones only at the end, and deploy the
script again. Reset all progress starts a new log id, so older results stay in the sheet.
