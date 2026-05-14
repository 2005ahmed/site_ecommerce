'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'

interface Product {
  id: string
  name: string
  price: number
  image: string | null
  brand: string
  category_id: number
}

// ✅ Placeholder mzyan m3a icon + text
function PhonePlaceholder() {
  return (
    <div className="flex flex-col items-center justify-center h-full w-full bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="bg-white p-6 rounded-full shadow-sm mb-3">
        <svg 
          className="w-12 h-12 text-gray-400" 
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <rect x="5" y="2" width="14" height="20" rx="2" strokeWidth="1.5" />
          <line x1="12" y1="18" x2="12" y2="18.01" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </div>
      <p className="text-gray-400 text-sm font-medium">Image non disponible</p>
    </div>
  )
}

// ✅ Helper function
function getImageSrc(image: string | null | undefined): string | null {
  if (!image || image.trim() === '') {
    return null
  }
  
  if (image.startsWith('/') || image.startsWith('http')) {
    return image
  }
  
  return `/images/${image}`
}

export default function Home() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchProducts()
  }, [])

  async function fetchProducts() {
    try {
      const response = await fetch('/api/products')
      const data = await response.json()
      setProducts(data.slice(0, 6))
    } catch (error) {
      console.error('Erreur:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="container mx-auto px-4 py-20">
          <h1 className="text-5xl font-bold mb-4">Smartphones Premium</h1>
          <p className="text-xl mb-8">Découvrez les dernières innovations technologiques</p>
          <Link 
            href="/products" 
            className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition"
          >
            Voir les produits
          </Link>
        </div>
      </div>

      {/* Featured Products */}
      <div className="container mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center mb-12">Nos Meilleures Ventes</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {products.map((product) => {
            const imageSrc = getImageSrc(product.image)
            
            return (
              <Link href={`/products/${product.id}`} key={product.id}>
                <div className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-2xl hover:-translate-y-1 transition-all duration-300">
                  {/* ✅ Image container m3a border radius w background */}
                  <div className="relative h-64 bg-gray-50 rounded-t-xl overflow-hidden">
                    {imageSrc ? (
                      <Image
                        src={imageSrc}
                        alt={product.name}
                        sizes="(max-width: 768px) 100vw, 33vw"
                        fill
                        className="object-contain p-6 hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <PhonePlaceholder />
                    )}
                  </div>
                  
                  {/* ✅ Info section m3a padding zayd */}
                  <div className="p-5">
                    <h3 className="text-lg font-bold text-gray-900 mb-1 truncate">
                      {product.name}
                    </h3>
                    <p className="text-gray-500 text-sm mb-3">{product.brand}</p>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-2xl font-bold text-blue-600">
                        {product.price}€
                      </span>
                      <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
                        En stock
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      </div>
    </div>
  )
}