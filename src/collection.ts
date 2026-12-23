import { formatEGP, type Lang } from './utils/egypt'

export const photos = {
  fit: [1122, 1402, 'Salma adjusts a red windbreaker sleeve with pins as Karim checks the drape'],
  records: [1122, 1402, 'Youssef lifts an LP out of a sun-washed pile of vinyl records'],
  picnic: [1536, 1024, 'Salma and Nour share a laugh with watermelon wedges along the water'],
  rally: [1536, 1024, 'Karim stretches over an outdoor blue ping-pong table to volley the ball'],
  cobalt: [1122, 1402, 'A cobalt knit, cream sling bag, and flowing satin skirt under a clear sky'],
  pine: [1122, 1402, 'Wearing a moss chore jacket, a model rests against a parked sedan'],
  ash: [1122, 1402, 'A bright yellow scarf trails behind a full-length charcoal coat'],
  rust: [1122, 1402, 'Sunlight hits a rust corduroy jacket and leather satchel on stone steps'],
  cutting: [1122, 1402, 'Tailor shears, pattern paper, and a nylon sleeve spread across the worktable'],
  swatches: [1536, 1024, 'Sunlit swatches of dark denim, cobalt ribbed wool, and crinkled red nylon'],
  atelier: [1774, 887, 'Group portrait of the four Cairo studio teammates gathered at the worktable'],
  sol: [1254, 1254, 'A breeze lifts a red windbreaker collar against an intense blue sky'],
  shade: [1254, 1254, 'Standing on a sunlit slope, a man wears dark shades and a leather jacket'],
  duo: [1774, 887, 'A pair dressed in red and espresso walk across a sunlit open horizon'],
  pause: [1536, 1024, 'Side by side, two models pose in dark leather and crinkled red nylon'],
  selvedge: [1122, 1402, 'Dark indigo denim and black shoes step along a dry dirt trail'],
  breeze: [1122, 1402, 'Windblown hair and a silver hoop gleaming above a high red collar'],
  arcade: [1122, 1402, 'A curved red leather bag resting over textured vermilion nylon'],
  stride: [1122, 1402, 'Fluid cream trousers sweeping past tall dry grass in motion'],
  duskfield: [1122, 1402, 'Direct sun grazes a brown leather jacket shoulder under a crisp sky'],
  reflect: [1536, 1024, 'Black acetate shades set on folded indigo denim mirror the open hillside'],
  roadside: [1774, 887, 'Dressed in moss and rust jackets, two men lounge beside a cream car'],
  mirror: [1122, 1402, 'Wearing a midnight cap, a man leans an arm across an open car door'],
  strap: [1122, 1402, 'A striped jersey sleeve emerges from rust corduroy beside a brown satchel'],
  meadow: [1536, 1024, 'Stretched out on the grass in cobalt knit and cocoa satin, resting on canvas'],
  ribbing: [1122, 1402, 'Blades of grass tangle in heavy blue ribbing next to pooled brown satin'],
  gusts: [1122, 1402, 'A charcoal-coated woman laughs as a bright yellow scarf whips across her'],
  ridgeline: [1774, 887, 'Strolling the ridge in red and charcoal, two figures throw long shadows'],
  sit: [1122, 1402, 'Crisp white jersey and deep indigo jeans set on dry grass'],
  lean: [1122, 1402, 'A chili red bag held snugly beneath a billowing windbreaker'],
  still: [1536, 1024, 'Black sunglasses catching bright sunlight atop red nylon'],
} as const
export type Frame = keyof typeof photos

export type DropCategory = 'hoodies' | 'tees' | 'knitwear' | 'cargos' | 'accessories'

export type Product = {
  id: string
  name: string
  nameAr: string
  line: 'Women' | 'Men'
  category: DropCategory
  drop01?: boolean
  color: string
  colorAr: string
  swatchHex: string
  altColorIds?: string[]
  stock: number // 0 = sold out, 1..5 = low stock scarcity notice
  price: number
  description: string
  descriptionAr: string
  detail: string
  detailAr: string
  sizes: string[]
  frame: Frame
  tags: string
  fitScale?: 1 | 2 | 3 | 4 | 5
}

