// Google'da kalacak karşılaştırma sayfaları. Bu listede ya da SECME_CIFTLER'de olmayan karşılaştırma sayfası
// sitede açık kalır ama noindex'tir ve site haritasına girmez.
// Neden: 13 Aralık 2026'da gösterimler çöktü; kalıptan üretilmiş ~1.400 karşılaştırmanın çoğu hiç gösterim almamıştı.
// Ölçüt (Search Console, 27 Eylül - 26 Aralık 2026): en az 1 tıklama ya da en az 15 gösterim.
// Türkçe /kiyas sayfaları bu dönemde hiç gösterim almadı; orada yalnızca seçme çiftler kalır.
const EN_KALAN = new Set(`
egg-drop-soup-vs-miso-soup-with-tofu chicken-biryani-vs-chicken-burger fresh-figs-vs-prunes blueberries-vs-dates
coleslaw-vs-raita biscuits-and-gravy-vs-croissant-breakfast-sandwich baked-sweet-potato-vs-white-beans
baked-sweet-potato-vs-lentils grapes-vs-orange cheeseburger-vs-turkey-sandwich eggs-with-sucuk-vs-manakish
lebanese-lentil-soup-vs-split-pea-soup-with-ham fish-tacos-vs-reuben-sandwich bacon-egg-and-cheese-biscuit-vs-cinnamon-roll
cheeseburger-vs-general-tsos-chicken chicken-doner-wrap-vs-spaghetti-bolognese eomuk-skewers-vs-plant-based-protein-patties
chicken-fajitas-vs-chicken-tikka green-peas-vs-white-rice cheeseburger-vs-chicken-biryani chicken-soup-vs-miso-soup-with-tofu
grapes-vs-strawberries avocado-vs-pistachios blueberries-vs-raisins-1-handful-30-g butter-chicken-vs-chicken-tikka-masala
caesar-salad-vs-chef-salad bagel-with-cream-cheese-vs-oats-with-milk-and-banana dried-apricots-vs-pear coleslaw-vs-garden-salad
boiled-potatoes-vs-sweet-corn avocado-toast-vs-omelette almonds-vs-granola-bar egg-fried-bread-vs-french-toast
biscuits-and-gravy-vs-breakfast-burrito bagel-with-cream-cheese-vs-egg-fried-bread dried-apricots-1-handful-30-g-vs-fresh-figs
chicken-wrap-meal-vs-fish-and-chips banana-roti-vs-pancakes artichoke-in-olive-oil-vs-avocado white-bread-vs-whole-wheat-bread
chicken-doner-wrap-vs-chicken-wrap-meal fava-vs-pea-protein-yogurt-bowl carnitas-tacos-vs-chicken-piccata
granola-with-yogurt-vs-greek-yogurt coleslaw-vs-tabbouleh corn-on-the-cob-vs-shrimp chicken-thigh-vs-turkish-rice-pilaf
spaghetti-bolognese-vs-spaghetti-carbonara banana-roti-vs-cheesecake burrito-vs-carne-asada-plate
soft-pretzel-vs-tortilla-chips-with-queso oyakodon-vs-tonkatsu al-pastor-tacos-vs-cochinita-pibil banana-roti-vs-brownie
kalguksu-vs-sundubu-jjigae caesar-salad-vs-cobb-salad boiled-egg-vs-white-bread jianbing-vs-mihlama quinoa-vs-white-rice
burrito-vs-tantanmen avocado-toast-vs-overnight-oats carne-asada-plate-vs-chicken-shawarma-plate nachos-vs-potato-chips
karaage-vs-takoyaki chili-con-carne-vs-rajma pad-thai-vs-tonkotsu-ramen air-popped-popcorn-vs-banana
eggs-benedict-vs-turkish-breakfast-spread apple-vs-raisins-1-handful-30-g hard-boiled-egg-vs-white-bread
dal-makhani-vs-xiaolongbao bbq-chicken-breast-vs-fried-cauliflower steamed-dim-sum-vs-steamed-fish-with-soy-sauce
cereal-with-milk-vs-oatmeal croissant-breakfast-sandwich-vs-waffles-plain burrito-bowl-vs-quesadilla cheesecake-vs-hotteok
grilled-chicken-salad-vs-seafood-salad cream-of-wheat-vs-oatmeal iskembe-soup-vs-kelle-paca-soup
cheeseburger-vs-pulled-pork-sandwich baked-sweet-potato-vs-grilled-chicken-breast egg-salad-vs-tuna-salad-1-serving
avocado-toast-vs-peanut-butter-toast chickpea-salad-vs-egg-salad chickpea-patties-vs-sunflower-seeds
avocado-toast-vs-peanut-butter-toast-american chicken-caesar-salad-vs-taco-salad pulled-pork-sandwich-vs-turkey-sandwich
general-tsos-chicken-vs-grilled-lamb-ribs granola-with-yogurt-vs-whole-grain-pancakes avocado-toast-vs-granola-with-yogurt
dates-vs-watermelon
`.trim().split(/\s+/));

const enIndekste = (c) => !!c.secme || EN_KALAN.has(c.slug);
const trIndekste = (c) => !!c.secme;

module.exports = { EN_KALAN, enIndekste, trIndekste };
