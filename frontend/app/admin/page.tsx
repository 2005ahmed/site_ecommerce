'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import Image from 'next/image'

interface Category {
  id: number
  name: string
}

interface Product {
  id: number
  name: string
  description: string
  price: number
  image: string | null
  brand: string
  stock: number
  category_id: number
  category?: Category
}

interface FormData {
  name: string
  description: string
  price: string
  image: string
  brand: string
  stock: string
  category_id: string
}

export default function AdminPage() {
  const { user, isAdmin, loading } = useAuth()
  const router = useRouter()

  const [categories, setCategories] = useState<Category[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [isEditing, setIsEditing] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [form, setForm] = useState<FormData>({
    name: '',
    description: '',
    price: '',
    image: '',
    brand: '',
    stock: '',
    category_id: ''
  })

  // ✅ Redirect ila mashi admin
  useEffect(() => {
    if (!loading && !isAdmin) {
      router.push('/')
    }
  }, [loading, isAdmin, router])

  // ✅ Fetch data
  useEffect(() => {
    if (isAdmin) {
      fetchCategories()
      fetchProducts()
    }
  }, [isAdmin])

  async function fetchCategories() {
    try {
      const response = await fetch('http://127.0.0.1:8000/api/categories')
      const data = await response.json()
      setCategories(data)
    } catch (error) {
      console.error('Erreur categories:', error)
    }
  }

  async function fetchProducts() {
    try {
      const response = await fetch('http://127.0.0.1:8000/api/products')
      const data = await response.json()
      setProducts(data)
    } catch (error) {
      console.error('Erreur products:', error)
    }
  }

  // ✅ Handle file change
  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (e.target.files && e.target.files[0]) {
      setImageFile(e.target.files[0])
    }
  }

  // ✅ Submit (Create ou Update)
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const formData = new FormData()
      formData.append('name', form.name)
      formData.append('description', form.description)
      formData.append('price', form.price)
      formData.append('brand', form.brand)
      formData.append('stock', form.stock)
      formData.append('category_id', form.category_id)

      if (imageFile) {
        formData.append('image', imageFile)
      } else if (form.image) {
        formData.append('image_url', form.image)
      }

      const url = isEditing
        ? `http://127.0.0.1:8000/api/products/${editId}`
        : 'http://127.0.0.1:8000/api/products'

      const method = isEditing ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method: method,
        body: formData,
      })

      const data = await response.json()

      if (!response.ok) {
        alert(data.error || data.message || 'Erreur')
        setIsSubmitting(false)
        return
      }

      alert(isEditing ? 'Produit modifié ✅' : 'Produit ajouté ✅')

      // Reset form
      setIsEditing(false)
      setEditId(null)
      setImageFile(null)
      setForm({
        name: '',
        description: '',
        price: '',
        image: '',
        brand: '',
        stock: '',
        category_id: ''
      })

      // Refresh list
      fetchProducts()

    } catch (error) {
      console.error('Erreur:', error)
      alert('Erreur serveur')
    } finally {
      setIsSubmitting(false)
    }
  }

  // ✅ Delete product
  async function deleteProduct(id: number) {
    if (!confirm('Supprimer ce produit ?')) return

    try {
      const response = await fetch(`http://127.0.0.1:8000/api/products/${id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        alert('Produit supprimé ✅')
        fetchProducts()
      } else {
        alert('Erreur lors de la suppression')
      }
    } catch (error) {
      console.error('Erreur:', error)
      alert('Erreur serveur')
    }
  }

  // ✅ Edit product
  function editProduct(product: Product) {
    setIsEditing(true)
    setEditId(product.id)
    setForm({
      name: product.name,
      description: product.description,
      price: product.price.toString(),
      image: product.image || '',
      brand: product.brand,
      stock: product.stock.toString(),
      category_id: product.category_id.toString()
    })
    setImageFile(null)
    
    // Scroll to form
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // ✅ Cancel edit
  function cancelEdit() {
    setIsEditing(false)
    setEditId(null)
    setImageFile(null)
    setForm({
      name: '',
      description: '',
      price: '',
      image: '',
      brand: '',
      stock: '',
      category_id: ''
    })
  }

  // ✅ Helper image
  function getImageSrc(image: string | null): string {
    if (!image) return '/images/default.jpg'
    if (image.startsWith('/') || image.startsWith('http')) return image
    return `/images/${image}`
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!isAdmin) return null

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        
        {/* ✅ Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
            <p className="text-gray-500 mt-1">Gestion des produits</p>
          </div>
          <button
            onClick={() => router.push('/')}
            className="flex items-center gap-2 text-gray-600 hover:text-blue-600 transition"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
            </svg>
            Retour au site
          </button>
        </div>

        {/* ✅ Form Card */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">
            {isEditing ? '✏️ Modifier Produit' : '➕ Ajouter Produit'}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">


{/* Name */}
<div>
  <label className="block text-sm font-medium text-gray-700 mb-1">Nom</label>
  <input
    type="text"
    placeholder="iPhone 15 Pro"
    className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-400 bg-white"
    value={form.name}
    onChange={(e) => setForm({ ...form, name: e.target.value })}
    required
  />
</div>

{/* Brand */}
<div>
  <label className="block text-sm font-medium text-gray-700 mb-1">Marque</label>
  <input
    type="text"
    placeholder="Apple"
    className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-400 bg-white"
    value={form.brand}
    onChange={(e) => setForm({ ...form, brand: e.target.value })}
    required
  />
</div>

{/* Price */}
<div>
  <label className="block text-sm font-medium text-gray-700 mb-1">Prix (€)</label>
  <input
    type="number"
    placeholder="999"
    step="0.01"
    className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-400 bg-white"
    value={form.price}
    onChange={(e) => setForm({ ...form, price: e.target.value })}
    required
  />
</div>

{/* Stock */}
<div>
  <label className="block text-sm font-medium text-gray-700 mb-1">Stock</label>
  <input
    type="number"
    placeholder="10"
    className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-400 bg-white"
    value={form.stock}
    onChange={(e) => setForm({ ...form, stock: e.target.value })}
    required
  />
</div>

{/* Description */}
<div>
  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
  <textarea
    placeholder="Description du produit..."
    rows={3}
    className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-400 bg-white"
    value={form.description}
    onChange={(e) => setForm({ ...form, description: e.target.value })}
    required
  />
</div>

{/* Category */}
<div>
  <label className="block text-sm font-medium text-gray-700 mb-1">Catégorie</label>
  <select
    className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 bg-white"
    value={form.category_id}
    onChange={(e) => setForm({ ...form, category_id: e.target.value })}
    required
  >
    <option value="" className="text-gray-500">Choisir catégorie</option>
    {categories.map((category) => (
      <option key={category.id} value={category.id} className="text-gray-900">
        {category.name}
      </option>
    ))}
  </select>
</div>

{/* Image URL */}
<div>
  <label className="block text-sm font-medium text-gray-700 mb-1">URL de l'image</label>
  <input
    type="text"
    placeholder="https://example.com/image.jpg"
    className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-400 bg-white"
    value={form.image}
    onChange={(e) => setForm({ ...form, image: e.target.value })}
  />
</div>

            {/* Buttons */}
            <div className="flex gap-4 pt-4">
              <button
                type="submit"
                disabled={isSubmitting}
                className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 active:scale-95 transition disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    Traitement...
                  </>
                ) : (
                  <>
                    {isEditing ? '💾 Modifier' : '➕ Ajouter'}
                  </>
                )}
              </button>

              {isEditing && (
                <button
                  type="button"
                  onClick={cancelEdit}
                  className="bg-gray-500 text-white px-8 py-3 rounded-lg font-semibold hover:bg-gray-600 active:scale-95 transition"
                >
                  ❌ Annuler
                </button>
              )}
            </div>
          </form>
        </div>

        {/* ✅ Products Table */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="p-6 border-b">
            <h2 className="text-xl font-semibold text-gray-900">
              📦 Liste des Produits ({products.length})
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Image</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Produit</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Prix</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Stock</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Catégorie</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {products.map((product) => (
                  <tr key={product.id} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4">
                      <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-gray-100">
                        <Image
                          src={getImageSrc(product.image)}
                          alt={product.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-semibold text-gray-900">{product.name}</p>
                        <p className="text-sm text-gray-500">{product.brand}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-bold text-blue-600">{product.price}€</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        product.stock > 10 
                          ? 'bg-green-100 text-green-700' 
                          : product.stock > 0 
                            ? 'bg-yellow-100 text-yellow-700' 
                            : 'bg-red-100 text-red-700'
                      }`}>
                        {product.stock} unités
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {categories.find(c => c.id === product.category_id)?.name || '-'}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => editProduct(product)}
                          className="text-blue-600 hover:text-blue-800 text-sm font-medium px-3 py-1.5 rounded-lg hover:bg-blue-50 transition"
                        >
                          ✏️ Modifier
                        </button>
                        <button
                          onClick={() => deleteProduct(product.id)}
                          className="text-red-600 hover:text-red-800 text-sm font-medium px-3 py-1.5 rounded-lg hover:bg-red-50 transition"
                        >
                          🗑️ Supprimer
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {products.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500">Aucun produit trouvé</p>
            </div>
          )}
        </div>

      </div>
    </div>
  )
}