const clothing = ['XS', 'S', 'M', 'L', 'XL']
const accessory = ['One size']

export const pieces: Product[] = [
  {
    id: 'gust',
    tags: 'red jacket jackets outerwear shell coat zip hoodie hoodies',
    name: 'Gust Zip Shell',
    nameAr: 'جاكيت سوستة جست',
    line: 'Women',
    category: 'hoodies',
    drop01: true,
    color: 'Vermilion',
    colorAr: 'أحمر قرمزي',
    swatchHex: '#d92f1a',
    altColorIds: ['dusk', 'bank', 'track'],
    stock: 3,
    price: 4200,
    description:
      'Generous sleeves taper sharply into snug cuffs. Wear the high funnel neck zipped up or folded wide and flat.',
    descriptionAr:
      'أكمام واسعة بتتقفل بأسورة محكمة عند المعصم. البس الياقة العالية مقفولة بالكامل أو مفرودة.',
    detail:
      'Textured crinkled nylon featuring a matching zip and two slant pockets. Cut loose with an elasticized hip hem.',
    detailAr: 'نايلون مجعد عالي الجودة بسوستة مطابقة وجيبين جانبيين، بقَصّة أوفر سايز مريحة.',
    sizes: clothing,
    frame: 'sol',
  },
  {
    id: 'box',
    tags: 'tee tshirt t-shirt shirt heavyweight tops white',
    name: 'Box Heavyweight Tee',
    nameAr: 'تيشيرت بوكس ثقيل',
    line: 'Men',
    category: 'tees',
    drop01: true,
    color: 'White',
    colorAr: 'أبيض',
    swatchHex: '#f1f1ef',
    altColorIds: ['post', 'sash'],
    stock: 14,
    price: 1450,
    description:
      'Heavy 280 GSM Egyptian cotton jersey with a boxy torso and dropped sleeves that graze the elbow.',
    descriptionAr: 'قطن مصري ثقيل 280 جرام بقَصّة بوكسي واسعة وأكمام ساقطة لحد الكوع.',
    detail: 'Combed Egyptian cotton with a thick ribbed crew neck and clean straight hem.',
    detailAr: 'قطن مصري ممشط بياقة ريب سميكة وحافة سفلية مستقيمة.',
    sizes: clothing,
    frame: 'sit',
  },
  {
    id: 'drop',
    name: 'Drop Shoulder Knit',
    nameAr: 'بلوفر دروب شولدر',
    price: 4600,
    color: 'Cobalt',
    colorAr: 'أزرق كوبالت',
    swatchHex: '#25589c',
    altColorIds: ['roll'],
    stock: 2,
    category: 'knitwear',
    drop01: true,
    description:
      'Bold vertical ribbing flows down each sleeve into a snug wrist; scrunch the cuffs high so the wool billows.',
    descriptionAr: 'ضفائر ريب رأسية بارزة على طول الأكمام مع أسورة محكمة وكتف ساقط مريح.',
    detail: 'Chunky ribbed wool knit featuring a soft crew neck, lowered shoulders, and wide hem rib.',
    detailAr: 'تريكو صوف سميك بياقة دائرية ناعمة وحافة سفلية عريضة.',
    tags: 'blue sweater jumper knitwear pullover top',
    frame: 'cobalt',
    line: 'Women',
    sizes: clothing,
  },
  {
    id: 'drift',
    name: 'Drift Wide Cargos',
    nameAr: 'كارجو دريفت واسع',
    price: 3650,
    color: 'Sand',
    colorAr: 'رملي',
    swatchHex: '#c2b29a',
    altColorIds: ['cut', 'pleat', 'line'],
    stock: 9,
    category: 'cargos',
    drop01: true,
    description:
      'Borrowing a utility loop and leg pocket from classic workwear, the wide cut drops cleanly to stack over sneakers.',
    descriptionAr: 'تصميم واسع مستوحى من ملابس العمل بجيب جانبي عملي وطول يريح فوق السنيكرز.',
    detail: 'Heavyweight cotton canvas detailed with metal rivets, belt loops, and a utility loop.',
    detailAr: 'كانفاس قطني متين مع مسامير معدنية وجيوب عملية واسعة.',
    tags: 'brown tan khaki cargo cargos trousers pants bottoms wide',
    frame: 'pine',
    line: 'Men',
    sizes: clothing,
  },
  {
    id: 'track',
    name: 'Track Cord Zip Jacket',
    nameAr: 'جاكيت كوردوروي تراك',
    price: 5400,
    color: 'Rust',
    colorAr: 'نحاسي صدئ',
    swatchHex: '#9a4f30',
    altColorIds: ['gust', 'dusk', 'bank'],
    stock: 4,
    category: 'hoodies',
    drop01: true,
    description:
      'Sun glints off every wale of the corduroy in motion, cut to a cropped zip silhouette that sits clean at the waist.',
    descriptionAr: 'قماش كوردوروي بارز الخطوط بسوستة أمامية وقَصّة قصيرة مظبوطة على الخصر.',
    detail: 'Cotton corduroy featuring a front zip, classic point collar, slant pockets, and snug cuffs.',
    detailAr: 'كوردوروي قطني ناعم بياقة كلاسيكية وجيبين جانبيين.',
    tags: 'orange brown jackets zip hoodie hoodies corduroy outerwear',
    frame: 'rust',
    line: 'Men',
    sizes: clothing,
  },
  {
    id: 'cut',
    name: 'Cut Wide Sweatpants',
    nameAr: 'سويت بانتس واسع',
    price: 2850,
    color: 'Slate',
    colorAr: 'رمادي صخري',
    swatchHex: '#5a6065',
    altColorIds: ['drift', 'line', 'pleat'],
    stock: 7,
    category: 'cargos',
    drop01: true,
    description:
      'Cinch the waist with a drawstring while straight wide legs fall cleanly open over your shoes.',
    descriptionAr: 'خامات مبطنة تقيلة بقَصّة رجل واسعة مستقيمة ورباط خصر قابل للتعديل.',
    detail: 'Heavy loopback cotton jersey with dual side pockets and a broad elastic waist.',
    detailAr: 'جيرسي قطني ثقيل بجيبين جانبيين وأستك عريض عند الخصر.',
    tags: 'grey gray wide cargos trousers pants joggers bottoms',
    frame: 'rust',
    line: 'Men',
    sizes: clothing,
  },
  {
    id: 'shade-glasses',
    tags: 'shades glasses eyewear black accessories',
    name: 'Shade Sunglasses',
    nameAr: 'نظارة شيد',
    line: 'Men',
    category: 'accessories',
    color: 'Black',
    colorAr: 'أسود',
    swatchHex: '#111111',
    altColorIds: ['flare'],
    stock: 6,
    price: 3200,
    description:
      'Slim wraparound geometry accented by fine silver pins at the hinges. Built for bright Cairo daylight.',
    descriptionAr: 'تصميم رفيع وانسيابي بمفصلات فضية دقيقة، مثالي لشمس القاهرة القوية.',
    detail: 'Polished black acetate frame with broad temples. 145 mm wide.',
    detailAr: 'إطار أسيتات أسود لامع بعدسات مدخنة. عرض 145 مم.',
    sizes: accessory,
    frame: 'still',
  },
  {
    id: 'dusk',
    tags: 'brown jacket jackets outerwear bomber zip hoodie hoodies',
    name: 'Dusk Leather Blouson',
    nameAr: 'جاكيت جلد داسك',
    line: 'Men',
    category: 'hoodies',
    color: 'Espresso',
    colorAr: 'إسبريسو بني',
    swatchHex: '#3c2920',
    altColorIds: ['gust', 'bank', 'track'],
    stock: 2,
    price: 12900,
    description:
      'A wide point collar tops a gleaming silver zipper. Low-set shoulders let the supple hide drape cleanly.',
    descriptionAr: 'جلد طبيعي ناعم بياقة عريضة وسوستة فضية لامعة وأكتاف ساقطة مريحة.',
    detail: 'Supple smooth leather with elasticized cuffs, waistband, and two welt pockets.',
    detailAr: 'جلد أملس فاخر بأسورة وحافة سفلية مطاطية.',
    sizes: clothing,
    frame: 'shade',
  },
  {
    id: 'arc',
    tags: 'purse bags handbag red accessories',
    name: 'Arc Shoulder Bag',
    nameAr: 'شنطة كتف آرك',
    line: 'Women',
    category: 'accessories',
    color: 'Chili red',
    colorAr: 'أحمر تشيلي',
    swatchHex: '#b92218',
    altColorIds: ['fold', 'tide'],
    stock: 5,
    price: 4850,
    description:
      'A supple half-moon profile designed to tuck neatly under the arm, suspended from one fluid strap.',
    descriptionAr: 'شنطة هلالية ناعمة بتثبت تحت الذراع براحة مع حزام قابل للتعديل.',
    detail: 'Smooth leather construction with a top zipper and buckled strap. 31 cm × 22 cm.',
    detailAr: 'جلد ناعم بسوستة علوية وإبزيم معدني. المقاس 31 × 22 سم.',
    sizes: accessory,
    frame: 'lean',
  },
  {
    id: 'pleat',
    tags: 'cream white ivory pants bottoms cargos wide',
    name: 'Sweep Pleated Trousers',
    nameAr: 'بنطلون سويب واسع',
    line: 'Women',
    category: 'cargos',
    color: 'Chalk',
    colorAr: 'أوف وايت',
    swatchHex: '#eae7e1',
    altColorIds: ['drift', 'line', 'lark'],
    stock: 8,
    price: 3400,
    description:
      'Twin front pleats release cleanly in stride, sending an expansive wide leg straight down from a neat waist.',
    descriptionAr: 'بنطلون بكسرات أمامية مزدوجة ورجل واسعة انسيابية من قماش قطن تويل خفيف.',
    detail: 'Lightweight cotton twill with slant pockets and belt loops. High-waisted.',
    detailAr: 'قطن تويل متين بخصر عالٍ وجيوب جانبية.',
    sizes: clothing,
    frame: 'lean',
  },
  {
    id: 'loop',
    tags: 'hoops jewellery jewelry silver accessories',
    name: 'Loop Earrings',
    nameAr: 'أقراط لوب فضي',
    line: 'Women',
    category: 'accessories',
    color: 'Silver',
    colorAr: 'فضي',
    swatchHex: '#c8cacd',
    stock: 11,
    price: 2250,
    description:
      'Plump sculptural hoops that taper smoothly to the post, their high-gloss surface catching every reflection.',
    descriptionAr: 'أقراط دائرية مجسمة بلمعة فضية عالية ووزن خفيف جداً للبس اليومي.',
    detail: 'Mirror-polished silver-tone brass with hollow lightweight form. 35 mm pair.',
    detailAr: 'معدن مطلي بلمعة فضية، قطر 35 مم.',
    sizes: accessory,
    frame: 'sol',
  },
  {
    id: 'line',
    tags: 'blue pants trousers bottoms denim wide cargos',
    name: 'Long Line Wide Jeans',
    nameAr: 'جينز وايد لونج لاين',
    line: 'Men',
    category: 'cargos',
    color: 'Deep indigo',
    colorAr: 'نيلي غامق',
    swatchHex: '#1f2b42',
    altColorIds: ['lark', 'drift', 'cut'],
    stock: 6,
    price: 3850,
    description:
      'Continuous contrast topstitching traces the full length, finishing in a wide leg that puddles lightly on the shoe.',
    descriptionAr: 'جينز واسع مصبوغ نيلي غامق مع خياطة بارزة ممتدة بطول الرجل.',
    detail: 'Deep-dyed cotton denim with five-pocket styling and zip fly. Mid-rise.',
    detailAr: 'دينم قطني سميك بخمسة جيوب وقَصّة واسعة.',
    sizes: clothing,
    frame: 'selvedge',
  },
  {
    id: 'bank',
    name: 'Bank Chore Jacket',
    nameAr: 'جاكيت بانك عملي',
    price: 5200,
    color: 'Moss',
    colorAr: 'زيتي موس',
    swatchHex: '#4f5d42',
    altColorIds: ['gust', 'track', 'dusk'],
    stock: 5,
    category: 'hoodies',
    description:
      'Boxy proportions anchored by three roomy patch pockets—made for layering over heavyweight tees and knits.',
    descriptionAr: 'جاكيت بوكسي بثلاثة جيوب كبيرة عملية، مثالي للبس فوق تيشيرت ثقيل أو تريكو.',
    detail: 'Sturdy cotton canvas with a pointed collar, buttoned cuffs, and straight hem.',
    detailAr: 'كانفاس قطني متين بأزرار معدنية وأكمام قابلة للثني.',
    tags: 'green olive coat outerwear jackets hoodies workwear',
    frame: 'pine',
    line: 'Men',
    sizes: clothing,
  },
  {
    id: 'stone',
    name: 'Stone Overcoat',
    nameAr: 'معطف ستون طويل',
    price: 9800,
    color: 'Charcoal',
    colorAr: 'فحمي',
    swatchHex: '#37383a',
    altColorIds: ['gust', 'dusk'],
    stock: 3,
    category: 'hoodies',
    description:
      'Sweeping cleanly from shoulder to mid-calf, this double-breasted coat buttons high against crisp Cairo nights.',
    descriptionAr: 'معطف طويل بصفين أزرار وقَصّة واسعة أنيقة لليالي الشتاء الباردة.',
    detail: 'Double-breasted wool blend finished with wide lapels and twin flap pockets.',
    detailAr: 'خليط صوف فاخر بياقة عريضة وجيبين بغطاء.',
    tags: 'grey gray coat outerwear jackets',
    frame: 'ash',
    line: 'Women',
    sizes: clothing,
  },
  {
    id: 'fold',
    name: 'Fold Carryall Tote',
    nameAr: 'شنطة كانفاس فولد',
    price: 2600,
    color: 'Natural',
    colorAr: 'بيج طبيعي',
    swatchHex: '#e2dacb',
    altColorIds: ['arc', 'tide'],
    stock: 9,
    category: 'accessories',
    description:
      'An unstructured canvas tote that molds effortlessly to your side, topped with a wide, coat-friendly strap.',
    descriptionAr: 'توت باج من الكانفاس الخام غير المبيض بحزام عريض يناسب الجاكيتات الثقيلة.',
    detail: 'Raw unbleached cotton canvas with broad shoulder strap. 43 cm × 33 cm.',
    detailAr: 'قطن كانفاس خام طبيعي، المقاس 43 × 33 سم.',
    tags: 'cream white ivory bags tote handbag accessories',
    frame: 'cobalt',
    line: 'Women',
    sizes: accessory,
  },
  {
    id: 'sash',
    name: 'Sash Heavy Rib Top',
    nameAr: 'توب ساش ريب',
    price: 2100,
    color: 'Ivory',
    colorAr: 'عاجي',
    swatchHex: '#f0ece1',
    altColorIds: ['box', 'post'],
    stock: 8,
    category: 'tees',
    description:
      'A gentle rolled collar meets neatly bound armholes—layer it beneath jackets or wear clean solo.',
    descriptionAr: 'توب ريب ناعم بياقة مرتفعة خفيفة، مثالي للتنسيق تحت الجاكيت أو لوحده.',
    detail: 'Close-fitting fine ribbed wool blend, tailored sleeveless.',
    detailAr: 'خامة ريب محكمة بياقة ملفوفة.',
    tags: 'cream white knitwear tank tees tops',
    frame: 'ash',
    line: 'Women',
    sizes: clothing,
  },
  {
    id: 'post',
    name: 'Post Heavy Stripe Tee',
    nameAr: 'تيشيرت مخطط بوست',
    price: 1950,
    color: 'Ink & cream',
    colorAr: 'كحلي وكريمي',
    swatchHex: '#1b263b',
    altColorIds: ['box', 'sash'],
    stock: 10,
    category: 'tees',
    description:
      'Fine horizontal stripes carry straight across both sleeves, framed by a clean cream collar.',
    descriptionAr: 'تيشيرت كم طويل مخطط بخامة قطن تقيل وياقة كريمي نظيفة.',
    detail: 'Heavyweight cotton jersey finished with full sleeves and level hem.',
    detailAr: 'جيرسي قطن مصري متين بأكمام طويلة.',
    tags: 'white blue navy breton tee t-shirt tshirt heavyweight tops',
    frame: 'rust',
    line: 'Men',
    sizes: clothing,
  },
  {
    id: 'bias',
    name: 'Bias Satin Skirt',
    nameAr: 'جيبة باياس ساتان',
    price: 3900,
    color: 'Cocoa',
    colorAr: 'كاكاو بني',
    swatchHex: '#5c4133',
    altColorIds: ['pleat'],
    stock: 6,
    category: 'cargos',
    description:
      'Fitted neatly at the waist before cascading down in liquid satin that flares naturally as you move.',
    descriptionAr: 'قَصّة مائلة تنسدل بنعومة من الخصر مع حركة انسيابية مع كل خطوة.',
    detail: 'Bias-cut viscose satin falling to the ankle with a gently flared sweep.',
    detailAr: 'ساتان فيسكوز فاخر بطول الكاحل.',
    tags: 'brown chocolate maxi skirt bottoms',
    frame: 'cobalt',
    line: 'Women',
    sizes: clothing,
  },
  {
    id: 'pilot',
    name: 'Pilot Twill Cap',
    nameAr: 'كاب بايلوت',
    price: 1650,
    color: 'Midnight',
    colorAr: 'أزرق ليلي',
    swatchHex: '#172033',
    stock: 3,
    category: 'accessories',
    description:
      'Low-profile panels and a gently arched visor shield Cairo glare, breaking in naturally over time.',
    descriptionAr: 'كاب قطن تويل 6 بانل بقَصّة منخفضة مريحة وإبزيم تعديل خلفي.',
    detail: 'Six-panel navy cotton twill with embroidered eyelets and adjustment strap.',
    detailAr: 'قطن تويل كحلي بتفاصيل متقنة.',
    tags: 'blue baseball hat hats caps accessories',
    frame: 'pine',
    line: 'Men',
    sizes: accessory,
  },
  {
    id: 'lark',
    name: 'Lark Washed Jeans',
    nameAr: 'جينز لارك فاتح',
    price: 3750,
    color: 'Washed blue',
    colorAr: 'أزرق مغسول',
    swatchHex: '#6c87a6',
    altColorIds: ['line', 'drift', 'pleat'],
    stock: 7,
    category: 'cargos',
    description:
      'Sun-faded through the leg with deeper indigo tucked into the seams, anchored by a high rise.',
    descriptionAr: 'جينز مغسول بلون أزرق فاتح وقَصّة مستقيمة عالية الخصر.',
    detail: 'Washed cotton denim with five-pocket trim, belt loops, and zip fly.',
    detailAr: 'دينم قطني مغسول عالي التحمل.',
    tags: 'light pants trousers denim bottoms wide',
    frame: 'ash',
    line: 'Women',
    sizes: clothing,
  },
  {
    id: 'flare',
    name: 'Flare Sunglasses',
    nameAr: 'نظارة فلير تورتويز',
    price: 3350,
    color: 'Tortoise',
    colorAr: 'بني تورتويز',
    swatchHex: '#6d4423',
    altColorIds: ['shade-glasses'],
    stock: 5,
    category: 'accessories',
    description:
      'Wide oval rims dappled in amber and espresso, paired with warm-toned lenses.',
    descriptionAr: 'نظارة بيضاوية عريضة بنقشة التورتويز الكلاسيكية وعدسات دافئة.',
    detail: 'Mottled acetate silhouette with curved temples. 144 mm width.',
    detailAr: 'أسيتات بنقشة العنبر والبني، عرض 144 مم.',
    tags: 'shades brown glasses eyewear accessories',
    frame: 'cobalt',
    line: 'Women',
    sizes: accessory,
  },
  {
    id: 'roll',
    name: 'Roll Neck Wool Knit',
    nameAr: 'هاي نك صوف كريمي',
    price: 4400,
    color: 'Cream',
    colorAr: 'كريمي',
    swatchHex: '#ece6d8',
    altColorIds: ['drop'],
    stock: 0, // Demonstrates authentic Sold Out scarcity state
    category: 'knitwear',
    description:
      'A generous turtleneck folds over twice, while snug ribbed cuffs stay neatly put beneath coats.',
    descriptionAr: 'بلوفر هاي نك صوف سميك بياقة مطوية وأساور ريب دافئة.',
    detail: 'Ribbed wool sweater featuring a folded collar, easy shoulders, and straight cut.',
    detailAr: 'صوف ريب سميك بياقة مزدوجة — نفدت الكمية مؤقتاً.',
    tags: 'ivory white pullover sweater turtleneck knitwear jumper tops',
    frame: 'pine',
    line: 'Men',
    sizes: clothing,
  },
  {
    id: 'twine',
    name: 'Twine Wool Scarf',
    nameAr: 'كوفية توين صوف',
    price: 2150,
    color: 'Marigold',
    colorAr: 'أصفر خردلي',
    swatchHex: '#e0a526',
    stock: 4,
    category: 'knitwear',
    description:
      'An elongated swath of sunny wool tipped with twisted fringe—loop twice over winter coats.',
    descriptionAr: 'كوفية صوف طويلة بلون أصفر خردلي لافت وأطراف بشراشيب ملفوفة.',
    detail: 'Plush knitted wool finished with twisted tassels. 195 cm × 30 cm.',
    detailAr: 'صوف محبوك ناعم، المقاس 195 × 30 سم.',
    tags: 'gold yellow mustard knitwear scarves accessories',
    frame: 'ash',
    line: 'Women',
    sizes: accessory,
  },
  {
    id: 'tide',
    name: 'Tide Leather Satchel',
    nameAr: 'شنطة تايد جلد',
    price: 6800,
    color: 'Umber',
    colorAr: 'بني أمبر',
    swatchHex: '#5a3a26',
    altColorIds: ['arc', 'fold'],
    stock: 3,
    category: 'accessories',
    description:
      'Wear the broad strap slung crossbody or off one shoulder; twin compact buckles fasten the front flap.',
    descriptionAr: 'شنطة جلد طبيعي كروس بودي أو على الكتف بإبزيمين معدنيين.',
    detail: 'Rich dark brown leather with an adjustable strap. 36 cm × 26 cm.',
    detailAr: 'جلد طبيعي بني داكن بحزام قابل للتعديل، 36 × 26 سم.',
    tags: 'brown bags bag messenger leather accessories',
    frame: 'rust',
    line: 'Men',
    sizes: accessory,
  },
]

