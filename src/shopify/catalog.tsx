import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { Product } from '../collection'
import { errorMessage, storefrontFetch } from './client'
import { shopifyConfig } from './config'
import { mapShopifyProduct } from './map'
import { COLLECTIONS_QUERY, PRODUCTS_QUERY } from './queries'
import type {
  ShopifyCollectionNode,
  ShopifyProduct,
} from './types'

export type CollectionInfo = {
  handle: string
  title: string
  productHandles: string[]
}

export type CatalogStatus = 'unconfigured' | 'loading' | 'ready' | 'error'

type CatalogData = {
  products: Product[]
  collections: CollectionInfo[]
}

type CatalogContextValue = {
  status: CatalogStatus
  products: Product[]
  collections: CollectionInfo[]
  error: string | null
  reload: (force?: boolean) => void
  productByHandle: (handle: string) => Product | undefined
  categoryProducts: (slug: string) => Product[]
  search: (query: string) => Product[]
}

const CatalogContext = createContext<CatalogContextValue>({
  status: 'unconfigured',
  products: [],
  collections: [],
  error: null,
  reload: () => {},
  productByHandle: () => undefined,
  categoryProducts: () => [],
  search: () => [],
})

const CATEGORY_SLUGS: Record<string, string> = {
  'drop-01': 'drop-01',
  hoodies: 'hoodies',
  tees: 'tees',
  knitwear: 'knitwear',
  cargos: 'cargos',
  accessories: 'accessories',
  women: 'women',
  men: 'men',
}

let cachedCatalog: Promise<CatalogData> | null = null
let cachedEndpoint = ''

async function loadCatalog(): Promise<CatalogData> {
  type ProductsResponse = {
    products: {
      nodes: ShopifyProduct[]
      pageInfo: { hasNextPage: boolean; endCursor: string | null }
    }
  }
  type CollectionsResponse = {
    collections: { nodes: ShopifyCollectionNode[] }
  }

  const rawProducts: ShopifyProduct[] = []
  let after: string | null = null

  const collectionsPromise = storefrontFetch<CollectionsResponse>(COLLECTIONS_QUERY)

  for (let page = 0; page < 10; page += 1) {
    const data: ProductsResponse = await storefrontFetch<ProductsResponse>(PRODUCTS_QUERY, { after })
    rawProducts.push(...data.products.nodes)
    if (!data.products.pageInfo.hasNextPage || !data.products.pageInfo.endCursor) break
    after = data.products.pageInfo.endCursor
  }

  const collectionsData = await collectionsPromise
  const collections: CollectionInfo[] = collectionsData.collections.nodes.map((collection) => ({
    handle: collection.handle,
    title: collection.title,
    productHandles: collection.products.nodes.map((product) => product.handle),
  }))

  const collectionsByProduct = new Map<string, string[]>()
  for (const collection of collections) {
    for (const handle of collection.productHandles) {
      const key = handle.toLowerCase()
      const list = collectionsByProduct.get(key) ?? []
      list.push(collection.handle)
      collectionsByProduct.set(key, list)
    }
  }

  const products = rawProducts.map((product) =>
    mapShopifyProduct(product, collectionsByProduct.get(product.handle.toLowerCase()) ?? []),
  )

  return { products, collections }
}

export function ShopifyCatalogProvider({ children }: { children: ReactNode }) {
  const configured = shopifyConfig.ok
  const [status, setStatus] = useState<CatalogStatus>(configured ? 'loading' : 'unconfigured')
  const [products, setProducts] = useState<Product[]>([])
  const [collections, setCollections] = useState<CollectionInfo[]>([])
  const [error, setError] = useState<string | null>(null)

  const reload = useCallback((force = false) => {
    if (!shopifyConfig.ok) {
      setStatus('unconfigured')
      setProducts([])
      setCollections([])
      setError(null)
      return
    }

    if (force || !cachedCatalog || cachedEndpoint !== shopifyConfig.endpoint) {
      cachedEndpoint = shopifyConfig.endpoint
      cachedCatalog = loadCatalog()
      cachedCatalog.catch(() => {
        if (cachedCatalog) cachedCatalog = null
      })
    }

    let active = true
    setStatus('loading')
    setError(null)

    cachedCatalog
      .then((data) => {
        if (!active) return
        setProducts(data.products)
        setCollections(data.collections)
        setStatus('ready')
      })
      .catch((reason: unknown) => {
        if (!active) return
        setError(errorMessage(reason))
        setStatus('error')
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    const cancel = reload()
    return cancel
  }, [reload])

  const value = useMemo<CatalogContextValue>(() => {
    const byHandle = new Map(products.map((product) => [product.handle.toLowerCase(), product]))

    const categoryProducts = (slug: string): Product[] => {
      const key = (slug || 'all').trim().toLowerCase()
      if (!key || key === 'all') return products

      const collection = collections.find((item) => item.handle.toLowerCase() === key)
      if (collection) {
        const allowed = new Set(collection.productHandles.map((handle) => handle.toLowerCase()))
        return products.filter((product) => allowed.has(product.handle.toLowerCase()))
      }

      const category = CATEGORY_SLUGS[key]
      if (!category) return []
      if (category === 'drop-01') {
        const drops = products.filter((product) => product.drop01)
        return drops.length > 0 ? drops : products
      }
      if (category === 'women') return products.filter((product) => product.line === 'Women')
      if (category === 'men') return products.filter((product) => product.line === 'Men')
      return products.filter((product) => product.category === category)
    }

    const search = (query: string): Product[] => {
      const clean = query.trim().toLowerCase()
      if (!clean) return products
      const terms = clean.split(/\s+/)
      return products.filter((product) => {
        const haystack = [
          product.name,
          product.nameAr,
          product.description,
          product.color,
          product.category,
          product.line,
          product.productType,
          product.tags,
          product.handle,
          ...product.variants.map((variant) => variant.title),
        ]
          .join(' ')
          .toLowerCase()
        return terms.every((term) => haystack.includes(term))
      })
    }

    return {
      status,
      products,
      collections,
      error,
      reload,
      productByHandle: (handle: string) => byHandle.get(handle.trim().toLowerCase()),
      categoryProducts,
      search,
    }
  }, [status, products, collections, error, reload])

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>
}

export function useCatalog() {
  return useContext(CatalogContext)
}
