#!/usr/bin/env node
/**
 * Validates VITE_SHOPIFY_STORE_DOMAIN and VITE_SHOPIFY_STOREFRONT_ACCESS_TOKEN
 * and runs one Storefront API query. Exits non-zero with a clear message on failure.
 */
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const DEFAULT_API_VERSION = '2026-10'
const root = resolve(import.meta.dirname, '..')

function parseEnvFile(name) {
  const filePath = resolve(root, name)
  const result = {}
  if (!existsSync(filePath)) return result
  for (const line of readFileSync(filePath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const eq = trimmed.indexOf('=')
    if (eq === -1) continue
    const key = trimmed.slice(0, eq).trim()
    let value = trimmed.slice(eq + 1).trim()
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1)
    }
    if (key) result[key] = value
  }
  return result
}

const fileEnv = {
  ...parseEnvFile('.env'),
  ...parseEnvFile('.env.local'),
}
const env = { ...fileEnv, ...process.env }

const domain = String(env.VITE_SHOPIFY_STORE_DOMAIN || '')
  .trim()
  .replace(/^https?:\/\//i, '')
  .replace(/\/+$/, '')
  .toLowerCase()
const token = String(env.VITE_SHOPIFY_STOREFRONT_ACCESS_TOKEN || '').trim()

function fail(message, details = []) {
  console.error('\nShopify check FAILED: ' + message + '\n')
  for (const line of details) console.error('  ' + line)
  process.exit(1)
}

const missing = []
if (!domain) missing.push('VITE_SHOPIFY_STORE_DOMAIN')
if (!token) missing.push('VITE_SHOPIFY_STOREFRONT_ACCESS_TOKEN')
if (missing.length > 0) {
  fail('missing ' + missing.join(' and ') + '.', [
    'Copy .env.example to .env.local and fill in the Shopify values,',
    'or export the variables in your shell before running this check.',
    '',
    'Use the public Storefront access token from the Shopify Headless channel.',
    'Never use or paste an Admin API token.',
  ])
}

if (/^(shpat_|shpss_|shpca_|shppa_)/i.test(token)) {
  fail('the token looks like an Admin API token.', [
    'Use the public Storefront access token from the Headless channel instead.',
  ])
}

if (!/^[a-z0-9][a-z0-9.-]*\.[a-z]{2,}$/i.test(domain) || domain.includes('/')) {
  fail('VITE_SHOPIFY_STORE_DOMAIN is not a valid store domain: ' + JSON.stringify(domain), [
    'Expected a value like your-store.myshopify.com',
  ])
}

const requestedVersion = String(env.VITE_SHOPIFY_API_VERSION || '').trim()
const version = /^\d{4}-(01|04|07|10)$/.test(requestedVersion)
  ? requestedVersion
  : DEFAULT_API_VERSION
const endpoint = 'https://' + domain + '/api/' + version + '/graphql.json'

const query = /* GraphQL */ `
  query CheckShopify {
    shop {
      name
    }
    products(first: 3) {
      nodes {
        handle
        title
      }
    }
  }
`

console.log('Checking Shopify Storefront API at ' + endpoint + ' ...')

let response
try {
  response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      'X-Shopify-Storefront-Access-Token': token,
    },
    body: JSON.stringify({ query }),
    signal: AbortSignal.timeout(20000),
  })
} catch (error) {
  fail('could not reach Shopify.', [
    'Request to ' + endpoint + ' failed: ' + (error?.message || String(error)),
    'Check your internet connection and VITE_SHOPIFY_STORE_DOMAIN.',
  ])
}

let payload = null
try {
  payload = await response.json()
} catch {
  payload = null
}

if (!response.ok) {
  const detail = payload?.errors?.map((error) => error.message).join(' ') || ''
  fail(
    'Shopify returned HTTP ' + response.status + (detail ? ' — ' + detail : ''),
    [
      response.status === 401 || response.status === 403
        ? 'Check that VITE_SHOPIFY_STOREFRONT_ACCESS_TOKEN is the public Storefront access token and the Headless channel is set up.'
        : 'Check the store domain and token in .env.local.',
    ],
  )
}

if (payload?.errors?.length) {
  fail('Shopify GraphQL returned errors.', payload.errors.map((error) => error.message))
}

const shop = payload?.data?.shop
if (!shop) {
  fail('Shopify returned an unexpected response without shop data.', [
    'Response: ' + JSON.stringify(payload).slice(0, 300),
  ])
}

const products = payload?.data?.products?.nodes ?? []
const servedVersion = response.headers.get('x-shopify-api-version') || version

console.log('\nShopify check PASSED\n')
console.log('  Store domain: ' + domain)
console.log('  Shop name: ' + shop.name)
console.log('  API version: ' + servedVersion + (servedVersion !== version ? ' (requested ' + version + ')' : ''))
console.log(
  '  Products returned: ' + products.length + (products.length ? ' (' + products.map((p) => p.handle).join(', ') + ')' : ''),
)
console.log('  Auth: public Storefront access token')