export const DROP_01_IDS = ['gust', 'box', 'drop', 'drift', 'track', 'cut']

export const SHOP_BY_CATEGORY = [
  {
    id: 'hoodies',
    label: 'Hoodies & Zips',
    labelAr: 'هوديز وجاكيتات سوستة',
    frame: 'sol' as Frame,
    count: pieces.filter((p) => p.category === 'hoodies').length,
  },
  {
    id: 'tees',
    label: 'Heavyweight Tees',
    labelAr: 'تيشيرتات قطن تقيل',
    frame: 'sit' as Frame,
    count: pieces.filter((p) => p.category === 'tees').length,
  },
  {
    id: 'knitwear',
    label: 'Knitwear',
    labelAr: 'تريكو وصوف',
    frame: 'cobalt' as Frame,
    count: pieces.filter((p) => p.category === 'knitwear').length,
  },
  {
    id: 'cargos',
    label: 'Wide Cargos',
    labelAr: 'كارجو وبناطيل واسعة',
    frame: 'selvedge' as Frame,
    count: pieces.filter((p) => p.category === 'cargos').length,
  },
]

export const CAPSULES = [
  {
    id: 'transit',
    code: '01',
    title: 'Night Transit',
    titleAr: 'ترانزيت الليل',
    subtitle: 'Windproof nylon & sharp silhouettes built for late Cairo drives.',
    subtitleAr: 'نايلون مقاوم للريح وقَصّات حادة لمشاوير القاهرة بالليل.',
    frame: 'pause' as Frame,
    featuredId: 'gust',
  },
  {
    id: 'utility',
    code: '02',
    title: 'Ring Road Utility',
    titleAr: 'أدوات الطريق',
    subtitle: 'Heavy cotton canvas, wide cargo pockets, and relaxed layering.',
    subtitleAr: 'كانفاس قطن متين وجيوب كارجو واسعة وتنسيق مريح للتحرك طول اليوم.',
    frame: 'roadside' as Frame,
    featuredId: 'drift',
  },
  {
    id: 'downtown',
    code: '03',
    title: 'Downtown Core',
    titleAr: 'وسط البلد الأساسي',
    subtitle: 'Brushed wool ribs and deep indigo twill softened by midday glare.',
    subtitleAr: 'صوف ريب سميك ودينم نيلي غامق ألوانه بتبرز تحت شمس وسط البلد.',
    frame: 'meadow' as Frame,
    featuredId: 'drop',
  },
]

