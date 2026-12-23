import { shopifyConfig } from './config'

export class ShopifyError extends Error {
  status?: number
  constructor(message: string, status?: number) {
    super(message)
    this.name = 'ShopifyError'
    this.status = status
  }
}

type GraphQLResponse<T> = {
  data?: T | null
  errors?: { message: string }[]
}

export async function storefrontFetch<T>(
  query: string,
  variables: Record<string, unknown> = {},
  init: { signal?: AbortSignal } = {},
): Promise<T> {
  if (!shopifyConfig.ok) {
    throw new ShopifyError(
      'Shopify is not configured. Add VITE_SHOPIFY_STORE_DOMAIN and VITE_SHOPIFY_STOREFRONT_ACCESS_TOKEN.',
    )
  }

  let response: Response
  try {
    response = await fetch(shopifyConfig.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'X-Shopify-Storefront-Access-Token': shopifyConfig.storefrontToken,
      },
      body: JSON.stringify({ query, variables }),
      signal: init.signal,
    })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    throw new ShopifyError(
      'Could not reach Shopify. Check your internet connection and the store domain.',
    )
  }

  let payload: GraphQLResponse<T> | null = null
  try {
    payload = (await response.json()) as GraphQLResponse<T>
  } catch {
    payload = null
  }

  if (!response.ok) {
    const detail = payload?.errors?.map((error) => error.message).join(' ')
    throw new ShopifyError(
      detail || `Shopify Storefront API returned HTTP ${response.status}.`,
      response.status,
    )
  }

  if (payload?.errors?.length) {
    throw new ShopifyError(
      payload.errors.map((error) => error.message).join(' '),
      response.status,
    )
  }

  if (!payload?.data) {
    throw new ShopifyError('Shopify Storefront API returned an empty response.', response.status)
  }

  return payload.data
}

export function errorMessage(error: unknown): string {
  if (error instanceof Error && error.message) return error.message
  return 'Something went wrong while talking to Shopify.'
}
