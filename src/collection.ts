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

export type ProductImage = {
  url: string
  altText: string
  width: number | null
  height: number | null
}

export type ProductOption = {
  name: string
  values: string[]
}

export type ProductVariant = {
  id: string
  title: string
  availableForSale: boolean
  price: number
  compareAtPrice: number | null
  selectedOptions: { name: string; value: string }[]
}

/**
 * Product shape used by the NERVE UI. Products are built from the Shopify
 * Storefront API in src/shopify/map.ts. There is no hardcoded catalogue.
 */
export type Product = {
  id: string
  handle: string
  name: string
  nameAr: string
  line: 'Women' | 'Men'
  category: DropCategory
  drop01: boolean
  color: string
  colorAr: string
  swatchHex: string
  stock: number
  price: number
  compareAtPrice: number | null
  currency: string
  description: string
  descriptionAr: string
  detail: string
  detailAr: string
  sizes: string[]
  images: ProductImage[]
  options: ProductOption[]
  variants: ProductVariant[]
  availableForSale: boolean
  productType: string
  tags: string
  fitScale?: 1 | 2 | 3 | 4 | 5
}

/**
 * Legacy lookup kept only so the About page's editorial links compile unchanged.
 * Live products come from the Shopify catalog, so this returns undefined until a
 * matching product link is wired to the catalog.
 */
export const product = (_id?: string): Product | undefined => undefined

export const money = (n: number, lang: Lang = 'en') => formatEGP(n, lang)
export const productName = (p: Product, lang: Lang) => (lang === 'ar' ? p.nameAr : p.name)
export const productColor = (p: Product, lang: Lang) => (lang === 'ar' ? p.colorAr : p.color)
export const productDesc = (p: Product, lang: Lang) =>
  lang === 'ar' ? p.descriptionAr : p.description
export const productDetail = (p: Product, lang: Lang) => (lang === 'ar' ? p.detailAr : p.detail)

export function productFitScale(p: Product): (1 | 2 | 3 | 4 | 5) | null {
  if (p.sizes.length <= 1) return null
  if (p.fitScale) return p.fitScale
  if (p.category === 'hoodies' || p.category === 'tees' || p.category === 'cargos') return 4
  return 3
}

export const SHOP_BY_CATEGORY = [
  {
    id: 'hoodies',
    label: 'Hoodies & Zips',
    labelAr: 'هوديز وجاكيتات سوستة',
    frame: 'sol' as Frame,
  },
  {
    id: 'tees',
    label: 'Heavyweight Tees',
    labelAr: 'تيشيرتات قطن تقيل',
    frame: 'sit' as Frame,
  },
  {
    id: 'knitwear',
    label: 'Knitwear',
    labelAr: 'تريكو وصوف',
    frame: 'cobalt' as Frame,
  },
  {
    id: 'cargos',
    label: 'Wide Cargos',
    labelAr: 'كارجو وبناطيل واسعة',
    frame: 'selvedge' as Frame,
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
    category: 'hoodies' as DropCategory,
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
    category: 'cargos' as DropCategory,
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
    category: 'knitwear' as DropCategory,
  },
]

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
