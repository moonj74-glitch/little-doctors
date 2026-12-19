{
    id:"nia-hearing", specialty:"ent",
    name:"Nia", age:9, complaint:"“My school says I need a hearing test. Is it a test I can fail?”",
    look:{skin:"#6b4a35", shade:"#5a3d2b", hair:"#1b120c", hairStyle:"puffs", shirt:"#f6a6c1", shorts:"#4a6fa5", shoes:"#9bd6c9"}, after:"headphones",
    goal:"See how an audiologist tests hearing by pitch, read an audiogram, and learn how to protect hearing from loud noise.",
    ending:"Nia's hearing is right in the typical zone, and she's taking home a plan to protect it.",
    flow:[
      {type:"decision", role:"Nurse",
        question:"Nia worries the hearing test is like a spelling test she could fail. What do you tell her?",
        options:[
          {text:"It isn't graded — you just raise your hand every time you hear a beep, even a tiny one", note:"Exactly right. A hearing test isn't graded; it just shows how your ears are working."},
          {text:"Try your hardest to get 100%", note:"That adds pressure. There's no score to win — she just responds when she hears a beep."},
          {text:"Raise your hand whenever you think there might be a beep, just in case", note:"Guessing makes the results less useful. She raises her hand only when she really hears one."}
        ]},
      {type:"stimulus", role:"Audiologist", chart:"audiogram", accessory:"headphones", title:"Hearing test",
        instruction:"Audiologist Ravi plays beeps through Nia's headphones, from low to high pitch. Play each beep and watch the chart. (Nia's answers are part of the story — this isn't a hearing test for you.)",
        stimuli:[
          {label:"250 Hz (low)", freq:250, response:"✋ Heard it!", result:"A low beep — like a big drum."},
          {label:"500 Hz", freq:500, response:"✋ Heard it!", result:"A medium-low beep."},
          {label:"1000 Hz", freq:1000, response:"✋ Heard it!", result:"A middle beep — lots of speech sounds are around here."},
          {label:"2000 Hz", freq:2000, response:"✋ Heard it!", result:"A higher beep."},
          {label:"4000 Hz", freq:4000, response:"✋ Heard it!", result:"A high beep — like a whistle."},
          {label:"8000 Hz (high)", freq:8000, response:"✋ Heard it!", result:"A very high beep — like a tiny bird."}
        ],
        doneText:"Every beep Nia heard landed in the typical hearing zone. Pitch is measured in hertz (Hz) and loudness in decibels (dB). People can hear from about 20 to 20,000 Hz. (The beeps in this game are just for fun — they're not a real hearing test.)"},
      {type:"decision", role:"Doctor",
        question:"How do you share Nia's results with her?",
        options:[
          {text:"Show her the audiogram: every circle is in the typical hearing zone", note:"Great — seeing her own chart makes the good news easy to understand."},
          {text:"Tell her she got 100%", note:"There's no score on a hearing test. “Your ears are working well” is more accurate."},
          {text:"Just say “fine” and move on", note:"True, but Nia was nervous — a little explanation helps her feel reassured."}
        ]},
      {type:"sort", role:"Nurse",
        instruction:"Nurse Kofi shares hearing-protection tips. Sort each habit.",
        bins:[{id:"safe", label:"Protects hearing"},{id:"risk", label:"Can harm hearing over time"}],
        items:[
          {label:"Turning the volume down", bin:"safe", why:"Turning it down protects the tiny hair cells in your cochlea."},
          {label:"Earplugs at a loud concert", bin:"safe", why:"Earplugs and earmuffs protect your ears from loud noise."},
          {label:"Moving away from very loud noise", bin:"safe", why:"Distance makes sounds quieter for your ears."},
          {label:"Headphones at full volume for hours", bin:"risk", why:"Loud sound for a long time can damage hair cells — and they can't grow back."},
          {label:"Standing right next to big speakers", bin:"risk", why:"Very loud noise up close can harm your hearing."}
        ],
        doneText:"Nia's ears are in great shape — and now she knows how to keep them that way."}
    ],
    drawing:{art:"🖍️🎧", caption:"“The beeps sounded like tiny birds!”",
      fact:"Nia drew her audiogram with every circle in the typical zone. She can explain that pitch is measured in hertz and loudness in decibels."},
    fact:{title:"Hearing fact", text:"Inside your cochlea are tiny hair cells that turn sound vibrations into signals for your brain. Very loud noise can damage them for good — so turn it down!"},
    more:"Hearing tests aren't graded. An audiologist plays beeps of different pitches and loudness through headphones, and you raise your hand or press a button when you hear one. The results go on a chart called an audiogram.",
    followup:{title:"Nia waves her new earplug case!", text:"“I wore earplugs at my brother's band concert. My ears felt totally fine after!”"},
    sources:[
      {url:"https://kidshealth.org/en/kids/hearing-test.html", supports:"Headphones, raising a hand for beeps; the test isn't graded; audiologists."},
      {url:"https://medlineplus.gov/lab-tests/hearing-tests-for-children/", supports:"Tones of different pitch and loudness; results on an audiogram."},
      {url:"https://medlineplus.gov/ency/article/003341.htm", supports:"Pitch in hertz, loudness in decibels; human hearing about 20–20,000 Hz."},
      {url:"https://www.noisyplanet.nidcd.nih.gov/parents/what-is-noise-induced-hearing-loss", supports:"Loud noise can permanently damage hair cells; turn it down, move away, use earplugs or earmuffs."}
    ],
    simplified:["The audiogram shows one circle per pitch; real audiograms find the quietest level heard at each pitch.","Game beeps are played at a gentle volume and are not a hearing test."],
    fiction:"Nia, her school screening and her results are made up."
  },
{
    id:"mia-eyes", specialty:"optic",
    name:"Mia", age:8, complaint:"“I keep squinting at the board at school and it looks blurry.”",
    look:{skin:"#e8b98f", shade:"#d9a77c", hair:"#4a2c1a", hairStyle:"long", shirt:"#ffd166"}, after:"glasses",
    goal:"Learn how the cornea, lens and retina focus light, what nearsightedness is, and how glasses help.",
    ending:"Mia is heading home with a glasses prescription — soon the board will look sharp again.",
    flow:[
      {type:"examine", role:"Nurse",
        instruction:"Find the spot Mia told you about.",
        tool:"🔦", toolName:"the penlight", found:"Yes — my eyes get tired from all that squinting.",
        hotspots:[
          {x:50,y:12,label:"eyes", correct:true, say:"Mia's eyes. She reads the eye chart well close up, but the bottom lines across the room look blurry to her."},
          {x:50,y:46,label:"tummy", correct:false, say:"That's her tummy. She didn't mention any tummy trouble."},
          {x:24,y:50,label:"hand", correct:false, say:"That's her hand — not related to the blurry board."}
        ]},
      {type:"decision", role:"Nurse",
        question:"Mia seems a little embarrassed about needing an eye test. How do you help her feel okay about it?",
        options:[
          {text:"Tell her that lots of kids need glasses — it's really common", note:"True and reassuring. Nearsightedness is common, especially in school-age kids and teens."},
          {text:"Let her try reading the chart like a fun guessing game", good:true, note:"Nice reframe — it turns a test into something playful."},
          {text:"Don't mention glasses until the eye doctor confirms it", note:"Fair, but a heads-up can help her feel less caught off guard."}
        ]},
      {type:"decision", role:"Doctor",
        question:"The eye exam shows Mia is nearsighted. How do you explain it to her?",
        options:[
          {text:"Your eye is shaped a tiny bit differently, so light focuses just in front of the retina. Glasses help aim it right", note:"Clear and accurate — usually the eyeball is a little long, or the cornea is extra curved."},
          {text:"Show her on a model where the light lands without glasses, and with them", good:true, note:"Great — seeing it happen makes the explanation click."},
          {text:"Just say she needs glasses now", note:"True, but it skips the “why,” which usually helps a kid feel better about the news."}
        ]},
      {type:"journey", role:"Optometrist", loop:false, modelNote:true,
        instruction:"Optometrist Ines shows Mia how light travels into her eye. Tap through each stop to see why far-away things look blurry.",
        closingMessage:"With the right glasses, the board at school will look sharp again.",
        nodes:[
          {key:"cornea", n:"1", label:"Cornea", say:"Light enters through the clear cornea, which starts bending it."},
          {key:"lens", n:"2", label:"Lens", say:"The lens fine-tunes the focus, aiming the light toward the back of the eye."},
          {key:"noglasses", n:"3", label:"Without glasses", say:"In Mia's eyes, far-away light comes into focus a little in front of the retina — so distant things look blurry."},
          {key:"glasses", n:"4", label:"With glasses", say:"Glasses bend the light a little before it enters the eye, so it focuses right on the retina."},
          {key:"retina", n:"5", label:"Retina & optic nerve", say:"The retina turns light into signals, and the optic nerve carries them to the brain."}
        ]}
    ],
    drawing:{art:"🖍️👓", caption:"“My new glasses are SO cool!”",
      fact:"Mia drew herself in her new glasses. She can explain that light bends through the cornea and lens, and that her glasses help it focus right on the retina."},
    fact:{title:"Eye fact", text:"Your cornea and lens bend light so it focuses on the retina — like a camera focusing a picture. The retina turns light into signals for your brain."},
    more:"Eye doctors called optometrists and ophthalmologists check eyes. Optometrists can prescribe glasses; ophthalmologists are medical doctors who can also do eye surgery. Nearsightedness often starts between about 6 and 14 years old.",
    followup:{title:"Mia shows off her new glasses!", text:"“I can read the WHOLE board now! Thank you for explaining why I needed these.”"},
    sources:[
      {url:"https://kidshealth.org/en/parents/nearsightedness.html", supports:"Nearsighted: near things clear, far things blurry; light focuses in front of the retina; glasses correct it; common in school-age kids."},
      {url:"https://www.nei.nih.gov/eye-health-information/eye-conditions-and-diseases/nearsightedness-myopia", supports:"Eyeball too long or cornea too curved; often starts between ages 6 and 14."},
      {url:"https://kidshealth.org/en/kids/eyes.html", supports:"Cornea and lens focus light; the retina turns light into signals; the optic nerve carries them to the brain."},
      {url:"https://kidshealth.org/en/parents/vision.html", supports:"Eye charts for vision screening."},
      {url:"https://kidshealth.org/en/parents/hcp-optometry.html", supports:"What optometrists do."}
    ],
    simplified:["The light model shows five stops as a simple path."],
    fiction:"Mia and her blurry board are made up."
  },
{
    id:"sofia-pupils", specialty:"optic",
    name:"Sofia", age:7, complaint:"“My brother says my pupils grow in the dark! Is that true?”",
    look:{skin:"#f3c9a0", shade:"#e9b88c", hair:"#c9772e", hairStyle:"long", shirt:"#c9b6f2", shorts:"#4a6fa5"}, after:"sunglasses",
    goal:"See how the pupil changes size with light, learn how eyes protect themselves, and choose sunglasses that block UV.",
    ending:"Sofia's eyes are healthy — and she knows exactly why her pupils change size.",
    flow:[
      {type:"examine", role:"Nurse",
        instruction:"Use the penlight to check Sofia's pupils.",
        tool:"🔦", toolName:"the penlight", found:"Whoa, that's bright!",
        hotspots:[
          {x:50,y:12,label:"eyes", correct:true, say:"Her pupils get smaller when the light shines in — a quick, healthy response."},
          {x:50,y:46,label:"tummy", correct:false, say:"Penlights are for checking eyes, not tummies!"},
          {x:58,y:73,label:"knee", correct:false, say:"That's her knee. Try her eyes."}
        ]},
      {type:"slider", role:"Doctor", modelNote:true, model:"pupil",
        instruction:"Slide from dark to bright and watch what Sofia's pupil does.",
        sliderLabel:"How bright is the room?", ends:["Dark","Very bright"],
        stops:[
          {upTo:33, text:"Dim light: the pupil opens wide to let more light in."},
          {upTo:66, text:"Ordinary light: a medium-sized pupil."},
          {upTo:100, text:"Bright light: the pupil gets small, so less light gets in."}
        ],
        doneText:"The iris — the coloured part — has muscles that make the pupil bigger or smaller. Your brother was right!"},
      {type:"sort", role:"Nurse",
        instruction:"Your eyes have a built-in protection team. Match each helper to its job.",
        bins:[{id:"lids", label:"Eyelids"},{id:"lashes", label:"Eyelashes"},{id:"brows", label:"Eyebrows"},{id:"tears", label:"Tears"}],
        items:[
          {label:"Blink shut when something flies at you", bin:"lids", why:"Eyelids close fast to block things heading for your eye."},
          {label:"Catch dust before it gets in", bin:"lashes", why:"Eyelashes catch dust and dirt."},
          {label:"Shade your eyes from bright light", bin:"brows", why:"Eyebrows help shade your eyes."},
          {label:"Wash away dust and germs", bin:"tears", why:"Tears rinse away dust and germs."}
        ],
        doneText:"Lids, lashes, brows and tears — a great team!"},
      {type:"decision", role:"Doctor",
        question:"Sofia is choosing sunglasses for the beach. Which pair is best?",
        options:[
          {text:"The pair labelled “100% UV protection”", note:"Yes! Look for 100% UV protection (or UV400)."},
          {text:"The darkest pair", note:"Darker doesn't always mean safer. Check the label for 100% UV protection."},
          {text:"Any toy pair", note:"Toy sunglasses may not block UV. Look for 100% UV protection or UV400."}
        ]}
    ],
    drawing:{art:"🖍️🕶️", caption:"“My pupils are tiny in the sunshine!”",
      fact:"Sofia drew her eyes in the dark and in the sun. She can explain that the iris makes the pupil bigger or smaller."},
    fact:{title:"Pupil fact", text:"Your pupils get bigger in dim light and smaller in bright light. The coloured iris around them has muscles that do the work."},
    more:"Eye doctors shine a small light to check that pupils shrink the way they should. Eyelids, eyelashes, eyebrows and tears all help protect your eyes, and sunglasses labelled 100% UV protection help in bright sun.",
    followup:{title:"Sofia waves in her new sunglasses!", text:"“I check the UV label on all the sunglasses now. Even my dad's!”"},
    sources:[
      {url:"https://kidshealth.org/en/kids/eyes.html", supports:"The pupil lets light in; the iris has muscles that change its size; small in bright light, big in dim light; tears wash away germs and dust."},
      {url:"https://medlineplus.gov/ency/article/003434.htm", supports:"During an eye exam, a light is shone to check that the pupils narrow."},
      {url:"https://www.nei.nih.gov/eye-health-information/healthy-vision/nei-for-kids/your-eyes-natural-defenses", supports:"Eyelids, eyelashes, eyebrows and tears protect the eyes."},
      {url:"https://www.aao.org/eye-health/glasses-contacts/sunglasses-3", supports:"Choose 100% UV protection or UV400; darker lenses aren't necessarily safer."}
    ],
    simplified:["The pupil model changes smoothly as you slide; real pupils react within moments."],
    fiction:"Sofia and her brother are made up."
  },
{
    id:"omar-stitches", specialty:"derm",
    name:"Omar", age:9, complaint:"“I slipped by the pool and bumped my chin. It's bleeding and the cut is kind of open.”",
    look:{skin:"#c98e5f", shade:"#b97d50", hair:"#1f140e", hairStyle:"short", shirt:"#5fb8e0", shorts:"#e85f41", shoes:"#4a6fa5"}, after:"chinBandage",
    goal:"Practise clean hands and gloves, learn when cuts need stitches, and follow a supervised stitching visit.",
    ending:"Omar's chin is stitched and covered. He'll come back when Dr. Ada says, to have the stitches checked.",
    flow:[
      {type:"examine", role:"Nurse",
        instruction:"Find Omar's hurt spot.",
        tool:"🔍", toolName:"the magnifying glass", found:"Yeah… that's where I bumped it.",
        hotspots:[
          {x:50,y:21,label:"chin", correct:true, say:"Omar's chin — a short cut whose edges gape apart a little. The bleeding has already slowed down."},
          {x:24,y:29,label:"shoulder", correct:false, say:"That's his shoulder. Not hurt."},
          {x:42,y:73,label:"knee", correct:false, say:"That's his knee — no scrapes there today."}
        ]},
      {type:"decision", role:"Nurse",
        question:"You're about to help clean Omar's cut. What do you do first?",
        options:[
          {text:"Clean your hands, then put on gloves", note:"Exactly. Health workers clean their hands and wear gloves to keep germs away from wounds — and clean their hands again after taking gloves off."},
          {text:"Start straight away — it's only a small cut", note:"Even small cuts deserve clean hands. Germs from hands can get into a wound."},
          {text:"Blow on it to dry it", note:"Breath has germs in it! Clean hands and gloves come first."}
        ]},
      {type:"decision", role:"Doctor",
        question:"Omar's cut is on his face and its edges gape open. How should it be closed?",
        options:[
          {text:"With stitches, to hold the edges together while it heals", note:"Good choice. Cuts that gape, are deep, or are on the face often need stitches."},
          {text:"With skin glue", note:"Skin glue works well for shallow cuts on flat areas. Omar's gaping cut will hold together better with stitches."},
          {text:"Just leave it open", note:"A gaping cut heals better when its edges are held together."}
        ]},
      {type:"procedure", role:"Doctor", supervisor:"Dr. Ada", simNote:true, title:"Stitches (practice simulation)",
        instruction:"Dr. Ada does the stitching. You're her helper: hand her the right thing at each step.",
        draw:"cutStages",
        stages:[
          {say:"First we gently clean the cut, so no germs get trapped inside.", correct:"rinse",
            tools:[{id:"rinse", icon:"💧", label:"Rinse water"},{id:"thread", icon:"🪡", label:"Stitches"},{id:"cover", icon:"🩹", label:"Bandage"}],
            done:"All clean.",
            wrong:{thread:"Not yet — we clean it first.", cover:"Covering comes last. Clean it first!"}},
          {say:"Now we make the skin numb, so the stitches won't hurt. Omar might feel a tiny pinch, then just a tug.", correct:"numb",
            tools:[{id:"numb", icon:"🧴", label:"Numbing medicine"},{id:"icecream", icon:"🍦", label:"Ice cream"},{id:"thread", icon:"🪡", label:"Stitches"}],
            done:"The skin is numb. Omar says it feels “weird and fuzzy.”",
            wrong:{icecream:"Ha! Ice cream is for after. First, numbing medicine.", thread:"Numbing comes first, so it doesn't hurt."}},
          {say:"Time to close the cut. Pass me the stitching tools.", correct:"thread",
            tools:[{id:"thread", icon:"🪡", label:"Stitching tools"},{id:"scissors", icon:"✂️", label:"Scissors"},{id:"tape", icon:"🎀", label:"Ribbon"}],
            done:"Dr. Ada places four small stitches. The edges now sit neatly together.",
            wrong:{scissors:"Scissors are for snipping thread — not yet!", tape:"A ribbon is lovely, but it won't hold a cut closed."}},
          {say:"Last job: protect it while it heals.", correct:"cover",
            tools:[{id:"cover", icon:"🩹", label:"Clean covering"},{id:"hat", icon:"🧢", label:"Baseball cap"}],
            done:"Covered and protected.",
            wrong:{hat:"Stylish, but it won't cover his chin!"}}
        ],
        doneLine:"Beautiful teamwork. Omar was so brave.",
        doneText:"Stitches on the face often come out sooner than stitches on places that bend, like knees, and some stitches melt away on their own. Dr. Ada will tell Omar when to come back."}
    ],
    drawing:{art:"🖍️🪡", caption:"“I counted four stitches — it only felt like a tug!”",
      fact:"Omar drew Dr. Ada and himself giving a thumbs-up. He can explain that numbing medicine comes first, and that stitches hold the edges of a cut together while it heals."},
    fact:{title:"Stitches fact", text:"Stitches hold the edges of a cut together so it can heal neatly. Numbing medicine comes first, so most kids feel only a tug."},
    more:"Not every cut needs stitches. Depending on how deep a cut is and where it is, doctors may use stitches, skin glue, or sticky strips. How long stitches stay in depends on the cut and where it is — face stitches often come out sooner than stitches near joints — and some stitches dissolve on their own.",
    followup:{title:"Omar shows you his chin!", text:"“The stitches came out today and it didn't hurt at all. It's healing really well!”"},
    sources:[
      {url:"https://kidshealth.org/en/kids/stitches.html", supports:"Which cuts need stitches; numbing first so it hurts very little, perhaps a tug; some stitches dissolve."},
      {url:"https://kidshealth.org/en/parents/stitches.html", supports:"Stitches, skin glue and adhesive strips; glue for shallow cuts on flat areas."},
      {url:"https://medlineplus.gov/ency/imagepages/19630.htm", supports:"Stitch removal timing varies by body area: face sooner; hands, elbows and knees later."},
      {url:"https://www.cdc.gov/clean-hands/hcp/clinical-safety/index.html", supports:"Gloves for contact with wounds; clean hands after removing gloves."}
    ],
    simplified:["Stitching is shown as handing over tools; real stitches are done only by trained clinicians.","The close-up of the chin is a drawing."],
    fiction:"Omar, his pool slip, and the number of stitches are made up."
  },
{
    id:"lucy-sun", specialty:"derm",
    name:"Lucy", age:8, complaint:"“My shoulders are red and they sting! We were at the beach all day.”",
    look:{skin:"#f3d2b8", shade:"#e8bfa0", hair:"#c9772e", hairStyle:"long", shirt:"#ffd166", shorts:"#5fb8e0"}, after:"sunHat",
    goal:"Learn what causes sunburn, how melanin helps, how to soothe a mild burn, and how to cover every spot with sunscreen.",
    ending:"Lucy's shoulders are cooled and soothed, and she has a sun-safe plan for next time.",
    flow:[
      {type:"examine", role:"Nurse",
        instruction:"Find where Lucy's skin got sunburned.",
        tool:"🔍", toolName:"the magnifying glass", found:"Ow, ow — yes, there!",
        hotspots:[
          {x:76,y:29,label:"shoulders", correct:true, say:"Her shoulders are pink-red and warm — but there are no blisters. That's a mild sunburn."},
          {x:50,y:46,label:"tummy", correct:false, say:"Her tummy was under her T-shirt, so it's fine."},
          {x:42,y:73,label:"knee", correct:false, say:"Her knees look fine."}
        ]},
      {type:"decision", role:"Nurse",
        question:"How can you help Lucy's sunburned shoulders feel better?",
        options:[
          {text:"Cool (not icy) cloths, aloe or moisturizer, and extra water to drink", note:"Perfect. Cool compresses, aloe or moisturizer, and plenty of fluids help sunburned skin."},
          {text:"Rub on petroleum jelly", note:"Doctors advise against petroleum products on sunburn. Aloe or a moisturizer is a better choice."},
          {text:"Pop any blisters", note:"Never pop sunburn blisters! And if a sunburn does blister, a grown-up should call the doctor."}
        ]},
      {type:"decision", role:"Doctor",
        question:"Lucy asks why her skin burned but her cousin's didn't. What do you tell her?",
        options:[
          {text:"Skin has a pigment called melanin that gives it color and some protection — but anyone can get sunburned, so everyone needs sun protection", note:"Exactly right. Darker skin has more melanin and may take longer to burn, but it can still burn."},
          {text:"Kids with darker skin can't get sunburned", note:"Not true — everyone can get sunburned, even kids with darker skin."},
          {text:"Sunscreen is only for grown-ups", note:"Kids need sun protection too!"}
        ]},
      {type:"coverage", role:"Nurse", drawing:"patient", zoneSize:13, title:"Sunscreen practice",
        instruction:"Practise for next time: help Lucy put sunscreen on every spot the sun can reach — including the sneaky spots people forget.",
        zones:[
          {x:50,y:9, label:"nose and face", say:"Nose and face — they catch lots of sun."},
          {x:32,y:15, label:"ears", say:"Ears! One of the most-missed spots."},
          {x:50,y:23, label:"back of the neck", say:"The back of the neck — another sneaky spot."},
          {x:76,y:29, label:"shoulders", say:"Shoulders, where Lucy burned."},
          {x:24,y:42, label:"arms", say:"Arms, down to the hands."},
          {x:58,y:72, label:"legs", say:"Legs."},
          {x:42,y:86, label:"tops of the feet", say:"Tops of the feet — easy to forget at the beach!"}
        ],
        doneText:"Real sun tips: use broad-spectrum sunscreen SPF 30 or higher, put it on about 15–30 minutes before going out, and add more about every 2 hours and after swimming or sweating. Hats, shade and sunglasses help too."}
    ],
    drawing:{art:"🖍️🧴", caption:"“I'm the Sunscreen Captain now!”",
      fact:"Lucy drew herself under a big beach umbrella. She can explain that melanin gives skin its color and some protection, but anyone can get sunburned."},
    fact:{title:"Sun fact", text:"Sunburn happens when the sun's ultraviolet (UV) rays are more than your skin's melanin can block. Everyone can burn — even kids with darker skin."},
    more:"Cool baths or cool cloths, aloe or moisturizer, and extra water help sunburned skin feel better. A grown-up should call a doctor if a sunburn blisters, hurts a lot, covers a big area, or comes with fever or chills.",
    followup:{title:"Lucy waves from under her new sun hat!", text:"“We went to the beach again and I didn't burn at all — I even reminded my dad about his ears!”"},
    sources:[
      {url:"https://kidshealth.org/en/parents/sun-safety.html", supports:"Sunburn happens when UV exposure exceeds melanin's protection; everyone can burn; darker skin takes longer."},
      {url:"https://kidshealth.org/en/parents/sunburn-sheet.html", supports:"Cool baths or compresses, aloe or moisturizer, fluids; avoid petroleum products; don't pop blisters; when to call the doctor."},
      {url:"https://kidshealth.org/en/parents/sunscreen.html", supports:"Broad-spectrum SPF 30 or higher for kids; reapply about every 2 hours and after swimming or sweating."},
      {url:"https://www.cdc.gov/skin-cancer/sun-safety/index.html", supports:"Apply before going out; hats, shade, sunglasses; often-missed spots include ears, back of the neck and tops of the feet."}
    ],
    simplified:["Tapping a spot stands in for spreading sunscreen.","The back of the neck is marked on a front-view drawing."],
    fiction:"Lucy, her beach day and her cousin are made up."
  },
{
    id:"finn-reflex", specialty:"neuro",
    name:"Finn", age:8, complaint:"“At my checkup the doctor tapped my knee and my leg kicked all by itself! How?”",
    look:{skin:"#f3d1b5", shade:"#e6bd9c", hair:"#e0b25a", hairStyle:"short", shirt:"#9bd6c9", shorts:"#4a6fa5", shoes:"#e85f41"},
    goal:"Test reflexes, follow the message from the tap to the spinal cord and back, and tell reflexes apart from choices.",
    ending:"Finn's reflexes are working just as they should — his nerves are carrying messages well.",
    flow:[
      {type:"examine", role:"Doctor",
        instruction:"Find the right spot to tap with the reflex hammer.",
        tool:"🔨", toolName:"the reflex hammer", found:"Whoa! My leg kicked!",
        hotspots:[
          {x:42,y:72,label:"just below the kneecap", correct:true, say:"A gentle tap just below the kneecap, and Finn's leg kicks out by itself. That's the knee-jerk reflex."},
          {x:50,y:46,label:"tummy", correct:false, say:"That's his tummy. The knee-jerk reflex is tested at the knee."},
          {x:50,y:8,label:"head", correct:false, say:"No hammers on heads! Try his knee."}
        ]},
      {type:"journey", role:"Nurse", loop:false, modelNote:true,
        instruction:"This model shows the shortcut a reflex message takes. Tap through the path.",
        closingMessage:"The message takes a shortcut through the spinal cord, so the kick happens without you having to think about it.",
        nodes:[
          {key:"tap", n:"1", label:"Tap", say:"The tap stretches the big muscle at the front of the thigh."},
          {key:"nerveIn", n:"2", label:"Nerve message", say:"A nerve sends a message: “This muscle just got stretched!”"},
          {key:"spine", n:"3", label:"Spinal cord", say:"The message reaches the spinal cord — your body's message highway."},
          {key:"nerveOut", n:"4", label:"Message back", say:"The spinal cord very quickly sends a message straight back to the muscle."},
          {key:"kick", n:"5", label:"Kick!", say:"The thigh muscle tightens, and the leg kicks out."}
        ]},
      {type:"stimulus", role:"Doctor", chart:"reflexChart", title:"Reflex check",
        instruction:"Doctors check reflexes in more than one place. Try each tap and watch the chart.",
        stimuli:[
          {id:"knee", label:"Tap below the kneecap", response:"🦵 Kick!", result:"The knee-jerk reflex — a quick, automatic kick."},
          {id:"elbow", label:"Tap at the elbow", response:"💪 Twitch!", result:"Reflexes can be checked at the elbows too — a small, automatic twitch."},
          {id:"ankle", label:"Tap at the ankle", response:"🦶 Twitch!", result:"Ankles have reflexes too — a quick, automatic movement of the foot."}
        ],
        doneText:"All three reflexes answered. That tells Dr. Ada that Finn's nerves are carrying messages well."},
      {type:"sort", role:"Nurse",
        instruction:"Some movements are reflexes, and some are choices. Sort each one.",
        bins:[{id:"reflex", label:"Reflex (automatic)"},{id:"choice", label:"Choice (you decide)"}],
        items:[
          {label:"Your leg kicking after a knee tap", bin:"reflex", why:"That's the knee-jerk reflex — it happens by itself."},
          {label:"Pulling your hand away from something hot", bin:"reflex", why:"Your hand moves before the “hot!” message even reaches your brain."},
          {label:"Kicking a football at the goal", bin:"choice", why:"You decide to kick. The thinking part of your brain sends that message."},
          {label:"Putting your hand up in class", bin:"choice", why:"That's a choice you make on purpose."}
        ],
        doneText:"Reflexes are fast and automatic. Choices are planned by your brain."}
    ],
    drawing:{art:"🖍️🦵", caption:"“My leg did a kick without asking me!”",
      fact:"Finn drew his leg kicking with a zig-zag message going to his spine and back. He can explain that a reflex message takes a shortcut through the spinal cord."},
    fact:{title:"Reflex fact", text:"A reflex is something your body does automatically, without you having to think. The message takes a shortcut through your spinal cord."},
    more:"Your brain and spinal cord are connected to the rest of your body by nerves, which carry messages back and forth. Doctors check reflexes at the knees, elbows, wrists and ankles to make sure the nervous system is working properly.",
    followup:{title:"Finn tested his whole family!", text:"“I showed everyone where to tap. Grandpa's knee kicked the highest!”"},
    sources:[
      {url:"https://kidshealth.org/en/kids/reflexes.html", supports:"Reflexes are automatic; the knee tap stretches the thigh muscle, a message goes to the spinal cord and straight back; hand pulls away from heat before the message reaches the brain; doctors check reflexes at knees, elbows, wrists and ankles to see if nerves carry messages well."},
      {url:"https://kidshealth.org/en/kids/brain.html", supports:"The brain is the control center; the spinal cord is a message highway; the cerebrum controls the muscles you choose to move."}
    ],
    simplified:["The reflex path is shown as five stops.","The reflex chart only shows whether a reflex answered, not how strong it was."],
    fiction:"Finn and his family are made up."
  },
