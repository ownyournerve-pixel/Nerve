export type ShopifyMoney = {
  amount: string
  currencyCode: string
}

export type ShopifyImage = {
  url: string
  altText: string | null
  width: number | null
  height: number | null
}

export type ShopifyVariant = {
  id: string
  title: string
  availableForSale: boolean
  price: ShopifyMoney
  compareAtPrice: ShopifyMoney | null
  selectedOptions: { name: string; value: string }[]
}

export type ShopifyProduct = {
  id: string
  handle: string
  title: string
  description: string
  descriptionHtml: string
  tags: string[]
  productType: string
  vendor: string
  availableForSale: boolean
  options: { name: string; values: string[] }[]
  images: { nodes: ShopifyImage[] }
  variants: { nodes: ShopifyVariant[] }
}

export type ShopifyCollectionNode = {
  handle: string
  title: string
  products: { nodes: { handle: string }[] }
}

export type ShopifyCartLine = {
  id: string
  quantity: number
  cost: { totalAmount: ShopifyMoney }
  merchandise: {
    id: string
    title: string
    availableForSale: boolean
    price: ShopifyMoney
    compareAtPrice: ShopifyMoney | null
    selectedOptions: { name: string; value: string }[]
    product: {
      id: string
      handle: string
      title: string
      images: { nodes: ShopifyImage[] }
    }
  }
}

export type ShopifyCart = {
  id: string
  checkoutUrl: string
  totalQuantity: number
  cost: {
    subtotalAmount: ShopifyMoney
    totalAmount: ShopifyMoney
    totalTaxAmount: ShopifyMoney | null
    totalDutyAmount: ShopifyMoney | null
  }
  discountCodes: { code: string; applicable: boolean }[]
  lines: { nodes: ShopifyCartLine[] }
}

export type CartUserError = {
  field: string[] | null
  message: string
}
