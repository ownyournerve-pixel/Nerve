import type {
  DropCategory,
  Product,
  ProductImage,
  ProductOption,
  ProductVariant,
} from '../collection'
import type { ShopifyProduct, ShopifyVariant } from './types'

const COLOR_OPTION = /colou?r|لون/i
const SIZE_OPTION = /size|مقاس/i

const CATEGORY_RULES: { category: DropCategory; words: string[] }[] = [
  {
    category: 'hoodies',
    words: ['hoodie', 'hoodies', 'sweatshirt', 'zip', 'jacket', 'jackets', 'outerwear', 'shell', 'coat', 'هودي', 'جاكيت'],
  },
  {
    category: 'knitwear',
    words: ['knit', 'knitwear', 'sweater', 'jumper', 'cardigan', 'wool', 'rib', 'تريكو', 'بلوفر', 'صوف'],
  },
  {
    category: 'cargos',
    words: ['cargo', 'cargos', 'pants', 'trousers', 'bottoms', 'jeans', 'denim', 'بنطلون', 'كارجو'],
  },
  {
    category: 'tees',
    words: ['tee', 'tees', 't-shirt', 'tshirt', 'shirt', 'top', 'تيشيرت'],
  },
  {
    category: 'accessories',
    words: ['accessor', 'bag', 'bags', 'scarf', 'cap', 'hat', 'belt', 'glasses', 'sunglasses', 'شنطة', 'إكسسوار', 'كوفية'],
  },
]

const SWATCH_COLORS: Record<string, string> = {
  black: '#080808',
  white: '#f1f1ef',
  cream: '#ece6d8',
  ivory: '#ece6d8',
  sand: '#c2b29a',
  beige: '#c2b29a',
  tan: '#c2b29a',
  rust: '#9a4f30',
  brown: '#5a3a26',
  umber: '#5a3a26',
  red: '#d92f1a',
  vermilion: '#d92f1a',
  orange: '#ff4800',
  ember: '#ff4800',
  yellow: '#e0a526',
  marigold: '#e0a526',
  blue: '#25589c',
  cobalt: '#25589c',
  navy: '#1c2c4c',
  green: '#4a5a3a',
  olive: '#4a5a3a',
  moss: '#4a5a3a',
  grey: '#7a7a7a',
  gray: '#7a7a7a',
  charcoal: '#2b2b2b',
  pink: '#d98a9a',
  purple: '#5a3a7a',
}

export function parseMoney(money: { amount: string } | null | undefined): number | null {
  if (!money) return null
  const amount = Number.parseFloat(money.amount)
  return Number.isFinite(amount) ? amount : null
}

