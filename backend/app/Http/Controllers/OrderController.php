<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\OrderItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class OrderController extends Controller
{
    // ✅ GET - Jibli commandes dyal client (gir approved w shipped w delivered)
    public function myOrders(Request $request)
    {
        $orders = Order::where('user_id', $request->user()->id)
            ->whereIn('status', ['approved', 'paid', 'shipped', 'delivered'])
            ->orderBy('created_at', 'desc')
            ->get();
            
        return response()->json($orders);
    }

    // ✅ GET - Jibli TOUTES commandes (admin)
    public function allOrders(Request $request)
    {
        // Check wesh admin
        if (!$request->user()->isAdmin()) {
            return response()->json(['message' => 'Accès refusé'], 403);
        }

        $orders = Order::with(['user', 'validator'])
            ->orderBy('created_at', 'desc')
            ->get();
            
        return response()->json($orders);
    }

    // ✅ GET - Jibli commandes en attente (admin)
    public function pendingOrders(Request $request)
    {
        if (!$request->user()->isAdmin()) {
            return response()->json(['message' => 'Accès refusé'], 403);
        }

        $orders = Order::with('user')
            ->where('status', 'pending_admin')
            ->orderBy('created_at', 'desc')
            ->get();
            
        return response()->json($orders);
    }

    // ✅ POST - Creer commande (client)
    public function store(Request $request)
    {
        $validated = $request->validate([
            'items' => 'required|array',
            'items.*.id' => 'required',
            'items.*.name' => 'required|string',
            'items.*.price' => 'required|numeric',
            'items.*.quantity' => 'required|integer|min:1',
            'total' => 'required|numeric|min:0',
            'customer_name' => 'nullable|string|max:255',
            'customer_email' => 'nullable|email|max:255',
            'customer_phone' => 'nullable|string|max:50',
            'address' => 'nullable|string'
        ]);

        try {
            DB::beginTransaction();

            $order = Order::create([
                'user_id' => $request->user()->id,
                'total' => $validated['total'],
                'status' => 'pending_admin', // ✅ En attente de validation
                'items' => $validated['items'],
                'customer_name' => $validated['customer_name'] ?? $request->user()->name,
                'customer_email' => $validated['customer_email'] ?? $request->user()->email,
                'customer_phone' => $validated['customer_phone'] ?? null,
                'address' => $validated['address'] ?? null
            ]);

            foreach ($validated['items'] as $item) {
                OrderItem::create([
                    'order_id' => $order->id,
                    'product_id' => $item['id'],
                    'product_name' => $item['name'],
                    'quantity' => $item['quantity'],
                    'price' => $item['price'],
                    'image' => $item['image'] ?? null
                ]);
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Commande enregistrée, en attente de validation',
                'order_id' => $order->id,
                'status' => 'pending_admin'
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'error' => 'Erreur lors de la commande',
                'message' => $e->getMessage()
            ], 500);
        }
    }

    // ✅ PUT - Admin valida wlla refuse commande
    public function validateOrder(Request $request, $id)
    {
        // Check wesh admin
        if (!$request->user()->isAdmin()) {
            return response()->json(['message' => 'Accès refusé'], 403);
        }

        $validated = $request->validate([
            'status' => 'required|in:approved,rejected',
            'admin_notes' => 'nullable|string'
        ]);

        $order = Order::findOrFail($id);

        // Check wesh deja valida
        if ($order->status !== 'pending_admin') {
            return response()->json([
                'message' => 'Cette commande a déjà été traitée'
            ], 400);
        }

        $order->update([
            'status' => $validated['status'],
            'validated_by' => $request->user()->id,
            'validated_at' => now(),
            'admin_notes' => $validated['admin_notes'] ?? null
        ]);

        $message = $validated['status'] === 'approved' 
            ? 'Commande approuvée ✅' 
            : 'Commande refusée ❌';

        return response()->json([
            'success' => true,
            'message' => $message,
            'order' => $order
        ]);
    }
}