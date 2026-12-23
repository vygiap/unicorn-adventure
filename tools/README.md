Audio rebuild: voice is Kokoro (kokoro-onnx, voice bf_emma, lang en-gb). Model files come from
github.com/thewh1teagle/kokoro-onnx releases (model-files-v1.0). Steps:
1. node -e "const D=require('../data.js');fs=require('fs');fs.writeFileSync('/tmp/abuild/items.json',JSON.stringify(D.speechList()));fs.writeFileSync('/tmp/abuild/snd.json',JSON.stringify(D.SND))"
2. python gen_audio.py  -> /tmp/abuild/out (sprites + manifest.json); copy into ../audio/
Any new text in data.js needs a rebuild, or the game falls back to the iPad voice for it.

Unicorn Scouts (3D): scouts.js draws the world with three.min.js, a small copy of three.js 0.188 (MIT licence, three.js authors).
To rebuild it: npm i three esbuild, then
npx esbuild three-entry.js --bundle --minify --format=iife --global-name=THREE --target=es2020 --outfile=../three.min.js

Offline copy: sw.js keeps sounds on the iPad for good, so never change an mp3 under its old name. Put new or changed lines
in a new sprite (gen_audio_incremental.py, for example extra11) and let manifest.json point to it, or raise the number in CACHE in sw.js.
When a question is reworded, add the old and new words to REWORDED in data.js, so missed ones still come back.

The story has three reading levels. Level 2 is the text in CHAPTERS and BRANCH, spoken page by page (story-<name>, branch-<name>).
Levels 1 and 3 are in TALES, spoken sentence by sentence: tale-<chapter> holds the sentences without the unicorn's name,
tale1-<name> and tale3-<name> the ones with it. TALES also holds the questions for all three levels.

Creek Trail and Rocky Trail (SCOUT.trails in data.js) have their own sound files: more-trail (words), more-trail-say,
more-trail-creek and more-trail-rocky. Each trail loads only its own, to save memory on the iPad.
