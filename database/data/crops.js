// Crop guidance copied from the supplied FarmConnect frontend data.
module.exports = [
      {
        name: "Rice (Paddy)",
        aliases: ["rice", "paddy", "dhan", "akki"],
        facts: [
          ["Season", "Mainly Kharif (June to November); also Rabi/summer where irrigation is available"],
          ["Duration", "About 100 to 150 days, depending on the variety"],
          ["Climate & soil", "Warm and humid, 20 to 35 °C; clay or clay-loam soil that holds water"]
        ],
        stages: ["Nursery and seedling", "Transplanting", "Tillering", "Panicle initiation", "Flowering", "Grain filling", "Maturity"],
        diseases: [
          ["Blast", "Diamond-shaped spots with grey centres on leaves; neck of the panicle may break"],
          ["Bacterial leaf blight", "Yellow to white stripes starting from leaf tips and edges; leaves dry out"],
          ["Sheath blight", "Oval greenish-grey patches on the sheath near the water line"],
          ["Brown spot", "Round brown spots on leaves and grains, common in poor, nutrient-deficient soils"]
        ],
        pests: [
          ["Stem borer", "Dead central shoot ('dead heart') in young plants; white empty panicles later"],
          ["Brown planthopper", "Circular yellow-brown drying patches ('hopper burn'); insects at the plant base"],
          ["Leaf folder", "Leaves folded lengthwise with white streaks inside"],
          ["Gall midge", "Silver-coloured tube (onion-leaf look) replacing the normal shoot"]
        ],
        management: [
          "Use certified seed and varieties suited to your region and season.",
          "Avoid excess nitrogen; it increases blast and planthopper attacks.",
          "Manage water carefully; alternate wetting and drying can reduce disease pressure.",
          "Keep bunds and fields weed-free and remove stubble after harvest.",
          "Use light traps or pheromone traps to monitor pests and protect natural enemies such as spiders."
        ]
      },
      {
        name: "Wheat",
        aliases: ["wheat", "gehu", "gehun", "godhi"],
        facts: [
          ["Season", "Rabi; sown October to December, harvested March to April"],
          ["Duration", "About 120 to 150 days"],
          ["Climate & soil", "Cool weather while growing and warm, dry weather at ripening; well-drained loam"]
        ],
        stages: ["Germination", "Crown root initiation (about 3 weeks)", "Tillering", "Jointing", "Booting and heading", "Flowering", "Grain filling", "Maturity"],
        diseases: [
          ["Yellow (stripe) rust", "Yellow powdery stripes along the leaf veins, common in cool, humid weather"],
          ["Brown (leaf) rust", "Small orange-brown round pustules scattered on leaves"],
          ["Powdery mildew", "White powdery growth on leaves and stems"],
          ["Loose smut", "Ears replaced by black powder that blows away, leaving bare stalks"],
          ["Karnal bunt", "Some grains partly turn black and smell fishy"]
        ],
        pests: [
          ["Aphids", "Small green or black insects clustered on leaves and ears, with sticky honeydew"],
          ["Termites", "Plants wilt and dry in patches; roots eaten; soil tunnels present"],
          ["Pink stem borer", "Dead central shoots and white ears in young crops"],
          ["Armyworm", "Leaves and ear heads chewed by caterpillars, usually at night"]
        ],
        management: [
          "Sow on time with rust-resistant varieties recommended for your area.",
          "Treat seed before sowing and use clean, certified seed.",
          "Irrigate at critical stages: crown root, tillering, jointing, flowering and grain filling.",
          "Inspect fields weekly from January for rust and report early outbreaks to your agriculture office.",
          "Remove smut-infected ears carefully in a bag and destroy them."
        ]
      },
      {
        name: "Maize (Corn)",
        aliases: ["maize", "corn", "makka", "musukina jola"],
        facts: [
          ["Season", "Kharif mainly; Rabi and summer where irrigation exists"],
          ["Duration", "About 90 to 120 days"],
          ["Climate & soil", "Warm weather; deep, well-drained loam. Does not tolerate waterlogging"]
        ],
        stages: ["Germination", "Knee-high vegetative stage", "Tasseling", "Silking", "Grain filling", "Maturity"],
        diseases: [
          ["Turcicum leaf blight", "Long, cigar-shaped grey-green to brown lesions on leaves"],
          ["Downy mildew", "Yellow stripes on leaves with white fuzzy growth underneath; stunted plants"],
          ["Common rust", "Small reddish-brown pustules on both leaf surfaces"],
          ["Stalk rot", "Stalk becomes soft and discoloured near the base; plants lodge near maturity"]
        ],
        pests: [
          ["Fall armyworm", "Ragged holes in leaves, sawdust-like droppings in the whorl, damaged cobs"],
          ["Stem borer", "Small round holes in leaves and 'dead heart' in young plants"],
          ["Shoot fly", "Dead centre shoot in seedlings in the first few weeks"],
          ["Aphids", "Colonies on tassels and leaves with sticky honeydew"]
        ],
        management: [
          "Sow early in the season using seed suited to your region.",
          "Scout the whorl of young plants every few days for fall armyworm and remove egg masses by hand.",
          "Ensure drainage, since waterlogging weakens roots.",
          "Rotate with pulses or legumes and control weeds in the first 30 to 40 days.",
          "Irrigate at tasseling and silking; water stress at this time reduces yield most."
        ]
      },
      {
        name: "Cotton",
        aliases: ["cotton", "kapas", "hatti"],
        facts: [
          ["Season", "Kharif; sown April to June depending on region and irrigation"],
          ["Duration", "About 150 to 180 days or more"],
          ["Climate & soil", "Warm climate; deep black soil or well-drained loam"]
        ],
        stages: ["Germination", "Seedling", "Square (flower bud) formation", "Flowering", "Boll development", "Boll opening and picking"],
        diseases: [
          ["Fusarium wilt", "Leaves yellow and wilt; brown streaks inside the stem"],
          ["Bacterial blight", "Angular water-soaked spots on leaves that turn brown; boll rot"],
          ["Leaf curl virus", "Leaves curl upward and thicken; stunted plants (spread by whitefly)"],
          ["Alternaria leaf spot", "Round brown spots with rings on leaves"]
        ],
        pests: [
          ["Pink bollworm", "Rosette (twisted) flowers; pinkish larvae and damaged seeds inside bolls"],
          ["American bollworm", "Holes in squares and bolls; caterpillar visible on the plant"],
          ["Whitefly", "Tiny white insects under leaves, sooty mould, leaf curl virus"],
          ["Jassids and aphids", "Leaf edges curl and turn red or brown ('hopper burn')"]
        ],
        management: [
          "Follow the recommended sowing window and plant refuge rows as advised for Bt cotton.",
          "Use pheromone traps to track bollworms and check fields weekly.",
          "Remove and destroy crop residue after harvest to break the pest cycle.",
          "Avoid mixing cotton with continuous susceptible hosts and rotate crops.",
          "Avoid spraying without scouting; unnecessary sprays harm natural enemies."
        ]
      },
      {
        name: "Sugarcane",
        aliases: ["sugarcane", "sugar cane", "ganna", "kabbu"],
        facts: [
          ["Season", "Planted February to March (spring) or October (autumn) in many regions"],
          ["Duration", "About 10 to 18 months"],
          ["Climate & soil", "Warm, humid climate; deep, well-drained loam with good water supply"]
        ],
        stages: ["Germination (setts)", "Tillering", "Grand growth", "Ripening and maturity"],
        diseases: [
          ["Red rot", "Leaf midrib turns red; split stalk shows red tissue with white patches and a sour smell"],
          ["Smut", "A black whip-like shoot emerges from the top of the cane"],
          ["Wilt", "Canes dry and become hollow with a fermented smell"],
          ["Grassy shoot", "Many thin, pale grass-like shoots from the base"]
        ],
        pests: [
          ["Early shoot borer", "Dead hearts in young shoots that pull out easily with a bad smell"],
          ["Internode borer", "Bore holes in the internodes of the cane"],
          ["Woolly aphid", "White cotton-like insects under leaves; leaves turn yellow"],
          ["Termites and white grubs", "Setts and roots are eaten; clumps dry out"]
        ],
        management: [
          "Plant healthy, disease-free setts from a reliable source and use treatment methods advised by your agriculture office.",
          "Choose resistant varieties; remove and destroy infected clumps immediately.",
          "Spread dry trash as mulch to save water and suppress weeds.",
          "Earth up the plants to reduce lodging and borer damage.",
          "Keep drainage good and rotate with another crop after ratoons."
        ]
      },
      {
        name: "Tomato",
        aliases: ["tomato", "tamatar"],
        facts: [
          ["Season", "Year-round in many regions; main seasons Kharif, Rabi and summer"],
          ["Duration", "About 90 to 140 days from transplanting, with repeated pickings"],
          ["Climate & soil", "Warm weather (20 to 30 °C); well-drained loam. Very hot or cold nights cause flower drop"]
        ],
        stages: ["Nursery (25 to 30 days)", "Transplanting", "Vegetative growth", "Flowering", "Fruit set", "Ripening and harvest"],
        diseases: [
          ["Early blight", "Brown spots with ring patterns on older leaves"],
          ["Late blight", "Dark water-soaked patches on leaves and fruit, worst in cool, wet weather"],
          ["Leaf curl virus", "Leaves curl and shrink; stunted plant; spread by whitefly"],
          ["Bacterial wilt", "Sudden wilting of green plants; stem shows brown vascular tissue"],
          ["Blossom end rot", "Dark sunken patch at fruit bottom; caused by uneven watering and calcium shortage"]
        ],
        pests: [
          ["Fruit borer", "Round holes in fruits with a caterpillar inside"],
          ["Whitefly", "Tiny white insects under leaves; sticky leaves and virus spread"],
          ["Leaf miner (Tuta absoluta)", "White winding tunnels in leaves and damaged fruits"],
          ["Spider mites", "Fine webbing and speckled yellow leaves in hot, dry weather"]
        ],
        management: [
          "Raise seedlings in a clean nursery, under insect-proof net if possible.",
          "Do not plant tomato, potato, brinjal or chilli in the same field repeatedly.",
          "Stake the plants and use drip irrigation; avoid wetting the leaves.",
          "Use yellow sticky traps and pheromone traps for monitoring.",
          "Remove and destroy diseased plants early and keep irrigation even to prevent blossom end rot."
        ]
      },
      {
        name: "Potato",
        aliases: ["potato", "aloo", "alugadde"],
        facts: [
          ["Season", "Rabi in plains (October to November planting); summer or Kharif in hills"],
          ["Duration", "About 90 to 120 days"],
          ["Climate & soil", "Cool weather; loose, well-drained sandy loam"]
        ],
        stages: ["Sprouting", "Vegetative growth", "Tuber initiation", "Tuber bulking", "Maturity and haulm drying"],
        diseases: [
          ["Late blight", "Dark brown water-soaked patches on leaves with white growth below; spreads quickly in cool, cloudy, humid weather"],
          ["Early blight", "Brown concentric-ring spots on older leaves"],
          ["Common scab", "Rough corky patches on tuber skin"],
          ["Black scurf", "Black crust-like specks on tubers and sprout damage"],
          ["Bacterial wilt", "Plants wilt suddenly; tubers show brown ring and ooze"]
        ],
        pests: [
          ["Aphids", "Colonies on leaf undersides; they spread virus diseases"],
          ["Cutworms", "Young plants cut off at ground level at night"],
          ["White grubs", "Holes and tunnels in tubers; roots eaten"],
          ["Potato tuber moth", "Tunnels inside tubers in the field and in store"]
        ],
        management: [
          "Plant certified, disease-free seed tubers.",
          "Earth up the plants so tubers stay covered and are not exposed to light or moths.",
          "Rotate crops and avoid waterlogged fields.",
          "Watch the weather: when it turns cool, cloudy and humid, check for late blight every few days.",
          "Cut haulms before harvest, cure tubers and store in a cool, ventilated place."
        ]
      },
      {
        name: "Onion",
        aliases: ["onion", "pyaz", "eerulli", "ulli"],
        facts: [
          ["Season", "Mainly Rabi; Kharif crop is also grown in many regions"],
          ["Duration", "About 100 to 150 days"],
          ["Climate & soil", "Cool weather during growth and dry weather at maturity; well-drained loam"]
        ],
        stages: ["Nursery", "Transplanting", "Leaf growth", "Bulb initiation", "Bulb development", "Maturity (tops fall over)"],
        diseases: [
          ["Purple blotch", "Small white sunken spots with purple centres on leaves and flower stalks"],
          ["Stemphylium blight", "Yellow-orange streaks on leaves that turn brown and dry"],
          ["Downy mildew", "Pale oval patches with purple-grey fuzz in cool, humid weather"],
          ["Basal rot", "Roots rot and bulbs soften at the base; plants yellow and die"],
          ["Neck rot (storage)", "Bulbs become soft and grey at the neck during storage"]
        ],
        pests: [
          ["Thrips", "Silvery-white streaks on leaves; tips curl and dry"],
          ["Onion maggot", "Seedlings wilt; maggots inside the bulb base"],
          ["Cutworms", "Young plants cut at the base"]
        ],
        management: [
          "Use healthy seedlings, well-drained beds and rotate with non-onion crops (not garlic).",
          "Do not over-apply nitrogen; it makes bulbs soft and increases disease.",
          "Stop irrigation about 10 to 15 days before harvest.",
          "Cure bulbs in shade for several days before storing in a dry, ventilated place.",
          "Use blue or yellow sticky traps to monitor thrips."
        ]
      },
      {
        name: "Chilli",
        aliases: ["chilli", "chili", "chilly", "mirch", "menasinakai", "mirchi"],
        facts: [
          ["Season", "Kharif and Rabi; transplanted after 35 to 45 days in the nursery"],
          ["Duration", "About 150 to 180 days, with several pickings"],
          ["Climate & soil", "Warm climate; well-drained loam; sensitive to waterlogging and drought"]
        ],
        stages: ["Nursery", "Transplanting", "Vegetative growth", "Flowering", "Fruit set", "Picking"],
        diseases: [
          ["Damping-off", "Seedlings rot at ground level and collapse in the nursery"],
          ["Anthracnose / fruit rot", "Sunken dark spots on ripe fruits; twigs dry from the tip"],
          ["Leaf curl complex", "Leaves curl upward, shrink and plants are stunted"],
          ["Powdery mildew", "White powder on the underside of leaves with yellow patches on top"]
        ],
        pests: [
          ["Thrips", "Leaves curl upward, silvery scraping marks, flowers drop"],
          ["Yellow mite", "Leaves curl downward and become narrow and leathery"],
          ["Fruit borer", "Holes in green fruit with a caterpillar inside"],
          ["Aphids and whitefly", "Sticky leaves and virus spread"]
        ],
        management: [
          "Raise seedlings on raised beds with treated, clean seed.",
          "Rotate with cereals and avoid planting after other solanaceous crops.",
          "Mulch and irrigate evenly; avoid water stress and waterlogging.",
          "Remove and destroy plants showing leaf curl early.",
          "Use sticky traps to monitor and avoid unnecessary spraying."
        ]
      },
      {
        name: "Groundnut (Peanut)",
        aliases: ["groundnut", "peanut", "peanuts", "moongfali", "kadlekai", "ground nut"],
        facts: [
          ["Season", "Kharif (June to July); also Rabi and summer with irrigation"],
          ["Duration", "About 100 to 130 days"],
          ["Climate & soil", "Warm weather; light, well-drained sandy loam with good calcium"]
        ],
        stages: ["Germination", "Vegetative growth", "Flowering", "Pegging (pods enter soil)", "Pod development", "Maturity"],
        diseases: [
          ["Early and late leaf spot (tikka)", "Brown to black round spots on leaves; leaves fall early"],
          ["Rust", "Orange-brown pustules mainly on the underside of leaves"],
          ["Collar rot", "Seedlings rot at the collar and collapse, often with black mould"],
          ["Aflatoxin contamination", "Mould on pods and kernels, especially after drought and poor drying"],
          ["Bud necrosis", "Dying growing tips and stunted plants (virus spread by thrips)"]
        ],
        pests: [
          ["Leaf miner", "Brown blotches with tunnels in leaflets, leaves roll"],
          ["Tobacco caterpillar (Spodoptera)", "Large irregular holes in leaves; caterpillars feed at night"],
          ["Aphids and thrips", "Curled leaves, stunted growth, virus spread"],
          ["White grub and termites", "Roots, pegs and pods eaten; plants wilt in patches"]
        ],
        management: [
          "Use healthy, treated seed and sow at the right time.",
          "Apply gypsum at flowering if recommended for your soil; calcium supports pod filling.",
          "Avoid drought stress at pegging and pod development.",
          "Rotate with cereals such as ragi or maize.",
          "Dry pods fully after harvest and store in a dry place to reduce aflatoxin."
        ]
      },
      {
        name: "Ragi (Finger Millet)",
        aliases: ["ragi", "finger millet", "nachni", "mandua"],
        facts: [
          ["Season", "Mainly Kharif (June to August); also summer in some areas"],
          ["Duration", "About 100 to 120 days"],
          ["Climate & soil", "Tolerates drought well; red loam or light soils, avoid waterlogging"]
        ],
        stages: ["Nursery or direct sowing", "Tillering", "Flag leaf", "Earhead emergence", "Grain filling", "Maturity"],
        diseases: [
          ["Blast", "Spindle-shaped leaf spots; neck and finger blast cause grain loss"],
          ["Foot rot", "Plant base rots and plants fall over"],
          ["Mosaic virus", "Mottled yellow-green leaves and stunted plants"]
        ],
        pests: [
          ["Pink stem borer", "Dead heart in young plants; white earheads later"],
          ["Aphids", "Colonies on leaves and earheads, sticky honeydew"],
          ["Grasshoppers", "Leaves chewed from the edges"]
        ],
        management: [
          "Use improved, blast-tolerant varieties and treat seed before sowing.",
          "Sow in lines and thin plants for good air movement.",
          "Intercrop with pulses such as red gram or field bean to improve income and soil.",
          "Weed in the first 30 days; avoid injuring roots.",
          "Rotate fields and remove old plant residue."
        ]
      },
      {
        name: "Soybean",
        aliases: ["soybean", "soyabean", "soya", "soya bean"],
        facts: [
          ["Season", "Kharif; sown June to July with the monsoon"],
          ["Duration", "About 90 to 110 days"],
          ["Climate & soil", "Warm, moist weather; well-drained medium to heavy soil"]
        ],
        stages: ["Germination", "Vegetative growth", "Flowering", "Pod formation", "Seed filling", "Maturity"],
        diseases: [
          ["Yellow mosaic virus", "Bright yellow patches on leaves; spread by whitefly"],
          ["Soybean rust", "Tiny brown pustules under leaves in humid weather"],
          ["Charcoal rot", "Plants dry suddenly in hot, dry spells; grey-black specks at the stem base"],
          ["Bacterial pustule", "Small raised pustules on leaves surrounded by yellow halos"]
        ],
        pests: [
          ["Girdle beetle", "Stem girdled by two rings; top portion wilts and dries"],
          ["Stem fly", "Seedlings dry; maggots inside stems"],
          ["Semilooper and tobacco caterpillar", "Leaves eaten, leaving only veins"],
          ["Whitefly", "Spreads yellow mosaic virus"]
        ],
        management: [
          "Treat seed and inoculate with Rhizobium culture as advised for better root nodules.",
          "Sow on ridges and furrows or raised beds to avoid waterlogging.",
          "Choose resistant varieties for your area and sow within the recommended window.",
          "Rotate with cereals and remove infected plants early.",
          "Use pheromone and sticky traps to monitor pests."
        ]
      },
      {
        name: "Banana",
        aliases: ["banana", "kela", "bale", "balehannu"],
        facts: [
          ["Season", "Planted around the year in warm regions; avoid extreme heat and cold"],
          ["Duration", "About 11 to 14 months from planting to the first harvest"],
          ["Climate & soil", "Warm, humid climate; deep, fertile, well-drained loam"]
        ],
        stages: ["Planting (tissue culture or healthy suckers)", "Vegetative growth", "Flower shoot emergence", "Bunch development", "Harvest"],
        diseases: [
          ["Panama wilt (Fusarium wilt)", "Older leaves yellow and collapse around the stem; brown inside the pseudostem"],
          ["Sigatoka leaf spot", "Yellow streaks that turn into brown spots and dry large areas of leaf"],
          ["Bunchy top virus", "Short, narrow leaves bunched at the top; plants do not fruit"],
          ["Bacterial wilt", "Yellowing, wilting and ooze from cut stem"]
        ],
        pests: [
          ["Rhizome weevil", "Tunnels inside the rhizome; plant growth is weak and falls over"],
          ["Pseudostem weevil", "Gummy ooze and tunnels in the pseudostem"],
          ["Aphids", "Spread bunchy top virus"],
          ["Nematodes", "Poor roots with lesions; stunted plants"]
        ],
        management: [
          "Plant disease-free tissue-culture plants or carefully selected suckers.",
          "Avoid fields that had banana wilt; do not move soil or suckers from infected farms.",
          "Remove infected leaves and dead material; keep only a few healthy suckers.",
          "Use drip irrigation, mulching and proper nutrition; prop the plants in windy areas.",
          "Cover bunches to protect fruit, and destroy diseased plants as advised by experts."
        ]
      },
      {
        name: "Tur (Red Gram / Pigeon Pea)",
        aliases: ["tur", "toor", "red gram", "redgram", "pigeon pea", "pigeonpea", "arhar", "togari"],
        facts: [
          ["Season", "Kharif; sown June to July"],
          ["Duration", "About 150 to 180 days (long-duration varieties)"],
          ["Climate & soil", "Warm climate; well-drained loam; tolerates drought but not waterlogging"]
        ],
        stages: ["Germination", "Vegetative growth", "Flowering", "Pod formation", "Pod filling", "Maturity"],
        diseases: [
          ["Fusarium wilt", "Plants yellow and dry; dark streaks in the stem"],
          ["Sterility mosaic", "Bushy, pale plants with small leaves and no flowers or pods"],
          ["Phytophthora blight", "Water-soaked lesions on stems; plants break and dry in waterlogged fields"]
        ],
        pests: [
          ["Pod borer (Helicoverpa)", "Holes in pods and flowers with a caterpillar inside"],
          ["Pod fly", "Tiny maggots inside seeds; pods look healthy but seeds are damaged"],
          ["Plume moth", "Small holes in pods and green seeds eaten"]
        ],
        management: [
          "Use wilt-resistant and sterility-mosaic tolerant varieties for your area.",
          "Treat seed and sow on ridges to keep water from standing.",
          "Grow as an intercrop with ragi, sorghum or other crops to spread risk.",
          "Remove plants with sterility mosaic early and destroy them.",
          "Monitor pod borers with pheromone traps and install bird perches."
        ]
      }
    ];
