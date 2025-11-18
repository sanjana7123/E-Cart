# models.py (if you're using Pydantic)
from pydantic import BaseModel, Field, validator
from typing import List, Optional
import re

class Item(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    price: float = Field(..., gt=0)
    image_url: str
    description: str = Field("", max_length=500)

class OrderItem(BaseModel):
    item_id: str
    name: str = Field(..., min_length=1, max_length=100)
    price: float = Field(..., gt=0)
    quantity: int = Field(..., gt=0)
    image_url: str

class Order(BaseModel):
    customer_name: str = Field(..., min_length=2, max_length=50)
    phone: str
    address: str = Field(..., min_length=10, max_length=200)
    items: List[OrderItem] = Field(..., min_items=1)
    total: float = Field(..., gt=0)

    @validator('phone')
    def validate_phone(cls, v):
        cleaned_phone = re.sub(r'[\s\-\(\)]', '', v)
        if not re.match(r'^(\+\d{10,15}|\d{10,15})$', cleaned_phone):
            raise ValueError('Invalid phone number format')
        return v

    @validator('total')
    def validate_total(cls, v, values):
        if 'items' in values:
            calculated_total = sum(item.price * item.quantity for item in values['items'])
            if abs(v - calculated_total) > 0.01:  # Allow small floating point differences
                raise ValueError('Total does not match sum of items')
        return v