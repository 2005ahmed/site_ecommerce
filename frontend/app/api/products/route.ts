import { NextResponse } from 'next/server'
import { products } from '@/lib/db'

export async function GET() {
  try {
    // Retourner les produits mockés
    return NextResponse.json(products)
  } catch (error) {
    console.error('Erreur:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const newProduct = {
      id: String(products.length + 1),
      ...body
    }
    products.push(newProduct)
    return NextResponse.json(newProduct, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'Erreur création' }, { status: 500 })
  }
}