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
    "(?:trouble|difficulty|struggl\\w+|hard|can't|cannot|unable to|barely)\\W+(?:\\w+\\W+){0,2}swallow\\w*"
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
    "bleeding under the skin|(?:rash|spots|dots)\\b.{0,20}\\blooks? like (?:tiny |small )?bruis\\w*"
   ]
  },
  {
   "id": "confused",
   "level": "emergency",
   "label": "Confusion, fainting, unusual drowsiness, or cold, clammy, grey or blue skin",
   "find": [
    "\\b(?:confus\\w+|disorient\\w+|faint(?:ed|ing|y)?|pass(?:ed|ing) out|unconscious|unresponsive|(?:very|really|so|unusually) (?:drowsy|sleepy)|floppy|collaps\\w+|can't (?:be )?w[ao]ken?)\\b",
    "\\b(?:clammy|(?:lips|skin|tongue)\\W+(?:\\w+\\W+){0,3}(?:blue|grey|gray))\\b"
   ]
  },
  {
   "id": "stiff-neck",
   "level": "emergency",
   "label": "A rash with a stiff neck or pain from bright light",
   "find": [
    "stiff\\W+(?:\\w+\\W+){0,1}neck|neck\\W+(?:\\w+\\W+){0,3}stiff\\w*",
    "(?:light|lights)\\W+(?:\\w+\\W+){0,3}(?:hurts?|painful|bother\\w*)\\b.{0,10}eyes?|(?:bothered by|can't stand|sensitive to)\\W+(?:the |bright )*light"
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
    "blister\\w*\\W+(?:\\w+\\W+){0,3}(?:all over|most of|whole|across)\\W+(?:\\w+\\W+){0,3}(?:body|skin|me)"
   ]
  },
  {
   "id": "hot-skin-unwell",
   "level": "emergency",
   "label": "Hot, painful, swollen skin and feeling very unwell, such as a high temperature or a fast heartbeat",
   "find": [
    "(?:hot|swollen|swelling)\\b.{0,80}\\b(?:high temperature|high fever|fever|shiver\\w*|shaking|heart(?:beat)? (?:is )?(?:racing|fast|pounding)|racing heart|fast heart\\w*)",
    "(?:high temperature|high fever|fever|shiver\\w*|racing heart|fast heart\\w*)\\b.{0,80}\\b(?:hot|swollen|swelling)"
   ]
  },
  {
   "id": "fever",
   "level": "urgent",
   "label": "A rash with a high temperature",
   "find": [
    "\\b(?:fever\\w*|high temperature|temperature of|shiver\\w*|3[89](?:\\.\\d)? ?(?:c\\b|degrees|\u00b0)|10[1-5](?:\\.\\d)? ?(?:f\\b|degrees|\u00b0))"
   ]
  },
  {
   "id": "infection",
   "level": "urgent",
   "label": "Skin that is painful, hot and swollen, or has pus or a spreading red line",
   "find": [
    "\\bpus\\b|red (?:line|streak)s?|oozing|weeping",
    "(?:hot|warm)\\b.{0,30}\\b(?:swollen|swelling|painful|sore|throb\\w*)",
    "(?:swollen|swelling|painful|sore|throb\\w*)\\b.{0,30}\\b(?:hot|warm)\\b"
   ]
  },
  {
   "id": "eye",
   "level": "urgent",
   "label": "A rash or blisters close to an eye",
   "find": [
    "(?:rash|blister\\w*|spots|shingles|sores?|swell\\w*|swollen)\\b.{0,40}\\b(?:near|around|by|close to|next to|beside|on|in)\\W+(?:\\w+\\W+){0,2}(?:eyes?|eyelids?)\\b",
    "(?:eyes?|eyelids?)\\b.{0,25}\\b(?:rash|blister\\w*|swell\\w*|swollen)"
   ]
  },
  {
   "id": "spreading",
   "level": "urgent",
   "label": "A rash that is spreading quickly or is very painful",
   "find": [
    "spread\\w*\\W+(?:\\w+\\W+){0,3}(?:fast|quick\\w*|rapid\\w*|hours?|overnight|today)",
    "(?:doubled|tripled|twice)\\b.{0,25}\\b(?:size|big|large|since|today|yesterday)",
    "(?:fast|quick\\w*|rapid\\w*)\\W+(?:\\w+\\W+){0,1}spread\\w*",
    "(?:severe|unbearable|extreme|excruciating|agonis\\w+|agoniz\\w+)\\W+(?:\\w+\\W+){0,1}pain|(?:very|extremely|really) painful"
   ]
  },
  {
   "id": "mole",
   "level": "soon",
   "label": "A mole that is new or has changed, or is painful, itchy, bleeding or crusty",
   "find": [
    "\\b(?:moles?|freckles?|(?:brown|black|dark) (?:spot|mark|patch))\\b.{0,80}\\b(?:chang\\w*|grow\\w*|grew|grown|bigger|larger|darker|new|bleed\\w*|bled|itch\\w*|crust\\w*|painful|sore|uneven|irregular|jagged|colou?rs?|shape)",
    "\\b(?:new|chang\\w*|grow\\w*|bleed\\w*|itch\\w*|crust\\w*|uneven|irregular)\\W+(?:\\w+\\W+){0,3}moles?\\b"
   ]
  },
  {
   "id": "not-healing",
   "level": "soon",
   "label": "A mark or sore that has not gone after a few weeks, or a dark area under a nail with no injury",
   "keeps_negation": true,
   "find": [
    "(?:not|n't|never|won't)\\W+(?:\\w+\\W+){0,2}(?:heal\\w*|gone|go away|going away|clear\\w*)",
    "\\bkeeps?\\W+(?:\\w+\\W+){0,1}(?:scab\\w*|bleeding|crusting|coming back|opening|returning)|scabbing over",
    "(?:for|over|past|last)\\W+(?:\\w+\\W+){0,2}(?:weeks|months|years)",
    "(?:dark|black|brown)\\b.{0,20}\\b(?:under|beneath|in)\\W+(?:\\w+\\W+){0,3}(?:thumb|finger|toe)?nails?\\b"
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
