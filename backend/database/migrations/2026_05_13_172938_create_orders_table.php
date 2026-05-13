// database/migrations/xxxx_create_orders_table.php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->onDelete('set null');
            $table->decimal('total', 10, 2);
            
            // ✅ Status m3a validation
            $table->enum('status', [
                'pending',      // En attente (client commanda)
                'pending_admin', // En attente de validation admin
                'approved',      // Approuvé par admin
                'rejected',      // Refusé par admin
                'paid',         // Payé
                'shipped',      // Expédié
                'delivered',     // Livré
                'cancelled'      // Annulé
            ])->default('pending_admin');
            
            $table->json('items');
            $table->string('customer_name')->nullable();
            $table->string('customer_email')->nullable();
            $table->string('customer_phone')->nullable();
            $table->text('address')->nullable();
            
            // ✅ Admin validation info
            $table->foreignId('validated_by')->nullable()->constrained('users');
            $table->timestamp('validated_at')->nullable();
            $table->text('admin_notes')->nullable();
            
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};