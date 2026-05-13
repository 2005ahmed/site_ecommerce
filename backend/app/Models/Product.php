<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    protected $fillable = [
        'name',
        'description',
        'price',
        'image',
        'brand',
        'stock'
    ];
    public function category()
{
    return $this->belongsTo(Category::class);
}
}