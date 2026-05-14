import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { CartProvider } from '@/context/CartContext'
import Link from 'next/link'
import { AuthProvider } from '@/context/AuthContext'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Smartphone Shop',
  description: 'Achetez les meilleurs smartphones',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr">
      <body className={inter.className}>
        <AuthProvider>
        <CartProvider>
          <nav className="bg-white shadow-md">
            <div className="container mx-auto px-4 py-4 flex justify-between items-center">
              <Link href="/" className="text-2xl font-bold text-blue-600">
                SmartShop
              </Link>
              <div className="flex gap-6">
                <Link href="/products" className="hover:text-blue-600 transition">
                  Produits
                </Link>
                <Link href="/cart" className="hover:text-blue-600 transition relative">
                  🛒 Panier
                </Link>
              </div>
            </div>
          </nav>
          <main>{children}</main>
        </CartProvider>
        </AuthProvider>
      </body>
    </html>
  )
}