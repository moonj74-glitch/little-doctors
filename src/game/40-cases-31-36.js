  }, {
    id:"mateo-dehydration", specialty:"kidney",
    name:"Mateo", age:9, complaint:"“I played football all afternoon in the heat. Now I'm dizzy, my head hurts and I'm really thirsty.”",
    look:{skin:"#c68a5c", shade:"#b47a4e", hair:"#1b120c", hairStyle:"curly", shirt:"#e85f41", shorts:"#2e4f7a", shoes:"#ffd166"}, after:"waterBottle",
    goal:"Spot the signs of dehydration, read a pee colour clue, and help Mateo top up his water safely.",
    ending:"Mateo is resting in the shade and taking small sips. Dr. Ada says to keep sipping and take it easy today.",
    flow:[
      {type:"decision", role:"Nurse",
        question:"Mateo is hot, thirsty and dizzy after playing in the heat. What do you do first?",
        options:[
          {text:"Help him sit somewhere cool and shady, and bring him water", note:"Great first step. Cooling down and resting help his body recover."},
          {text:"Tell him to run one more lap to “shake it off”", note:"More running in the heat makes him lose even more water. Rest comes first."},
          {text:"Give him a fizzy drink to gulp down fast", note:"Water is best, and small sips work better than gulping."}
        ]},
      {type:"examine", role:"Nurse",
        instruction:"Look for clues that Mateo's body is low on water.",
        found:"My mouth feels like sandpaper.",
        hotspots:[
          {x:50,y:17,label:"lips and mouth", correct:true, say:"His lips and mouth are dry. That's a clue his body needs more water."},
          {x:42,y:72,label:"knee", correct:false, say:"His knees are fine. Look for dryness around his mouth."},
          {x:76,y:36,label:"arm", correct:false, say:"His arm looks fine. Try his mouth."}
        ]},
      {type:"lab", role:"Doctor", title:"Pee colour check",
        instruction:"Mateo gives a pee sample. Compare it with the colour chart.",
        prep:[
          {icon:"🥤", label:"Sample cup", say:"Mateo pees into a clean cup."}
        ],
        result:{draw:"urineCup", args:{shade:0, wide:true, label:"Mateo’s sample"}},
        ask:"Which colour on the chart matches Mateo's sample?",
        options:[
          {label:"Dark", draw:"urineCup", args:{shade:0}, correct:true, say:"Dark — another clue that Mateo's body is low on water."},
          {label:"Dark yellow", draw:"urineCup", args:{shade:1}, correct:false, say:"Close! Mateo's sample is even darker than that."},
          {label:"Light yellow", draw:"urineCup", args:{shade:2}, correct:false, say:"Look again — Mateo's sample is much darker."},
          {label:"Pale yellow", draw:"urineCup", args:{shade:3}, correct:false, say:"Pale yellow is what we're aiming for. Mateo's is much darker."}
        ],
        helpText:"Hold the colours side by side and find the darkest one.",
        doneText:"Thirst, a dry mouth, dark pee, peeing less, feeling dizzy or tired — and sometimes a headache — are all clues of dehydration."},
      {type:"decision", role:"Doctor",
        question:"How should Mateo drink to top up his water?",
        options:[
          {text:"Small sips, often, while he rests", note:"Yes. Small, frequent sips are easiest for the body to take in."},
          {text:"Gulp a whole big bottle in one go", note:"Small, frequent sips are easier for the body to handle than lots at once."},
          {text:"Wait until he feels really thirsty again", note:"Thirst is an early clue — it's best to sip before you get really thirsty."}
        ]},
      {type:"sort", role:"Nurse",
        instruction:"Help Mateo's team stay topped up. Sort each one.",
        bins:[{id:"lose", label:"Makes you lose water"},{id:"keep", label:"Helps keep water topped up"}],
        items:[
          {label:"Lots of sweating on a hot day", bin:"lose", why:"Sweat is mostly water."},
          {label:"Vomiting or diarrhoea", bin:"lose", why:"Being sick and runny poo can make the body lose lots of water."},
          {label:"Having a fever", bin:"lose", why:"A fever can make you lose extra water too."},
          {label:"Bringing a water bottle and drinking often", bin:"keep", why:"Regular drinks keep water topped up."},
          {label:"Taking breaks in the shade", bin:"keep", why:"Shade breaks help you cool down and sweat less."}
        ],
        doneText:"If Mateo started feeling worse instead of better, a grown-up would get medical help."}
    ],
    drawing:{art:"🖍️🌳", caption:"“Shade breaks for the whole team!”",
      fact:"Mateo drew his team sitting under a big tree with water bottles. He can explain that dark pee, thirst and dizziness are clues of dehydration."},
    fact:{title:"Water fact", text:"Dehydration means your body doesn't have as much water as it needs. Thirst is the first clue — and pee colour is another."},
    more:"You can lose lots of water through sweating, being sick, diarrhoea or a fever. Clues include thirst, a dry mouth, dark pee, peeing less, and feeling dizzy or tired. Rest somewhere cool and take small, frequent sips. When kids are sick with vomiting or diarrhoea, a doctor may suggest a special drink called an oral rehydration solution.",
    followup:{title:"Mateo's team won!", text:"“We took shade breaks every quarter. Nobody got dizzy!”"},
    sources:[
      {url:"https://kidshealth.org/en/kids/dehydration.html", supports:"Thirst is the first sign; dry mouth and lips, peeing less, dark pee, feeling dizzy, lightheaded or tired; causes include sweating in heat, exercise, vomiting, diarrhoea and fever."},
      {url:"https://kidshealth.org/en/parents/dehydration.html", supports:"Small, frequent sips; oral rehydration solution; when to get medical help."},
      {url:"https://kidshealth.org/en/kids/pee.html", supports:"Dark pee means your body needs more water."}
    ],
    simplified:["The sample is compared with a four-colour chart.","Headache is listed as a possible clue; kids may feel different combinations of signs."],
    fiction:"Mateo and his football team are made up."
  }, {
    id:"olu-allergy", specialty:"immune",
    name:"Olu", age:10, complaint:"“Every spring my eyes itch and I sneeze ALL day!”",
    look:{skin:"#5c3a26", shade:"#4d3020", hair:"#1b120c", hairStyle:"short", shirt:"#ffd166", shorts:"#2e4f7a", shoes:"#7ed3a1"},
    goal:"Recognise hay fever, run a skin prick test, and make a plan for pollen season.",
    ending:"Olu has a plan for pollen season. Allergies don't go away overnight, but his plan can help him feel more comfortable.",
    flow:[
      {type:"examine", role:"Nurse",
        instruction:"Look for clues about why Olu feels so sniffly.",
        found:"Aaaa-CHOO!",
        hotspots:[
          {x:50,y:14,label:"eyes and nose", correct:true, say:"Itchy, watery eyes and a runny, sneezy nose — classic signs of hay fever."},
          {x:24,y:36,label:"elbow", correct:false, say:"His elbow is fine. Look at his face."},
          {x:42,y:82,label:"ankle", correct:false, say:"His ankle is fine. Try his eyes and nose."}
        ]},
      {type:"decision", role:"Doctor",
        question:"Olu asks: “Why do I sneeze every spring?” How do you explain hay fever?",
        options:[
          {text:"Your immune system overreacts to pollen, which is usually harmless. That causes the sneezing and itching", note:"Exactly. An allergy is the immune system treating something harmless as if it were a germ."},
          {text:"You catch a new cold every spring", note:"Colds come from viruses. Spring sneezing every year is more likely an allergy to pollen."},
          {text:"Your nose is just weak", note:"It isn't weakness — it's the immune system overreacting."}
        ]},
      {type:"lab", role:"Doctor", title:"Skin prick test",
        instruction:"An allergy doctor (an allergist) can do a skin prick test. Help Dr. Ada run one on Olu's forearm.",
        prep:[
          {icon:"🖊️", label:"Mark the spots", say:"Dr. Ada marks little labels on Olu's forearm."},
          {icon:"💧", label:"Tiny drops", say:"A tiny drop of each possible allergen goes next to a label."},
          {icon:"📍", label:"Quick prick", say:"Each spot gets a quick, light prick, so a tiny bit goes just under the skin. It feels like a little scratch."},
          {icon:"⏩", label:"Skip the wait", say:"In real life you wait about 15–20 minutes. In the game we skip ahead!"}
        ],
        result:{draw:"skinPrick", args:{spots:[{label:"grass pollen", bump:9},{label:"tree pollen", bump:7},{label:"cat", bump:0},{label:"dust mites", bump:0}]}},
        ask:"Which spots have a raised bump?",
        options:[
          {label:"Grass pollen and tree pollen", correct:true, say:"Bumps like mosquito bites at the pollen spots MAY mean Olu is allergic to pollen. Dr. Ada puts this together with his spring sneezing to decide."},
          {label:"Cat and dust mites", correct:false, say:"Look again — those spots are flat."},
          {label:"No bumps at all", correct:false, say:"Look again — two spots have red bumps."}
        ],
        helpText:"Look for the spots with a red, raised circle.",
        doneText:"A bump alone doesn't prove an allergy. Doctors look at the test and the person's symptoms together."},
      {type:"sort", role:"Nurse",
        instruction:"Help Olu plan for high-pollen days. Sort each idea.",
        bins:[{id:"help", label:"Helps on high-pollen days"},{id:"no", label:"Lets more pollen in"}],
        items:[
          {label:"Keeping windows closed on high-pollen days", bin:"help", why:"Closed windows keep more pollen outside."},
          {label:"Washing up after playing outside", bin:"help", why:"Washing rinses pollen off skin and hair."},
          {label:"Medicines that his doctor suggests", bin:"help", why:"A doctor can suggest allergy medicines that help."},
          {label:"Leaving the windows wide open on a high-pollen day", bin:"no", why:"Open windows let pollen blow inside."},
          {label:"Going to bed without washing after playing in the grass", bin:"no", why:"Pollen on hair and skin ends up on the pillow."}
        ],
        doneText:"Small habits like these can add up to fewer sneezes."}
    ],
    drawing:{art:"🖍️🌼", caption:"“Pollen, you can't get me now!”",
      fact:"Olu drew himself waving at the flowers through a closed window. He can explain that hay fever is the immune system overreacting to pollen."},
    fact:{title:"Allergy fact", text:"An allergy happens when the immune system overreacts to something that is usually harmless, like pollen."},
    more:"Hay fever can cause sneezing, a runny or stuffy nose, and itchy, watery eyes. In a skin prick test, a bump like a mosquito bite after about 15–20 minutes may mean an allergy — doctors look at the test together with symptoms. On high-pollen days, keep windows closed and wash up after playing outside.",
    followup:{title:"Olu's spring is going better!", text:"“Windows closed and a wash after football. Way fewer sneezes!”"},
    sources:[
      {url:"https://kidshealth.org/en/parents/seasonal-allergies.html", supports:"Allergies are an immune overreaction; hay fever symptoms; medicines a doctor may suggest."},
      {url:"https://kidshealth.org/en/parents/skin-test.html", supports:"Tiny drops and a light prick; a raised bump after about 15–20 minutes may mean an allergy; allergists do the test."},
      {url:"https://medlineplus.gov/lab-tests/allergy-skin-test/", supports:"Skin test results are considered together with symptoms."},
      {url:"https://kidshealth.org/en/parents/triggers-pollen.html", supports:"Keep windows closed on high-pollen days; wash after being outside."}
    ],
    simplified:["The forearm is a drawing; real tests often check more allergens.","The wait is skipped in the game."],
    fiction:"Olu and his test results are made up."
  }, {
    id:"tess-growing", specialty:"endo",
    name:"Tess", age:11, complaint:"“My body's starting to change, and my armpits get smelly after PE! Is that normal?”",
    look:{skin:"#ecc7a5", shade:"#ddb38f", hair:"#3b2a1e", hairStyle:"long", shirt:"#7ed3a1", shorts:"#5a4a8a", shoes:"#e85f41"},
    goal:"Learn what puberty is, why it happens, and how to build a fresh, everyday washing routine.",
    ending:"Tess has a fresh routine and knows her body is changing on its own timetable. She knows she can always ask questions.",
    flow:[
      {type:"decision", role:"Nurse",
        question:"Tess asks: “When does puberty start?” What do you tell her?",
        options:[
          {text:"Everyone has their own timing — usually somewhere between 8 and 13 for girls and 9 and 15 for boys", note:"That's right. There's a wide range, and every body has its own timing."},
          {text:"Everyone starts on their 12th birthday", note:"There's no set birthday. Puberty starts at different times for different people."},
          {text:"If you haven't started by 9, something is wrong", note:"Starting later is very common. Everyone has their own timing."}
        ]},
      {type:"sort", role:"Doctor",
        instruction:"Which changes can be part of puberty? Sort each one.",
        bins:[{id:"puberty", label:"Can be part of puberty"},{id:"other", label:"Not caused by puberty"}],
        items:[
          {label:"A growth spurt", bin:"puberty", why:"Many kids grow quickly during puberty."},
          {label:"Sweat glands getting busier", bin:"puberty", why:"Sweat glands get more active during puberty."},
          {label:"Stronger body odour", bin:"puberty", why:"Busier sweat glands can make body odour stronger."},
          {label:"Catching a cold", bin:"other", why:"Colds come from germs, not puberty."},
          {label:"A scraped knee", bin:"other", why:"That's from a fall!"}
        ],
        doneText:"Puberty starts when the pituitary gland — a pea-sized gland in your brain — sends out hormones that tell the body to begin changing."},
      {type:"coverage", role:"Nurse", drawing:"patient", zoneSize:13, title:"Fresh routine",
        instruction:"Help Tess plan her everyday wash. Tap each spot.",
        zones:[
          {x:50,y:12, label:"face", say:"Face — a gentle wash."},
          {x:32,y:27, label:"left armpit", say:"Armpits — sweat glands are busier now, so wash here every day."},
          {x:68,y:27, label:"right armpit", say:"Both armpits!"},
          {x:40,y:86, label:"feet", say:"Feet — and clean socks every day."}
        ],
        doneText:"Wash every day, wear clean clothes, and use deodorant if you need it."},
      {type:"decision", role:"Doctor",
        question:"Tess says: “I'm suddenly taller than all my friends. Is something wrong with me?”",
        options:[
          {text:"Nothing's wrong — bodies change at different times. You can ask a doctor or a trusted grown-up any question, any time", note:"Kind and true. Growth spurts happen at different times for everyone."},
          {text:"You'd better stop growing", note:"Nobody can stop a growth spurt — and there's no need. It's normal."},
          {text:"Don't talk about it", note:"Questions are always OK. Talking to a trusted grown-up helps."}
        ]}
    ],
    drawing:{art:"🖍️🧴", caption:"“Fresh after PE!”",
      fact:"Tess drew her new wash-bag with soap and deodorant. She can explain that puberty starts when the pituitary gland sends out hormones, and everyone has their own timing."},
    fact:{title:"Growing-up fact", text:"Puberty is when your body starts changing from a child's body to a grown-up's body. It usually starts somewhere between 8 and 13 for girls and 9 and 15 for boys."},
    more:"During puberty, the pituitary gland sends out hormones that tell the body to change. Many kids have a growth spurt, and sweat glands get busier, which can make body odour stronger. Washing every day, wearing clean clothes, and using deodorant if needed all help. Everyone's timing is different.",
    followup:{title:"Tess checks in!", text:"“My PE bag has a spare T-shirt now. And I asked my mum lots of questions!”"},
    sources:[
      {url:"https://kidshealth.org/en/kids/puberty.html", supports:"Puberty usually starts between 8 and 13 for girls and 9 and 15 for boys; the pituitary gland releases hormones; growth spurts; busier sweat glands and body odour; washing daily."},
      {url:"https://kidshealth.org/en/parents/deodorant.html", supports:"Wash daily, wear clean clothes, and use deodorant if needed."},
      {url:"https://kidshealth.org/en/kids/endocrine.html", supports:"The pituitary is a pea-sized gland in the brain."}
    ],
    simplified:["The game covers only a few changes of puberty; families and doctors can share more.","The washing routine is a simple example."],
    fiction:"Tess and her questions are made up."
  }, {
    id:"dev-exercise", specialty:"cardio",
    name:"Dev", age:12, complaint:"“I'm training for a fun run. My heart pounds when I run — is that okay?”",
    look:{skin:"#b07a52", shade:"#9c6a45", hair:"#1b120c", hairStyle:"short", shirt:"#7fc7e8", shorts:"#1f3b36", shoes:"#ffb347"}, after:"bib",
    goal:"Use a pulse oximeter, read a resting pulse and oxygen level, and see why the heart speeds up during exercise.",
    ending:"Dev's heart is healthy and ready for his fun run — and now he knows why it pounds when he runs.",
    flow:[
      {type:"examine", role:"Nurse",
        instruction:"Clip the pulse oximeter onto the right spot. It shines a light to measure pulse and oxygen.",
        tool:"📎", toolName:"the pulse oximeter clip", found:"It just glows. It doesn't hurt at all!",
        hotspots:[
          {x:24,y:51,label:"fingertip", correct:true, say:"On the fingertip. The clip shines light through Dev's finger — he can't feel a thing."},
          {x:50,y:36,label:"chest", correct:false, say:"The clip is made to go on a fingertip, not the chest."},
          {x:42,y:73,label:"knee", correct:false, say:"A knee is too big for the clip — try a fingertip."}
        ]},
      {type:"lab", role:"Nurse", title:"Read the oximeter",
        instruction:"Dev has been sitting quietly. Read the oximeter screen.",
        result:{draw:"oximeter", args:{spo2:98, pulse:84}},
        ask:"What does this reading mean?",
        options:[
          {label:"Oxygen 98% and pulse 84 are both in the healthy range", correct:true, say:"Right. Healthy oxygen is usually about 95–100%, and most resting kids' hearts beat about 70–100 times a minute."},
          {label:"Dev only has 2% of his blood left", correct:false, say:"Ha! No — 98% means his blood is carrying almost as much oxygen as it can."},
          {label:"84 is Dev's age in dog years", correct:false, say:"Good joke! 84 is his pulse: heartbeats per minute."}
        ]},
      {type:"slider", role:"Doctor", modelNote:true, model:"heartRate",
        instruction:"Slide from resting to running, and watch what Dev's heart and lungs do.",
        sliderLabel:"How active is Dev?", ends:["Resting","Running"],
        stops:[
          {upTo:33, text:"Resting: most kids' hearts beat about 70–100 times a minute, with slow, easy breaths."},
          {upTo:66, text:"Walking: the heart beats faster and breathing speeds up."},
          {upTo:100, text:"Running: the heart pounds and breathing is fast and deep, to bring the working muscles more oxygen."}
        ],
        doneText:"A pounding heart while running is normal — it's sending extra oxygen to Dev's muscles."},
      {type:"decision", role:"Doctor",
        question:"Dev asks how much exercise kids should get. What do you tell him?",
        options:[
          {text:"At least 60 minutes of activity every day, including some that makes you huff and puff", note:"That's the advice for kids and teens: at least 60 minutes a day."},
          {text:"Only on weekends", note:"Kids need activity every day — at least 60 minutes."},
          {text:"Exercise is only for grown-ups", note:"Kids need it too — it helps keep the heart, muscles and bones strong."}
        ]}
    ],
    drawing:{art:"🖍️🏃", caption:"“My heart is a super-fast oxygen delivery truck!”",
      fact:"Dev drew himself crossing the finish line. He can explain that exercise makes the heart beat faster to bring muscles more oxygen."},
    fact:{title:"Exercise fact", text:"When you exercise, your heart beats faster and you breathe faster to get more oxygen to your working muscles. Kids need at least 60 minutes of activity a day."},
    more:"A pulse oximeter is a clip that shines light through your fingertip. It measures your pulse and how much oxygen your blood is carrying — usually about 95–100% — and it doesn't hurt.",
    followup:{title:"Dev shows you his fun-run medal!", text:"“I finished the whole run! My heart was pounding, but now I know that's my body delivering oxygen.”"},
    sources:[
      {url:"https://medlineplus.gov/lab-tests/pulse-oximetry/", supports:"A pulse oximeter clip shines light through the fingertip, measures oxygen and pulse, doesn't hurt; normal is about 95–100%."},
      {url:"https://kidshealth.org/en/kids/heart.html", supports:"Resting kids' heart rate about 70–100 beats a minute."},
      {url:"https://medlineplus.gov/ency/article/003399.htm", supports:"Normal resting pulse ranges by age."},
      {url:"https://www.nhlbi.nih.gov/health/heart/heart-beats", supports:"During exercise the heart rate speeds up to get more oxygen to muscles."},
      {url:"https://www.cdc.gov/physical-activity-basics/guidelines/children.html", supports:"Children 6–17 need at least 60 minutes of activity a day."}
    ],
    simplified:["The heart-and-lungs animation shows speeds roughly, not exact heart rates."],
    fiction:"Dev, his fun run and his oximeter numbers are made up (the numbers are typical examples)."
  }, {
    id:"milo-arm", specialty:"ortho",
    name:"Milo", age:7, complaint:"“I fell off my bike and my arm really hurts!”",
    look:{skin:"#f3c9a0", shade:"#e9b88c", hair:"#6b4226", hairStyle:"short", shirt:"#ffb347"}, after:"cast",
    goal:"Recognise signs of a broken forearm, meet the radius and ulna, and see how an X-ray and a cast help a bone heal.",
    ending:"Milo's arm is safe in a cast, and he's heading home to heal.",
    flow:[
      {type:"examine", role:"Nurse",
        instruction:"First, find where Milo says it hurts.",
        tool:"🖐️", toolName:"your gentle hand", found:"Ouch — yep, that's the spot!",
        hotspots:[
          {x:32,y:14,label:"ear", correct:false, say:"That's Milo's ear — his ears feel fine today."},
          {x:50,y:36,label:"chest", correct:false, say:"That's his chest. His chest feels okay."},
          {x:24,y:46,label:"forearm", correct:true, say:"Found it — Milo's forearm, between the wrist and elbow. It's swollen and he can't move it without crying. His fingers still wiggle, feel normal and look a healthy colour — good signs."}
        ]},
      {type:"decision", role:"Nurse",
        question:"Milo keeps trying to move the arm to “prove it's fine,” wincing every time. As the nurse, what helps most?",
        options:[
          {text:"Ask him to keep the arm as still as possible until it's checked", note:"Good instinct — moving a possibly broken bone around can make the pain, and the injury, worse."},
          {text:"Support the arm gently and ask him about his bike to take his mind off it", good:true, note:"Nice approach — a little distraction while you support the arm keeps him calm without forcing him to just sit still and worry."},
          {text:"Tell him it's probably nothing to worry about", note:"Kindly meant, but brushing past how much it hurts doesn't help him feel safer — explaining what happens next usually works better."}
        ]},
      {type:"decision", role:"Doctor",
        question:"An X-ray will show whether the bone is broken. How do you prepare Milo for it?",
        options:[
          {text:"Explain it's a quick, painless picture — like a special camera for bones", note:"Great — X-rays are quick and painless. Knowing that is often the biggest part of easing a kid's nerves."},
          {text:"Show him what an X-ray picture looks like before taking his", good:true, note:"Smart move — seeing an example first makes the real one feel less unknown."},
          {text:"Just tell him to hold still, no explanation", note:"It'll work, but it skips a chance to make the whole visit feel less mysterious."}
        ]},
      {type:"procedure", role:"Radiographer", supervisor:"Radiographer Jun", simNote:true, title:"Take the X-ray",
        instruction:"Radiographer Jun takes the X-ray pictures. Help get Milo ready, one step at a time.",
        draw:"xrayRoom",
        stages:[
          {say:"First, let's protect the parts of Milo we're not photographing.", correct:"shield",
            tools:[{id:"shield", icon:"🦺", label:"Lead shield"},{id:"cast", icon:"🩹", label:"Cast"},{id:"cookie", icon:"🍪", label:"Cookie"}],
            done:"The shield goes on. Radiographers use shields to protect the rest of the body.",
            wrong:{cast:"The cast comes later — first we need the picture!", cookie:"Ha! Maybe after. First, the shield."}},
          {say:"Now rest Milo's arm gently on the X-ray plate.", correct:"rest",
            tools:[{id:"rest", icon:"🤲", label:"Rest arm on plate"},{id:"wave", icon:"👋", label:"Wave the arm"},{id:"bend", icon:"💪", label:"Bend it hard"}],
            done:"Gently does it. The arm lies flat and still.",
            wrong:{wave:"Moving a hurt arm makes it hurt more — and blurs the picture.", bend:"Ouch! A hurt arm should stay still."}},
          {say:"Ask Milo to hold very still for just a moment… then take the picture.", correct:"snap",
            tools:[{id:"snap", icon:"📸", label:"Take the picture"},{id:"dance", icon:"💃", label:"Dance party"}],
            done:"Click! Done. Milo didn't feel a thing.",
            wrong:{dance:"Later! Moving makes a blurry X-ray."}}
        ],
        doneLine:"Great teamwork. The doctor can look at the picture now."},
      {type:"compare", role:"Doctor",
        instruction:"Here's Milo's X-ray next to a healthy arm. Tap where the bone looks different.",
        images:{left:{label:"Healthy arm", draw:"armXray", args:{broken:false}}, right:{label:"Milo's arm", draw:"armXray", args:{broken:true}}},
        zones:[
          {x:70,y:20,label:"upper part of the bone", correct:false, say:"That part of the bone looks smooth and solid — try looking along the middle."},
          {x:70,y:50,label:"middle of the bone", correct:true, say:"There it is — a break straight across the radius, one of the two forearm bones. That's called a fracture."},
          {x:70,y:80,label:"lower part of the bone", correct:false, say:"That part looks fine too — the trouble is closer to the middle."}
        ],
        action:{label:"🩹 Help put on the cast", message:"A cast holds the broken pieces still and snug while new bone grows across the break. Kids' bones heal fast: new hard bone usually forms in about 3 to 6 weeks, and then the doctor decides when the cast can come off."}}
    ],
    drawing:{art:"🖍️🦴", caption:"“My cast has SIX signatures already!”",
      fact:"Milo drew his cast covered in his friends' signatures. He can now explain that his forearm has two bones — the radius and ulna — and that the cast keeps them still while new bone grows."},
    fact:{title:"Bone fact", text:"Bones are alive! When a bone breaks, the body builds new bone across the break. Kids' bones usually heal faster than grown-ups' bones."},
    more:"Healing happens in stages: first a clot forms at the break, then a soft bridge called a callus forms, and finally hard bone replaces it. The bone keeps reshaping and getting stronger for a few months after the cast comes off.",
    followup:{title:"Milo waves his cast at you!", text:"“Look, it's covered in signatures! The doctor says it can come off in a few weeks. Thanks for explaining everything — I wasn't scared of the X-ray at all!”"},
    sources:[
      {url:"https://kidshealth.org/en/parents/xray-forearm.html", supports:"The radius and ulna are the two forearm bones."},
      {url:"https://kidshealth.org/en/parents/xrays.html", supports:"X-rays are quick and painless; patients hold still; shields protect other body parts."},
      {url:"https://kidshealth.org/en/parents/broken-arm.html", supports:"Signs of a broken arm and cast treatment."},
      {url:"https://kidshealth.org/en/parents/fractures-heal.html", supports:"Healing stages (clot, callus, bone); new hard bone forms in about 3–6 weeks and then the cast usually can come off; kids heal faster; reshaping takes months."},
      {url:"https://kidshealth.org/en/parents/casts.html", supports:"Warning signs with a cast: fingers that swell, change colour, hurt, or feel numb or tingly."},
      {url:"https://kidshealth.org/en/kids/bones.html", supports:"Bones are living tissue."}
    ],
    simplified:["The X-ray pictures are drawings, not real X-rays.","The cast is put on with one button; real casts are put on by trained staff.","How long a cast stays on depends on the break and the child's age, so the game doesn't give a fixed time."],
    fiction:"Milo, his bike fall, the signatures on his cast and the exact break are made up."
  }, {
    id:"ruby-breath", specialty:"resp",
    name:"Ruby", age:8, complaint:"“When I run, I can feel my chest go up and down really fast. How does breathing actually work?”",
    look:{skin:"#d9a27a", shade:"#c68f68", hair:"#7a3b1d", hairStyle:"curly", shirt:"#ffb347", shorts:"#2e4f7a", shoes:"#7ed3a1"},
    goal:"Listen to healthy lungs, see how the diaphragm moves air in and out, and follow air all the way to the air sacs.",
    ending:"Ruby's lungs sound clear and healthy — and now she knows how every breath gets in and out.",
    flow:[
      {type:"examine", role:"Nurse",
        instruction:"Use the stethoscope to listen to Ruby breathing.",
        tool:"🩺", toolName:"the stethoscope", found:"In… and out… in… and out.",
        hotspots:[
          {x:50,y:31,label:"chest", correct:true, say:"A soft, clear whoosh as air flows in and out of both lungs. Healthy breathing!"},
          {x:50,y:46,label:"tummy", correct:false, say:"You can hear tummy gurgles there, but the lungs are higher up, in the chest."},
          {x:42,y:72,label:"knee", correct:false, say:"Knees don't breathe! Try her chest."}
        ]},
      {type:"slider", role:"Doctor", modelNote:true, model:"breathing",
        instruction:"Move the slider to make the model breathe out and in. Watch the diaphragm under the lungs.",
        sliderLabel:"Breathe out or in", ends:["Breathe out","Breathe in"],
        stops:[
          {upTo:33, text:"Breathing out: the diaphragm moves back up, and air flows out of the lungs."},
          {upTo:66, text:"Halfway: the diaphragm is moving and the lungs are changing size."},
          {upTo:100, text:"Breathing in: the diaphragm moves down, the lungs get bigger, and air rushes in."}
        ],
        doneText:"The diaphragm is a big muscle under your lungs. Down to breathe in, up to breathe out — all day and all night, without you even thinking about it."},
      {type:"journey", role:"Nurse", loop:false, modelNote:true,
        instruction:"This model follows one breath of air into Ruby's lungs. Tap through the path.",
        closingMessage:"In the air sacs, oxygen passes into the blood, and carbon dioxide passes out so you can breathe it away.",
        nodes:[
          {key:"nose", n:"1", label:"Nose & mouth", say:"Air comes in through the nose or mouth."},
          {key:"trachea", n:"2", label:"Windpipe", say:"Down the windpipe, also called the trachea."},
          {key:"bronchi", n:"3", label:"Bronchi", say:"The windpipe splits into two tubes called bronchi — one for each lung."},
          {key:"bronchioles", n:"4", label:"Bronchioles", say:"The tubes branch into smaller and smaller tubes called bronchioles, like the branches of a tree."},
          {key:"alveoli", n:"5", label:"Air sacs", say:"At the very ends are tiny air sacs called alveoli."}
        ]},
      {type:"decision", role:"Doctor",
        question:"Ruby asks: “Why do I breathe so fast when I run?” What do you tell her?",
        options:[
          {text:"Running muscles need extra oxygen, so your lungs and brain work together to bring in more air, faster", note:"Exactly. Your brain speeds up your breathing automatically when your body needs more oxygen."},
          {text:"Your lungs are getting tired", note:"Lungs don't get tired like that. Your body just needs more oxygen while you run."},
          {text:"Running makes the air thinner", note:"The air is the same. It's your busy muscles that need more oxygen."}
        ]}
    ],
    drawing:{art:"🖍️🫁", caption:"“My lungs are like two upside-down trees!”",
      fact:"Ruby drew her lungs with branches and tiny air sacs. She can explain that the diaphragm moves down to breathe in and up to breathe out."},
    fact:{title:"Lung fact", text:"Your windpipe branches into smaller and smaller tubes that end in tiny air sacs called alveoli. That's where oxygen moves into your blood."},
    more:"The diaphragm is a big muscle under your lungs. When it moves down, your lungs get bigger and air rushes in; when it moves up, air flows out. When you run, bike or swim, your lungs and brain work together to bring in more air, faster.",
    followup:{title:"Ruby finished her race!", text:"“I could feel my diaphragm working the whole way. I even told my coach about alveoli!”"},
    sources:[
      {url:"https://kidshealth.org/en/kids/lungs.html", supports:"The diaphragm moves down to breathe in and up to breathe out; windpipe, bronchi, bronchioles and alveoli; oxygen and carbon dioxide swap in the air sacs; during exercise lungs and brain bring in more air faster."},
      {url:"https://kidshealth.org/en/kids/work-it-out.html", supports:"During aerobic exercise you breathe faster to take in more air."}
    ],
    simplified:["The breathing model shows the diaphragm and lungs as simple shapes.","The air path shows five stops; real lungs have millions of air sacs."],
    fiction:"Ruby and her race are made up."
  }, {
    id:"amara-brush", specialty:"dental",
    name:"Amara", age:7, complaint:"“My dentist says I miss some spots when I brush. Which ones?”",
    look:{skin:"#6b4a35", shade:"#5a3d2b", hair:"#1b120c", hairStyle:"puffs", shirt:"#ff8fab", shorts:"#2e4f7a", shoes:"#ffd166"},
    goal:"Practise brushing every surface, learn the layers of a tooth, and make a daily tooth-care plan.",
    ending:"Amara's a brushing pro now — outsides, insides, chewing surfaces and tongue, twice a day.",
    flow:[
      {type:"coverage", role:"Nurse", drawing:"teeth", zoneSize:14, title:"Brushing practice",
        instruction:"Help Amara brush every part of her mouth. Tap or rub each glowing spot.",
        zones:[
          {x:50,y:13, label:"top front teeth", say:"Top front teeth: brush the outsides and the insides."},
          {x:85,y:40, label:"top back teeth", say:"Top back teeth: scrub the chewing surfaces too."},
          {x:15,y:61, label:"bottom back teeth", say:"Bottom back teeth: outsides, insides and chewing surfaces."},
          {x:50,y:88, label:"bottom front teeth", say:"Bottom front teeth: don't forget the insides, behind them."},
          {x:50,y:52, label:"tongue", say:"And a gentle brush of the tongue, too."}
        ],
        doneText:"Every surface brushed — outsides, insides, chewing surfaces and tongue!"},
      {type:"sort", role:"Doctor", art:"toothParts",
        instruction:"Amara wants to know what's inside a tooth. Match each description to the right part.",
        bins:[{id:"enamel", label:"Enamel"},{id:"dentin", label:"Dentin"},{id:"pulp", label:"Pulp"},{id:"root", label:"Root"}],
        items:[
          {label:"The hardest stuff in your whole body", bin:"enamel", why:"Enamel is the hard, shiny outside layer of a tooth."},
          {label:"The layer just under the enamel", bin:"dentin", why:"Dentin is under the enamel. It's hard too, but not as hard."},
          {label:"Has nerves and blood vessels", bin:"pulp", why:"The pulp, in the middle, has nerves and blood vessels."},
          {label:"Holds the tooth in the jawbone", bin:"root", why:"The root sits in the jawbone, under the gum."}
        ],
        doneText:"Enamel on the outside, dentin underneath, pulp in the middle, and the root holding it all in place."},
      {type:"decision", role:"Nurse",
        question:"How often and how long should Amara brush?",
        options:[
          {text:"Twice a day for 2 minutes, with fluoride toothpaste", note:"Perfect. Fluoride helps make enamel stronger."},
          {text:"Once a week, really hard", note:"Teeth need brushing twice a day, every day."},
          {text:"Only when her teeth feel dirty", note:"Plaque builds up even when you can't feel it. Brush twice a day."}
        ]},
      {type:"decision", role:"Doctor",
        question:"Amara asks: “Do I need to floss too?”",
        options:[
          {text:"Yes — floss once a day. It cleans between your teeth, where a toothbrush can't reach", note:"Right. Floss cleans the spots a brush can't reach."},
          {text:"No, brushing reaches everywhere", note:"A toothbrush can't reach between teeth. That's floss's job."},
          {text:"Only on your birthday", note:"Ha! Once a day is the goal."}
        ]}
    ],
    drawing:{art:"🖍️🪥", caption:"“Insides, outsides, chewing sides!”",
      fact:"Amara drew her toothbrush reaching every tooth. She can explain that enamel is the hardest stuff in the body, and why she brushes twice a day."},
    fact:{title:"Tooth fact", text:"Enamel, the outside layer of your teeth, is the hardest stuff in your whole body."},
    more:"Brush twice a day for 2 minutes with fluoride toothpaste: outsides, insides, chewing surfaces, and a gentle brush of the tongue. Floss once a day to clean between teeth. Regular dentist checkups help keep teeth healthy.",
    followup:{title:"Amara's checkup went great!", text:"“The dentist said I didn't miss a single spot!”"},
    sources:[
      {url:"https://kidshealth.org/en/kids/teeth.html", supports:"Enamel is the hardest tissue in the body; dentin under the enamel; pulp with nerves and blood vessels; the root in the jawbone."},
      {url:"https://kidshealth.org/en/kids/teeth-care.html", supports:"Brush twice a day for 2 minutes with fluoride toothpaste; outsides, insides, chewing surfaces and tongue; floss daily; dentist checkups."},
      {url:"https://www.nidcr.nih.gov/health-info/fluoride", supports:"Fluoride helps strengthen tooth enamel."}
    ],
    simplified:["The mouth drawing shows fewer teeth than a real mouth.","Tapping a spot stands for brushing it."],
    fiction:"Amara and her brushing are made up."
  }];
  var CASE = {}; CASES.forEach(function(c){ CASE[c.id] = c; });

