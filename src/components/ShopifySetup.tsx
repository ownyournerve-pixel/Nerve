import { useCatalog } from '../shopify/catalog'
import { useI18n } from '../utils/i18n'

export function ShopifySetupNotice({ compact = false }: { compact?: boolean }) {
  const { t } = useI18n()
  return (
    <section className={'shop-setup' + (compact ? ' is-compact' : '')} role="status">
      <img src="/mark.svg" alt="" width="44" height="40" className="shop-setup-mark" />
      <p className="shop-setup-kicker">{t('Shopify connection pending', 'الاتصال بـ Shopify محتاج بيانات')}</p>
      <h2>{t('The shop is not connected yet.', 'المتجر لسه مش متوصل.')}</h2>
      {!compact && (
        <p className="shop-setup-lead">
          {t(
            'NERVE products, bag and checkout switch on as soon as the Shopify Storefront credentials are added. No sample products are shown here.',
            'منتجات نيرف والشنطة والدفع هيشتغلوا أول ما بيانات Shopify Storefront تتضاف. مفيش منتجات تجريبية بتظهر هنا.',
          )}
        </p>
      )}
      <p className="shop-setup-hint">
        {t(
          'Add these environment variables, then restart the dev server or redeploy:',
          'ضيف متغيرات البيئة دي، وبعدين شغّل السيرفر أو انشر تاني:',
        )}
      </p>
      <code className="shop-setup-code">{'VITE_SHOPIFY_STORE_DOMAIN\nVITE_SHOPIFY_STOREFRONT_ACCESS_TOKEN'}</code>
    </section>
  )
}

export function CatalogState({ compact = false }: { compact?: boolean }) {
  const { status, error, reload } = useCatalog()
  const { t } = useI18n()

  if (status === 'unconfigured') return <ShopifySetupNotice compact={compact} />

  if (status === 'loading') {
    return (
      <div className="shop-loading" role="status">
        <span className="shop-spinner" aria-hidden="true" />
        <p>{t('Loading the latest NERVE pieces…', 'جاري تحميل أحدث قطع نيرف…')}</p>
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className="shop-setup shop-error" role="alert">
        <p className="shop-setup-kicker">{t('Shopify request failed', 'تعذّر الاتصال بـ Shopify')}</p>
        <h2>{t('We could not load the shop right now.', 'مش قادرين نحمّل المتجر حالياً.')}</h2>
        {!compact && error && <p className="shop-setup-lead">{error}</p>}
        <button type="button" className="solid" onClick={() => reload(true)}>
          {t('Try again', 'حاول تاني')}
        </button>
      </div>
    )
  }

  return null
}
