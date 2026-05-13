<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'total',
        'status',
        'items',
        'customer_name',
        'customer_email',
        'customer_phone',
        'address',
        'validated_by',
        'validated_at',
        'admin_notes'
    ];

    protected $casts = [
        'items' => 'array',
        'total' => 'decimal:2',
        'validated_at' => 'datetime'
    ];

    // User li commanda
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    // Admin li valida
    public function validator()
    {
        return $this->belongsTo(User::class, 'validated_by');
    }

    // Check wesh valida
    public function isApproved(): bool
    {
        return $this->status === 'approved';
    }

    public function isPending(): bool
    {
        return $this->status === 'pending_admin';
    }
}