'use client'

import { useState, useEffect } from 'react'
import { useCart } from '@/context/CartContext'
import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'

// ✅ Placeholder dyal cart
function CartPlaceholder() {
  return (
    <div className="flex flex-col items-center justify-center h-full w-full bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl">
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

export default function CartPage() {
  const { cart, removeFromCart, updateQuantity, getTotalPrice, clearCart } = useCart()
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  
  const [isCheckingOut, setIsCheckingOut] = useState(false)
  const [orderSuccess, setOrderSuccess] = useState(false)

  // ✅ Redirect l login ila mashi connecté
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login')
    }
  }, [authLoading, user, router])

  // ✅ Paiement function
  async function handleCheckout() {
    if (cart.length === 0) return
    
    setIsCheckingOut(true)
    
    try {
      const response = await fetch('http://127.0.0.1:8000/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}` // ✅ Token dyal auth
        },
        body: JSON.stringify({
          items: cart,
          total: getTotalPrice(),
          status: 'pending'
        }),
      })
      
      if (response.ok) {
        setOrderSuccess(true)
        clearCart() // ✅ Vider le panier
      } else {
        const error = await response.json()
        alert(error.message || 'Erreur lors de la commande.')
      }
    } catch (error) {
      console.error('Erreur:', error)
      alert('Erreur de connexion. Vérifiez que le serveur Laravel est démarré.')
    } finally {
      setIsCheckingOut(false)
    }
  }

  // ✅ Loading state
  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  // ✅ Ila mashi connecté, ma tbanch (redirect deja f useEffect)
  if (!user) return null

  // ✅ Success page
  if (orderSuccess) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-lg p-12 text-center max-w-md mx-4">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Commande réussie!</h1>
          <p className="text-gray-500 mb-6">Votre commande a été enregistrée avec succès.</p>
          <Link 
            href="/products" 
            className="inline-block bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
          >
            Continuer vos achats
          </Link>
        </div>
      </div>
    )
  }

  // ✅ Empty cart
  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center px-4">
          <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Votre panier est vide</h1>
          <p className="text-gray-500 mb-6">Découvrez nos produits et ajoutez-les à votre panier.</p>
          <Link 
            href="/products" 
            className="inline-block bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
          >
            Voir les produits
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Votre Panier</h1>
          <button
            onClick={() => router.push('/products')}
            className="flex items-center gap-2 text-gray-600 hover:text-blue-600 transition"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
            </svg>
            Continuer vos achats
          </button>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* ✅ Liste des produits */}
          <div className="lg:col-span-2 space-y-4">
            {cart.map((item) => {
              const imageSrc = getImageSrc(item.image)
              
              return (
                <div key={item.id} className="bg-white rounded-xl shadow-md p-4 flex gap-4 hover:shadow-lg transition">
                  {/* Image */}
                  <div className="relative w-24 h-24 flex-shrink-0 bg-gray-50 rounded-lg overflow-hidden">
                    {imageSrc ? (
                      <Image
                        src={imageSrc}
                        alt={item.name}
                        fill
                        className="object-contain p-2"
                      />
                    ) : (
                      <CartPlaceholder />
                    )}
                  </div>
                  
                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 truncate">{item.name}</h3>
                    <p className="text-blue-600 font-bold mt-1">{item.price}€</p>
                    
                    <div className="flex items-center gap-4 mt-3">
                      {/* Quantity */}
                      <div className="flex items-center bg-gray-100 rounded-lg">
                        <button
                          onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                          className="px-3 py-1.5 text-gray-600 hover:text-blue-600 hover:bg-gray-200 rounded-l-lg transition"
                        >
                          -
                        </button>
                        <span className="px-3 py-1.5 font-bold text-gray-900 w-10 text-center">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="px-3 py-1.5 text-gray-600 hover:text-blue-600 hover:bg-gray-200 rounded-r-lg transition"
                        >
                          +
                        </button>
                      </div>
                      
                      {/* Delete */}
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="text-red-500 hover:text-red-700 text-sm font-medium flex items-center gap-1 transition"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                        Supprimer
                      </button>
                    </div>
                  </div>
                  
                  {/* Total */}
                  <div className="text-right flex-shrink-0">
                    <p className="font-bold text-lg text-gray-900">{(item.price * item.quantity).toFixed(2)}€</p>
                  </div>
                </div>
              )
            })}
          </div>
          
          {/* ✅ Résumé commande */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-lg p-6 sticky top-4">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Résumé de la commande</h2>
              
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-gray-600">
                  <span>Sous-total ({cart.reduce((acc, item) => acc + item.quantity, 0)} articles)</span>
                  <span className="font-medium">{getTotalPrice().toFixed(2)}€</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Livraison</span>
                  <span className="text-green-600 font-medium">Gratuite</span>
                </div>
                <div className="border-t pt-3 mt-3">
                  <div className="flex justify-between">
                    <span className="text-lg font-bold text-gray-900">Total</span>
                    <span className="text-lg font-bold text-blue-600">{getTotalPrice().toFixed(2)}€</span>
                  </div>
                </div>
              </div>
              
              {/* ✅ Bouton paiement */}
              <button
                onClick={handleCheckout}
                disabled={isCheckingOut || cart.length === 0}
                className="w-full bg-blue-600 text-white py-3.5 rounded-lg font-semibold hover:bg-blue-700 active:scale-95 transition disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isCheckingOut ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    Traitement...
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                    Procéder au paiement
                  </>
                )}
              </button>
              
              <p className="text-xs text-gray-400 text-center mt-4">
                Paiement sécurisé
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}