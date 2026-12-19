  }, {
    id:"maisie-teeth", specialty:"dental",
    name:"Maisie", age:7, complaint:"“My wobbly tooth fell out! When will the new one come in?”",
    look:{skin:"#f6d5c0", shade:"#ebc1a8", hair:"#e0b25a", hairStyle:"long", shirt:"#9bd6c9", shorts:"#ff8fab", shoes:"#4a6fa5"},
    goal:"Look at Maisie's gap, explore the baby-teeth to adult-teeth timeline, and learn what to do if an adult tooth is knocked out.",
    ending:"Maisie's gap is healthy, and her new adult tooth will grow in. She knows exactly what to do if an adult tooth ever gets knocked out.",
    flow:[
      {type:"examine", role:"Nurse",
        instruction:"Have a look at Maisie's gap.",
        found:"Look! A gap!",
        hotspots:[
          {x:50,y:17,label:"mouth", correct:true, say:"A healthy gap where her baby tooth was. An adult tooth will grow in there."},
          {x:33,y:14,label:"ear", correct:false, say:"That's her ear. The gap is in her mouth!"},
          {x:50,y:46,label:"tummy", correct:false, say:"Her tummy is fine. Try her mouth."}
        ]},
      {type:"slider", role:"Doctor", modelNote:true, model:"teethAge",
        instruction:"Slide through the years and watch baby teeth make way for adult teeth.",
        sliderLabel:"How old?", ends:["Age 4","Age 13"],
        stops:[
          {upTo:22, text:"Around age 4 to 6: a full set of 20 baby teeth. Around 5 or 6, the first ones start to wobble."},
          {upTo:55, text:"Around age 6 to 9: front baby teeth fall out and adult teeth grow in."},
          {upTo:88, text:"Around age 9 to 12: more baby teeth fall out, including back ones."},
          {upTo:100, text:"By about 12 or 13, most baby teeth are gone."}
        ],
        doneText:"Adults usually have 32 teeth, counting wisdom teeth. Every mouth has its own timing."},
      {type:"sort", role:"Nurse",
        instruction:"Baby teeth or adult teeth? Sort each fact.",
        bins:[{id:"baby", label:"Baby teeth"},{id:"adult", label:"Adult teeth"}],
        items:[
          {label:"There are 20 of them", bin:"baby", why:"Kids have 20 baby teeth."},
          {label:"Usually 32, counting wisdom teeth", bin:"adult", why:"Most adults have 32 teeth."},
          {label:"Start falling out around age 5 or 6", bin:"baby", why:"That's when the first wobbly teeth usually appear."},
          {label:"They're meant to last the rest of your life", bin:"adult", why:"Adult teeth don't get replaced — so look after them!"}
        ],
        doneText:"Look after both kinds — brushing twice a day keeps every tooth strong."},
      {type:"decision", role:"Doctor",
        question:"Maisie's big brother had an ADULT tooth knocked out playing hockey. What should a grown-up do?",
        options:[
          {text:"Pick it up by the top (the crown), keep it in milk, and get to a dentist right away", note:"Exactly. Speed matters. A dentist may be able to put an adult tooth back."},
          {text:"Pick it up by the root and wrap it in a tissue", note:"Hold it by the crown, not the root, and keep it in milk, not a tissue."},
          {text:"Put it under the pillow for the tooth fairy", note:"Ha! Not an adult tooth. Keep it in milk and get to a dentist right away."}
        ]}
    ],
    drawing:{art:"🖍️🧚", caption:"“The tooth fairy left me a note!”",
      fact:"Maisie drew her gappy smile. She can explain that baby teeth start falling out around age 5 or 6, and what to do if an adult tooth gets knocked out."},
    fact:{title:"Teeth fact", text:"Kids have 20 baby teeth. They usually start falling out around age 5 or 6, and most are gone by about 12 or 13."},
    more:"Most adults have 32 teeth, counting wisdom teeth. If an adult tooth is knocked out, a grown-up holds it by the crown, keeps it in milk, and gets to a dentist right away. Knocked-out baby teeth aren't put back in. Mouthguards help protect teeth during sports.",
    followup:{title:"Maisie's new tooth is coming in!", text:"“I can feel it poking through! And my brother wears a mouthguard now.”"},
    sources:[
      {url:"https://kidshealth.org/en/kids/teeth.html", supports:"20 baby teeth; they start falling out around 5–6; most are gone by about 12–13; about 32 adult teeth including wisdom teeth."},
      {url:"https://kidshealth.org/en/parents/tooth-sheet.html", supports:"Knocked-out adult tooth: hold by the crown, keep in milk, see a dentist right away; baby teeth are not put back."},
      {url:"https://kidshealth.org/en/teens/sport-safety.html", supports:"Mouthguards protect teeth during sports."}
    ],
    simplified:["The timeline shows 10 teeth to stand for the whole mouth.","Ages are approximate; every child has their own timing."],
    fiction:"Maisie and her brother are made up."
  }, {
    id:"ben-strep", specialty:"ent",
    name:"Ben", age:10, complaint:"“My throat really hurts when I swallow, and I feel hot.”",
    look:{skin:"#f3c9a0", shade:"#e9b88c", hair:"#e0a43c", hairStyle:"curly", shirt:"#c9b6f2", shorts:"#4a6fa5"},
    goal:"Learn why a sore throat needs a test before anyone can say it's strep, read a rapid antigen test for strep, and learn why following the whole prescription matters.",
    ending:"Ben is heading home with medicine from Dr. Ada. He'll keep taking it for the full course she prescribed, and he should feel better soon.",
    flow:[
      {type:"examine", role:"Nurse",
        instruction:"Find where Ben's sore spot is.",
        tool:"🔦", toolName:"the little flashlight", found:"Aaah — yep, right there.",
        hotspots:[
          {x:50,y:22,label:"throat and neck", correct:true, say:"His throat hurts, and the glands in his neck are a bit swollen. The thermometer shows a fever. He doesn't have a cough or a runny nose."},
          {x:32,y:14,label:"ear", correct:false, say:"That's his ear. It feels okay."},
          {x:50,y:46,label:"tummy", correct:false, say:"That's his tummy. No trouble there."}
        ]},
      {type:"decision", role:"Doctor",
        question:"Ben's tonsils are red and swollen with white patches. Can you tell if it's strep just by looking?",
        options:[
          {text:"No — we need a throat swab test, because most sore throats are caused by viruses", note:"Exactly. A health care provider has to do a test to diagnose strep throat."},
          {text:"Yes — white patches always mean strep", note:"Not always. Only a test can show whether strep germs are there."},
          {text:"Give him strep medicine first, then test later", note:"Testing comes first, so Ben only gets the medicine that will actually help."}
        ]},
      {type:"lab", role:"Lab scientist", title:"Rapid antigen test for strep",
        instruction:"Help Lab scientist Bea run a rapid antigen test — a quick test that looks for tiny bits of strep germs on a throat swab.",
        prep:[
          {icon:"🧤", label:"Clean hands & gloves", say:"Clean hands and gloves first."},
          {icon:"🧪", label:"Quick throat swab", say:"A soft swab gently touches the back of Ben's throat — just a quick tickle."},
          {icon:"⏩", label:"Skip the wait", say:"In real life the rapid test takes about 15 minutes. In the game we skip ahead!"}
        ],
        result:{draw:"strepTest", args:{positive:true}},
        ask:"Here's Ben's test. Which picture matches it?",
        options:[
          {label:"1 line (C only)", draw:"strepTest", args:{positive:false}, correct:false, say:"Look again — Ben's test has a second line at T."},
          {label:"2 lines (C and T)", draw:"strepTest", args:{positive:true}, correct:true, say:"Two lines! The C line shows the test worked, and the T line means the test found strep germs (group A strep bacteria)."}
        ],
        helpText:"Count the lines on Ben's test, then find the picture with the same number.",
        doneText:"Ben’s rapid antigen test is positive. Dr. Ada prescribes antibiotics for the strep bacteria. If this test had been negative, she would arrange a throat culture to check again."},
      {type:"decision", role:"Nurse",
        question:"Two days later Ben feels better and wants to stop his medicine. What do you tell him?",
        options:[
          {text:"Keep taking it for the full course Dr. Ada prescribed, even after you feel better, unless she changes the instructions", note:"Yes! Following the full course Dr. Ada prescribed helps make sure the strep germs are really gone."},
          {text:"Stop now — you feel fine", note:"Feeling better doesn't mean all the germs are gone. Keep following Dr. Ada's instructions for the full course."},
          {text:"Share the leftovers with a friend who has a cough", note:"Never share medicine. It's only for the person it was prescribed for — and Ben keeps following his own prescription."}
        ]}
    ],
    drawing:{art:"🖍️🧪", caption:"“I saw the two lines myself!”",
      fact:"Ben drew his test with its two lines. He can explain that a throat swab test checks for strep germs, and that most sore throats are caused by viruses."},
    fact:{title:"Throat fact", text:"Most sore throats are caused by viruses. Only a test can show if it's strep. Antibiotics fight strep bacteria. They do not work on viruses."},
    more:"Tonsils sit at the back of your throat and help catch germs coming in through your mouth and nose. They're part of the lymphatic system, which is part of your immune system. Appropriate antibiotics reduce the chance of spreading strep. Ben stays home until he has no fever and his care team says enough time has passed after starting treatment. He keeps taking his medicine for the full course Dr. Ada prescribed.",
    followup:{title:"Ben gives you a big wave!", text:"“I took my medicine for the whole course, just like Dr. Ada said. My throat feels totally normal now!”"},
    sources:[
      {url:"https://kidshealth.org/en/kids/strep.html", supports:"Strep throat is caused by group A strep bacteria; sore throat, fever, swollen glands, red tonsils with white patches."},
      {url:"https://kidshealth.org/en/parents/strep-throat.html", supports:"Most sore throats are viral; strep is treated with antibiotics; take the full course."},
      {url:"https://www.cdc.gov/group-a-strep/testing/index.html", supports:"Antibiotics shorten illness and help stop strep spreading to others; stay home until the fever is gone and enough time has passed after starting antibiotics — ask the healthcare provider how long."},
      {url:"https://www.cdc.gov/group-a-strep/hcp/clinical-guidance/strep-throat.html", supports:"Rapid antigen detection tests for strep; in children 3 and older with symptoms, a negative rapid test should be followed by a throat culture."},
      {url:"https://www.cdc.gov/antibiotic-use/about/index.html", supports:"Antibiotics do not work on viruses; take antibiotics exactly as prescribed; don't stop early unless your doctor says so; don't share antibiotics or take someone else's."},
      {url:"https://medlineplus.gov/lab-tests/strep-a-test/", supports:"A test is needed to diagnose strep throat; throat swab."},
      {url:"https://kidshealth.org/en/parents/test-rapid-strep.html", supports:"Rapid strep test results in about 15 minutes."},
      {url:"https://kidshealth.org/en/kids/tonsillitis.html", supports:"Tonsils help fight germs from the mouth and nose."}
    ],
    simplified:["The test strip is a drawing of a typical rapid antigen test; real tests look different by brand.","The 15-minute wait is skipped in the game.","For grown-ups: CDC advises that when a child aged 3 or older with sore-throat symptoms has a negative rapid antigen test, it is followed by a throat culture. Ben's test was positive, so in the story no culture was needed."],
    fiction:"Ben, his symptoms (a sore throat and fever, with no cough or runny nose) and his test result are made up."
  }, {
    id:"jada-pinkeye", specialty:"optic",
    name:"Jada", age:9, complaint:"“My eye is pink and itchy, and this morning my eyelashes were stuck together!”",
    look:{skin:"#6b4a35", shade:"#5a3d2b", hair:"#1b120c", hairStyle:"puffs", shirt:"#9bd6c9", shorts:"#c9b6f2", shoes:"#ffd166"},
    goal:"Recognise pinkeye, learn the difference between germ and allergy pinkeye, and practise ways to stop germs spreading.",
    ending:"Jada's heading home with a plan: wash hands often, use her own towel, and cool cloths for comfort. Dr. Ada will decide whether she needs drops.",
    flow:[
      {type:"examine", role:"Nurse",
        instruction:"Use the penlight to look at Jada's sore eye.",
        tool:"🔦", toolName:"the penlight", found:"It's so itchy!",
        hotspots:[
          {x:50,y:12,label:"eyes", correct:true, say:"One eye is pink and watery, with some crust along the lashes. The other eye looks clear."},
          {x:24,y:50,label:"hand", correct:false, say:"That's her hand — though clean hands will matter a lot today!"},
          {x:50,y:46,label:"tummy", correct:false, say:"Her tummy is fine."}
        ]},
      {type:"decision", role:"Nurse",
        question:"You've just looked at Jada's eye. What do you do next?",
        options:[
          {text:"Wash your hands, and give Jada her own tissues and towel", note:"Perfect. Germ pinkeye spreads easily, so handwashing and not sharing towels really help."},
          {text:"Dry your hands on the clinic's shared towel", note:"Shared towels can spread germ pinkeye. Use a clean paper towel or her own."},
          {text:"Rub your own eye if it starts to itch", note:"Touching and rubbing eyes can spread germs. Wash your hands instead."}
        ]},
      {type:"compare", role:"Doctor", title:"Look closely",
        instruction:"Compare a healthy eye with Jada's sore eye. Tap the part that shows the problem.",
        images:{left:{label:"Healthy eye", draw:"eyeRed", args:{pink:false}}, right:{label:"Jada's eye", draw:"eyeRed", args:{pink:true}}},
        zones:[
          {x:24,y:48,label:"white of the eye", correct:true, say:"The conjunctiva — the thin, clear layer over the white of the eye — is pink and swollen. That's pinkeye (conjunctivitis)."},
          {x:50,y:50,label:"pupil", correct:false, say:"The pupil looks normal. Look at the white part of the eye."}
        ]},
      {type:"decision", role:"Doctor",
        question:"Jada asks if she needs medicine. How do you explain pinkeye?",
        options:[
          {text:"Pinkeye can come from germs or from allergies. Germ pinkeye spreads easily; allergy pinkeye doesn't. If bacteria cause it, a doctor may give special eye drops", note:"Clear and accurate. The doctor decides whether drops will help."},
          {text:"All pinkeye needs antibiotic drops", note:"Antibiotics don't help pinkeye caused by viruses, and mild cases can clear up on their own."},
          {text:"Pinkeye happens because you didn't wash your face", note:"Pinkeye can come from germs or allergies — it isn't anyone's fault."}
        ]},
      {type:"sort", role:"Nurse",
        instruction:"Help Jada's family stop pinkeye spreading. Sort each habit.",
        bins:[{id:"stop", label:"Stops germs spreading"},{id:"spread", label:"Spreads germs"}],
        items:[
          {label:"Washing hands often", bin:"stop", why:"Handwashing is one of the best ways to stop germs."},
          {label:"Using your own towel and pillowcase", bin:"stop", why:"Not sharing towels or pillowcases keeps germs from passing on."},
          {label:"Not touching or rubbing your eyes", bin:"stop", why:"Hands off eyes helps stop germs spreading."},
          {label:"Sharing a towel with your sister", bin:"spread", why:"Shared towels can carry pinkeye germs."},
          {label:"Rubbing an itchy eye, then touching a doorknob", bin:"spread", why:"That can carry germs to the next person who touches the doorknob."}
        ],
        doneText:"Cool or warm cloths can help Jada's eye feel better while it heals."}
    ],
    drawing:{art:"🖍️👁️", caption:"“My towel has my name on it now!”",
      fact:"Jada drew herself washing her hands. She can explain that germ pinkeye spreads easily, and how to stop it."},
    fact:{title:"Pinkeye fact", text:"Pinkeye is when the conjunctiva — the thin, clear layer over the white of the eye — gets red and swollen. It can come from germs or allergies."},
    more:"Germ pinkeye spreads easily, so wash hands often, don't rub your eyes, and don't share towels or pillowcases. Allergy pinkeye doesn't spread. Cool or warm cloths can help it feel better, and a doctor decides whether medicine drops are needed.",
    followup:{title:"Jada's eyes are bright and clear!", text:"“Both eyes are back to normal — and nobody else in my class caught it!”"},
    sources:[
      {url:"https://kidshealth.org/en/parents/conjunctivitis.html", supports:"Pinkeye symptoms; causes (viruses, bacteria, allergies); germ pinkeye is contagious, allergy pinkeye is not."},
      {url:"https://medlineplus.gov/ency/article/002326.htm", supports:"The conjunctiva is a thin, clear membrane over the white of the eye and inside the eyelids."},
      {url:"https://www.cdc.gov/conjunctivitis/prevention/index.html", supports:"Wash hands, don't touch or rub eyes, don't share towels or pillowcases."},
      {url:"https://www.cdc.gov/conjunctivitis/treatment/index.html", supports:"Antibiotic drops may be prescribed for bacterial pinkeye; antibiotics don't help viral pinkeye; compresses ease symptoms."},
      {url:"https://kidshealth.org/en/parents/pinkeye-sheet.html", supports:"Cool or warm compresses for comfort."}
    ],
    simplified:["The eye pictures are drawings."],
    fiction:"Jada and her symptoms are made up."
  }, {
    id:"priya-knee", specialty:"derm",
    name:"Priya", age:6, complaint:"“I scraped my knee on the playground and it's bleeding a little.”",
    look:{skin:"#c98e5f", shade:"#b97d50", hair:"#2a1a12", hairStyle:"long", shirt:"#f6a6c1"}, after:"kneeBandage",
    goal:"Explore the three layers of skin, and learn simple care for a scrape.",
    ending:"Priya's knee is clean and covered, and she's off to play (gently).",
    flow:[
      {type:"examine", role:"Nurse",
        instruction:"Find the spot Priya told you about.",
        tool:"🔍", toolName:"the magnifying glass", found:"That's the one. Be gentle, okay?",
        hotspots:[
          {x:50,y:12,label:"face", correct:false, say:"That's Priya's face — no scrapes up there."},
          {x:42,y:73,label:"knee", correct:true, say:"There it is — Priya's knee. It's a scrape, not a deep cut, which is good news."},
          {x:76,y:29,label:"shoulder", correct:false, say:"That's her shoulder. It's just fine."}
        ]},
      {type:"decision", role:"Nurse",
        question:"Priya flinches every time the water gets close to her knee. What helps?",
        options:[
          {text:"Tell her exactly what you're about to do, right before you do it", note:"Good — no surprises usually means less flinching. First you wash your own hands, then rinse the scrape with clean water."},
          {text:"Let her hold the bandage and help pick where it goes", good:true, note:"Clever — giving her a job turns this into something she's doing with you, not something happening to her."},
          {text:"Just rinse it quickly before she notices", note:"It might be quicker, but a surprise rinse usually backfires with more flinching, not less."}
        ]},
      {type:"decision", role:"Doctor",
        question:"Cleaning a scrape can sting for a few seconds. How much do you tell Priya?",
        options:[
          {text:"Say it might sting for a few seconds, then feel better", note:"Honest and reassuring — she knows what to expect, and that it ends."},
          {text:"Explain that tiny nerve endings in her skin send the sting message to her brain", good:true, note:"A nice extra — turning the sting into a body-science fact can make it feel less scary."},
          {text:"Don't mention it at all", note:"Meant kindly, but an unexpected sting is often scarier than an expected one."}
        ]},
      {type:"journey", role:"Doctor", loop:false,
        instruction:"This model shows Priya how her skin works and heals. Tap through its layers.",
        closingMessage:"New skin cells are made at the bottom of the top layer and slowly move up. Under the scab, the scrape fills in — most small scrapes heal in about a week.",
        nodes:[
          {key:"epi", n:"1", label:"Epidermis", say:"The top layer, where Priya's scrape happened. It's thin and protects everything underneath."},
          {key:"derm", n:"2", label:"Dermis", say:"The middle layer has nerve endings, tiny blood vessels, sweat glands and hair roots. That's why a scrape stings a little and bleeds a little."},
          {key:"fat", n:"3", label:"Fat layer", say:"The bottom layer is mostly fat. It cushions you and helps keep you warm."}
        ]}
    ],
    drawing:{art:"🖍️🩹", caption:"“My bandage has sparkles now!”",
      fact:"Priya drew her sparkly bandage. She can now explain that skin has three layers, and that new skin cells grow from below to heal a scrape."},
    fact:{title:"Skin fact", text:"Skin is your body's biggest organ! It has three layers: the epidermis on top, the dermis in the middle, and a layer of fat underneath."},
    more:"Caring for a scrape: wash your hands, rinse the scrape with clean water, wash around it gently with mild soap, and cover it with a bandage. Don't pick the scab — it protects the new skin growing underneath.",
    followup:{title:"Priya shows off her knee!", text:"“Look, no more bandage — it healed! Thanks for not rushing the icky rinsing part.”"},
    sources:[
      {url:"https://kidshealth.org/en/kids/skin.html", supports:"Skin is the biggest organ; three layers; the dermis holds nerve endings, blood vessels, sweat glands and hair follicles; new cells form at the bottom of the epidermis and move up."},
      {url:"https://kidshealth.org/en/parents/cuts-sheet.html", supports:"Wash hands, rinse with water, gentle soap around the wound, cover with a bandage."},
      {url:"https://www.healthychildren.org/English/tips-tools/symptom-checker/Pages/symptomviewer.aspx?symptom=Scrape", supports:"Small scrapes usually heal in under a week."}
    ],
    simplified:["The skin model shows three layers as three stops; real skin layers are mixed with blood vessels, nerves and glands."],
    fiction:"Priya and her playground fall are made up."
  }, {
    id:"rosa-concussion", specialty:"neuro",
    name:"Rosa", age:11, complaint:"“I fell off my scooter and bumped my head. Now it aches and I feel a bit dizzy and foggy.”",
    look:{skin:"#c98e5f", shade:"#b57d52", hair:"#2a1a12", hairStyle:"long", shirt:"#ff8fab", shorts:"#2e4f7a", shoes:"#5fb8e0"}, after:"helmet",
    goal:"Check a head bump, learn what different parts of the brain do, and make a safe rest-and-return plan for a concussion.",
    ending:"Rosa's going home to rest, with her family watching over her. She'll go back to school and play step by step, when her doctor says it's OK.",
    flow:[
      {type:"examine", role:"Nurse",
        instruction:"Gently check where Rosa bumped her head.",
        found:"Ow… it's tender there.",
        hotspots:[
          {x:50,y:8,label:"forehead", correct:true, say:"There's a small bump on her forehead. Nurse Kofi asks some questions: Rosa remembers falling, but she says she feels foggy and has a headache."},
          {x:24,y:36,label:"elbow", correct:false, say:"Her elbow has a little scrape, but her head is the bigger worry today."},
          {x:42,y:82,label:"ankle", correct:false, say:"Her ankle is fine."}
        ]},
      {type:"decision", role:"Doctor",
        question:"Rosa asks: “What's a concussion?” How do you explain it?",
        options:[
          {text:"A brain injury from a bump, blow or jolt to the head or body. You don't have to be knocked out to have one", note:"Clear and true. Headache, dizziness and feeling foggy can all be signs."},
          {text:"It only counts if you get knocked out", note:"Most people with a concussion are NOT knocked out."},
          {text:"It's just a bump on the outside of your head", note:"A concussion affects how the brain works for a while, even if the bump outside is small."}
        ]},
      {type:"sort", role:"Doctor", art:"brainMap",
        instruction:"Rosa wants to know what her brain does. Match each job to the part of the brain in charge.",
        bins:[{id:"cerebrum", label:"Cerebrum"},{id:"cerebellum", label:"Cerebellum"},{id:"stem", label:"Brain stem"}],
        items:[
          {label:"Thinking and remembering", bin:"cerebrum", why:"The cerebrum is the biggest part — it handles thinking and memory."},
          {label:"Moving the muscles you choose to move", bin:"cerebrum", why:"The cerebrum also controls the muscles you move on purpose."},
          {label:"Balance and coordination", bin:"cerebellum", why:"The cerebellum, at the back, helps you balance and move smoothly."},
          {label:"Breathing and heartbeat", bin:"stem", why:"The brain stem handles automatic jobs like breathing and heartbeat."}
        ],
        doneText:"Your brain is protected by your skull and cushioned by a special fluid — but a hard bump or jolt can still shake it."},
      {type:"sort", role:"Nurse",
        instruction:"Help Rosa's family with her rest plan. Sort each idea.",
        bins:[{id:"now", label:"Good for the first day or two"},{id:"later", label:"Not yet — only when the doctor says OK"}],
        items:[
          {label:"Resting quietly", bin:"now", why:"Rest helps the brain heal."},
          {label:"Cutting back on screens", bin:"now", why:"Less screen time for the first day or two helps too."},
          {label:"Going back to the game the same day", bin:"later", why:"Never the same day. After a possible concussion, rest comes first."},
          {label:"Scooter tricks at the skate park", bin:"later", why:"That waits until her doctor says it's OK."}
        ],
        doneText:"After a day or two of rest, Rosa will go back to school and activities step by step. Sports come back only when her doctor says it's OK."},
      {type:"decision", role:"Doctor",
        question:"Rosa says: “I was wearing my helmet and I still got a concussion. Was it useless?”",
        options:[
          {text:"Helmets protect from serious head injuries, so keep wearing one. No helmet can stop every concussion", note:"That's right. Her helmet may have saved her from a much worse injury."},
          {text:"Yes, helmets don't do anything", note:"Not true. Helmets greatly lower the chance of a serious head injury."},
          {text:"A helmet means you can never get a concussion", note:"No helmet can prevent every concussion — but it does protect from serious injuries."}
        ]}
    ],
    drawing:{art:"🖍️🛴", caption:"“Helmet on, every single ride.”",
      fact:"Rosa drew herself on her scooter in a shiny new helmet. She can explain that a concussion needs rest first, then a step-by-step return."},
    fact:{title:"Brain fact", text:"Your brain has three main parts: the cerebrum for thinking and moving, the cerebellum for balance, and the brain stem for automatic jobs like breathing."},
    more:"A concussion is a brain injury caused by a bump, blow or jolt. You don't have to be knocked out to have one. After a concussion: no going back to play the same day, cut back on activities and screens for the first day or two, then return step by step. Sports start again only when a doctor says it's OK.",
    followup:{title:"Rosa is back on her scooter!", text:"“I took it slow, and the doctor said I'm OK now. New rule: helmet on, every ride!”"},
    sources:[
      {url:"https://kidshealth.org/en/kids/brain.html", supports:"Cerebrum (thinking, memory, voluntary muscles), cerebellum (balance, coordination), brain stem (breathing, heartbeat)."},
      {url:"https://kidshealth.org/en/teens/brain-nervous-system.html", supports:"The skull and cerebrospinal fluid protect and cushion the brain."},
      {url:"https://www.cdc.gov/heads-up/about/index.html", supports:"A concussion is caused by a bump, blow or jolt; signs include headache, dizziness and feeling foggy."},
      {url:"https://kidshealth.org/en/parents/concussions.html", supports:"You don't need to be knocked out to have a concussion."},
      {url:"https://kidshealth.org/en/teens/concussions.html", supports:"Cut back activity and screens for the first day or two; return gradually; sports only with a doctor's OK."},
      {url:"https://www.cdc.gov/heads-up/response/index.html", supports:"No return to play on the same day."},
      {url:"https://kidshealth.org/en/teens/helmets-concussion.html", supports:"Helmets lower the risk of serious head injury; no helmet can prevent every concussion."}
    ],
    simplified:["The brain map shows three main parts; the real brain has many more areas.","Each child's return plan is set by their own doctor."],
    fiction:"Rosa and her scooter fall are made up."
  }, {
    id:"raj-appendix", specialty:"gastro",
    name:"Raj", age:11, complaint:"“My tummy started hurting near my belly button this morning. Now it hurts low on the right, and I threw up.”",
    look:{skin:"#a86b45", shade:"#955d3a", hair:"#1b120c", hairStyle:"short", shirt:"#ffb347", shorts:"#2e4f7a", shoes:"#e85f41"}, after:"tummyPlasters",
    goal:"Recognise warning signs of appendicitis, see how an ultrasound helps, and follow a supervised operation and recovery.",
    ending:"Raj's appendix is out and he's resting with his family. He'll feel more like himself over the next few weeks.",
    flow:[
      {type:"examine", role:"Nurse",
        instruction:"Find where Raj's pain is now. (His right side is on your left as you face him.)",
        tool:"🖐️", toolName:"your gentle hand", found:"Ow — that's it. It really hurts there.",
        hotspots:[
          {x:41,y:48,label:"lower right side of the belly", correct:true, say:"Low on the right side of his belly — he winces when you press gently. He also has a slight fever and doesn't feel hungry."},
          {x:50,y:36,label:"chest", correct:false, say:"That's his chest. It doesn't hurt there."},
          {x:58,y:73,label:"knee", correct:false, say:"That's his knee. It feels fine."}
        ]},
      {type:"decision", role:"Nurse",
        question:"Raj's pain moved from his belly button to his lower right side, and he threw up. What do you do?",
        options:[
          {text:"Tell the doctor right away — that pattern needs checking quickly", note:"Right. Pain that moves to the lower right side, with throwing up or fever, is a reason to see a doctor straight away."},
          {text:"Give him a snack to settle his tummy", note:"Better to wait until the doctor has checked him."},
          {text:"Tell him to sleep it off", note:"Pain that moves to the lower right side needs a doctor's check, not a nap."}
        ]},
      {type:"compare", role:"Doctor", title:"Look with ultrasound",
        instruction:"An ultrasound uses sound waves and a little cool gel — it doesn't hurt. Compare a typical appendix with Raj's.",
        images:{left:{label:"Typical appendix", draw:"ultrasound", args:{swollen:false}}, right:{label:"Raj's scan", draw:"ultrasound", args:{swollen:true}}},
        zones:[
          {x:55,y:56,label:"the appendix", correct:true, say:"Raj's appendix looks swollen. Together with his pain, fever and blood and urine tests, Dr. Ada thinks it's appendicitis."},
          {x:28,y:36,label:"other parts of the belly", correct:false, say:"That's other belly stuff. Look for the tube-shaped appendix."}
        ]},
      {type:"procedure", role:"Surgeon", supervisor:"Dr. Ada", simNote:true, title:"Operation (practice simulation)",
        instruction:"Most kids with appendicitis have an operation to take the appendix out. You're on Dr. Ada's surgical team — hand her the right thing each time.",
        draw:"surgeryStages",
        stages:[
          {say:"Before an operation, the team scrubs their hands and puts on sterile gowns, gloves and masks.", correct:"scrub",
            tools:[{id:"scrub", icon:"🧼", label:"Scrub & gown up"},{id:"gloves", icon:"🧤", label:"Just grab gloves"},{id:"pizza", icon:"🍕", label:"Pizza break"}],
            done:"Scrubbed, gowned, gloved and masked.",
            wrong:{gloves:"Gloves don't replace a proper scrub — and we need gowns and masks too.", pizza:"Ha! Later. Clean hands first."}},
          {say:"The anesthesia team gives Raj special sleep medicine, so he's asleep and feels no pain.", correct:"sleep",
            tools:[{id:"sleep", icon:"😴", label:"Sleep medicine (anesthesia team)"},{id:"lullaby", icon:"🎵", label:"Sing a lullaby"},{id:"loud", icon:"📢", label:"Loud music"}],
            done:"Raj is safely asleep. The anesthesia team keeps a careful eye on him.",
            wrong:{lullaby:"Sweet, but he needs real anesthesia so he won't feel anything.", loud:"Definitely not!"}},
          {say:"I'll make a few tiny cuts — one at the belly button for the camera.", correct:"small",
            tools:[{id:"small", icon:"🔬", label:"Tiny cuts for the camera"},{id:"saw", icon:"🪚", label:"Big saw"},{id:"paper", icon:"✂️", label:"Paper scissors"}],
            done:"Three tiny openings.",
            wrong:{saw:"No saws needed! Just tiny, careful cuts.", paper:"Those are for paper, not people!"}},
          {say:"The camera shows the inside on a screen, so I can find the appendix.", correct:"camera",
            tools:[{id:"camera", icon:"📹", label:"Camera"},{id:"torch", icon:"🔦", label:"Just a flashlight"}],
            done:"There's the swollen appendix on the screen. Dr. Ada carefully removes it.",
            wrong:{torch:"The camera lets the whole team see on the screen."}},
          {say:"Last: close the tiny cuts and cover them.", correct:"cover",
            tools:[{id:"cover", icon:"🩹", label:"Small dressings"},{id:"cap", icon:"🧢", label:"A cap"}],
            done:"All closed and covered. The stitches will dissolve on their own.",
            wrong:{cap:"Nice cap, wrong place!"}}
        ],
        doneLine:"Wonderful teamwork. Raj is waking up in the recovery room.",
        doneText:"People live healthy lives without an appendix."},
      {type:"decision", role:"Nurse",
        question:"After the operation, Raj asks when he'll feel normal again. What do you tell him?",
        options:[
          {text:"It takes a few weeks to feel like yourself. Rest, and follow the surgeon's activity instructions", note:"Right. Most kids go home soon after a simple operation, and feel normal again in a few weeks."},
          {text:"You'll run a race tomorrow!", note:"Too soon! His body needs rest while it heals."},
          {text:"You'll never feel normal again", note:"Not true — kids recover well from this operation."}
        ]}
    ],
    drawing:{art:"🖍️🩺", caption:"“Three tiny plasters and zero appendix!”",
      fact:"Raj drew the camera screen from his operation. He can explain where the appendix is, and why pain that moves to the lower right side needs a doctor quickly."},
    fact:{title:"Appendix fact", text:"Your appendix is a small pouch attached to your large intestine, low on the right side of your belly. People live healthy lives without one."},
    more:"Appendicitis is an emergency. Doctors use a belly exam, blood and urine tests, and often an ultrasound. Most kids have an operation to remove the appendix, often through tiny cuts with a camera; some mild cases are treated with antibiotics alone. Most kids stay in hospital less than a day after a simple operation, and feel normal again in a few weeks.",
    followup:{title:"Raj gives you a thumbs-up from the hallway!", text:"“I'm back at school. My tummy feels great, and my scars are tiny!”"},
    sources:[
      {url:"https://kidshealth.org/en/kids/word-appendix.html", supports:"The appendix is a small pouch attached to the large intestine, lower right of the belly."},
      {url:"https://kidshealth.org/en/parents/appendicitis.html", supports:"Pain starting near the belly button and moving to the lower right; fever, not hungry, vomiting; emergency; exam, blood and urine tests, imaging."},
      {url:"https://www.niddk.nih.gov/health-information/digestive-diseases/appendicitis/diagnosis", supports:"For children, ultrasound is tried before CT."},
      {url:"https://kidshealth.org/en/parents/ultrasounds.html", supports:"Ultrasound is safe and painless, using gel and sound waves."},
      {url:"https://www.niddk.nih.gov/health-information/digestive-diseases/appendicitis/treatment", supports:"Appendectomy under general anesthesia, often laparoscopic; some mild cases treated with antibiotics alone."},
      {url:"https://kidshealth.org/en/parents/emmi-appendectomy.html", supports:"Camera through the belly button plus small cuts; dissolvable stitches."},
      {url:"https://kidshealth.org/en/parents/anesthesia-basics.html", supports:"An anesthesia care team gives anesthesia."},
      {url:"https://kidshealth.org/en/parents/post-appendectomy.html", supports:"Most kids stay in hospital less than a day after a simple operation; a few weeks to feel normal."},
      {url:"https://medlineplus.gov/ency/presentations/100001_5.htm", supports:"Living without an appendix causes no known health problems."},
      {url:"https://kidshealth.org/en/teens/having-sugery.html", supports:"Masks, caps and gowns keep the operating room clean."}
    ],
    simplified:["The ultrasound pictures are drawings.","The operation is shown as choosing tools; only trained surgical teams operate.","Raj's right side is on the left of the picture, as when you face someone."],
    fiction:"Raj and his symptoms are made up."