function htmlToText(html: string, fallback: string): string {
  const text = (html || '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|h[1-6])>/gi, '\n')
    .replace(/<li[^>]*>/gi, '• ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]+\n/g, '\n')
    .trim()
  return text || fallback.trim()
}

export function swatchHexFor(value: string): string {
  const key = value.trim().toLowerCase()
  if (SWATCH_COLORS[key]) return SWATCH_COLORS[key]
  const match = Object.keys(SWATCH_COLORS).find((name) => key.includes(name))
  return match ? SWATCH_COLORS[match] : '#080808'
}

function categoryFor(text: string, isOneSize: boolean): DropCategory {
  for (const rule of CATEGORY_RULES) {
    if (rule.words.some((word) => text.includes(word))) return rule.category
  }
  return isOneSize ? 'accessories' : 'tees'
}

function mapVariant(variant: ShopifyVariant): ProductVariant {
  return {
    id: variant.id,
    title: variant.title,
    availableForSale: variant.availableForSale,
    price: parseMoney(variant.price) ?? 0,
    compareAtPrice: parseMoney(variant.compareAtPrice),
    selectedOptions: variant.selectedOptions,
  }
}

export function mapShopifyProduct(
  input: ShopifyProduct,
  collectionHandles: string[] = [],
): Product {
  const variants = input.variants.nodes.map(mapVariant)
  const images: ProductImage[] = input.images.nodes.map((image) => ({
    url: image.url,
    altText: image.altText ?? '',
    width: image.width,
    height: image.height,
  }))
  const options: ProductOption[] = input.options.map((option) => ({
    name: option.name,
    values: option.values,
  }))

  const tagText = [
    input.title,
    input.productType,
    input.vendor,
    ...input.tags,
    ...collectionHandles,
  ]
    .join(' ')
    .toLowerCase()

  const sizeOption = options.find((option) => SIZE_OPTION.test(option.name))
  let sizes = sizeOption ? sizeOption.values.slice() : []
  if (sizes.length === 0) {
    sizes = Array.from(new Set(variants.map((variant) => variant.title)))
  }
  if (
    sizes.length === 0 ||
    (sizes.length === 1 && (sizes[0] === 'Default Title' || sizes[0] === ''))
  ) {
    sizes = ['One size']
  }

  const isOneSize = sizes.length === 1 && sizes[0] === 'One size'
  const category = categoryFor(tagText, isOneSize)
  const line: 'Women' | 'Men' =
    /women|woman|حريمي|نسائي/.test(tagText) && !/men|رجالي/.test(tagText.replace(/women|woman/g, ''))
      ? 'Women'
      : 'Men'

  const colorOption = options.find((option) => COLOR_OPTION.test(option.name))
  const color = colorOption?.values[0] ?? ''
  const availableVariants = variants.filter((variant) => variant.availableForSale)
  const anyAvailable = availableVariants.length > 0
  const priced = variants.filter((variant) => variant.price > 0).map((variant) => variant.price)
  const price = priced.length ? Math.min(...priced) : 0
  const compareCandidates = variants
    .filter((variant) => variant.price === price && variant.compareAtPrice !== null)
    .map((variant) => variant.compareAtPrice as number)
    .filter((value) => value > price)
  const compareAtPrice = compareCandidates.length ? Math.min(...compareCandidates) : null

  const description = htmlToText(input.descriptionHtml, input.description || input.title)
  // Shopify content is single-language for now. Arabic fields fall back to English content.
  const name = input.title
  const drop01 =
    /drop[\s-]?01\b/.test(tagText) ||
    collectionHandles.some((handle) => handle.toLowerCase() === 'drop-01')

  return {
    id: input.handle,
    handle: input.handle,
    name,
    nameAr: name,
    line,
    category,
    drop01,
    color,
    colorAr: color,
    swatchHex: swatchHexFor(color),
    // Shopify Storefront API only exposes availableForSale (no raw stock count).
    // Use 100 when in stock so the UI never shows a fake "only N left" claim.
    stock: anyAvailable ? 100 : 0,
    price,
    compareAtPrice,
    currency: variants[0]?.id ? input.variants.nodes[0]?.price.currencyCode || 'EGP' : 'EGP',
    description,
    descriptionAr: description,
    detail: description,
    detailAr: description,
    sizes,
    images,
    options,
    variants,
    availableForSale: anyAvailable,
    productType: input.productType,
    tags: [...input.tags, input.productType, ...collectionHandles].filter(Boolean).join(' '),
  }
}

export function colorValues(product: Product): string[] {
  return product.options.find((option) => COLOR_OPTION.test(option.name))?.values ?? []
}

export function findVariant(
  product: Product,
  selection: { color?: string; size?: string },
): ProductVariant | undefined {
  const colorOption = product.options.find((option) => COLOR_OPTION.test(option.name))
  const sizeOption = product.options.find((option) => SIZE_OPTION.test(option.name))
  return product.variants.find((variant) => {
    const matchesColor =
      !colorOption ||
      !selection.color ||
      variant.selectedOptions.some(
        (option) => option.name === colorOption.name && option.value === selection.color,
      )
    const matchesSize =
      !sizeOption ||
      !selection.size ||
      variant.selectedOptions.some(
        (option) => option.name === sizeOption.name && option.value === selection.size,
      )
    return matchesColor && matchesSize
  })
}

export function variantForSize(product: Product, size: string): ProductVariant | undefined {
  const sizeOption = product.options.find((option) => SIZE_OPTION.test(option.name))
  const candidates = product.variants.filter(
    (variant) =>
      !sizeOption ||
      size === 'One size' ||
      variant.selectedOptions.some(
        (option) => option.name === sizeOption.name && option.value === size,
      ),
  )
  return (
    candidates.find((variant) => variant.availableForSale) ??
    candidates[0] ??
    product.variants.find((variant) => variant.availableForSale) ??
    product.variants[0]
  )
}

export function isSizeAvailable(product: Product, size: string): boolean {
  return Boolean(variantForSize(product, size)?.availableForSale)
}

export function availableSizes(product: Product): string[] {
  return product.sizes.filter((size) => isSizeAvailable(product, size))
}

export function isSelectionAvailable(
  product: Product,
  selection: { color?: string; size?: string },
): boolean {
  return Boolean(findVariant(product, selection)?.availableForSale)
}

export function availableSizesForColor(product: Product, color: string): string[] {
  return product.sizes.filter((size) =>
    Boolean(findVariant(product, { color, size })?.availableForSale),
  )
}
