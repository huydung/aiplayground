// The spirit of each starting hand. No 3D here, so the recorder can show names before the land is loaded.
const GROWS={
AKs:'Moon Cherry',AQs:'Jacaranda',AJs:'White Magnolia',AKo:'Old Banyan',KQs:'Flame Maple',KJs:'Blue Spruce',
AQo:'Silver Willow',QJs:'Mountain Cedar',JTs:'Dancing Bamboo',ATs:'Giant Redwood',KTs:'Wisteria',QTs:'Coconut Palm',
T9s:'Mangrove','98s':'Tree Fern',A5s:'Kumquat Tree',AJo:'Golden Ginkgo',A9s:'Flame Tree',A8s:'Frangipani',
A4s:'Peach Blossom',Q9s:'Umbrella Pine',K9s:'Royal Cypress',KQo:'Baobab',A7s:'Golden Shower Tree',A6s:'Apple Tree',
A3s:'Lemon Tree',A2s:'Apricot Blossom',T8s:'Golden Larch','87s':'Jackfruit Tree','76s':'Lychee Tree',KJo:'Grand Oak',
QJo:'Olive Tree',ATo:'Mango Tree','65s':'Saguaro Cactus',JTo:'Grape Arbour',J8s:'Snowy Fir',KTo:'Silver Birch',
QTo:'Papaya Tree','54s':"Traveller's Palm",K8s:'Spiral Juniper',Q8s:'Banana Plant',T9o:'Cattails',K6s:'Sunflowers',
K5s:'Bird of Paradise',K4s:'Beanstalk',K3s:'Sweet Corn',T7s:'Papyrus',A9o:'Berry Bush',Q9o:'Hibiscus',
A8o:'Rose Bush',A7o:'Morning Glory',A6o:'Dragon Fruit Cactus','64s':'Prickly Pear',A5o:'Tea Bushes',A4o:'Foxglove',
'43s':'Blue Agave',A3o:'Moon Lavender','96s':'Monstera',Q7s:'Iris',Q6s:'Tulips',Q5s:'Hydrangea',
J7s:'Gourd Vine',K9o:'Lotus Pond','85s':'Rice Field',J6s:'Orchid',T6s:'Water Lilies','98o':'Fiddleheads',
K2s:'Peony',T8o:'Thistle','53s':'Pumpkin Patch','32s':'Cabbage Row',Q4s:'Poppies','74s':'Strawberry Patch',
Q8o:'Holly Bush','63s':'Heather','95s':'Lady Fern','87o':'Aloe',Q3s:'Daffodils',Q2s:'Bluebells',
'65o':'Barrel Cactus','42s':'Chili Plant','54o':'Carrot Row',J5s:'Pitcher Plant',T7o:'Red Toadstool',K5o:'Lily of the Valley',
'64o':'Radishes','43o':'Dandelion Clocks','52s':'Mushroom Ring','53o':'Chanterelles',Q7o:'Daisies',Q6o:'Pansies',
Q5o:'Forget-Me-Nots','85o':'Crocuses',Q4o:'Buttercups',Q3o:'Snowdrops',Q2o:'Violets','94s':'Bonsai',
'74o':'Acorn Sprout','62s':'Mossy Stump','52o':'Moss Cushion','62o':'Four-Leaf Clover'},
ANIMALS={
AA:'Great Elephant',KK:'Tall Giraffe',QQ:'Great Bear',JJ:'Ancient Stag',TT:'Tiger','99':'Water Buffalo',
J9s:'Pegasus','88':'Chestnut Horse','77':'Moose','66':'Sheep','55':'White Crane','97s':'Lạc Bird',
'44':'Swan Queen','86s':'Dragon of Fortune','33':'Three-Hump Serpent','22':'Fox Family',J9o:'Nine-Tailed Fox','75s':'Phoenix',
K7s:'Griffin',A2o:'Red Panda',J8o:'Duck Family',K8o:'Rabbit','84s':'Parrot','97o':'Moon Owl',
'76o':'Squirrel','86o':'Dragon Hatchling','75o':'Fire Salamander',J4s:'Kingfisher',J3s:'Woodpecker',J2s:'Dragon Gate Carp',
K7o:'Three-Headed Pup',K6o:'White Dove',K4o:'Hedgehog',K3o:'Robin',K2o:'Bluebird','96o':'Tree Frog',
'32o':'Pet Rock',T5s:'Little Kraken',T4s:'Koi Pair',T3s:'Red Crab',T2s:'Seahorse',J7o:'Hummingbird',
'42o':'Spiral Seashell','93s':'Field Mouse','92s':'Hamster','73s':'Chick','83s':'Gecko','82s':'Honeybees',
J6o:'Chameleon',T6o:'Starfish',J5o:'Monarch Butterfly',J4o:'Blue Butterfly',J3o:'Moon Moth','63o':'Stag Beetle',
J2o:'Jade Toad','72s':'Jade Rabbit','95o':'Firefly',T5o:'Golden Turtle',T4o:'Dragonfly','84o':'Two Snails',
T3o:'Hermit Crab',T2o:'Little Shrimp','94o':'Grasshopper','93o':'Caterpillar','73o':'Ladybug','92o':'Praying Mantis',
'83o':'Little Ant','82o':'Bumblebee','72o':'Jackalope'};
const NAMES={...GROWS,...ANIMALS};
export const nameOf=k=>k?NAMES[k]:'Wildflower',isPlant=k=>!k||k in GROWS;
