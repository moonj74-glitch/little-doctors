{
    id:"isla-vaccine", specialty:"immune",
    name:"Isla", age:9, complaint:"“I'm getting a vaccine today. I'm a bit scared of the needle.”",
    look:{skin:"#e8b98f", shade:"#d9a67b", hair:"#c9772e", hairStyle:"puffs", shirt:"#7ed3a1", shorts:"#5a4a8a", shoes:"#ff8fab"}, after:"plasterArm",
    goal:"Make a comfort plan, learn how a vaccine teaches the immune system, and help Nurse Kofi with a safe vaccine visit.",
    ending:"Isla's vaccine is done! Her immune system is learning. Her arm might feel a bit sore for a few days — that's normal.",
    flow:[
      {type:"decision", role:"Nurse",
        question:"Isla is nervous. What could help her feel calmer?",
        options:[
          {text:"Let her pick a comfort plan: hold a hand, look away, count, sing, or take slow breaths", note:"Lovely. Choosing her own plan gives Isla some control, and those tricks really help."},
          {text:"Tell her it won't feel like anything at all", note:"Honest is better: it's a quick pinch, and then it's over."},
          {text:"Surprise her so she doesn't see it coming", note:"Knowing what's coming usually helps kids feel braver."}
        ]},
      {type:"journey", role:"Doctor", loop:false, modelNote:true,
        instruction:"This model shows how a vaccine teaches Isla's immune system. Tap through the path.",
        closingMessage:"That's how vaccines protect you: your body learns about a germ without you having to get sick from it first.",
        nodes:[
          {key:"vax", n:"1", label:"Vaccine", say:"A vaccine has weakened or killed germs, or just tiny pieces of them."},
          {key:"notice", n:"2", label:"Cells notice", say:"Isla's immune cells spot the germ pieces and get to work."},
          {key:"anti", n:"3", label:"Antibodies", say:"Her body makes antibodies that match that germ."},
          {key:"mem", n:"4", label:"Memory", say:"Her immune system remembers that germ."},
          {key:"later", n:"5", label:"Real germ", say:"If the real germ comes along later, her body recognises it and can fight it off quickly."}
        ]},
      {type:"procedure", role:"Nurse", supervisor:"Nurse Kofi", simNote:true, title:"Vaccine visit",
        instruction:"Nurse Kofi gives the vaccine. You're his helper: choose the right thing at each step.",
        draw:"armShot",
        stages:[
          {say:"First, clean a small spot on Isla's upper arm.", correct:"wipe",
            tools:[{id:"wipe", icon:"🧼", label:"Clean the skin"},{id:"sleeve", icon:"👕", label:"Rub with a sleeve"},{id:"hammer", icon:"🔨", label:"Reflex hammer"}],
            done:"Clean and ready.",
            wrong:{sleeve:"A sleeve isn't clean enough. Use the proper wipe.", hammer:"Wrong room! That's for checking reflexes."}},
          {say:"Isla holds her mum's hand and looks away. Now Nurse Kofi gives the vaccine — a quick pinch.", correct:"shot",
            tools:[{id:"shot", icon:"💉", label:"Nurse Kofi gives the vaccine"},{id:"spoon", icon:"🥄", label:"A spoon"}],
            done:"Quick pinch — done! Isla counted to three and it was over.",
            wrong:{spoon:"This vaccine goes in the arm, not by spoon."}},
          {say:"Last, a plaster (bandage) for the tiny spot.", correct:"plaster",
            tools:[{id:"plaster", icon:"🩹", label:"Plaster"},{id:"cast", icon:"🦴", label:"A big cast"}],
            done:"A plaster with a star on it. Perfect!",
            wrong:{cast:"Ha! Too big. A small plaster is all she needs."}}
        ],
        doneLine:"All done! Isla was brave — she held her mum's hand the whole time.",
        doneText:"In real life, only trained health workers give vaccines."},
      {type:"decision", role:"Doctor",
        question:"Isla's dad asks: “What might happen after the vaccine?” What do you tell him?",
        options:[
          {text:"Her arm might be sore, or she might have a low fever. These usually go away in a few days", note:"Right. Those are common, mild side effects, and they usually go away on their own in a few days."},
          {text:"She'll catch the illness from the vaccine", note:"A vaccine helps the body learn about a germ without getting sick from the disease."},
          {text:"Nothing at all will ever happen", note:"Mild things like a sore arm are common, and they usually go away in a few days."}
        ]}
    ],
    drawing:{art:"🖍️💉", caption:"“I counted to three and it was DONE!”",
      fact:"Isla drew herself holding her mum's hand, with a star plaster on her arm. She can explain that a vaccine teaches the immune system to remember a germ."},
    fact:{title:"Vaccine fact", text:"A vaccine shows your immune system a harmless version or piece of a germ, so your body learns to recognise it and fight it quickly later."},
    more:"Comfort tricks for shots: hold someone's hand, look away, count, sing, or take slow, deep breaths. After a vaccine, a sore arm or a low fever can happen and usually goes away in a few days.",
    followup:{title:"Isla's arm feels fine!", text:"“It was only sore for a little while. Next time I'm going to sing!”"},
    sources:[
      {url:"https://kidshealth.org/en/parents/fact-myth-immunizations.html", supports:"Vaccines contain weakened or killed germs or pieces of them; the body learns without getting the illness; antibodies."},
      {url:"https://kidshealth.org/en/kids/immune.html", supports:"Lymphocytes remember germs; antibodies."},
      {url:"https://www.cdc.gov/vaccines/basics/possible-side-effects.html", supports:"Common side effects include a sore arm and low fever, which usually go away in a few days."},
      {url:"https://kidshealth.org/en/parents/scared-shots.html", supports:"Comfort tricks: counting, singing, looking away, holding a hand."},
      {url:"https://kidshealth.org/en/teens/tips-shots.html", supports:"Slow breaths; a quick pinch."}
    ],
    simplified:["The vaccine path shows five stops.","The vaccine visit is shown as choosing tools; only trained professionals give vaccines."],
    fiction:"Isla and her vaccine visit are made up."
  },
{
    id:"eli-growth", specialty:"endo",
    name:"Eli", age:8, complaint:"“I'm the shortest in my class. Am I growing OK?”",
    look:{skin:"#f3c9a0", shade:"#e9b88c", hair:"#8a5a2b", hairStyle:"short", shirt:"#c9b6f2", shorts:"#3c6e91", shoes:"#7ed3a1"},
    goal:"Measure Eli's height, read his growth chart, and learn how growth hormone and sleep help kids grow.",
    ending:"Eli is growing steadily along his own line. Dr. Ada will keep checking at his yearly checkups.",
    flow:[
      {type:"examine", role:"Nurse",
        instruction:"Eli stands tall with his heels against the wall. Use the height measure on the right spot.",
        tool:"📏", toolName:"the height measure", found:"Am I taller than last year?",
        hotspots:[
          {x:50,y:3,label:"top of the head", correct:true, say:"Measure from the floor to the very top of his head. Nurse Kofi writes it down — then it goes on Eli's growth chart."},
          {x:50,y:46,label:"tummy", correct:false, say:"Height is measured right to the top of the head."},
          {x:44,y:86,label:"feet", correct:false, say:"His heels stay on the floor. Measure to the top of his head."}
        ]},
      {type:"lab", role:"Doctor", title:"Read the growth chart",
        instruction:"Each dot is Eli's height at one yearly checkup. The shaded lines show how lots of kids grow.",
        result:{draw:"growthChart"},
        ask:"What does Eli's chart show?",
        options:[
          {label:"He's growing steadily, following his own line", correct:true, say:"Yes! Eli's dots follow a line, year after year. Steady growth along your own line is what doctors look for."},
          {label:"He isn't growing at all", correct:false, say:"Look again — each dot is higher than the one before."},
          {label:"He should be on the top line", correct:false, say:"Any line can be healthy. Kids come in all sizes."}
        ],
        helpText:"Follow the dots from left to right. Do they keep going up, along one line?",
        doneText:"Percentile lines compare a child with lots of other kids the same age. Being on a lower line can be completely healthy."},
      {type:"journey", role:"Nurse", loop:false, modelNote:true,
        instruction:"This model shows how growth hormone helps Eli grow. Tap through the path.",
        closingMessage:"Hormones are chemical messengers. Glands make them, and the blood carries them all around the body.",
        nodes:[
          {key:"sleep", n:"1", label:"Sleep", say:"Most growth hormone is released while you sleep."},
          {key:"pit", n:"2", label:"Pituitary", say:"The pituitary gland, about the size of a pea, sits at the base of the brain. It's called the master gland."},
          {key:"blood", n:"3", label:"Into the blood", say:"Growth hormone travels in the blood."},
          {key:"bones", n:"4", label:"Bones grow", say:"Growth hormone helps bones and muscles grow."}
        ]},
      {type:"sort", role:"Nurse",
        instruction:"What decides how tall you grow? Sort each one.",
        bins:[{id:"genes", label:"Mostly set by your genes"},{id:"habits", label:"Habits that support healthy growth"}],
        items:[
          {label:"How tall your family is", bin:"genes", why:"Genes from your family set your growth pattern."},
          {label:"Getting enough sleep", bin:"habits", why:"Most growth hormone is released during sleep."},
          {label:"Eating healthy food", bin:"habits", why:"Good food gives your body what it needs to grow."},
          {label:"Being active", bin:"habits", why:"Activity helps your body stay strong as it grows."}
        ],
        doneText:"Genes set the pattern; sleep, food and activity help your body grow the way it's meant to."},
      {type:"decision", role:"Doctor",
        question:"Eli asks: “Will I always be the shortest?” What do you tell him?",
        options:[
          {text:"Kids grow at their own pace. What matters is steady growth along your own line — and we'll keep checking", note:"Honest and reassuring. Eli's chart shows healthy, steady growth."},
          {text:"Yes, forever", note:"Nobody can promise that. Kids grow at different times and speeds."},
          {text:"Eat lots of extra food and you'll catch up tonight", note:"Growth doesn't work overnight. Healthy food, sleep and activity support normal growth."}
        ]}
    ],
    drawing:{art:"🖍️📏", caption:"“My growth chart line goes UP!”",
      fact:"Eli drew his growth chart with all his dots. He can explain that growing steadily along your own line is healthy, whatever line it is."},
    fact:{title:"Growth fact", text:"The pituitary gland is about the size of a pea, but it's called the master gland. It makes growth hormone, which is mostly released while you sleep."},
    more:"Doctors measure kids at checkups and plot their height on a growth chart over time. Percentile lines compare a child with others the same age, and any line can be healthy — what matters is steady growth. Genes set your growth pattern, and sleep, healthy food and activity help support it.",
    followup:{title:"Eli grew again!", text:"“I'm still not the tallest, but my dot went up again. Right on my line!”"},
    sources:[
      {url:"https://kidshealth.org/en/kids/endocrine.html", supports:"Glands make hormones that travel in the blood; the pituitary is pea-sized, called the master gland, and makes growth hormone."},
      {url:"https://kidshealth.org/en/parents/growth-charts.html", supports:"Height measured and plotted over time; percentiles; any line can be healthy; steady growth along a child's own line."},
      {url:"https://kidshealth.org/en/teens/sleep-growth.html", supports:"Growth hormone is mostly released during sleep; genes set growth patterns; sleep, food and activity support normal growth."}
    ],
    simplified:["The growth chart is a simplified drawing; real charts are different for boys and girls.","The growth path shows four stops."],
    fiction:"Eli and his measurements are made up."
  },
{
    id:"zara-diabetes", specialty:"endo",
    name:"Zara", age:10, complaint:"“I kept feeling super thirsty and peeing loads. The doctor found out I have type 1 diabetes. What does that mean?”",
    look:{skin:"#a86f4a", shade:"#955f3d", hair:"#1b120c", hairStyle:"curly", shirt:"#5fb8e0", shorts:"#ffd166", shoes:"#e85f41"}, after:"cgmSensor",
    goal:"Learn how insulin works like a key, help check Zara's blood sugar, and know what to do if her sugar gets low.",
    ending:"Zara and her family are learning her diabetes plan with the diabetes team. It takes practice, and she'll have lots of help.",
    flow:[
      {type:"journey", role:"Doctor", loop:false, modelNote:true,
        instruction:"This model shows how insulin works — and what changes with type 1 diabetes. Tap through the path.",
        closingMessage:"With insulin from shots or a pump, Zara's cells can get the energy they need.",
        nodes:[
          {key:"food", n:"1", label:"Food → sugar", say:"Food is broken down into a sugar called glucose, which travels in the blood."},
          {key:"key", n:"2", label:"Insulin key", say:"Insulin comes from the pancreas. It works like a key that lets sugar into the cells."},
          {key:"cells", n:"3", label:"Cells", say:"Inside the cells, sugar is used for energy."},
          {key:"t1", n:"4", label:"Type 1", say:"In type 1 diabetes, the pancreas stops making insulin. Without the key, sugar builds up in the blood."},
          {key:"plan", n:"5", label:"Insulin plan", say:"So Zara gets insulin from shots or an insulin pump, following the plan from her diabetes team."}
        ]},
      {type:"lab", role:"Nurse", title:"Blood sugar check",
        instruction:"Help Zara check her blood sugar with a meter.",
        prep:[
          {icon:"🧼", label:"Wash hands", say:"Clean hands first."},
          {icon:"📍", label:"Finger prick", say:"A quick finger prick gives a tiny drop of blood."},
          {icon:"🩸", label:"Drop on the strip", say:"The drop goes on a test strip, and the meter reads it."}
        ],
        result:{draw:"glucoseMeter", args:{level:0.5}},
        ask:"Where is Zara's reading?",
        options:[
          {label:"Low", correct:false, say:"Look at the arrow again — it isn't in the low part."},
          {label:"In her target range", correct:true, say:"In her target range! Her diabetes team set that range just for her."},
          {label:"High", correct:false, say:"Look at the arrow again — it's in the middle, green part."}
        ],
        helpText:"Find the arrow on the screen. Which coloured part is it pointing at?",
        doneText:"Some kids also wear a sensor called a CGM that checks sugar levels through the day. A grown-up follows Zara's plan for every reading."},
      {type:"decision", role:"Doctor",
        question:"Zara asks: “Did I get diabetes from eating too many sweets?” What do you tell her?",
        options:[
          {text:"No. Eating sugar doesn't cause type 1 diabetes. Your immune system mistakenly attacked the cells in your pancreas that make insulin", note:"Exactly. It isn't anything Zara did — and it isn't her fault."},
          {text:"Yes, it's from eating sweets", note:"That's a myth. Sugar doesn't cause type 1 diabetes."},
          {text:"It's because you didn't exercise enough", note:"Type 1 diabetes isn't caused by anything Zara did."}
        ]},
      {type:"decision", role:"Nurse",
        question:"At school, Zara suddenly feels shaky, sweaty and very hungry. What should she do?",
        options:[
          {text:"Tell a grown-up right away — those can be signs of low blood sugar, and the grown-up follows her plan", note:"Yes! Telling a grown-up straight away is exactly right."},
          {text:"Keep quiet and wait for it to pass", note:"Low blood sugar needs help quickly. Tell a grown-up right away."},
          {text:"Go for a run to feel better", note:"A run won't fix it. Tell a grown-up right away so they can follow her plan."}
        ]}
    ],
    drawing:{art:"🖍️🔑", caption:"“Insulin is my key!”",
      fact:"Zara drew a big golden key opening a door into a cell. She can explain that insulin lets sugar into cells, and that in type 1 diabetes the pancreas stops making it."},
    fact:{title:"Insulin fact", text:"Insulin is a hormone made by the pancreas. It works like a key that lets sugar from food into your cells, where it's used for energy."},
    more:"In type 1 diabetes, the pancreas stops making insulin, so people take insulin through shots or a pump. They check blood sugar with a meter or a sensor called a CGM. Signs of low blood sugar can include feeling shaky, sweaty, very hungry, lightheaded, tired or moody — tell a grown-up right away. Kids with diabetes can play sports and do the things other kids do, with their plan.",
    followup:{title:"Zara played in the big match!", text:"“I checked my sugar before the game, just like my plan says. We won!”"},
    sources:[
      {url:"https://kidshealth.org/en/kids/type1.html", supports:"Insulin works like a key; the pancreas stops making insulin in type 1; peeing a lot and being very thirsty are common first signs."},
      {url:"https://kidshealth.org/en/parents/type1.html", supports:"Signs include needing to pee a lot, being thirstier than usual and feeling tired."},
      {url:"https://kidshealth.org/en/kids/treating-type1.html", supports:"Insulin by shots or pump; blood sugar checked with a meter or CGM; kids can play sports."},
      {url:"https://kidshealth.org/en/kids/low-blood-sugar.html", supports:"Low blood sugar signs: shaky, sweaty, very hungry, lightheaded, tired or moody; tell an adult."},
      {url:"https://medlineplus.gov/ency/patientinstructions/000964.htm", supports:"Sugar does not cause type 1 diabetes."},
      {url:"https://www.cdc.gov/diabetes/about/about-type-1-diabetes.html", supports:"Type 1 diabetes is caused by an autoimmune reaction that stops the body making insulin."}
    ],
    simplified:["The meter screen shows zones without numbers; each child's diabetes team sets their own targets.","The insulin path shows five stops."],
    fiction:"Zara and her readings are made up."
  }, {
    id:"ella-blood", specialty:"cardio",
    name:"Ella", age:9, complaint:"“I've been so tired lately, even after sleeping. My mum says I look pale.”",
    look:{skin:"#f1d7c3", shade:"#e2c2aa", hair:"#4a2c1a", hairStyle:"long", shirt:"#9bd6c9", shorts:"#c9b6f2"},
    goal:"Meet the parts of blood, read a simple blood test report, and learn how iron helps red blood cells.",
    ending:"Ella has a plan to rebuild her iron, and her energy should slowly come back over the next few months.",
    flow:[
      {type:"decision", role:"Nurse",
        question:"Ella needs a blood test and she's nervous about the needle. How do you help?",
        options:[
          {text:"Explain it honestly: a quick pinch, and it's over in a few minutes. She can squeeze your hand or look away", note:"Honest and kind. Blood tests feel like a quick pinprick, and having a plan helps."},
          {text:"Tell her it won't feel like anything at all", note:"She'll probably feel a quick pinch. If you say “nothing,” she may not trust you next time."},
          {text:"Do it fast before she notices", note:"Surprises make kids more scared. Explaining first works better."}
        ]},
      {type:"sort", role:"Lab scientist", art:"bloodSmear",
        instruction:"Lab scientist Bea looks at Ella's blood under a microscope. Match each part of blood to its job.",
        bins:[{id:"red", label:"Red blood cells"},{id:"white", label:"White blood cells"},{id:"plt", label:"Platelets"},{id:"plasma", label:"Plasma"}],
        items:[
          {label:"Carry oxygen using hemoglobin", bin:"red", why:"Red blood cells carry oxygen around your body using hemoglobin.", hint:"Which cells are red because of what they carry?"},
          {label:"Fight germs", bin:"white", why:"White blood cells are a key part of your immune system.", hint:"Which cells are the germ fighters?"},
          {label:"Help seal a cut", bin:"plt", why:"Platelets stick together to plug leaks when you get a cut.", hint:"These are the tiny bits that help a cut stop bleeding."},
          {label:"The yellowish liquid everything floats in", bin:"plasma", why:"Plasma is the liquid part of blood.", hint:"This isn't a cell at all — it's the liquid."}
        ],
        doneText:"Most blood cells are made in bone marrow, the soft middle of your bones."},
      {type:"lab", role:"Doctor", title:"Read the blood test",
        instruction:"Here is part of Ella's complete blood count (CBC). Read the report.",
        result:{draw:"labReport", args:{rows:[{label:"Red blood cells", level:0.2},{label:"Hemoglobin", level:0.15},{label:"White blood cells", level:0.5},{label:"Platelets", level:0.52}]}},
        ask:"What does the report show?",
        options:[
          {label:"Red blood cells and hemoglobin are low", correct:true, say:"Right. Fewer red cells and less hemoglobin means less oxygen is being carried — that's called anemia, and it can make you tired and pale. Another part of Ella's test showed low iron, so Dr. Ada thinks it's iron-deficiency anemia."},
          {label:"White blood cells are high", correct:false, say:"Look at the white blood cell row — its dot is in the typical zone."},
          {label:"Everything is typical", correct:false, say:"Look at the top two rows — their dots are in the low zone."}
        ]},
      {type:"sort", role:"Dietitian",
        instruction:"Dietitian Omari helps plan Ella's meals. Sort each food.",
        bins:[{id:"iron", label:"Rich in iron"},{id:"vitc", label:"Has vitamin C (helps the body absorb iron)"}],
        items:[
          {label:"Beans", bin:"iron", why:"Beans are a good source of iron."},
          {label:"Iron-fortified cereal", bin:"iron", why:"Fortified cereals have iron added."},
          {label:"Lean meat or fish", bin:"iron", why:"Meat, poultry and fish have iron."},
          {label:"Tofu", bin:"iron", why:"Tofu has iron too."},
          {label:"Oranges", bin:"vitc", why:"Vitamin C foods like oranges help the body absorb iron."},
          {label:"Strawberries", bin:"vitc", why:"Strawberries have vitamin C, which helps the body absorb iron."}
        ],
        doneText:"Eating iron-rich foods with vitamin C foods helps Ella's body build hemoglobin."},
      {type:"decision", role:"Doctor",
        question:"Dr. Ada's plan includes iron medicine. How do you explain it to Ella?",
        options:[
          {text:"The doctor chooses the iron medicine, a grown-up gives it, and with iron-rich food it usually takes a few months to build back up", note:"Clear and accurate. Iron supplements, usually for a few months, are the main treatment, chosen by the doctor."},
          {text:"Take extra so it works faster", note:"Never! Medicine is only for the amount the doctor chooses, and a grown-up gives it."},
          {text:"Just eat spinach forever and skip the medicine", note:"Food helps, but the doctor's plan with iron medicine is what rebuilds iron for most kids."}
        ]}
    ],
    drawing:{art:"🖍️🩸", caption:"“My red blood cells are getting their iron back!”",
      fact:"Ella drew red blood cells carrying oxygen. She can explain what red cells, white cells, platelets and plasma do."},
    fact:{title:"Blood fact", text:"Red blood cells carry oxygen using hemoglobin, and your body needs iron to make hemoglobin. Most blood cells are made in bone marrow, the soft middle of your bones."},
    more:"A complete blood count (CBC) counts the red cells, white cells and platelets in a blood sample, usually taken from a vein and sometimes from a finger prick. Iron-deficiency anemia is usually treated with iron supplements chosen by a doctor, often for at least 3 months, plus iron-rich foods. Iron medicine is stored where little kids can't reach it, because too much iron is dangerous for young children.",
    followup:{title:"A few months later, Ella races you down the hallway!", text:"“I'm not so tired anymore. And I actually like the iron cereal now!”"},
    sources:[
      {url:"https://kidshealth.org/en/kids/blood.html", supports:"Red cells carry oxygen using hemoglobin; white cells fight germs; platelets seal leaks; plasma is the liquid part."},
      {url:"https://kidshealth.org/en/parents/blood.html", supports:"Blood cells are made in bone marrow."},
      {url:"https://kidshealth.org/en/kids/word-cbc.html", supports:"A CBC counts the different blood cells."},
      {url:"https://kidshealth.org/en/parents/blood-tests.html", supports:"Blood is usually taken from a vein (a quick pinprick feeling), sometimes by fingerstick."},
      {url:"https://kidshealth.org/en/parents/ida.html", supports:"Iron-deficiency anemia: tiredness, paleness; diagnosed by blood test; treated with iron supplements for at least 3 months."},
      {url:"https://kidshealth.org/en/parents/iron.html", supports:"Iron-rich foods (fortified cereals, meat, fish, tofu, beans); vitamin C helps the body absorb iron."},
      {url:"https://medlineplus.gov/druginfo/meds/a682778.html", supports:"Accidental iron overdose is dangerous for young children; keep iron out of reach."}
    ],
    simplified:["The report shows only low, typical and high zones; real reports list numbers and ranges.","The microscope picture is a drawing."],
    fiction:"Ella, her symptoms and her test results are made up."
  }, {
    id:"kai-ankle", specialty:"ortho",
    name:"Kai", age:11, complaint:"“I landed funny at basketball and twisted my ankle. It's puffy and it hurts to walk.”",
    look:{skin:"#e8b98f", shade:"#d9a77c", hair:"#1b120c", hairStyle:"short", shirt:"#e85f41", shorts:"#1f3b36", shoes:"#ffd166"}, after:"ankleWrap",
    goal:"Use an X-ray to check for a broken bone, learn what a sprain is, and plan recovery with a physiotherapist.",
    ending:"Kai's ankle is wrapped and resting, and he has a plan with Physio Maya to get back on the court.",
    flow:[
      {type:"examine", role:"Nurse",
        instruction:"Find the part of Kai that's hurt.",
        tool:"🖐️", toolName:"your gentle hand", found:"Ow — yes, right there.",
        hotspots:[
          {x:42,y:81,label:"ankle", correct:true, say:"Kai's ankle — puffy, starting to bruise, and sore to stand on. He can still wiggle his toes."},
          {x:58,y:68,label:"knee", correct:false, say:"That's his knee. It feels fine."},
          {x:76,y:49,label:"wrist", correct:false, say:"That's his wrist — no problems there."}
        ]},
      {type:"decision", role:"Nurse",
        question:"While Kai waits for the doctor, how do you help his ankle?",
        options:[
          {text:"Rest it up on a pillow with an ice pack wrapped in a towel", note:"Spot on. Rest, ice wrapped in a towel for about 15–20 minutes, and raising the ankle all help with swelling."},
          {text:"Ask him to walk it off around the waiting room", note:"Walking on a hurt ankle can make it worse. Resting it comes first."},
          {text:"Put ice straight onto his bare skin for an hour", note:"Too cold for too long! Ice should be wrapped in a towel and used for about 15–20 minutes at a time."}
        ]},
      {type:"compare", role:"Doctor",
        instruction:"Here's Kai's ankle X-ray next to a healthy ankle. Check each bone, then decide.",
        startMsg:"Tap the bones to check them, then choose your answer below.",
        images:{left:{label:"Healthy ankle", draw:"ankleXray", args:{swollen:false}}, right:{label:"Kai's ankle", draw:"ankleXray", args:{swollen:true}}},
        zones:[
          {x:37,y:40,label:"shin bone (tibia)", correct:false, say:"The tibia looks smooth and whole."},
          {x:65,y:45,label:"thin bone (fibula)", correct:false, say:"The fibula looks whole too — no break line."},
          {x:47,y:77,label:"ankle bone", correct:false, say:"The ankle bones look normal. The grey cloud around them is swelling in the soft parts."}
        ],
        answer:{label:"I don't see a broken bone", say:"Right — the bones look whole on this X-ray. Ligaments don't show up well on a regular X-ray, so with all that swelling, this looks like a sprain: a stretched ligament."},
        helpText:"Check each bone. If none of them has a break, choose the button."},
      {type:"decision", role:"Doctor",
        question:"How do you explain a sprain to Kai?",
        options:[
          {text:"Ligaments are stretchy straps holding your bones together. One got overstretched, and it will heal with rest and the right exercises", note:"Clear and accurate. A sprain is an injury to a ligament."},
          {text:"Tell him his bone is broken", note:"The X-ray showed the bones are whole. A sprain hurts a ligament, not a bone."},
          {text:"Tell him nothing really happened", note:"Something did happen — a ligament got stretched. Naming it helps Kai understand his recovery plan."}
        ]},
      {type:"sort", role:"Physiotherapist",
        instruction:"Physio Maya makes Kai's recovery plan. Sort each activity into the right stage.",
        bins:[{id:"early", label:"First few days"},{id:"mid", label:"As it heals"},{id:"late", label:"When the doctor says OK"}],
        items:[
          {label:"Rest, ice, wrap, and raise it up", bin:"early", why:"Rest, Ice, Compression and Elevation — called RICE — help in the first days.", hint:"What does a fresh, puffy sprain need first?"},
          {label:"Gentle ankle circles", bin:"mid", why:"Gentle movement helps the ankle bend and turn again as it heals.", hint:"This is gentle — but not for the very first sore days."},
          {label:"Balance on one foot", bin:"mid", why:"Balance exercises help the ankle get steady and strong again.", hint:"This builds strength — what stage is that?"},
          {label:"Back to basketball, slowly", bin:"late", why:"Kai goes back to sport slowly, when the doctor says it's safe.", hint:"Who decides when it's safe to play again?"}
        ],
        doneText:"Kai has a plan — and a brace to protect his ankle while it heals."}
    ],
    drawing:{art:"🖍️🏀", caption:"“My ankle wrap is basketball orange!”",
      fact:"Kai drew himself balancing on one foot. He can explain that a sprain is a stretched ligament, and that ligaments hold bones together at joints."},
    fact:{title:"Sprain fact", text:"A sprain hurts a ligament (a bone-to-bone strap). A strain hurts a muscle or tendon. Both usually get better with rest and the right exercises."},
    more:"RICE stands for Rest, Ice, Compression and Elevation. Ice is wrapped in a towel and used for about 15–20 minutes at a time. A regular X-ray shows bones well but not ligaments, so if doctors need to see a ligament they can use other scans, like an MRI or an ultrasound.",
    followup:{title:"Kai shoots a hoop in the hospital garden!", text:"“Physio Maya says my balance is awesome now. I'm back at practice — slowly, like the doctor said.”"},
    sources:[
      {url:"https://kidshealth.org/en/parents/strains-sprains.html", supports:"A sprain is a stretched or torn ligament; a strain is a muscle or tendon injury."},
      {url:"https://kidshealth.org/en/teens/ankle-sprains.html", supports:"Ankle sprain symptoms; X-ray to check for a broken bone; support with a brace."},
      {url:"https://medlineplus.gov/ency/patientinstructions/000574.htm", supports:"X-ray looks for fractures; MRI for ligament injury."},
      {url:"https://kidshealth.org/en/parents/strains-sprains-sheet.html", supports:"RICE; ice wrapped in a towel for 15–20 minutes."},
      {url:"https://kidshealth.org/en/kids/physical-therapy.html", supports:"Physical therapists teach exercises for strength, movement and balance."},
      {url:"https://kidshealth.org/en/parents/phys-therapy.html", supports:"Return to activities with the doctor's OK."}
    ],
    simplified:["The recovery stages are a simplified plan; a real physiotherapist tailors exercises to each person.","The X-ray pictures are drawings."],
    fiction:"Kai and his basketball fall are made up."
  }, {
    id:"grace-pneumonia", specialty:"resp",
    name:"Grace", age:10, complaint:"“I've had a bad cough and a fever for days, and I'm sooo tired.”",
    look:{skin:"#8d5a3b", shade:"#7a4c31", hair:"#1b120c", hairStyle:"long", shirt:"#f6a6c1", shorts:"#5a4a8a", shoes:"#4a6fa5"},
    goal:"Listen for crackles, check oxygen, find pneumonia on a chest X-ray, and make a recovery plan.",
    ending:"Grace is heading home to rest and drink plenty, with her family keeping an eye on her breathing. Getting better can take a week or two — sometimes longer — and Dr. Ada will check on her.",
    flow:[
      {type:"examine", role:"Doctor",
        instruction:"Use the stethoscope to listen all around Grace's lungs.",
        tool:"🩺", toolName:"the stethoscope", found:"*cough cough*",
        hotspots:[
          {x:61,y:36,label:"lower left side of the chest", correct:true, say:"Low down on her left side you hear a crackling sound, like tiny bubbles popping. That's a clue something's going on in that part of the lung."},
          {x:40,y:29,label:"upper right side of the chest", correct:false, say:"Air sounds clear here. Listen lower down, on her other side."},
          {x:50,y:46,label:"tummy", correct:false, say:"That's her tummy. Lungs are higher up."}
        ]},
      {type:"lab", role:"Nurse", title:"Check her oxygen",
        instruction:"Clip the oximeter on Grace's finger and read the screen.",
        result:{draw:"oximeter", args:{spo2:96, pulse:96}},
        ask:"What does the oxygen number tell you?",
        options:[
          {label:"Oxygen 96% is in the healthy range", correct:true, say:"Right. Healthy oxygen is usually about 95–100%, so her body is getting enough oxygen right now."},
          {label:"Oxygen 96% is far too low", correct:false, say:"Look again — 96% is inside the healthy range of about 95 to 100%."}
        ],
        helpText:"Healthy oxygen is usually about 95 to 100%.",
        doneText:"That's one thing Dr. Ada thinks about when deciding whether Grace can get better at home."},
      {type:"compare", role:"Doctor", title:"Chest X-ray",
        instruction:"Compare healthy lungs with Grace's chest X-ray. Tap where her X-ray looks different.",
        images:{left:{label:"Healthy lungs", draw:"chestXray", args:{patch:false}}, right:{label:"Grace's X-ray", draw:"chestXray", args:{patch:true}}},
        zones:[
          {x:71,y:67,label:"lower part of a lung", correct:true, say:"That white, cloudy patch is where some tiny air sacs are filled with fluid instead of air. That's pneumonia — an infection in the lung."},
          {x:50,y:30,label:"windpipe", correct:false, say:"The windpipe looks normal. Look lower down, in the lungs."},
          {x:30,y:49,label:"other lung", correct:false, say:"This lung looks clear. Compare the other side."}
        ]},
      {type:"decision", role:"Doctor",
        question:"Grace's dad asks: “Does she need antibiotics?” How do you explain?",
        options:[
          {text:"It depends on the germ. Viruses cause most pneumonia in kids, and antibiotics don't work on viruses. If bacteria are the cause, I'll prescribe antibiotics", note:"Clear and honest. The doctor decides based on the likely germ."},
          {text:"Everyone with pneumonia needs antibiotics", note:"Antibiotics only work on bacteria. Viral pneumonia doesn't need them."},
          {text:"Pneumonia is caused by going out with wet hair", note:"That's a myth. Pneumonia is caused by germs like viruses and bacteria."}
        ]},
      {type:"sort", role:"Nurse",
        instruction:"Help Grace's family plan her recovery at home. Sort each idea.",
        bins:[{id:"help", label:"Helps Grace get better"},{id:"no", label:"Not a good idea right now"}],
        items:[
          {label:"Lots of rest", bin:"help", why:"Rest gives her body energy to fight the infection."},
          {label:"Drinking plenty of liquids", bin:"help", why:"Lots of liquids help while her body works to fight the infection."},
          {label:"Taking her medicine on schedule, if the doctor prescribes it", bin:"help", why:"Taking it on schedule for as long as the doctor says helps her recover and stops the infection spreading."},
          {label:"Going to football practice tomorrow", bin:"no", why:"Not yet — rest comes first while her body fights the infection."},
          {label:"Staying up late playing games", bin:"no", why:"Her body needs lots of sleep and rest right now."}
        ],
        doneText:"If her breathing gets harder, her family will get help from a doctor straight away."}
    ],
    drawing:{art:"🖍️🛌", caption:"“Me and my teddy, resting up.”",
      fact:"Grace drew herself tucked up in bed with a big glass of water. She can explain that pneumonia is an infection where some air sacs fill with fluid."},
    fact:{title:"Pneumonia fact", text:"Pneumonia is an infection in the lungs. Some of the tiny air sacs fill with fluid, which can show up as a white patch on a chest X-ray."},
    more:"Viruses cause most pneumonia in kids, and antibiotics don't work on viruses. Many kids with pneumonia get better at home with lots of rest and liquids. Some kids need care in hospital, for example if they need extra oxygen. Vaccines help protect against some kinds of pneumonia.",
    followup:{title:"Grace is back at school!", text:"“It took a while, but I'm not tired anymore. I even beat my brother at tag!”"},
    sources:[
      {url:"https://kidshealth.org/en/parents/pneumonia.html", supports:"Air sacs fill with fluid; viruses cause most pneumonia in kids; rest and plenty of liquids; antibiotics only for bacteria and taken on schedule; recovery times; when hospital care is needed; vaccines."},
      {url:"https://medlineplus.gov/ency/article/007690.htm", supports:"Crackles heard with a stethoscope; chest X-ray; oxygen measured with a pulse oximeter; many children treated at home."}
    ],
    simplified:["The chest X-ray is a drawing.","Grace's left side is on the right of the pictures, as when you face someone."],
    fiction:"Grace and her illness are made up."
