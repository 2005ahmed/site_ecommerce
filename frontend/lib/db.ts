// lib/db.ts - Version sans base de données
export interface Product {
  id: string
  name: string
  description: string
  price: number
  stock: number
  imageUrl: string
  brand: string
  model: string
  storage: string
  color: string
}

// Données mockées des smartphones
export const products: Product[] = [
  {
    id: "1",
    name: "iPhone 15 Pro",
    description: "iPhone 15 Pro avec écran Super Retina XDR, puce A17 Pro, système de caméra professionnelle 48 MP, et design en titane durable. Autonomie d'une journée complète.",
    price: 1229,
    stock: 10,
    imageUrl: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=500",
    brand: "Apple",
    model: "15 Pro",
    storage: "256 Go",
    color: "Titane Naturel"
  },
  {
    id: "2",
    name: "Samsung Galaxy S24 Ultra",
    description: "Galaxy S24 Ultra avec écran Dynamic AMOLED 2X 120Hz, appareil photo 200MP, S Pen intégré, et processeur Snapdragon 8 Gen 3.",
    price: 1429,
    stock: 8,
    imageUrl: "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=500",
    brand: "Samsung",
    model: "S24 Ultra",
    storage: "512 Go",
    color: "Titane Violet"
  },
  {
    id: "3",
    name: "Google Pixel 8 Pro",
    description: "Pixel 8 Pro avec appareil photo avancé alimenté par l'IA, écran 120Hz, et 7 ans de mises à jour Android.",
    price: 1099,
    stock: 15,
    imageUrl: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=500",
    brand: "Google",
    model: "Pixel 8 Pro",
    storage: "256 Go",
    color: "Porcelaine"
  },
  {
    id: "4",
    name: "Xiaomi 13 Pro",
    description: "Xiaomi 13 Pro avec caméra Leica, charge rapide 120W, écran AMOLED WQHD+ 120Hz, et Snapdragon 8 Gen 2.",
    price: 1299,
    stock: 12,
    imageUrl: "https://images.unsplash.com/photo-1678911820864-e5e7c3b8f9f6?w=500",
    brand: "Xiaomi",
    model: "13 Pro",
    storage: "512 Go",
    color: "Noir Céramique"
  },
  {
    id: "5",
    name: "OnePlus 12",
    description: "OnePlus 12 avec écran Fluid AMOLED 120Hz, charge rapide 100W, et Snapdragon 8 Gen 3.",
    price: 899,
    stock: 20,
    imageUrl: "https://images.unsplash.com/photo-1616348436168-de43ad0db179?w=500",
    brand: "OnePlus",
    model: "12",
    storage: "256 Go",
    color: "Vert Silky"
  },
  {
    id: "6",
    name: "iPhone 15",
    description: "iPhone 15 avec Dynamic Island, puce A16 Bionic, appareil photo 48MP, et connecteur USB-C.",
    price: 969,
    stock: 25,
    imageUrl: "https://images.unsplash.com/photo-1696446701796-95c9d8b8e0a9?w=500",
    brand: "Apple",
    model: "15",
    storage: "128 Go",
    color: "Rose"
  },
  {
    id: "7",
    name: "Nothing Phone (2)",
    description: "Nothing Phone (2) avec interface Glyph unique, écran OLED 120Hz, et Snapdragon 8+ Gen 1.",
    price: 699,
    stock: 18,
    imageUrl: "https://images.unsplash.com/photo-1687116405498-8b6f6a7f6b6f?w=500",
    brand: "Nothing",
    model: "Phone (2)",
    storage: "256 Go",
    color: "Gris"
  }
]

// Mock de l'API Prisma
export const prisma = {
  product: {
    findMany: async () => products,
    findUnique: async ({ where }: { where: { id: string } }) => 
      products.find(p => p.id === where.id),
    create: async ({ data }: { data: any }) => {
      const newProduct = { id: String(products.length + 1), ...data }
      products.push(newProduct)
      return newProduct
    }
  }
}