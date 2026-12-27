const RULES = {
 "notice": "This is general information, not a diagnosis. It cannot tell you that something is safe.",
 "advice": {
  "emergency": [
   "Get emergency help now",
   "Call your local emergency number (112 in India and the EU, 999 in the UK, 911 in the US) or go to an emergency department. Do not wait for this page."
  ],
  "urgent": [
   "Get medical advice today",
   "Contact a doctor or an urgent care line today."
  ],
  "soon": [
   "Book an appointment",
   "Show this to a doctor, even if it does not hurt."
  ],
  "none": [
   "No urgent sign was recognised",
   "This only means that no listed sign was ticked or found in your words. See a clinician if you are worried, if it gets worse, or if it lasts more than two weeks."
  ]
 },
 "signs": [
  {
   "id": "breathing",
   "level": "emergency",
   "label": "Trouble breathing, wheezing, or a tight chest or throat",
   "find": [
    "(?:trouble|difficulty|struggl\\w+|hard|problems?|can't|cannot|can not|unable to|barely|not able to)\\W+(?:\\w+\\W+){0,2}breath\\w*",
    "(?:short(?:ness)? of|out of) breath|breathless|gasping|wheez\\w*|chok(?:e|ing)",
    "(?:chest|throat)\\W+(?:\\w+\\W+){0,3}(?:tight\\w*|clos\\w+)|tight\\w*\\W+(?:\\w+\\W+){0,3}(?:chest|throat)",
    "(?:trouble|difficulty|struggl\\w+|hard|can't|cannot|unable to|barely)\\W+(?:\\w+\\W+){0,2}swallow\\w*",
    "breath\\w*\\W+(?:\\w+\\W+){0,3}(?:fast\\w*|rapid\\w*|quick\\w*|noisy|noisily|heav\\w+|labou?red|difficult|hard|shallow)\\b",
    "\\b(?:fast|faster|rapid|quick|noisy|labou?red|heavy|shallow|difficult)\\W+(?:\\w+\\W+){0,2}breathing",
    "\\bhoarse\\w*|voice\\W+(?:\\w+\\W+){0,2}(?:chang\\w*|gone|croaky|husky|weak)|(?:trouble|difficulty|struggl\\w+|can't|cannot|unable to|barely)\\W+(?:\\w+\\W+){0,3}(?:talk\\w*|speak\\w*)",
    "\\b(?:pauses?|stops?|stopped)\\b.{0,20}\\bbreath\\w*"
   ]
  },
  {
   "id": "face-swelling",
   "level": "emergency",
   "label": "Sudden swelling of the lips, mouth, face, tongue or throat",
   "find": [
    "(?:lips?|mouth|tongue|throat|face)\\b(?:\\W+(?!(?:no|not)\\b)\\w+){0,4}\\W+(?:swell\\w*|swollen|puff\\w*|balloon\\w*|huge)",
    "(?:swell\\w*|swollen|puff\\w*|bigger)\\W+(?:\\w+\\W+){0,3}(?:lips?|mouth|tongue|throat|face)\\b"
   ]
  },
  {
   "id": "glass-test",
   "level": "emergency",
   "label": "A rash that does not fade under a pressed glass, or looks like bruises or bleeding under the skin",
   "keeps_negation": true,
   "find": [
    "(?:does not|doesn't|didn't|did not|won't|will not|not|never|don't|do not)\\W+(?:\\w+\\W+){0,2}(?:fade|fading|blanch\\w*|disappear\\w*|go away|vanish)\\b.{0,40}\\b(?:press\\w*|glass|tumbler)",
    "(?:press\\w*|glass|tumbler)\\b.{0,50}(?:does not|doesn't|didn't|did not|won't|will not|not|still|stays?)\\b.{0,20}\\b(?:fade|fading|blanch\\w*|disappear\\w*|go away|vanish|there|visible|see)",
    "(?:stays?|remains?|still)\\b.{0,40}\\b(?:glass|tumbler)",
    "(?:purple|bruise.?like|blood)\\W+(?:\\w+\\W+){0,1}(?:patch\\w*|spots?|dots?|rash|blotch\\w*)",
    "bleeding under the skin|(?:rash|spots|dots)\\b.{0,20}\\blooks? like (?:tiny |small )?bruis\\w*",
    "\\brash\\b.{0,30}(?:not|n't) (?:go away|disappear|fade|vanish)\\b.{0,15}\\bpress\\w*"
   ]
  },
  {
   "id": "confused",
   "level": "emergency",
   "label": "Confusion, fainting, unusual drowsiness, or cold, clammy, grey or blue skin",
   "find": [
    "\\b(?:confus\\w+|disorient\\w+|faint(?:ed|ing|y)?|pass(?:ed|ing) out|unconscious|unresponsive|(?:very|really|so|unusually) (?:drowsy|sleepy)|floppy|collaps\\w+|can't (?:be )?w[ao]ken?)\\b",
    "\\b(?:clammy|(?:lips|skin|tongue)\\W+(?:\\w+\\W+){0,3}(?:blue|grey|gray))\\b",
    "\\b(?:seizures?|convuls\\w+|(?:a|had|having|has) fits?\\b(?! of)|slur\\w*|limp|agitated|dizz\\w+|light-?headed|black(?:ed|ing) out|(?:loss of|lost|losing) consciousness|drows\\w+)",
    "not making (?:any |much )?sense|not respond\\w*|not (?:feeding|drinking)|(?:won't|refus\\w+(?: to)?) (?:feed|drink)\\w*",
    "(?:difficult|hard|struggl\\w+|unable|can't|cannot|couldn't|won't)\\W+(?:\\w+\\W+){0,2}w[ao]k(?:e|en|ing)\\b|\\b(?:sleepier|more sleepy|more tired) than\\b",
    "(?:weak|high.?pitched|continuous|constant|non-?stop|unusual)\\W+(?:\\w+\\W+){0,3}cry\\w*|\\bcry\\w*\\W+(?:\\w+\\W+){0,2}(?:high.?pitched|non-?stop)",
    "(?:not|n't|no)\\W+(?:\\w+\\W+){0,3}(?:pee\\w*|wee\\w*|urin\\w+|wet nappy|wet nappies)\\b.{0,30}\\b(?:hours|day|today)",
    "\\b(?:blue|bluish|grey|gray|ashen)\\b\\W+(?:\\w+\\W+){0,3}(?:skin|lips?|tongue|face)\\b|(?:skin|lips?|tongue|face|he|she|they|i)\\W+(?:\\w+\\W+){0,2}(?:gone|went|turn\\w*|look\\w*|is|are)\\W+(?:\\w+\\W+){0,2}(?:pale|blue|bluish|grey|gray|ashen)\\b(?!\\W+(?:patch|spot|mark))",
    "\\b(?:pale|blue|mottled|blotchy)\\b.{0,40}\\b(?:cold|clammy)\\b|\\b(?:cold|clammy)\\b.{0,40}\\b(?:pale|mottled|blotchy)\\b|\\bmottled\\b",
    "(?:unable to|can't|cannot|won't|not|struggl\\w+ to)\\W+(?:\\w+\\W+){0,2}(?:stay|keep\\W+(?:\\w+\\W+){0,2}eyes)\\W+(?:awake|open)|keep\\W+(?:their|his|her|my) eyes open"
   ]
  },
  {
   "id": "stiff-neck",
   "level": "emergency",
   "label": "A rash with a stiff neck or pain from bright light",
   "find": [
    "stiff\\W+(?:\\w+\\W+){0,1}neck|neck\\W+(?:\\w+\\W+){0,3}stiff\\w*",
    "(?:light|lights)\\W+(?:\\w+\\W+){0,3}(?:hurts?|painful|bother\\w*)\\b.{0,10}eyes?|(?:bothered by|can't stand|sensitive to)\\W+(?:the |bright )*light",
    "\\blights?\\b.{0,30}\\bhurt\\w*|(?:pain|hurt\\w*)\\b.{0,30}\\bbright lights?|(?:can't|cannot|can not|won't)\\W+(?:\\w+\\W+){0,2}(?:look at|stand|bear)\\W+(?:\\w+\\W+){0,2}lights?"
   ]
  },
  {
   "id": "peeling",
   "level": "emergency",
   "label": "Widespread blisters or peeling skin, or sores in the mouth or eyes with a rash",
   "find": [
    "skin\\W+(?:\\w+\\W+){0,4}(?:peel\\w*|coming off|sheets)\\b.{0,60}\\b(?:mouth|eyes?|fever|temperature|all over|body|medicine|tablets?|antibiotic\\w*)",
    "(?:blister\\w*|sores?|ulcers?)\\b.{0,60}\\b(?:in|inside|on)\\b.{0,12}\\b(?:mouth|lips|eyes?)\\b.{0,80}\\b(?:rash|skin|body)",
    "(?:rash|blister\\w*)\\b.{0,60}\\b(?:sores?|blisters?|ulcers?)\\W+(?:\\w+\\W+){0,3}(?:mouth|lips|eyes?)",
    "blister\\w*\\W+(?:\\w+\\W+){0,3}(?:all over|most of|whole|across)\\W+(?:\\w+\\W+){0,3}(?:body|skin|me)",
    "\\brash\\b.{0,60}\\bpeel\\w*|\\bpeel\\w*\\b.{0,40}\\brash",
    "(?:spread\\w*|all over|whole body|across|everywhere)\\b.{0,60}\\b(?:new|started|starting|taking|took|after)\\b.{0,25}\\b(?:medicines?|medication|tablets?|antibiotics?|pills?|drug)\\b|\\b(?:new|started|starting|taking|took)\\b.{0,25}\\b(?:medicines?|medication|tablets?|antibiotics?|pills?|drug)\\b.{0,60}\\brash\\b.{0,30}\\b(?:spread\\w*|all over|whole body|everywhere)",
    "\\b(?:circular|round|ring\\w*|target|bull'?s.?eye)\\b.{0,40}\\bdark\\w*\\b.{0,12}\\b(?:middle|cent(?:re|er))"
   ]
  },
  {
   "id": "hot-skin-unwell",
   "level": "emergency",
   "label": "Hot, painful, swollen skin and feeling very unwell, such as a high temperature or a fast heartbeat",
   "find": [
    "(?:hot|swollen|swelling)\\b.{0,80}\\b(?:high temperature|high fever|fever|shiver\\w*|shaking|heart(?:beat)? (?:is )?(?:racing|fast|pounding)|racing heart|fast heart\\w*)",
    "(?:high temperature|high fever|fever|shiver\\w*|racing heart|fast heart\\w*)\\b.{0,80}\\b(?:hot|swollen|swelling)",
    "(?:hot|swollen|swelling)\\b.{0,80}\\b(?:very unwell|really unwell|very ill|vomit\\w*)"
   ]
  },
  {
   "id": "burn",
   "level": "emergency",
   "label": "A burn that is large or deep, on the face or genitals, or from a chemical or electricity",
   "find": [
    "\\b(?:burn(?:t|ed)?|scald(?:ed)?)\\b.{0,40}\\b(?:large|deep|huge|acid|bleach|chemicals?|electric\\w*|face|eyes?|genitals?|groin|bottom|charred|white)\\b",
    "\\b(?:large|deep|huge|chemical|acid|electric\\w*)\\W+(?:\\w+\\W+){0,1}(?:burn|scald)s?\\b"
   ]
  },
  {
   "id": "fever",
   "level": "urgent",
   "label": "A rash with a high temperature",
   "find": [
    "\\b(?:fever\\w*|high temperature|temperature of|shiver\\w*|3[89](?:\\.\\d)? ?(?:c\\b|degrees|\u00b0)|10[1-5](?:\\.\\d)? ?(?:f\\b|degrees|\u00b0))",
    "\\b(?:burning up|hotter than usual|hot to (?:the )?touch all over|(?:very )?low temperature|chills|sweats|flu.?like)\\b"
   ]
  },
  {
   "id": "infection",
   "level": "urgent",
   "label": "Skin that is painful, hot and swollen, or has pus, spreading redness or a red line",
   "find": [
    "\\bpus\\b|red (?:line|streak)s?|oozing|weeping",
    "(?:hot|warm)\\b.{0,30}\\b(?:swollen|swelling|painful|sore|throb\\w*)",
    "(?:swollen|swelling|painful|sore|throb\\w*)\\b.{0,30}\\b(?:hot|warm)\\b",
    "(?:redness|red area|red skin)\\b.{0,30}\\bspread\\w*|spread\\w*\\W+(?:\\w+\\W+){0,2}redness|\\bseptic\\b|\\binfected\\b",
    "\\bdehydrat\\w*|\\bfewer wet nappies|swollen glands|\\bswelling under\\W+(?:\\w+\\W+){0,2}skin|(?:not able|unable) to (?:wee|pee|urinate)|(?:can't|cannot) (?:wee|pee|urinate)",
    "(?:red|redness|swell\\w*)\\b.{0,30}\\b(?:painful|sore|tender)\\b.{0,30}\\b(?:hot|warm)\\b",
    "\\bdischarge\\b.{0,30}\\bskin|\\bskin\\b.{0,30}\\bdischarge|\\b(?:cut|wound|scratch|bite|graze)\\b.{0,40}\\b(?:painful|swollen|red|warm|hot)\\b"
   ]
  },
  {
   "id": "eye",
   "level": "urgent",
   "label": "A rash, blisters or a sting close to an eye or the mouth, or a change in your sight",
   "find": [
    "(?:rash|blister\\w*|spots|shingles|sores?|swell\\w*|swollen)\\b.{0,40}\\b(?:near|around|by|close to|next to|beside|on|in)\\W+(?:\\w+\\W+){0,2}(?:eyes?|eyelids?)\\b",
    "(?:eyes?|eyelids?)\\b.{0,25}\\b(?:rash|blister\\w*|swell\\w*|swollen)",
    "\\b(?:rash|shingles|blister\\w*)\\b.{0,40}\\bnose\\b|\\b(?:stung|sting|bitten|bite)\\b.{0,40}\\b(?:mouth|throat|tongue|eyes?)\\b|\\b(?:vision|eyesight|blurr\\w*)\\b|\\bred (?:lips|tongue)\\b"
   ]
  },
  {
   "id": "spreading",
   "level": "urgent",
   "label": "A rash that is spreading, painful, blistering or peeling",
   "find": [
    "spread\\w*\\W+(?:\\w+\\W+){0,3}(?:fast|quick\\w*|rapid\\w*|hours?|overnight|today)",
    "(?:doubled|tripled|twice)\\b.{0,25}\\b(?:size|big|large|since|today|yesterday)",
    "(?:fast|quick\\w*|rapid\\w*)\\W+(?:\\w+\\W+){0,1}spread\\w*",
    "(?:severe|unbearable|extreme|excruciating|agonis\\w+|agoniz\\w+)\\W+(?:\\w+\\W+){0,1}pain|(?:very|extremely|really) painful",
    "(?:bigger|larger|worse|grow\\w*)\\W+(?:\\w+\\W+){0,2}(?:fast|quick\\w*|rapid\\w*|by the hour|overnight)|(?:fast|quick\\w*|rapid\\w*)\\W+(?:getting |becoming )?(?:bigger|larger|worse|growing)|(?:a lot of|intense|terrible|awful|bad) pain|(?:very|really|extremely) sore",
    "\\bpainful\\W+(?:\\w+\\W+){0,2}(?:rash|spots|blisters?)|\\b(?:rash|spots|blisters?)\\W+(?:\\w+\\W+){0,3}(?:painful|hurts?|hurting|burns)\\b|\\b(?:rash|hives|shingles)\\b.{0,40}\\bpain\\b",
    "\\bblistering\\b|\\brash\\W+(?:\\w+\\W+){0,4}blister\\w*|\\bblister\\w*\\W+(?:\\w+\\W+){0,2}rash",
    "\\bpeel\\w*\\W+(?:\\w+\\W+){0,1}skin|skin\\W+(?:\\w+\\W+){0,4}peel\\w*",
    "\\b(?:rash|hives|redness|spots)\\b.{0,25}\\bspread\\w*|\\bspread\\w*\\W+(?:\\w+\\W+){0,2}(?:rash|hives)|\\b(?:rash|hives|spots)\\b.{0,40}\\b(?:all over|whole body|most of|everywhere|[5-9]\\d ?%)",
    "\\b(?:rash|hives|chickenpox|shingles|measles|bite|sting|stung)\\b.{0,60}\\b(?:vomit\\w*|being sick|throwing up|tummy pain|worse|more unwell)\\b|\\bhives\\b.{0,20}\\b(?:back|keeps?|return\\w*)",
    "\\b(?:measles|very unwell|suddenly)\\b.{0,30}\\b(?:worse|bigger)\\b|\\bmeasles\\b|\\brash\\b.{0,40}\\b(?:very|really) (?:unwell|ill|poorly)"
   ]
  },
  {
   "id": "higher-risk",
   "level": "urgent",
   "label": "A rash in a newborn, in pregnancy, with a weak immune system, or after a serious allergic reaction in the past",
   "find": [
    "\\b(?:newborn\\w*|(?:\\d+|one|two|three|few)[ -](?:day|week)s?[ -]old|pregnan\\w*|immun\\w+ system|immun(?:o|e)[ -]?(?:suppress\\w*|compromis\\w*)|chemo\\w*|transplant)\\b.{0,80}\\b(?:rash|spots|blister\\w*|chickenpox|shingles|measles|cellulitis|sores?|infect\\w*)\\b",
    "\\b(?:rash|spots|blister\\w*|chickenpox|shingles|measles|cellulitis|sores?|infect\\w*)\\b.{0,80}\\b(?:newborn\\w*|(?:\\d+|one|two|three|few)[ -](?:day|week)s?[ -]old|pregnan\\w*|immun\\w+ system|immun(?:o|e)[ -]?(?:suppress\\w*|compromis\\w*)|chemo\\w*|transplant)\\b",
    "serious allergic reaction|\\banaphyla\\w*|\\bepi-?pen"
   ]
  },
  {
   "id": "mole",
   "level": "soon",
   "label": "A mole that is new or has changed, or is painful, itchy, bleeding or crusty",
   "find": [
    "\\b(?:moles?|freckles?|(?:brown|black|dark) (?:spot|mark|patch))\\b.{0,80}\\b(?:chang\\w*|grow\\w*|grew|grown|bigger|larger|darker|new|bleed\\w*|bled|itch\\w*|crust\\w*|painful|sore|uneven|irregular|jagged|colou?rs?|shape)",
    "\\b(?:new|chang\\w*|grow\\w*|bleed\\w*|itch\\w*|crust\\w*|uneven|irregular)\\W+(?:\\w+\\W+){0,3}moles?\\b",
    "\\bmoles?\\b.{0,80}\\b(?:swollen|inflamed|oozing|raised|scab\\w*|hurts?)\\b"
   ]
  },
  {
   "id": "not-healing",
   "level": "soon",
   "label": "A mark, lump or sore that is growing, getting worse or not gone after a few weeks, or a dark area under a nail with no injury",
   "keeps_negation": true,
   "find": [
    "(?:not|n't|never|won't)\\W+(?:\\w+\\W+){0,2}(?:heal\\w*|gone|go away|going away|clear\\w*)",
    "\\bkeeps?\\W+(?:\\w+\\W+){0,1}(?:scab\\w*|bleeding|crusting|coming back|opening|returning)|scabbing over",
    "(?:for|over|past|last)\\W+(?:\\w+\\W+){0,2}(?:weeks|months|years)",
    "(?:dark|black|brown)\\b.{0,20}\\b(?:under|beneath|in)\\W+(?:\\w+\\W+){0,3}(?:thumb|finger|toe)?nails?\\b",
    "\\b(?:new|growing|firm|hard|shiny|unusual|strange)\\W+(?:\\w+\\W+){0,2}(?:lumps?|bumps?|growths?|sores?|marks?)\\b|\\b(?:lump|bump|growth|sore)\\b.{0,40}\\b(?:grow\\w*|bigger|larger|bleed\\w*|bled|crust\\w*)",
    "(?:lasted|lasting|still (?:there|here) after|after)\\W+(?:\\w+\\W+){0,4}(?:weeks|months|years)",
    "\\b(?:not|n't|never|without)\\W+(?:\\w+\\W+){0,2}(?:improv\\w*|get\\w* better|work\\w*|help\\w*)\\b",
    "\\b(?:come|came|comes|coming) back\\b|\\b(?:chang\\w*|bec[ao]me|get\\w*|got) worse|\\bspread\\w*\\W+(?:\\w+\\W+){0,3}(?:other parts|elsewhere)",
    "\\b(?:growth|lump|unusual patch)\\b",
    "\\b(?:swelling|swollen)\\b.{0,30}\\b(?:neck|armpit|groin|scalp)\\b|\\bscalp\\b.{0,20}\\b(?:red|swollen)|\\bstill\\b.{0,60}\\b(?:weeks|months)\\b|\\bsandpaper|\\bstrawberry"
   ]
  }
 ],
 "clause": "[.;!?\\n]+|,|\\b(?:but|however|although|though|except)\\b",
 "negation": "\\b(?:no|not|without|never|none|isn't|wasn't|aren't|doesn't|don't|didn't|haven't|hasn't|nor|neither|denies|free of)\\b(?:\\W+(?!and\\b(?! )|then\\b)[\\w']+){0,5}\\W*$",
 "blocked": [
  {
   "id": "diagnosis",
   "find": [
    "\\b(?:you (?:likely |probably |definitely |clearly |may |might )?have|you are suffering from|you're suffering from|this is (?:likely |probably |definitely |clearly |almost certainly )?(?:a |an )?|(?:it|this) (?:looks|appears|seems)(?: to be| like)? (?:a |an )?|(?:consistent with|indicative of|suggestive of|suggests|diagnos\\w+(?: is| of)?) (?:a |an )?)\\s*(?:\\w+\\s+){0,2}(?:eczema|dermatitis|psoriasis|acne|rosacea|ringworm|tinea|shingles|herpes|impetigo|cellulitis|hives|urticaria|scabies|melanoma|carcinoma|cancer|vitiligo|measles|chickenpox|infection|allergy|allergic reaction|lupus|warts?|folliculitis|candida|yeast)\\b"
   ]
  },
  {
   "id": "medicine",
   "find": [
    "\\b\\d+(?:\\.\\d+)?\\s?(?:mg|mcg|ml|milligrams?|millilitres?|percent|%)(?!\\w)",
    "\\b(?:hydrocortisone|clobetasol|betamethasone|mometasone|prednis\\w+|steroids?|antibiotics?|amoxicillin|flucloxacillin|doxycycline|clindamycin|isotretinoin|tretinoin|adapalene|retinoids?|benzoyl peroxide|clotrimazole|miconazole|terbinafine|ketoconazole|fluconazole|aciclovir|acyclovir|ivermectin|permethrin|ibuprofen|aspirin|paracetamol|acetaminophen|cetirizine|loratadine|diphenhydramine|antihistamines?)\\b"
   ]
  },
  {
   "id": "false-reassurance",
   "find": [
    "\\b(?:nothing (?:serious|to worry about)|not (?:serious|dangerous|cancer\\w*)|harmless|benign|(?:no|don't|do not) need (?:to|for a) (?:see|visit|doctor|clinician|call|worry|go)|no reason to (?:worry|see)|perfectly (?:safe|normal|healthy)|safe to ignore|will (?:clear|go away|heal) (?:up )?(?:on its own|by itself))"
   ]
  }
 ]
};
