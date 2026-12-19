  var CASES = [{
    id:"zoe-heart", specialty:"cardio",
    look:{skin:"#a86b45", shade:"#955d3a", hair:"#2b1b12", hairStyle:"puffs", shirt:"#c9b6f2", shoes:"#ffc24b"}, after:"heartSticker",
    name:"Zoe", age:8, complaint:"“I'm here for my checkup, but my brother said you listen to your heart with a cold metal thing and it sounded kind of scary.”",
    goal:"Take a pulse, listen with a stethoscope, and follow one drop of blood around the heart, lungs and body.",
    ending:"Zoe's heart is healthy and strong — and she isn't scared of the stethoscope anymore.",
    flow:[
      {type:"examine", role:"Nurse",
        instruction:"First, find a good spot to check Zoe's pulse while you chat with her.",
        tool:"👆", toolName:"your two fingers", found:"Is that my heartbeat? It's going so fast!", sound:"heartFast",
        hotspots:[
          {x:50,y:12,label:"head", correct:false, say:"That's Zoe's head — not where you'd check a pulse for a kid."},
          {x:24,y:49,label:"wrist", correct:true, say:"Perfect — the inside of the wrist, the best spot for a kid's pulse. Two fingers, never a thumb. Zoe's pulse is a little quick — probably just nerves."},
          {x:50,y:46,label:"tummy", correct:false, say:"That's Zoe's tummy. No pulse to find there."}
        ]},
      {type:"decision", role:"Nurse",
        question:"Zoe's pulse is a bit fast and she keeps glancing at the door. How do you help her feel ready?",
        options:[
          {text:"Explain exactly what will happen, step by step, before it happens", note:"A great instinct — most kids feel calmer when nothing is a surprise."},
          {text:"Let her hold the stethoscope first and listen to her own heartbeat", good:true, note:"Clever — handing her the tool first turns it into something she's exploring herself."},
          {text:"Tell her there's nothing to be nervous about", note:"Kindly meant, but it brushes past how she feels. Explaining what will happen usually helps more."}
        ]},
      {type:"examine", role:"Doctor",
        instruction:"Now it's the doctor's turn. Find the right spot on the chest to listen with the stethoscope.",
        tool:"🩺", toolName:"the stethoscope", found:"Lub-dub! Hey… it's not cold at all!", sound:"heart",
        hotspots:[
          {x:42,y:83,label:"foot", correct:false, say:"That's a foot — not where you'll hear a heartbeat."},
          {x:50,y:36,label:"chest", correct:true, say:"Right there on the chest. You hear a steady “lub-DUB, lub-DUB” — the sound of Zoe's heart valves closing as it pumps."},
          {x:50,y:12,label:"head", correct:false, say:"That's the head — important, but you won't hear a heartbeat up there."}
        ]},
      {type:"decision", role:"Doctor",
        question:"Zoe's heartbeat sounds steady and strong — completely healthy. How do you share that with her?",
        options:[
          {text:"Tell her plainly: “Your heart sounds strong and steady — that's exactly what a healthy heart sounds like.”", note:"Clear and true. Zoe hears exactly what you heard, in words she can hold onto."},
          {text:"Show her on the teaching model what “lub-DUB” is doing", good:true, note:"A nice move — turning a sound into something she can see makes the visit make sense."},
          {text:"Just say “all done!” and move on quickly", note:"Technically true, but Zoe came in nervous — a little explanation goes a long way."}
        ]},
      {type:"journey", role:"Doctor", loop:true, modelNote:true,
        instruction:"The doctor uses this model to show Zoe how her heart works. Tap the stops in order and watch one drop of blood travel and change colour as it goes through the heart, lungs and body.",
        loopMessage:"Low on oxygen again, the blood flows back into the right atrium to start another trip. Your heart pumps blood to every cell in your body in less than a minute!",
        nodes:[
          {key:"ra", n:"1", label:"Right atrium", color:"var(--sky)", say:"Blood low on oxygen (shown in blue) arrives here from the body."},
          {key:"rv", n:"2", label:"Right ventricle", color:"var(--sky)", say:"A strong squeeze sends that oxygen-poor blood to the lungs."},
          {key:"lungs", n:"3", label:"Lungs", color:"var(--coral)", say:"The blood picks up fresh oxygen here — watch it turn red!"},
          {key:"la", n:"4", label:"Left atrium", color:"var(--coral)", say:"Oxygen-rich blood comes back from the lungs and arrives here."},
          {key:"lv", n:"5", label:"Left ventricle", color:"var(--coral)", say:"The strongest squeeze of all pushes the fresh, oxygen-rich blood out toward Zoe's whole body."},
          {key:"body", n:"6", label:"Body", color:"var(--coral)", say:"Here the oxygen is delivered to muscles, skin and every organ. Once they've used it, the blood heads back to the heart for more."}
        ]}
    ],
    drawing:{art:"🖍️🫀", caption:"“The cold metal thing wasn't scary!”",
      fact:"Zoe drew herself holding the stethoscope, grinning. She can explain that her heart has four rooms, and that blood travels a full loop: to the lungs for oxygen, out to her body to deliver it, then back to the heart."},
    fact:{title:"Heart fact", text:"Your heart has four chambers. A kid's resting heart beats about 70–100 times a minute — and it never takes a day off!"},
    more:"The “lub” is two valves closing between the top and bottom chambers; the “dub” is two more valves closing as blood leaves the heart. The right side of the heart sends blood to the lungs, and the left side sends it to the rest of the body.",
    followup:{title:"Zoe waves from the waiting room!", text:"“Hey, it's you! I'm just here for a bandage this time — but I'm not scared of the stethoscope anymore. Thanks for showing me!”"},
    sources:[
      {url:"https://www.nhlbi.nih.gov/health/heart/anatomy", supports:"The heart has four chambers: two atria and two ventricles."},
      {url:"https://www.nhlbi.nih.gov/health/heart/blood-flow", supports:"Blood path: body → right atrium → right ventricle → lungs → left atrium → left ventricle → body."},
      {url:"https://kidshealth.org/en/kids/heart.html", supports:"Lub-dub is valves closing; a kid's resting rate is about 70–100 beats a minute; blood reaches every cell in less than a minute."},
      {url:"https://kidshealth.org/en/parents/take-pulse.html", supports:"The wrist is the best place to take a child's pulse; use fingers."},
      {url:"https://kidshealth.org/en/kids/word-stethoscope.html", supports:"A stethoscope lets the doctor hear the heartbeat and breathing."}
    ],
    simplified:["The loop follows one drop of blood; in real life both sides of the heart pump at the same time and blood vessels branch everywhere."],
    fiction:"Zoe, her brother and her checkup are made up."
  },
{
    id:"theo-muscles", specialty:"ortho",
    name:"Theo", age:10, complaint:"“I'm joining climbing club and need a sports checkup. How do my muscles even move my arms?”",
    look:{skin:"#c98e5f", shade:"#b97d50", hair:"#2b1b12", hairStyle:"curly", shirt:"#9bd6c9", shorts:"#3c6e91", shoes:"#ffd166"},
    goal:"Learn how muscles pull on bones in pairs, what tendons, ligaments and cartilage do, and two kinds of joints.",
    ending:"Theo passed his checkup and is ready for climbing club — and he knows how his muscles pull.",
    flow:[
      {type:"examine", role:"Nurse",
        instruction:"Ask Theo to “make a muscle.” Tap the muscle that bunches up when he bends his elbow.",
        tool:"🖐️", toolName:"your hand", found:"Ha! Feel how hard it gets?",
        hotspots:[
          {x:24,y:29,label:"front of the upper arm", correct:true, say:"That's the biceps, on the front of the upper arm. When Theo bends his elbow, it gets shorter and fatter — that's the muscle pulling."},
          {x:50,y:46,label:"tummy", correct:false, say:"That's Theo's tummy. There are muscles there too, but they don't bend his elbow."},
          {x:58,y:73,label:"leg", correct:false, say:"That's his leg — great for climbing, but not the muscle that bends his elbow."}
        ]},
      {type:"decision", role:"Nurse",
        question:"Theo whispers that he's worried the checkup will hurt. What do you tell him?",
        options:[
          {text:"Explain each part before you do it: listening, looking, and some fun moving tests", note:"Lovely — when kids know what's coming, checkups feel much less scary."},
          {text:"Let him try the stethoscope on you first", good:true, note:"Fun idea — exploring the tools himself turns worry into curiosity."},
          {text:"Say “Big kids don't worry about checkups”", note:"That might make him feel silly for worrying. It's better to explain what will happen."}
        ]},
      {type:"slider", role:"Physiotherapist", modelNote:true, model:"elbow",
        instruction:"Physio Maya shows Theo a model of his arm. Slide to bend the elbow and watch which muscle pulls.",
        sliderLabel:"Bend the elbow", ends:["Straight","Fully bent"],
        stops:[
          {upTo:15, text:"Arm straight. The triceps, on the back of the upper arm, is the muscle that pulls the arm straight."},
          {upTo:65, text:"Bending! The biceps contracts — it gets shorter and pulls the forearm up. The triceps relaxes and stretches."},
          {upTo:100, text:"Fully bent. Muscles can pull but can't push — so to straighten again, the triceps does the pulling."}
        ],
        doneText:"Muscles work in pairs because they can only pull. The biceps bends the elbow; the triceps straightens it. Tough cords called tendons tie muscles to bones."},
      {type:"sort", role:"Doctor",
        instruction:"Dr. Ada asks Theo some joint questions. Sort each body part by what it does.",
        bins:[{id:"hinge", label:"Hinge joint — bends one way, like a door"},{id:"ball", label:"Ball-and-socket joint — swings round in circles"},{id:"link", label:"Connector or cushion"}],
        items:[
          {label:"Elbow", bin:"hinge", why:"The elbow is a hinge joint — it bends one way, like a door.", hint:"Can your elbow swing round in a circle, or does it bend one way?"},
          {label:"Knee", bin:"hinge", why:"Knees are hinge joints too.", hint:"Try bending your knee — which way can it go?"},
          {label:"Shoulder", bin:"ball", why:"The shoulder is a ball-and-socket joint, so your arm can swing round in big circles.", hint:"Can you swing your arm round in a big circle?"},
          {label:"Tendon", bin:"link", why:"Tendons are tough cords that connect muscles to bones.", hint:"A tendon isn't a joint — it's something that links things."},
          {label:"Ligament", bin:"link", why:"Ligaments are straps that hold bones together at a joint.", hint:"A ligament isn't a joint — it holds things together."},
          {label:"Cartilage", bin:"link", why:"Cartilage is smooth padding where bones meet.", hint:"Cartilage isn't a joint — it's padding inside one."}
        ],
        doneText:"Theo's checkup is complete — he's fit for climbing club!"}
    ],
    drawing:{art:"🖍️💪", caption:"“Look — my biceps PULLS!”",
      fact:"Theo drew himself climbing a wall. He can explain that muscles only pull, so they work in pairs, and that tendons tie muscles to bones."},
    fact:{title:"Muscle fact", text:"You have more than 600 muscles! Muscles can pull but can't push, so they work in teams — like your biceps and triceps."},
    more:"A grown-up skeleton has 206 bones. Babies start with about 300, and some join together as they grow. Places where bones meet are called joints: elbows and knees are hinge joints, and shoulders are ball-and-socket joints.",
    followup:{title:"Theo waves from the climbing club poster!", text:"“I reached the top of the beginner wall! I could feel my biceps pulling the whole way up.”"},
    sources:[
      {url:"https://kidshealth.org/en/kids/muscles.html", supports:"Muscles pull but can't push, so they work in pairs (biceps bends, triceps straightens); more than 600 muscles."},
      {url:"https://kidshealth.org/en/teens/bones-muscles-joints.html", supports:"Tendons connect muscle to bone; ligaments hold bones together; cartilage pads joints."},
      {url:"https://kidshealth.org/en/kids/ligament.html", supports:"What ligaments are."},
      {url:"https://kidshealth.org/en/kids/how-joints-work.html", supports:"Elbows and knees are hinge joints; shoulders are ball-and-socket joints."},
      {url:"https://kidshealth.org/en/kids/bones.html", supports:"About 300 bones at birth, 206 in adults."}
    ],
    simplified:["The elbow model shows only two muscles; real arms have more muscles working together."],
    fiction:"Theo and his climbing club are made up."
  },
{
    id:"noah-asthma", specialty:"resp",
    name:"Noah", age:9, complaint:"“I have asthma. Since I caught a cold, my chest feels tight and I keep coughing.”",
    look:{skin:"#f1c7a3", shade:"#e2b38c", hair:"#3b2a1e", hairStyle:"short", shirt:"#5fb8e0", shorts:"#3c4f6b", shoes:"#ffd166"},
    goal:"Hear wheezing, see what happens inside an airway during a flare-up, read Noah's peak flow zone, and practise using a spacer.",
    ending:"Noah and his dad are following the yellow-zone steps on his asthma action plan, and Dr. Ada will check how he's doing. His plan is going home on the fridge.",
    flow:[
      {type:"examine", role:"Nurse",
        instruction:"Use the stethoscope to listen to Noah's breathing.",
        tool:"🩺", toolName:"the stethoscope", found:"*cough* My chest feels tight.",
        hotspots:[
          {x:50,y:31,label:"chest", correct:true, say:"When Noah breathes out, you hear a soft whistling sound. That's called wheezing. It happens when airways get narrow."},
          {x:33,y:14,label:"ear", correct:false, say:"That's his ear. Breathing sounds come from the chest."},
          {x:24,y:51,label:"hand", correct:false, say:"That's his hand. Try his chest."}
        ]},
      {type:"slider", role:"Doctor", modelNote:true, model:"airway",
        instruction:"This model shows the inside of one airway. Slide to see what happens during an asthma flare-up.",
        sliderLabel:"How calm is the airway?", ends:["Calm","Flare-up"],
        stops:[
          {upTo:33, text:"A calm airway: smooth lining, relaxed muscle band, and plenty of room for air."},
          {upTo:66, text:"Starting to flare: the lining swells and the muscle band begins to tighten."},
          {upTo:100, text:"Flare-up: swelling, sticky mucus and tight muscles make the airway narrow, so breathing is harder."}
        ],
        doneText:"Things that set off a flare-up are called triggers. Triggers are different for everyone — and colds are the most common trigger in kids."},
      {type:"lab", role:"Nurse", title:"Peak flow check", hands:"peakFlow", readings:[58, 65, 62],
        instruction:"A peak flow meter measures how fast air comes out during a hard, fast blow. Noah does three good tries, and the highest one counts.",
        prep:[
          {icon:"0️⃣", label:"Reset the marker", act:"reset", say:"First, slide the marker on the meter down to zero."},
          {icon:"💨", label:"Try 1", act:"blow", say:"Noah stands up straight, takes a big breath in, closes his lips around the mouthpiece and blows out once, hard and fast."},
          {icon:"↩️", label:"Reset, try 2", act:"resetBlow", say:"Reset the marker to zero, and Noah blows again."},
          {icon:"↩️", label:"Reset, try 3", act:"resetBlow", say:"Reset once more for try 3. The highest of his three tries is his reading for today."}
        ],
        result:{draw:"peakFlow", args:{pct:65, label:"Today’s highest try"}},
        ask:"Read the zone label above the arrow. Which zone of Noah’s plan is today’s highest try in?",
        options:[
          {label:"Green zone (80% or more of his personal best)", correct:false, say:"Look again — the label above the arrow says Yellow, 50 to 79%."},
          {label:"Yellow zone (50–79% of his personal best)", correct:true, say:"Yellow zone on Noah’s plan. His airflow is lower than his personal best, so Nurse Kofi follows his action plan."},
          {label:"Red zone (under 50% of his personal best)", correct:false, say:"Look again — the label above the arrow says Yellow, 50 to 79%."}
        ],
        helpText:"Find the arrow, then read the zone label straight above it: it says “Yellow” and “50–79%”.",
        doneText:"“Highest today” isn’t the same as his personal best. His personal best is his best reading from a time when his asthma was well controlled, and his doctor used it to set his zones."},
      {type:"procedure", role:"Nurse", supervisor:"Nurse Kofi", simNote:true, title:"Inhaler with a spacer", hands:"spacer",
        instruction:"Noah's yellow-zone plan says to use his rescue inhaler with a spacer. Help Nurse Kofi coach him, step by step.",
        draw:"spacerStages",
        stages:[
          {say:"First, take the cap off Noah's inhaler.", correct:"cap",
            tools:[{id:"cap", icon:"🧢", label:"Take off the cap"},{id:"juice", icon:"🧃", label:"Juice box"}],
            done:"Cap off — the mouthpiece is open.",
            wrong:{juice:"Maybe later! First the cap."}},
          {say:"Now fit the inhaler into the spacer, then shake them together.", correct:"attach",
            tools:[{id:"attach", icon:"🔗", label:"Fit into spacer, then shake"},{id:"skip", icon:"🙅", label:"Skip the spacer"}],
            done:"Click, then shake-shake! The inhaler is in the spacer and shaken.",
            wrong:{skip:"Noah's plan uses the spacer — it helps the medicine reach his lungs. Fit it on, then shake."}},
          {say:"Noah breathes out, away from the spacer.", correct:"out",
            tools:[{id:"out", icon:"😮‍💨", label:"Breathe out to the side"},{id:"blow", icon:"💨", label:"Blow into the spacer"}],
            done:"Breathe out comfortably to the side, away from the spacer, before the slow breath in.",
            wrong:{blow:"Not into the spacer! Breathe out comfortably to the side, away from it."}},
          {say:"Now Noah closes his lips around the mouthpiece.", correct:"lips",
            tools:[{id:"lips", icon:"😗", label:"Lips around mouthpiece"},{id:"talk", icon:"🗣️", label:"Keep chatting"}],
            done:"Lips sealed — ready for the puff.",
            wrong:{talk:"Finish talking, then seal your lips around the mouthpiece before the puff."}},
          {say:"Noah presses the inhaler once.", correct:"press",
            tools:[{id:"press", icon:"👆", label:"Press once"},{id:"wait", icon:"⏳", label:"Wait a while first"}],
            done:"Press once, then Noah starts his slow breath in right away.",
            wrong:{wait:"No waiting here. Press once, then Noah starts his slow breath in right away."}},
          {say:"Breathe in slowly and deeply, right away.", correct:"slow",
            tools:[{id:"slow", icon:"🐢", label:"Slow, deep breath in"},{id:"gasp", icon:"⚡", label:"Quick gasp"}],
            done:"Slow and deep. Then Noah holds his breath for as long as is comfortable, up to about 10 seconds, and breathes out slowly.",
            wrong:{gasp:"Too quick! If a spacer whistles, the breath is too fast. Slow and deep works best."}}
        ],
        doneLine:"Lovely technique! The spacer helps the medicine reach the lungs instead of landing in the mouth.",
        doneText:"Rescue medicine helps relax the tight muscles around the airways. Getting an inhaler ready, and how many puffs to take, depend on Noah's own inhaler and his doctor's plan."},
      {type:"decision", role:"Doctor",
        question:"Noah asks: “Can I still play football with asthma?” What do you tell him?",
        options:[
          {text:"Yes! When asthma is well controlled, kids can do the same things as other kids — following their action plan", note:"Right. Lots of athletes have asthma. Following the plan keeps Noah in the game."},
          {text:"No, no more running ever", note:"Not true. With asthma under control, Noah can play like everyone else."},
          {text:"Only if he stops his controller medicine", note:"Controller medicine is usually taken every day, even when he feels well. It helps keep his asthma calm so he can play."}
        ]}
    ],
    drawing:{art:"🖍️⚽", caption:"“Back in the green zone!”",
      fact:"Noah drew himself scoring a goal, with his action plan stuck on the fridge. He can explain that during a flare-up airways swell, fill with mucus and tighten."},
    fact:{title:"Asthma fact", text:"During an asthma flare-up, the airways swell, fill with sticky mucus, and the muscles around them get tight. That makes the airways narrow, so breathing is harder."},
    more:"A peak flow meter measures how fast air comes out during a hard, fast blow. Green means go, yellow means caution, red means get help — and each child's doctor sets their zones. Rescue medicine relaxes tight airway muscles quickly; controller medicine is usually taken every day to keep airways calm. A spacer helps the medicine reach the lungs.",
    followup:{title:"Noah scored a goal!", text:"“My asthma's back in the green zone. I still use my controller medicine like my plan says.”"},
    sources:[
      {url:"https://kidshealth.org/en/kids/asthma.html", supports:"Airways swell, make mucus and tighten during asthma."},
      {url:"https://kidshealth.org/en/parents/flare-up.html", supports:"Wheezing is a whistling sound when breathing out; tight chest and cough; swelling, mucus and tight muscles narrow the airways."},
      {url:"https://kidshealth.org/en/parents/asthma-triggers.html", supports:"Triggers vary from person to person; colds are the most common trigger in kids."},
      {url:"https://kidshealth.org/en/kids/word-peak-flow-meter.html", supports:"A peak flow meter measures how well you can blow air out of the lungs; readings are compared with a personal best."},
      {url:"https://kidshealth.org/en/parents/rescue-controller.html", supports:"Rescue medicine relaxes airway muscles; controller medicine is usually taken daily even when well."},
      {url:"https://kidshealth.org/en/kids/spacer.html", supports:"A spacer attaches to the inhaler and holds the medicine until it is slowly breathed in; ask the doctor to show you how."},
      {url:"https://www.denverhealth.org/blog/2020/01/how-to-use-an-inhaler-with-spacer-and-mouthpiece", supports:"Remove the cap, connect the inhaler to the spacer and shake; breathe out normally; seal lips around the mouthpiece; press once, then breathe in slowly and deeply; a whistle means too fast; hold the breath about 10 seconds. Priming is device-specific."},
      {url:"https://www.nationwidechildrens.org/family-resources-education/health-wellness-and-safety-resources/resources-for-parents-and-kids/how-to-use-an-epipen/epinephrine-myths-and-facts/how-to-use-an-inhaler-with-a-spacer-and-mouthpiece", supports:"Cap off, attach and shake; breathe out with the head turned to the side; close lips on the mouthpiece; press once and take a slow, deep breath; hold about 10 seconds; priming depends on the inhaler."},
      {url:"https://medlineplus.gov/ency/patientinstructions/000043.htm", supports:"Peak flow: move the marker to zero, stand up straight, blow out once hard and fast, repeat for three tries and keep the highest; a personal best is found while asthma is under control."},
      {url:"https://kidshealth.org/en/kids/asthma-sports.html", supports:"With well-controlled asthma, kids can do the things other kids do."}
    ],
    simplified:["The airway model shows one tube in cross-section.","Peak flow zones of 80% / 50–79% / under 50% are common action-plan zones; each child's doctor sets their own.","For grown-ups: the pictures show a pressurized metered-dose inhaler with a mouthpiece spacer. Priming, shaking, the number of puffs and the wait between puffs depend on the specific device and the prescription — follow the instructions from your child's doctor or pharmacist."],
    fiction:"Noah, his cold and his readings are made up."
  },
{
    id:"tomas-cavity", specialty:"dental",
    name:"Tomás", age:9, complaint:"“The dentist found a dark spot on my back tooth. Is it a cavity?”",
    look:{skin:"#d4a27c", shade:"#c39069", hair:"#2a1a12", hairStyle:"short", shirt:"#ffb347", shorts:"#3c4f6b", shoes:"#5fb8e0"},
    goal:"Spot a cavity, find it on an X-ray, help Dr. Lena with a filling, and learn which habits protect teeth.",
    ending:"Tomás's tooth is filled and working again, and he's got a plan to keep his other teeth strong.",
    flow:[
      {type:"examine", role:"Nurse",
        instruction:"Use the little dental mirror to look inside Tomás's mouth.",
        tool:"🪞", toolName:"the dental mirror", found:"Aaaah!",
        hotspots:[
          {x:50,y:17,label:"mouth", correct:true, say:"With the mirror you can see a dark spot on one of his back teeth."},
          {x:33,y:14,label:"ear", correct:false, say:"That's his ear. Dental mirrors are for mouths!"},
          {x:24,y:51,label:"hand", correct:false, say:"That's his hand. Look inside his mouth."}
        ]},
      {type:"compare", role:"Doctor", title:"Dental X-ray",
        instruction:"Compare healthy teeth with Tomás's X-ray. Tap where something looks different.",
        images:{left:{label:"Healthy teeth", draw:"toothXray", args:{cavity:false}}, right:{label:"Tomás's X-ray", draw:"toothXray", args:{cavity:true}}},
        zones:[
          {x:50,y:26,label:"between the teeth", correct:true, say:"There it is — a cavity between the two teeth. X-rays help dentists find cavities between teeth, where they're hard to see."},
          {x:25,y:82,label:"roots", correct:false, say:"The roots look healthy. Look higher up, between the teeth."},
          {x:80,y:20,label:"top of the other tooth", correct:false, say:"That part looks fine. Look between the two teeth."}
        ]},
      {type:"procedure", role:"Dentist", supervisor:"Dr. Lena", simNote:true, title:"Filling (practice simulation)",
        instruction:"Dr. Lena the dentist fills the cavity. You're her helper: hand her the right thing at each step.",
        draw:"toothStages",
        stages:[
          {say:"First, I'll numb the tooth so Tomás won't feel the work.", correct:"numb",
            tools:[{id:"numb", icon:"💧", label:"Numbing medicine"},{id:"fill", icon:"⚪", label:"Filling"},{id:"floss", icon:"🧵", label:"Floss"}],
            done:"The tooth is numb. Tomás can relax.",
            wrong:{fill:"Not yet — first we numb, then clean out the decay.", floss:"Floss is for later, at home!"}},
          {say:"Next, the soft, decayed part has to be cleaned out.", correct:"drill",
            tools:[{id:"drill", icon:"🦷", label:"Dental drill"},{id:"brush", icon:"🪥", label:"Toothbrush"}],
            done:"The decay is cleaned out.",
            wrong:{brush:"A toothbrush can't remove a cavity. The decayed part needs cleaning out."}},
          {say:"Now fill the hole.", correct:"fill",
            tools:[{id:"fill", icon:"⚪", label:"Filling"},{id:"sticker", icon:"⭐", label:"Sticker"}],
            done:"The filling seals the hole, so the tooth can keep working.",
            wrong:{sticker:"Stickers come at the end!"}},
          {say:"All done! Let's show Tomás his tooth.", correct:"mirror",
            tools:[{id:"mirror", icon:"🪞", label:"Hand mirror"},{id:"drill", icon:"🦷", label:"Drill again"}],
            done:"Tomás sees his repaired tooth. The filling helps it work again.",
            wrong:{drill:"No more drilling — the filling is done."}}
        ],
        doneLine:"Lovely teamwork. Tomás picked a dinosaur sticker.",
        doneText:"In real life, only trained dentists fill cavities."},
      {type:"sort", role:"Doctor", art:"decayStages",
        instruction:"Plaque germs use sugar to make acid that can make holes in teeth. Sort each habit.",
        bins:[{id:"protect", label:"Helps protect teeth"},{id:"feed", label:"Gives plaque germs more sugar"}],
        items:[
          {label:"Drinking water between meals", bin:"protect", why:"Water doesn't feed plaque germs."},
          {label:"Brushing twice a day with fluoride toothpaste", bin:"protect", why:"Brushing removes plaque, and fluoride strengthens enamel."},
          {label:"Sipping sugary drinks all day", bin:"feed", why:"Every sip feeds the plaque germs again."},
          {label:"Nibbling sweets all afternoon", bin:"feed", why:"Lots of sugar, lots of times, gives plaque germs plenty to work with."}
        ],
        doneText:"Plaque + sugar → acid → cavity. Brushing and fewer sugary snacks break the chain. Very early decay, a chalky white spot, can sometimes be repaired with fluoride before a hole forms. Once there's a hole, brushing can't fix it — a dentist fills it, like Tomás's tooth."},
      {type:"decision", role:"Nurse",
        question:"Dr. Lena suggests sealants for Tomás's other back teeth. What are they?",
        options:[
          {text:"Thin protective coatings painted on the chewing surfaces of back teeth", note:"Right. Sealants help protect back teeth from cavities."},
          {text:"Tiny metal braces", note:"Braces straighten teeth. Sealants are thin coatings that help protect them."},
          {text:"A new kind of toothpaste", note:"Sealants are painted on by the dentist, onto the chewing surfaces of back teeth."}
        ]}
    ],
    drawing:{art:"🖍️🦷", caption:"“My tooth is fixed!”",
      fact:"Tomás drew his tooth with a shiny filling. He can explain that plaque germs use sugar to make acid, and that a filling seals the hole."},
    fact:{title:"Cavity fact", text:"Plaque is a sticky layer of germs on your teeth. The germs use sugar to make acid, which can make a hole called a cavity."},
    more:"Very early tooth decay can show up as a chalky white spot. At that stage, fluoride from toothpaste or from the dentist can help repair the enamel. Once a hole (a cavity) has formed, brushing can't fix it. To fix a cavity, a dentist numbs the tooth, cleans out the decay and fills the hole. X-rays help dentists find cavities between teeth. Sealants are thin coatings painted on the chewing surfaces of back teeth to help protect them.",
    followup:{title:"Tomás got sealants!", text:"“My back teeth have shiny raincoats now. No new cavities!”"},
    sources:[
      {url:"https://kidshealth.org/en/kids/cavity.html", supports:"Plaque germs use sugar to make acid that causes cavities; the dentist numbs the tooth, removes decay and fills it."},
      {url:"https://kidshealth.org/en/kids/go-dentist.html", supports:"X-rays help dentists see cavities between teeth."},
      {url:"https://www.nidcr.nih.gov/health-info/dental-sealants", supports:"Sealants are thin coatings painted on the chewing surfaces of back teeth."},
      {url:"https://www.nidcr.nih.gov/health-info/tooth-decay/more-info/tooth-decay-process", supports:"A white spot is the first sign of early decay; at that stage, fluoride and minerals can repair the enamel; if mineral loss continues, a cavity forms, and dentists fill cavities."},
      {url:"https://www.nidcr.nih.gov/health-info/fluoride", supports:"Fluoride helps strengthen enamel."}
    ],
    simplified:["The X-ray and tooth close-up are drawings.","The filling is shown as choosing tools; only trained dentists fill cavities."],
    fiction:"Tomás and his cavity are made up."
  },
{
    id:"sam-ear", specialty:"ent",
    name:"Sam", age:8, complaint:"“My ear hurts and sounds feel muffled. I had a cold last week.”",
    look:{skin:"#8d5a3b", shade:"#7a4c31", hair:"#1f140e", hairStyle:"curly", shirt:"#7fc7e8", shorts:"#2e4f7a"},
    goal:"Use an otoscope finding to recognise a middle ear infection, and follow how sound travels through the ear.",
    ending:"Sam is heading home with a plan to feel better. As the fluid clears, his hearing should come back.",
    flow:[
      {type:"examine", role:"Nurse",
        instruction:"Find the spot Sam told you about.",
        tool:"🔦", toolName:"the little flashlight", found:"WHAT? Oh — yes! That ear feels all plugged up.",
        hotspots:[
          {x:68,y:14,label:"ear", correct:true, say:"Sam's ear. You also take his temperature: today he has a fever. Ear infections usually hurt; some kids also get a fever, but not always."},
          {x:50,y:46,label:"belly", correct:false, say:"That's Sam's tummy. It feels totally fine."},
          {x:58,y:76,label:"leg", correct:false, say:"That's a leg — not where the trouble is today."}
        ]},
      {type:"decision", role:"Nurse",
        question:"Sam keeps tilting his head, saying everything sounds “far away.” How do you help him feel at ease while he waits?",
        options:[
          {text:"Talk a little louder and face him so he can see your mouth", note:"Practical and kind — it makes talking easier for him right now."},
          {text:"Ask him to describe exactly what he's hearing", good:true, note:"Useful for the doctor too — and it gives Sam something to do besides worry."},
          {text:"Tell him it's probably nothing", note:"He really is hearing less well right now. Saying so is more reassuring than brushing it off."}
        ]},
      {type:"decision", role:"Doctor",
        question:"The doctor wants to look in Sam's ear with an otoscope. How do you explain the tool?",
        options:[
          {text:"It's a little light for peeking at your eardrum — just looking, not poking", note:"Clear and specific: an otoscope is a lighted instrument for looking at the eardrum."},
          {text:"Let him hold the otoscope first and switch the light on and off", good:true, note:"Great move — a familiar tool feels a lot less scary."},
          {text:"Just say “this won't hurt” and go", note:"True, but a little more explanation goes a long way for a nervous patient."}
        ]},
      {type:"compare", role:"Doctor", title:"Look with the otoscope",
        instruction:"Compare a healthy eardrum with Sam's. Tap the part that shows the problem.",
        images:{left:{label:"Healthy eardrum", draw:"eardrum", args:{infected:false}}, right:{label:"Sam's eardrum", draw:"eardrum", args:{infected:true}}},
        zones:[
          {x:50,y:50,label:"eardrum", correct:true, say:"Sam's eardrum is red and bulging. Together with the ear pain, fever and his recent cold, that points to a middle ear infection: fluid is trapped behind the eardrum."},
          {x:18,y:18,label:"ear canal wall", correct:false, say:"The ear canal wall looks normal. Look at the eardrum itself, in the middle."}
        ]},
      {type:"journey", role:"Doctor", loop:false, modelNote:true,
        instruction:"This model shows how sound travels through the ear. Tap through the path.",
        closingMessage:"When fluid is trapped behind the eardrum, the eardrum can't move as freely — that's why sounds feel far away to Sam. Many ear infections get better on their own in 2 or 3 days. If the doctor suggests medicine, a grown-up gives it.",
        nodes:[
          {key:"outer", n:"1", label:"Ear canal", say:"Sound waves funnel into the ear canal."},
          {key:"drum", n:"2", label:"Eardrum", say:"The sound makes the thin eardrum vibrate."},
          {key:"ossicles", n:"3", label:"Three tiny bones", say:"The hammer, anvil and stirrup pass the shake along. The stirrup is the smallest bone in your body!"},
          {key:"cochlea", n:"4", label:"Cochlea", say:"In the snail-shaped cochlea, tiny hair cells turn the vibrations into nerve signals."},
          {key:"nerve", n:"5", label:"Hearing nerve", say:"The hearing nerve carries the signals to Sam's brain, which turns them into sounds he recognises."}
        ]}
    ],
    drawing:{art:"🖍️👂", caption:"“I can hear my cartoons again!”",
      fact:"Sam drew himself listening to his favourite show. He can explain that sound travels through the eardrum, three tiny bones and the cochlea on its way to the brain."},
    fact:{title:"Ear fact", text:"Your middle ear holds three tiny bones — the hammer, anvil and stirrup. The stirrup is the smallest bone in your whole body!"},
    more:"A cold can block the little tube that connects the ear and the throat, so fluid gets trapped behind the eardrum and germs can grow there. A red, bulging eardrum seen with an otoscope is a sign of infection. Many ear infections get better on their own; sometimes doctors prescribe medicine.",
    followup:{title:"Sam cracks a joke from across the waiting room!", text:"“Hey! Just making sure you can still hear ME. My ears feel way better now — thanks!”"},
    sources:[
      {url:"https://kidshealth.org/en/kids/ear-infection.html", supports:"Ear infections often follow a cold; fluid behind the eardrum causes pain and trouble hearing; kids might also have a fever."},
      {url:"https://kidshealth.org/en/parents/otitis-media.html", supports:"Blocked eustachian tube; often better on its own in 2–3 days; treatment options."},
      {url:"https://www.nidcd.nih.gov/health/ear-infections-children", supports:"An otoscope is a lighted instrument for looking at the eardrum; a red, bulging eardrum indicates infection."},
      {url:"https://kidshealth.org/en/kids/ears.html", supports:"Eardrum, the three ossicles, cochlea and hearing nerve."},
      {url:"https://kidshealth.org/en/kids/word-stapes.html", supports:"The stirrup (stapes) is the smallest bone in the body."},
      {url:"https://www.nidcd.nih.gov/health/how-do-we-hear", supports:"Hair cells in the cochlea turn vibrations into signals."}
    ],
    simplified:["The eardrum pictures are drawings.","The sound-path model shows five stops; real hearing has more parts."],
    fiction:"Sam, his cold, and his exam findings are made up."
  },
