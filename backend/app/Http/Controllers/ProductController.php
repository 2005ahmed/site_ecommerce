<?php

namespace App\Http\Controllers;

use App\Models\Product;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $products = Product::all()->map(function ($product) {
            // ✅ Fix image path - zid '/' ila makaynach
            if ($product->image && !str_starts_with($product->image, '/') && !str_starts_with($product->image, 'http')) {
                $product->image = '/images/' . $product->image;
            }
            return $product;
        });

        return response()->json($products);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        try {
            // ✅ Validation
            $validated = $request->validate([
                'name' => 'required|string|max:255',
                'description' => 'nullable|string',
                'price' => 'required|numeric|min:0',
                'image' => 'nullable|string',
                'brand' => 'required|string|max:255',
                'stock' => 'required|integer|min:0',
                'category_id' => 'required|exists:categories,id', // ✅ Zid hadchi
            ]);

            // ✅ Default image ila khawi
            $image = $validated['image'] ?? 'default.jpg';

            $product = Product::create([
                'name' => $validated['name'],
                'description' => $validated['description'] ?? null,
                'price' => $validated['price'],
                'image' => $image,
                'brand' => $validated['brand'],
                'stock' => $validated['stock'],
                'category_id' => $validated['category_id'], // ✅ Zid hadchi
            ]);

            return response()->json([
                "message" => "Product created",
                "product" => $product
            ], 201);

        } catch (\Exception $e) {
            return response()->json([
                "error" => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Display the specified resource.
     */
    public function show($id)
    {
        $product = Product::findOrFail($id);
        
        // ✅ Fix image path
        if ($product->image && !str_starts_with($product->image, '/') && !str_starts_with($product->image, 'http')) {
            $product->image = '/images/' . $product->image;
        }
        
        return response()->json($product);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, $id)
    {
        try {
            $product = Product::findOrFail($id);

            $validated = $request->validate([
                'name' => 'sometimes|string|max:255',
                'description' => 'nullable|string',
                'price' => 'sometimes|numeric|min:0',
                'image' => 'nullable|string',
                'brand' => 'sometimes|string|max:255',
                'stock' => 'sometimes|integer|min:0',
                'category_id' => 'sometimes|exists:categories,id', // ✅ Zid hadchi
            ]);

            $product->update($validated);

            return response()->json([
                "message" => "Product updated",
                "product" => $product
            ]);

        } catch (\Exception $e) {
            return response()->json([
                "error" => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy($id)
    {
        try {
            $product = Product::findOrFail($id);
            $product->delete();

            return response()->json([
                "message" => "Product deleted"
            ]);

        } catch (\Exception $e) {
            return response()->json([
                "error" => $e->getMessage()
            ], 500);
        }
    }
}