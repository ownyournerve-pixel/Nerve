/**
 * Shopify Storefront (public) configuration.
 * 2026-10 was the latest stable Storefront API version in December 2026.
 * A valid override can be set with VITE_SHOPIFY_API_VERSION.
 */
export const SHOPIFY_API_VERSION = '2026-10'
const API_VERSION_PATTERN = /^\d{4}-(01|04|07|10)$/

export type ShopifyConfig =
  | {
      ok: true
      storeDomain: string
      storefrontToken: string
      apiVersion: string
      endpoint: string
    }
  | {
      ok: false
      missing: string[]
    }

function clean(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

export function normalizeStoreDomain(raw: string): string {
  return raw.replace(/^https?:\/\//i, '').replace(/\/+$/, '').toLowerCase()
}

export function readShopifyConfig(
  env: Record<string, unknown> = import.meta.env as Record<string, unknown>,
): ShopifyConfig {
  const storeDomain = normalizeStoreDomain(clean(env.VITE_SHOPIFY_STORE_DOMAIN))
  const storefrontToken = clean(env.VITE_SHOPIFY_STOREFRONT_ACCESS_TOKEN)
  const missing: string[] = []
  if (!storeDomain) missing.push('VITE_SHOPIFY_STORE_DOMAIN')
  if (!storefrontToken) missing.push('VITE_SHOPIFY_STOREFRONT_ACCESS_TOKEN')
  if (missing.length > 0 || !storeDomain || !storefrontToken) return { ok: false, missing }

  const requestedVersion = clean(env.VITE_SHOPIFY_API_VERSION)
  const apiVersion = API_VERSION_PATTERN.test(requestedVersion)
    ? requestedVersion
    : SHOPIFY_API_VERSION

  return {
    ok: true,
    storeDomain,
    storefrontToken,
    apiVersion,
    endpoint: `https://${storeDomain}/api/${apiVersion}/graphql.json`,
  }
}

export const shopifyConfig = readShopifyConfig()
export const isShopifyConfigured = shopifyConfig.ok
