// app/products/[id]/page.tsx
'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Image from 'next/image'
import { useCart } from '@/context/CartContext'
import { useAuth } from '@/context/AuthContext' // ✅ Zid hadchi
import Link from 'next/link'

interface Product {
  id: string
  name: string
  description: string
  price: number
  stock: number
  image: string
  brand: string
  model: string
  storage: string
  color: string
}

// ✅ Placeholder
function PhonePlaceholder() {
  return (
    <div className="flex flex-col items-center justify-center h-full w-full bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl">
      <div className="bg-white p-6 rounded-full shadow-sm mb-3">
        <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <rect x="5" y="2" width="14" height="20" rx="2" strokeWidth="1.5" />
          <line x1="12" y1="18" x2="12" y2="18.01" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </div>
      <p className="text-gray-400 text-sm font-medium">Image non disponible</p>
    </div>
  )
}

function getImageSrc(image: string | null | undefined): string | null {
  if (!image || image.trim() === '') return null
  if (image.startsWith('/') || image.startsWith('http')) return image
  return `/images/${image}`
}

export default function ProductDetailPage() {
  const { id } = useParams()
  const router = useRouter()
  const { addToCart } = useCart()
  const { user, loading: authLoading } = useAuth() // ✅
  
  const [product, setProduct] = useState<Product | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [loading, setLoading] = useState(true)
  const [showLoginModal, setShowLoginModal] = useState(false) // ✅ Modal

  useEffect(() => {
    fetchProduct()
  }, [id])

  async function fetchProduct() {
    try {
      const response = await fetch(`/api/products/${id}`)
      if (!response.ok) throw new Error('Product not found')
      const data = await response.json()
      setProduct(data)
    } catch (error) {
      console.error('Erreur:', error)
      setProduct(null)
    } finally {
      setLoading(false)
    }
  }

  // ✅ Handle Add to Cart - Check auth lwal
  function handleAddToCart() {
    if (!product) return
    
    // Ila mashi connecté, bani modal wlla redirect
    if (!user) {
      setShowLoginModal(true)
      return
    }
    
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      quantity: quantity,
      image: product.image
    })
    
    alert('Produit ajouté au panier! ✅')
  }

  if (loading || authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Produit non trouvé</h1>
          <Link href="/products" className="text-blue-600 hover:text-blue-800 font-medium">
            ← Retour aux produits
          </Link>
        </div>
      </div>
    )
  }

  const imageSrc = getImageSrc(product.image)

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        
        {/* Bouton retour */}
        <button
          onClick={() => router.back()}
          className="mb-6 flex items-center gap-2 text-gray-600 hover:text-blue-600 transition font-medium"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
          </svg>
          Retour
        </button>
        
        <div className="grid md:grid-cols-2 gap-8">
          {/* Image */}
          <div className="relative h-96 md:h-[500px] bg-white rounded-2xl shadow-lg overflow-hidden">
            {imageSrc ? (
              <Image
                src={imageSrc}
                alt={product.name}
                fill
                className="object-contain p-8 hover:scale-105 transition-transform duration-500"
                priority
              />
            ) : (
              <PhonePlaceholder />
            )}
          </div>
          
          {/* Details */}
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <div className="mb-2">
              <span className="text-sm text-blue-600 font-semibold uppercase tracking-wide">
                {product.brand}
              </span>
            </div>
            
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{product.name}</h1>
            <p className="text-gray-500 mb-6">{product.model}</p>
            
            <div className="mb-6">
              <span className="text-4xl font-bold text-blue-600">{product.price} DH</span>
            </div>
            
            {/* Specs */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="bg-gray-50 rounded-lg p-4 text-center">
                <p className="text-xs text-gray-500 uppercase mb-1">Stockage</p>
                <p className="font-bold text-gray-900">{product.storage}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4 text-center">
                <p className="text-xs text-gray-500 uppercase mb-1">Couleur</p>
                <p className="font-bold text-gray-900">{product.color}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4 text-center">
                <p className="text-xs text-gray-500 uppercase mb-1">Stock</p>
                <p className={`font-bold ${product.stock > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {product.stock} unités
                </p>
              </div>
            </div>
            
            <p className="text-gray-600 mb-8 leading-relaxed">{product.description}</p>
            
            {/* Quantity + Add to cart */}
            <div className="flex gap-4 items-center">
              <div className="flex items-center bg-gray-100 rounded-lg">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-4 py-3 text-gray-600 hover:text-blue-600 hover:bg-gray-200 rounded-l-lg transition"
                >
                  -
                </button>
                <span className="px-4 py-3 font-bold text-gray-900 w-12 text-center">{quantity}</span>
                <button
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  className="px-4 py-3 text-gray-600 hover:text-blue-600 hover:bg-gray-200 rounded-r-lg transition"
                >
                  +
                </button>
              </div>
              
              <button
                onClick={handleAddToCart}
                disabled={product.stock === 0}
                className="flex-1 bg-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-blue-700 active:scale-95 transition disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                {product.stock === 0 ? 'Rupture de stock' : 'Ajouter au panier'}
              </button>
            </div>
            
            {/* ✅ Message ila mashi connecté */}
            {!user && (
              <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg flex items-center gap-3">
                <svg className="w-5 h-5 text-yellow-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                <p className="text-sm text-yellow-700">
                  <Link href="/login" className="font-semibold underline hover:text-yellow-800">
                    Connectez-vous
                  </Link>{' '}
                  ou{' '}
                  <Link href="/register" className="font-semibold underline hover:text-yellow-800">
                    créez un compte
                  </Link>{' '}
                  pour commander
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ✅ Login Modal */}
      {showLoginModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Connexion requise</h2>
            <p className="text-gray-500 mb-6">Veuillez vous connecter pour ajouter des produits à votre panier</p>
            
            <div className="space-y-3">
              <Link
                href="/login"
                className="block w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
              >
                Se connecter
              </Link>
              <Link
                href="/register"
                className="block w-full bg-gray-100 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-200 transition"
              >
                Créer un compte
              </Link>
              <button
                onClick={() => setShowLoginModal(false)}
                className="block w-full text-gray-500 py-2 hover:text-gray-700 transition"
              >
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}