export const outfits = [
  ['gust', 'arc', 'pleat', 'loop'],
  ['dusk', 'box', 'line', 'shade-glasses'],
  ['drop', 'bias', 'fold', 'flare'],
  ['bank', 'drift', 'pilot', 'roll'],
  ['stone', 'sash', 'lark', 'twine'],
  ['track', 'cut', 'post', 'tide'],
]

export const selectPieces = (ids: string[]) =>
  ids.map((id) => product(id)).filter((p): p is Product => Boolean(p))

export const product = (id?: string) => pieces.find((p) => p.id === id)
export const money = (n: number, lang: Lang = 'en') => formatEGP(n, lang)

export const productName = (p: Product, lang: Lang) => (lang === 'ar' ? p.nameAr : p.name)
export const productColor = (p: Product, lang: Lang) => (lang === 'ar' ? p.colorAr : p.color)
export const productDesc = (p: Product, lang: Lang) => (lang === 'ar' ? p.descriptionAr : p.description)
export const productDetail = (p: Product, lang: Lang) => (lang === 'ar' ? p.detailAr : p.detail)

export function productFitScale(p: Product): (1 | 2 | 3 | 4 | 5) | null {
  if (p.sizes.length <= 1) return null
  if (p.fitScale) return p.fitScale
  if (p.id === 'sash') return 2
  if (p.category === 'hoodies' || p.category === 'tees' || p.category === 'cargos') return 4
  if (p.category === 'knitwear') return 3
  return 3
}

