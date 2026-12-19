{
    id:"kenji-eeg", specialty:"neuro",
    name:"Kenji", age:10, complaint:"“I had a seizure last week. Everyone says my body shook, but I don't remember it. Today I'm having a brain-wave test.”",
    look:{skin:"#f0cfa8", shade:"#e2bb92", hair:"#1b120c", hairStyle:"short", shirt:"#b8e0d2", shorts:"#5a4a8a", shoes:"#4a6fa5"},
    goal:"Help with an EEG, learn what a seizure is, and teach seizure first aid to Kenji's friends.",
    ending:"Kenji's EEG is done. A neurologist will read it, and his doctors will use it to plan his care. His class is learning seizure first aid.",
    flow:[
      {type:"decision", role:"Nurse",
        question:"Kenji asks: “Will the EEG hurt? Will it shock me?” What do you say?",
        options:[
          {text:"No — the sensors just listen to your brain's signals. There are no shocks and it doesn't hurt. You'll need to keep still", note:"Honest and calming. The sticky paste can feel a bit odd, but it doesn't hurt."},
          {text:"It might zap you a little", note:"Not true! An EEG only records signals. It never sends shocks."},
          {text:"Don't ask questions", note:"Questions are great. Explaining helps Kenji feel calmer."}
        ]},
      {type:"coverage", role:"EEG technician", drawing:"eegHead", zoneSize:13, title:"Place the sensors",
        instruction:"EEG technician Sol places small sensors called electrodes on Kenji's head. Tap each spot to place one.",
        zones:[
          {x:50,y:16, label:"top of the head", say:"A dab of sticky paste holds each sensor in place."},
          {x:30,y:27, label:"front left", say:"Front left — placed."},
          {x:70,y:27, label:"front right", say:"Front right — placed."},
          {x:20,y:48, label:"left side", say:"Left side, above the ear."},
          {x:80,y:48, label:"right side", say:"Right side, above the ear."},
          {x:50,y:36, label:"middle", say:"Middle of the head — placed."}
        ],
        doneText:"Each sensor connects to the EEG machine, which records the brain's electrical signals as wavy lines."},
      {type:"lab", role:"Doctor", modelNote:true, title:"Brain waves (teaching model)",
        instruction:"Brain cells send tiny electrical signals all the time. Look at this teaching picture of brain waves.",
        result:{draw:"eegWave", args:{burst:true}},
        ask:"What is the big zig-zag in the middle?",
        options:[
          {label:"A sudden burst of extra electrical activity — like what happens during a seizure", correct:true, say:"That's right. A seizure happens when there's a sudden burst of extra electrical activity in the brain."},
          {label:"Kenji wiggling his eyebrows", correct:false, say:"Moving can change an EEG — that's why you keep still — but this burst is the teaching example of seizure activity."},
          {label:"The machine running out of ink", correct:false, say:"Ha! No — the burst is the teaching example of extra electrical activity."}
        ],
        helpText:"Compare the calm, small waves at the edges with the big zig-zag in the middle.",
        doneText:"An EEG records electrical activity. It doesn't measure how smart you are. A neurologist studies the recording, and Kenji's care team explains the results."},
      {type:"decision", role:"Doctor",
        question:"Kenji worries: “If I have epilepsy, can I still go to school and play sports?”",
        options:[
          {text:"Yes. Medicine helps most kids control their seizures, and most kids with epilepsy go to school and play sports, with some safety steps", note:"True and reassuring. His doctors will help plan any safety steps he needs."},
          {text:"No more sports, ever", note:"Most kids with epilepsy can play sports, with some safety steps."},
          {text:"Epilepsy means you have to stay home from school", note:"Most kids with epilepsy go to school like everyone else."}
        ]},
      {type:"sort", role:"Nurse",
        instruction:"Kenji's friends want to know how to help if he has a seizure. Sort each idea.",
        bins:[{id:"do", label:"Do"},{id:"dont", label:"Don't"}],
        items:[
          {label:"Stay calm and get a grown-up", bin:"do", why:"Getting a grown-up is the most important job for a friend."},
          {label:"Move hard or sharp things out of the way", bin:"do", why:"That keeps Kenji from bumping into things."},
          {label:"Put something soft under his head", bin:"do", why:"A jacket or cushion protects his head."},
          {label:"Put something in his mouth", bin:"dont", why:"Never put anything in someone's mouth during a seizure."},
          {label:"Hold him down", bin:"dont", why:"Don't hold him down. Stay nearby until it's over."}
        ],
        doneText:"A grown-up gently turns him onto his side, times the seizure, and calls for emergency help if it lasts longer than 5 minutes."}
    ],
    drawing:{art:"🖍️🧠", caption:"“My EEG wires made me look like a robot!”",
      fact:"Kenji drew himself with sensor wires all over his head. He can explain that a seizure is a sudden burst of extra electrical activity in the brain."},
    fact:{title:"Brain-wave fact", text:"Your brain cells talk to each other with tiny electrical signals. An EEG records those signals as wavy lines — without any shocks or pain."},
    more:"A normal EEG doesn't mean a seizure didn't happen — brain waves can look normal between seizures — so doctors put the EEG together with everything else they know. Epilepsy means having seizures more than once. Medicine helps most kids with epilepsy control their seizures, and most go to school and play sports with some safety steps. Seizure first aid for friends: stay calm, get a grown-up, move hard things away, put something soft under the head, never put anything in the mouth, and don't hold the person down.",
    followup:{title:"Kenji's class are first-aid helpers!", text:"“My whole class learned what to do. And my medicine is working really well.”"},
    sources:[
      {url:"https://kidshealth.org/en/parents/eeg.html", supports:"An EEG technician attaches electrodes with paste; it records brain wave patterns; no shocks or pain; keep still; a neurologist reads the results."},
      {url:"https://medlineplus.gov/ency/article/003931.htm", supports:"An EEG cannot be used to measure intelligence; a normal EEG does not mean that a seizure did not occur."},
      {url:"https://kidshealth.org/en/kids/epilepsy.html", supports:"Epilepsy means repeated seizures; a seizure is a burst of electrical activity; medicine helps most kids control seizures; school and sports with precautions."},
      {url:"https://www.cdc.gov/epilepsy/first-aid-for-seizures/index.html", supports:"Stay calm, move hard objects, cushion the head, turn onto the side, nothing in the mouth, don't hold down; time it and call emergency services after 5 minutes."},
      {url:"https://kidshealth.org/en/parents/seizures-sheet.html", supports:"Seizure first aid basics."}
    ],
    simplified:["The EEG picture is a teaching model, not a real recording.","A real EEG uses many more sensors than the six in the game.","In the game, a friend's main job is to get a grown-up; grown-ups handle the rest."],
    fiction:"Kenji and his seizure are made up."
  },
{
    id:"leo-tummy", specialty:"gastro",
    name:"Leo", age:5, complaint:"“My tummy hurts and I feel a bit sick after lunch.”",
    look:{skin:"#f7d7b8", shade:"#ecc6a2", hair:"#e0a43c", hairStyle:"short", shirt:"#9bd6c9", shoes:"#5fb8e0"},
    goal:"Follow food through the digestive system, and learn when a tummy ache is mild and when to get help.",
    ending:"Leo's tummy is settling down, and he knows to eat a little more slowly.",
    flow:[
      {type:"examine", role:"Nurse",
        instruction:"Find the spot Leo told you about.",
        tool:"🖐️", toolName:"your gentle hand", found:"Hear that? My tummy is GRUMBLING!", sound:"gurgle",
        hotspots:[
          {x:50,y:46,label:"tummy", correct:true, say:"There it is — Leo's tummy. The ache is mild, in the middle, and he has no fever."},
          {x:76,y:29,label:"arm", correct:false, say:"That's an arm. Nothing wrong there."},
          {x:50,y:12,label:"head", correct:false, say:"That's the head. Leo says his tummy is the problem, not his head."}
        ]},
      {type:"decision", role:"Nurse",
        question:"Leo says his tummy hurts, but he's still cracking jokes. How do you work out how worried to be?",
        options:[
          {text:"Ask him to point to exactly where it hurts", note:"Smart — where it hurts matters. A pain that moves to the lower right side would need the doctor right away."},
          {text:"Check whether he has a fever", good:true, note:"Good instinct — a fever along with tummy pain is a reason to see the doctor."},
          {text:"Assume it's nothing because he's still joking", note:"Kids in real pain don't always act like it — it's worth checking a bit more."}
        ]},
      {type:"decision", role:"Doctor",
        question:"Leo ate lunch fast and now has a mild ache in the middle, with no fever. How do you explain what's probably going on?",
        options:[
          {text:"Eating fast can mean swallowing extra air, which can make a tummy feel uncomfortable and gassy", note:"A clear, accurate explanation of why it probably happened."},
          {text:"Tell him his stomach is working hard to catch up on digesting", good:true, note:"Friendly and gentle — it frames this as his body doing its job."},
          {text:"Just say “you'll be fine” without explaining", note:"True, but Leo may feel better sooner if he understands why his tummy feels this way."}
        ]},
      {type:"journey", role:"Doctor", loop:false, modelNote:true,
        instruction:"This model follows Leo's lunch on its journey. Tap through each stop.",
        closingMessage:"Food's whole trip takes hours — and sometimes a day or more, depending on what you ate. Most tummy aches go away on their own — but tell a grown-up if one gets worse, moves to the lower right side, or comes with fever or throwing up.",
        nodes:[
          {key:"mouth", n:"1", label:"Mouth & esophagus", say:"Chewed food slides down a muscly tube called the esophagus to the stomach."},
          {key:"stomach", n:"2", label:"Stomach", say:"Strong stomach muscles churn the food with acids and enzymes into a thick, soupy mix."},
          {key:"small", n:"3", label:"Small intestine", say:"Most nutrients are absorbed here, through millions of tiny finger-like villi."},
          {key:"large", n:"4", label:"Large intestine", say:"Water is soaked up here, and what's left becomes poop."}
        ]}
    ],
    drawing:{art:"🖍️🍽️", caption:"“My tummy feels all better — can I have a snack?”",
      fact:"Leo drew himself feeling better. He can explain that food travels from the stomach to the small and large intestines, and that eating fast can give a tummy extra air."},
    fact:{title:"Digestion fact", text:"Food travels from your esophagus to your stomach, then through your small and large intestines. The whole trip takes hours — sometimes a day or more!"},
    more:"Your liver makes bile, which helps digest fat; the gallbladder stores bile until it's needed; and the pancreas makes juices that break down food — plus insulin, which helps control the sugar in your blood.",
    followup:{title:"Leo waves — mid-snack!", text:"“My tummy's totally fine now. Turns out I ate lunch way too fast. Thanks for not making a big deal of it!”"},
    sources:[
      {url:"https://kidshealth.org/en/kids/digestive-system.html", supports:"Path of food; most nutrients absorbed in the small intestine through villi; the large intestine removes water; digestion takes hours or sometimes days."},
      {url:"https://kidshealth.org/en/parents/digestive-system.html", supports:"Stomach churns food with acids and enzymes; it can take days for food to pass through; the pancreas makes insulin."},
      {url:"https://medlineplus.gov/ency/article/003887.htm", supports:"Normal transit time through the colon is roughly 30–40 hours, up to 72 hours."},
      {url:"https://www.niddk.nih.gov/health-information/digestive-diseases/gas-digestive-tract/symptoms-causes", supports:"Swallowing more air can lead to more gas."},
      {url:"https://kidshealth.org/en/parents/appendicitis.html", supports:"Pain moving to the lower right side, fever or vomiting are reasons to call the doctor."},
      {url:"https://www.niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works", supports:"The liver makes bile, the gallbladder stores it, the pancreas makes digestive juices."}
    ],
    simplified:["The digestion model shows four stops; real digestion also involves the liver, gallbladder and pancreas."],
    fiction:"Leo and his fast lunch are made up."
  },
{
    id:"hana-plate", specialty:"gastro",
    name:"Hana", age:8, complaint:"“I'm a really picky eater. Mum wants to know if my lunches have what my body needs.”",
    look:{skin:"#e8c39e", shade:"#d9ae86", hair:"#1b120c", hairStyle:"long", shirt:"#7ed3a1", shorts:"#4a6fa5"}, after:"waterBottle",
    goal:"Sort foods into the MyPlate groups, learn what nutrients do, and meet the liver, gallbladder and pancreas.",
    ending:"Hana has a rainbow lunch plan she helped choose herself.",
    flow:[
      {type:"decision", role:"Nurse",
        question:"Hana says she only likes plain pasta. How do you start the conversation?",
        options:[
          {text:"Ask which foods she does like in each colour, and build from there", note:"Lovely — starting from what she already likes makes new foods feel less scary."},
          {text:"Tell her she has to eat everything on her plate", note:"Pressure can make mealtimes stressful. Offering small tastes is a friendlier start."},
          {text:"Tell her picky eaters are naughty", note:"Lots of kids are picky. Being kind and curious works much better than labels."}
        ]},
      {type:"sort", role:"Dietitian", art:"myPlate",
        instruction:"Help Dietitian Omari build Hana a balanced plate. Sort each food into its MyPlate group.",
        bins:[{id:"fruit", label:"Fruits"},{id:"veg", label:"Vegetables"},{id:"grain", label:"Grains"},{id:"protein", label:"Protein foods"},{id:"dairy", label:"Dairy"}],
        items:[
          {label:"Apple slices", bin:"fruit", why:"Apples are a fruit. Fruits and vegetables have fiber, which helps keep poop soft.", hint:"It grows on a tree and tastes sweet."},
          {label:"Carrot sticks", bin:"veg", why:"Carrots are a vegetable.", hint:"It's crunchy, orange and grows in the ground."},
          {label:"Broccoli", bin:"veg", why:"Broccoli is a vegetable — like a tiny tree!", hint:"It looks like a little green tree."},
          {label:"Whole-wheat bread", bin:"grain", why:"Bread is a grain. Grains give your body carbohydrates, its main source of energy.", hint:"It's made from wheat."},
          {label:"Chicken", bin:"protein", why:"Chicken is a protein food. Protein helps build and repair muscles.", hint:"This group helps build muscles."},
          {label:"Beans", bin:"protein", why:"Beans count as protein foods (they can count as vegetables too).", hint:"Beans help build muscles, like meat does."},
          {label:"Yogurt", bin:"dairy", why:"Yogurt is dairy. Dairy has calcium, which helps build strong bones and teeth.", hint:"It's made from milk."}
        ],
        doneText:"MyPlate tip: make half your plate fruits and vegetables, and half your grains whole grains."},
      {type:"sort", role:"Doctor",
        instruction:"Dr. Ada introduces the “digestive helpers.” Match each job to the organ that does it.",
        bins:[{id:"liver", label:"Liver"},{id:"gall", label:"Gallbladder"},{id:"pancreas", label:"Pancreas"},{id:"stomach", label:"Stomach"}],
        items:[
          {label:"Makes bile, which helps digest fat", bin:"liver", why:"The liver makes bile, which helps break down fat.", hint:"It's the big organ that makes bile."},
          {label:"Stores bile until a meal", bin:"gall", why:"The gallbladder stores bile and squeezes it out when you eat.", hint:"Its name has “bladder” in it — a little storage bag."},
          {label:"Makes juices that break down food", bin:"pancreas", why:"The pancreas makes digestive juices that break down carbs, fats and proteins.", hint:"This organ makes two kinds of things — juices and a hormone."},
          {label:"Makes insulin, which controls blood sugar", bin:"pancreas", why:"The pancreas also makes insulin. Insulin isn't a digestive juice — it helps control the sugar in your blood.", hint:"The same organ that makes digestive juices."},
          {label:"Churns food with acids and enzymes", bin:"stomach", why:"Stomach muscles churn food with acids and enzymes.", hint:"Food lands here right after the esophagus."}
        ],
        doneText:"These helpers work together so your body can use the food you eat."},
      {type:"decision", role:"Doctor",
        question:"Hana asks: “Is there one magic food that makes you healthy?” What do you say?",
        options:[
          {text:"No single food does it all — your body needs a mix from all the groups", note:"Exactly. Different foods give your body different things it needs."},
          {text:"Yes — carrots!", note:"Carrots are great, but no single food has everything your body needs."},
          {text:"Yes — vitamin pills instead of food", note:"Food gives your body lots of good things at once. A doctor decides if anyone needs extra vitamins."}
        ]}
    ],
    drawing:{art:"🖍️🥗", caption:"“My lunchbox is a rainbow now!”",
      fact:"Hana drew her new rainbow lunch. She can name the five MyPlate food groups and explain what the liver, gallbladder and pancreas do."},
    fact:{title:"Food fact", text:"MyPlate has five food groups: fruits, vegetables, grains, protein foods and dairy. Try to make half your plate fruits and vegetables!"},
    more:"Carbohydrates (like bread, rice and pasta) are your body's main source of energy. Protein helps build and repair muscles. Calcium helps build strong bones and teeth. Fiber helps keep poop soft, and water helps fiber do its job.",
    followup:{title:"Hana shows you her lunchbox!", text:"“I tried a new vegetable every week. Snap peas are my new favourite!”"},
    sources:[
      {url:"https://www.myplate.gov/eat-healthy/what-is-myplate", supports:"The five food groups; make half your plate fruits and vegetables; make half your grains whole grains."},
      {url:"https://kidshealth.org/en/parents/sugar.html", supports:"Carbohydrates are the body's main energy source."},
      {url:"https://kidshealth.org/en/parents/feed-child-athlete.html", supports:"Protein helps build and repair muscles."},
      {url:"https://kidshealth.org/en/kids/minerals.html", supports:"Calcium helps build strong bones and teeth."},
      {url:"https://kidshealth.org/en/parents/fiber.html", supports:"Fiber keeps poop soft; water helps fiber move through."},
      {url:"https://www.niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works", supports:"The liver makes bile, the gallbladder stores it, and the pancreas makes digestive juices."},
      {url:"https://kidshealth.org/en/parents/digestive-system.html", supports:"The pancreas makes insulin to help control blood sugar."}
    ],
    simplified:["The plate picture is a simplified version of MyPlate.","Some foods fit more than one group — beans can count as a protein food or a vegetable."],
    fiction:"Hana and her lunches are made up."
  },
{
    id:"ivy-kidneys", specialty:"kidney",
    name:"Ivy", age:7, complaint:"“Why is my pee sometimes dark and sometimes really pale?”",
    look:{skin:"#f6d5c0", shade:"#ebc1a8", hair:"#a8471f", hairStyle:"puffs", shirt:"#ffd166", shorts:"#5fb8e0", shoes:"#e85f41"}, after:"waterBottle",
    goal:"Find the kidneys, follow how they clean the blood and make urine, and see how water changes pee colour.",
    ending:"Ivy's kidneys are healthy. She knows that pale yellow pee usually means she's drinking enough.",
    flow:[
      {type:"examine", role:"Nurse",
        instruction:"Ivy wants to know where her kidneys are. Tap the right spot.",
        found:"They're back there?",
        hotspots:[
          {x:64,y:42,label:"just below the ribs, toward the back", correct:true, say:"Yes! You have two kidneys, one on each side of your spine, just below your ribs, toward your back. Each one is about the size of your fist."},
          {x:50,y:30,label:"chest", correct:false, say:"That's where your lungs and heart are. Kidneys sit lower, toward your back."},
          {x:50,y:52,label:"lower tummy", correct:false, say:"That's near your bladder, where pee is stored. The kidneys are higher up, toward your back."}
        ]},
      {type:"journey", role:"Doctor", loop:false, modelNote:true,
        instruction:"This model shows how the kidneys clean blood and make urine (pee). Tap through the path.",
        closingMessage:"Your kidneys also keep the right balance of water and salts in your body.",
        nodes:[
          {key:"blood", n:"1", label:"Blood in", say:"Blood flows into the kidneys, carrying waste from all your busy cells."},
          {key:"filter", n:"2", label:"Filters", say:"Tiny filters clean the blood. Waste and extra water become urine; the clean blood goes back to the body."},
          {key:"ureter", n:"3", label:"Ureters", say:"Two thin tubes called ureters carry urine down to the bladder."},
          {key:"bladder", n:"4", label:"Bladder", say:"The bladder is a stretchy bag that stores urine until you go to the toilet."},
          {key:"urethra", n:"5", label:"Urethra", say:"When you pee, urine leaves the body through a tube called the urethra."}
        ]},
      {type:"slider", role:"Nurse", modelNote:true, model:"hydration",
        instruction:"Slide to change how much water Ivy drinks, and watch what happens to her pee colour.",
        sliderLabel:"How much water today?", ends:["Hardly any","Plenty"],
        stops:[
          {upTo:25, text:"Hardly any water: pee is dark — her body is saving water."},
          {upTo:50, text:"A little water: still quite dark. Time for a drink!"},
          {upTo:75, text:"More water: light yellow."},
          {upTo:100, text:"Plenty of water: pale yellow — that usually means she's drinking enough."}
        ],
        doneText:"Pee colour is a handy clue. If pee is ever red or brown, tell a grown-up."},
      {type:"sort", role:"Doctor",
        instruction:"Ivy asks what kidneys do all day. Sort each job.",
        bins:[{id:"kidney", label:"Kidney job"},{id:"other", label:"Another organ's job"}],
        items:[
          {label:"Filter waste out of the blood", bin:"kidney", why:"That's the kidneys' main job."},
          {label:"Make urine (pee)", bin:"kidney", why:"Waste and extra water become urine in the kidneys."},
          {label:"Balance water and salts", bin:"kidney", why:"Kidneys keep just the right amount of water and salts."},
          {label:"Pump blood around the body", bin:"other", why:"That's the heart's job."},
          {label:"Squeeze food into tiny pieces", bin:"other", why:"That's the stomach and intestines."}
        ],
        doneText:"Two bean-shaped kidneys, working day and night!"}
    ],
    drawing:{art:"🖍️💧", caption:"“My water bottle goes everywhere with me.”",
      fact:"Ivy drew her two bean-shaped kidneys and a big water bottle. She can explain that kidneys filter blood and make urine."},
    fact:{title:"Kidney fact", text:"You have two bean-shaped kidneys, each about the size of your fist. They filter waste and extra water out of your blood to make urine."},
    more:"Urine travels from the kidneys down two tubes called ureters to the bladder, which stores it until you go to the toilet. Pale yellow pee usually means you're drinking enough; dark pee means your body needs more water. If pee is ever red or brown, tell a grown-up.",
    followup:{title:"Ivy checks in!", text:"“I drink water at every break now. Pale yellow, every time!”"},
    sources:[
      {url:"https://www.niddk.nih.gov/health-information/kidney-disease/kidneys-how-they-work", supports:"Two bean-shaped kidneys, each about the size of a fist, below the ribs on either side of the spine; filter waste and extra water to make urine; balance water and salts."},
      {url:"https://kidshealth.org/en/kids/pee.html", supports:"Urine travels through the ureters to the bladder and out through the urethra; pale yellow when drinking enough; tell a grown-up about unusual colours."},
      {url:"https://kidshealth.org/en/kids/dehydration.html", supports:"Dark pee can mean you need more water."}
    ],
    simplified:["The kidney path shows five stops; each real kidney has many tiny filters.","Pee colour is shown in four shades."],
    fiction:"Ivy and her questions are made up."
  },
{
    id:"aisha-uti", specialty:"kidney",
    name:"Aisha", age:8, complaint:"“It stings when I pee, and I keep needing to go — even when hardly anything comes out.”",
    look:{skin:"#7a5236", shade:"#684530", hair:"#1b120c", hairStyle:"long", shirt:"#c9b6f2", shorts:"#2e4f7a", shoes:"#ffd166"},
    goal:"Check Aisha's sore tummy, run a urine dipstick test, explain a urinary tract infection, and learn habits that help prevent one.",
    ending:"Aisha's going home with medicine from Dr. Ada. The stinging should ease as the medicine works, and she'll keep taking it for the full course Dr. Ada prescribed.",
    flow:[
      {type:"examine", role:"Nurse",
        instruction:"Gently check where Aisha feels sore.",
        found:"It's a bit achy there.",
        hotspots:[
          {x:50,y:52,label:"lower tummy", correct:true, say:"Her lower tummy, just above her bladder, feels a little sore when you press gently."},
          {x:33,y:14,label:"ear", correct:false, say:"Her ears are fine. Ask her where it aches."},
          {x:42,y:72,label:"knee", correct:false, say:"Her knee is fine. Try her lower tummy."}
        ]},
      {type:"lab", role:"Lab scientist", title:"Urine dipstick test",
        instruction:"Help Lab scientist Bea test Aisha's pee sample.",
        prep:[
          {icon:"🥤", label:"Sample cup", say:"Aisha pees into a clean cup."},
          {icon:"🧪", label:"Dip the strip", say:"Bea dips a test strip with little coloured pads into the sample."},
          {icon:"⏩", label:"Skip the wait", say:"In real life the pads take a short while to change. In the game we skip ahead!"}
        ],
        result:{draw:"dipstick", args:{pads:[{label:"", color:"#f4eecb"},{label:"white blood cells", color:"#9b7fc4"},{label:"", color:"#f4eecb"},{label:"", color:"#f4eecb"}]}},
        ask:"Which pad changed colour?",
        options:[
          {label:"The white-blood-cell pad", correct:true, say:"That pad turned purple — a sign of white blood cells, which the body sends to fight germs."},
          {label:"None of them", correct:false, say:"Look again — one pad is a different colour."},
          {label:"All of them", correct:false, say:"Look again — only one pad changed."}
        ],
        helpText:"Find the pad that looks different from the others.",
        doneText:"The strip gives a clue. The lab also grows a culture from the sample to find which germ it is, so the doctor can choose the right medicine."},
      {type:"decision", role:"Doctor",
        question:"Aisha asks what's wrong. How do you explain?",
        options:[
          {text:"Germs called bacteria got into your urinary tract. Medicine called antibiotics can treat it", note:"Clear and true. Aisha will keep taking it for the full course Dr. Ada prescribed, even after she feels better."},
          {text:"It happened because you did something wrong", note:"A UTI isn't anyone's fault. Bacteria cause it."},
          {text:"Holding your pee in will make it go away", note:"Holding it in doesn't help. Going when you need to helps flush germs out."}
        ]},
      {type:"sort", role:"Nurse",
        instruction:"Help Aisha with habits that help prevent another UTI. Sort each one.",
        bins:[{id:"help", label:"Helps prevent UTIs"},{id:"no", label:"Doesn't help"}],
        items:[
          {label:"Drinking plenty of water", bin:"help", why:"Water helps flush germs out of the urinary tract."},
          {label:"Going to the toilet when you need to", bin:"help", why:"Don't hold it in — going when you need to helps."},
          {label:"Wiping from front to back", bin:"help", why:"Wiping front to back keeps germs from the bottom away from the urethra."},
          {label:"Holding pee in for a long time", bin:"no", why:"Holding it in can give germs a chance to grow."},
          {label:"Stopping medicine as soon as you feel better", bin:"no", why:"Keep taking it for the full course the doctor prescribed, even after you feel better."}
        ],
        doneText:"Good habits help — and if a UTI does happen, it's no one's fault."}
    ],
    drawing:{art:"🖍️🧪", caption:"“I saw the purple pad myself!”",
      fact:"Aisha drew the test strip with its purple pad. She can explain that a UTI is caused by bacteria and how to help prevent one."},
    fact:{title:"UTI fact", text:"A urinary tract infection (UTI) happens when bacteria get into the urinary tract. It can make peeing sting and make you need to go often."},
    more:"UTI signs can include stinging or burning when you pee, needing to go often or urgently, tummy or back pain, and sometimes a fever. A doctor can treat a UTI with antibiotics — keep taking them for the full course the doctor prescribed. Drinking water, not holding it in, and wiping from front to back all help prevent UTIs.",
    followup:{title:"Aisha feels great!", text:"“No more stinging. I took my medicine for the full course, and I keep my water bottle on my desk.”"},
    sources:[
      {url:"https://kidshealth.org/en/parents/urinary.html", supports:"UTIs are caused by bacteria; signs include burning, frequent or urgent peeing, belly or back pain, fever; urine tests; antibiotics; prevention habits including not holding it in and wiping front to back."},
      {url:"https://medlineplus.gov/ency/article/003584.htm", supports:"A dipstick changes colour for signs like white blood cells."},
      {url:"https://medlineplus.gov/ency/article/000505.htm", supports:"Antibiotics for UTI; finish the course; drink fluids."}
    ],
    simplified:["The dipstick drawing shows one changed pad; real strips test several things at once.","The urine culture happens off-screen."],
    fiction:"Aisha and her test results are made up."
  },
{
    id:"jonah-germs", specialty:"immune",
    name:"Jonah", age:7, complaint:"“I have a sore throat, and there are little lumps in my neck. Are they bad?”",
    look:{skin:"#e9c4a2", shade:"#dab08c", hair:"#5a3a22", hairStyle:"curly", shirt:"#7fc7e8", shorts:"#e85f41", shoes:"#2e4f7a"},
    goal:"Find Jonah's lymph nodes, meet the body's germ defenders, and follow how the immune system fights germs and remembers them.",
    ending:"Jonah's lymph nodes are doing their job while his body fights the germs. Dr. Ada will check his neck again at his next visit.",
    flow:[
      {type:"examine", role:"Doctor",
        instruction:"Gently feel for the lumps in Jonah's neck.",
        found:"That's them!",
        hotspots:[
          {x:42,y:20,label:"under the jaw", correct:true, say:"Small, soft lumps under his jaw. These are lymph nodes. They often swell a bit when the body is fighting a throat infection."},
          {x:50,y:46,label:"tummy", correct:false, say:"His tummy is fine. The lumps are in his neck."},
          {x:24,y:51,label:"hand", correct:false, say:"That's his hand. Try his neck, under the jaw."}
        ]},
      {type:"sort", role:"Nurse",
        instruction:"Your body has defenders that stop germs getting in. Match each defender to its job.",
        bins:[{id:"skin", label:"Skin"},{id:"mucus", label:"Mucus"},{id:"acid", label:"Stomach acid"},{id:"tears", label:"Tears"}],
        items:[
          {label:"A tough outside layer that keeps germs out", bin:"skin", why:"Unbroken skin is a wall that keeps most germs out."},
          {label:"Sticky stuff in your nose that traps germs", bin:"mucus", why:"Mucus traps germs and dust before they get further in."},
          {label:"Kills many germs that get swallowed", bin:"acid", why:"Strong stomach acid kills many germs in food and drink."},
          {label:"Wash germs out of your eyes", bin:"tears", why:"Tears rinse germs and dust away."}
        ],
        doneText:"If germs get past these defenders, the immune system's cells get to work."},
      {type:"journey", role:"Doctor", loop:false, modelNote:true,
        instruction:"This model shows how the immune system fights a germ. Tap through the path.",
        closingMessage:"Many immune cells gather in lymph nodes, like the ones in Jonah's neck — that's why they can swell while fighting germs.",
        nodes:[
          {key:"germ", n:"1", label:"Germ gets in", say:"A germ gets past the body's outside defenders."},
          {key:"phago", n:"2", label:"Phagocytes", say:"Cells called phagocytes gobble up germs."},
          {key:"lympho", n:"3", label:"Lymphocytes", say:"Cells called lymphocytes recognise this particular germ."},
          {key:"anti", n:"4", label:"Antibodies", say:"Some lymphocytes, called B cells, make antibodies that lock onto the germ."},
          {key:"memory", n:"5", label:"Memory", say:"Lymphocytes remember the germ, so the body can fight it faster next time."}
        ]},
      {type:"decision", role:"Nurse",
        question:"Jonah has a fever too. His mum asks: “Is a fever bad?” What do you say?",
        options:[
          {text:"A fever usually means the body is fighting an infection. It's one way the immune system works", note:"That's right. Rest and drinks help, and a grown-up keeps an eye on how he's doing."},
          {text:"A fever means something is very wrong", note:"Usually a fever is a sign the body is fighting an infection — the immune system at work."},
          {text:"Fevers are caused by being cold", note:"Fevers usually come from infections, not from being cold."}
        ]}
    ],
    drawing:{art:"🖍️🛡️", caption:"“My immune system is a superhero team!”",
      fact:"Jonah drew his white blood cells as superheroes chasing germs. He can explain that lymph nodes can swell when the body is fighting an infection."},
    fact:{title:"Immune fact", text:"Your immune system has cells that gobble up germs, cells that make antibodies, and cells that remember germs so you can fight them faster next time."},
    more:"Lymph nodes are small, bean-shaped parts of the lymphatic system. The spleen, thymus and tonsils are part of it too. When you have a throat infection, the lymph nodes in your neck can swell as immune cells get to work. A fever is usually a sign that your body is fighting an infection.",
    followup:{title:"Jonah's throat feels better!", text:"“The lumps went down. My superhero cells won!”"},
    sources:[
      {url:"https://kidshealth.org/en/kids/nose.html", supports:"Mucus traps germs and dust."},
      {url:"https://medlineplus.gov/ency/article/000821.htm", supports:"Skin, mucus, stomach acid and tears are barriers against germs."},
      {url:"https://kidshealth.org/en/kids/immune.html", supports:"Phagocytes eat germs; lymphocytes remember germs; B cells make antibodies."},
      {url:"https://kidshealth.org/en/parents/spleen-lymphatic.html", supports:"Lymph nodes in the neck swell with a throat infection; spleen, thymus and tonsils are part of the lymphatic system."},
      {url:"https://kidshealth.org/en/parents/fever.html", supports:"A fever is usually caused by infection and helps the immune system fight it."}
    ],
    simplified:["The immune path shows five stops; the real immune system has many more kinds of cells.","The 'superhero' cells are a fun way to picture them."],
    fiction:"Jonah and his sore throat are made up."
  },
