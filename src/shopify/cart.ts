import type { Product } from '../collection'
import { errorMessage, ShopifyError, storefrontFetch } from './client'
import { parseMoney } from './map'
import {
  CART_CREATE_MUTATION,
  CART_LINES_ADD_MUTATION,
  CART_LINES_REMOVE_MUTATION,
  CART_LINES_UPDATE_MUTATION,
  CART_QUERY,
} from './queries'
import type { CartUserError, ShopifyCart } from './types'

export type BagLine = {
  id: string
  variantId: string
  handle: string
  title: string
  variantTitle: string
  optionsText: string
  qty: number
  price: number
  lineTotal: number
  image: string | null
  availableForSale: boolean
  product: Product | null
}

export type MappedCart = {
  id: string
  checkoutUrl: string
  totalQuantity: number
  subtotal: number
  total: number
  currency: string
  discountCodes: string[]
  lines: BagLine[]
}

type MutationPayload = {
  cart: ShopifyCart | null
  userErrors: CartUserError[]
}

function assertNoUserErrors(errors: CartUserError[] | undefined) {
  if (errors && errors.length > 0) {
    throw new ShopifyError(errors.map((error) => error.message).join(' '))
  }
}

export function mapCart(cart: ShopifyCart, products: Product[]): MappedCart {
  const byHandle = new Map(products.map((product) => [product.handle.toLowerCase(), product]))
  const lines: BagLine[] = cart.lines.nodes.map((node) => {
    const merchandise = node.merchandise
    const optionsText = merchandise.selectedOptions
      .map((option) => option.value)
      .filter(Boolean)
      .join(' / ')
    return {
      id: node.id,
      variantId: merchandise.id,
      handle: merchandise.product.handle,
      title: merchandise.product.title,
      variantTitle: merchandise.title,
      optionsText,
      qty: node.quantity,
      price: parseMoney(merchandise.price) ?? 0,
      lineTotal: parseMoney(node.cost.totalAmount) ?? 0,
      image: merchandise.product.images.nodes[0]?.url ?? null,
      availableForSale: merchandise.availableForSale,
      product: byHandle.get(merchandise.product.handle.toLowerCase()) ?? null,
    }
  })

  return {
    id: cart.id,
    checkoutUrl: cart.checkoutUrl,
    totalQuantity: cart.totalQuantity,
    subtotal: parseMoney(cart.cost.subtotalAmount) ?? 0,
    total: parseMoney(cart.cost.totalAmount) ?? 0,
    currency: cart.cost.totalAmount.currencyCode || 'EGP',
    discountCodes: cart.discountCodes.filter((discount) => discount.applicable).map((d) => d.code),
    lines,
  }
}

export async function fetchCart(cartId: string): Promise<ShopifyCart | null> {
  const data = await storefrontFetch<{ cart: ShopifyCart | null }>(CART_QUERY, { cartId })
  return data.cart
}

export async function createCart(
  lines: { merchandiseId: string; quantity: number }[],
): Promise<ShopifyCart> {
  const data = await storefrontFetch<{ cartCreate: MutationPayload }>(CART_CREATE_MUTATION, {
    lines,
  })
  assertNoUserErrors(data.cartCreate.userErrors)
  if (!data.cartCreate.cart) throw new ShopifyError('Shopify did not return a cart.')
  return data.cartCreate.cart
}

export async function addCartLines(
  cartId: string,
  lines: { merchandiseId: string; quantity: number }[],
): Promise<ShopifyCart> {
  const data = await storefrontFetch<{ cartLinesAdd: MutationPayload }>(CART_LINES_ADD_MUTATION, {
    cartId,
    lines,
  })
  assertNoUserErrors(data.cartLinesAdd.userErrors)
  if (!data.cartLinesAdd.cart) throw new ShopifyError('Shopify did not return the updated cart.')
  return data.cartLinesAdd.cart
}

export async function updateCartLines(
  cartId: string,
  lines: { id: string; quantity: number }[],
): Promise<ShopifyCart> {
  const data = await storefrontFetch<{ cartLinesUpdate: MutationPayload }>(
    CART_LINES_UPDATE_MUTATION,
    { cartId, lines },
  )
  assertNoUserErrors(data.cartLinesUpdate.userErrors)
  if (!data.cartLinesUpdate.cart) {
    throw new ShopifyError('Shopify did not return the updated cart.')
  }
  return data.cartLinesUpdate.cart
}

export async function removeCartLines(cartId: string, lineIds: string[]): Promise<ShopifyCart> {
  const data = await storefrontFetch<{ cartLinesRemove: MutationPayload }>(
    CART_LINES_REMOVE_MUTATION,
    { cartId, lineIds },
  )
  assertNoUserErrors(data.cartLinesRemove.userErrors)
  if (!data.cartLinesRemove.cart) {
    throw new ShopifyError('Shopify did not return the updated cart.')
  }
  return data.cartLinesRemove.cart
}

export function isMissingCartError(error: unknown): boolean {
  const message = errorMessage(error)
  return /does not exist|could not be found|couldn'?t be found|not found|invalid id/i.test(message)
}
