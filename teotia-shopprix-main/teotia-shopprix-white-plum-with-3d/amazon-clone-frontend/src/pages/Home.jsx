import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import HeroSlider from '../components/HeroSlider'
import CategoryGrid from '../components/CategoryGrid'
import SubcategoryBar from '../components/SubcategoryBar'
import ProductGrid from '../components/ProductGrid'
import ProductCarousel from '../components/ProductCarousel'
import { api } from '../api/client'

export default function Home() {
  const [searchParams] = useSearchParams()
  const hasCategory = !!searchParams.get('category')
  const hasSearch = !!searchParams.get('keyword') || !!searchParams.get('subcategory')
  const [trending, setTrending] = useState([])
  const [allProducts, setAllProducts] = useState([])
  const [loadingAll, setLoadingAll] = useState(true)
  const [todayDeal, setTodayDeal] = useState({ enabled: false, products: [], title: "Today's Deal", subtitle: '' })

  useEffect(() => {
    if (hasCategory || hasSearch) return

    let cancelled = false

    api.get('/products/trending')
      .then((data) => {
        if (!cancelled) setTrending(data.products || [])
      })
      .catch(() => {
        if (!cancelled) setTrending([])
      })

    const loadAllProducts = async () => {
      try {
        const first = await api.get('/products?page=1')
        const products = [...(first.products || [])]
        const pages = Number(first.pages) || 1

        for (let page = 2; page <= pages; page += 1) {
          const data = await api.get(`/products?page=${page}`)
          products.push(...(data.products || []))
        }

        if (!cancelled) setAllProducts(products)
      } catch {
        if (!cancelled) setAllProducts([])
      } finally {
        if (!cancelled) setLoadingAll(false)
      }
    }

    api.get('/products/todays-deal')
      .then((data) => { if (!cancelled) setTodayDeal(data) })
      .catch(() => { if (!cancelled) setTodayDeal({ enabled: false, products: [] }) })

    loadAllProducts()

    return () => { cancelled = true }
  }, [hasCategory, hasSearch])

  if (hasCategory || hasSearch) {
    return (
      <main className="bg-luxe-bg min-h-screen">
        <SubcategoryBar />
        <ProductGrid />
      </main>
    )
  }

  return (
    <main className="bg-luxe-bg min-h-screen">
      <HeroSlider />
      <div id="shop-categories" className="scroll-mt-24"><CategoryGrid /></div>
      <SubcategoryBar />

      {todayDeal.enabled && todayDeal.products?.length > 0 && (
        <div className="max-w-[1440px] mx-auto px-4 pt-2">
          <div className="flex items-end justify-between gap-4 border-b border-[#E9E4EF] pb-3">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-gold font-bold">Handpicked for you</p>
            </div>
            <span className="hidden sm:inline-flex rounded-full bg-[#F5EAF1] text-[#6B214E] px-3 py-1 text-xs font-bold">STORE PICK</span>
          </div>
          <ProductCarousel
            title={todayDeal.title || "Today's Deal"}
            subtitle={todayDeal.subtitle || 'Selected by our store team'}
            products={todayDeal.products}
            speed={0}
            loop={false}
          />
        </div>
      )}

      <div id="trending" className="scroll-mt-24">
      <ProductCarousel
        title="Trending Now"
        subtitle="Top discounts · Most viewed · High-stock picks"
        products={trending}
        speed={34}
      />
      </div>

      <div id="all-products" className="scroll-mt-24">
      <ProductCarousel
        title="All Products"
        subtitle="Browse the complete store — drag, swipe or use the arrows"
        products={allProducts}
        speed={24}
        reverse
      />
      </div>

      {loadingAll && (
        <div className="max-w-7xl mx-auto px-4 pb-8 text-sm text-slate-500">Loading all products...</div>
      )}
    </main>
  )
}