export const categories = [
  { key: 'all', label: 'Shop all', labelAr: 'عرض الكل', path: '/shop' },
  { key: 'drop-01', label: 'Drop 01', labelAr: 'دروب 01', path: '/shop/drop-01' },
  { key: 'hoodies', label: 'Hoodies & Zips', labelAr: 'هوديز وسوستة', path: '/shop/hoodies' },
  { key: 'tees', label: 'Heavyweight Tees', labelAr: 'تيشيرتات ثقيلة', path: '/shop/tees' },
  { key: 'knitwear', label: 'Knitwear', labelAr: 'تريكو', path: '/shop/knitwear' },
  { key: 'cargos', label: 'Wide Cargos', labelAr: 'كارجو واسع', path: '/shop/cargos' },
  { key: 'women', label: 'Women', labelAr: 'حريمي', path: '/shop/women' },
  { key: 'men', label: 'Men', labelAr: 'رجالي', path: '/shop/men' },
  { key: 'accessories', label: 'Accessories', labelAr: 'إكسسوارات', path: '/shop/accessories' },
]

export const categoryPath = (key: string) =>
  key === 'all' || key === 'Shop all' ? '/shop' : '/shop/' + key.toLowerCase()

export function searchPieces(query: string) {
  const clean = query.toLowerCase().replaceAll(/['’]s\b/g, '').trim()
  if (!clean) return pieces
  const terms = clean.split(/\s+/)
  return pieces.filter((p) => {
    const words = [
      p.name,
      p.nameAr,
      p.line,
      p.line + 's',
      p.color,
      p.colorAr,
      p.category,
      p.tags,
      p.detail,
      p.drop01 ? 'drop 01' : '',
    ]
      .join(' ')
      .toLowerCase()
    return terms.every((term) => words.includes(term))
  })
}
