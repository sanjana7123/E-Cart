from flask import Blueprint, jsonify, request, current_app
from bson import ObjectId
import json
import os

# ✅ Define the Blueprint first
bp = Blueprint('items', __name__)

def serialize_item(item):
    """Convert MongoDB document to JSON serializable format"""
    if '_id' in item:
        item['_id'] = str(item['_id'])
    return item

@bp.route('/items', methods=['GET'])
def get_items():
    try:
        # Get user_id from query params if provided (for admin dashboard)
        user_id = request.args.get('user_id', type=int)
        
        if user_id:
            # Filter by owner for admin dashboard
            items = list(current_app.db.items.find({'owner_id': user_id}))
        else:
            # Get all items for shop
            items = list(current_app.db.items.find())
        
        # Serialize all items - convert ObjectId to string
        serialized_items = [serialize_item(item) for item in items]
        
        if not serialized_items and not user_id:
            # Load from JSON fallback (only for shop, not admin)
            path = os.path.join(os.path.dirname(__file__), '../../data/items.json')
            with open(path) as f:
                items_data = json.load(f)
                # Insert into database
                result = current_app.db.items.insert_many(items_data)
                # Get the inserted items with their new IDs
                inserted_ids = result.inserted_ids
                inserted_items = list(current_app.db.items.find({'_id': {'$in': inserted_ids}}))
                serialized_items = [serialize_item(item) for item in inserted_items]
        
        return jsonify(serialized_items)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@bp.route('/items', methods=['POST'])
def add_item():
    try:
        data = request.json
        
        # Validation
        if not data.get('name') or not data['name'].strip():
            return jsonify({"error": "Product name is required"}), 400
        
        if len(data['name']) > 50:
            return jsonify({"error": "Product name should not exceed 50 characters"}), 400
        
        if not data.get('price'):
            return jsonify({"error": "Price is required"}), 400
        
        try:
            price = float(data['price'])
            if price < 1 or price > 10000:
                return jsonify({"error": "Price must be between ₹1 and ₹10,000"}), 400
        except (ValueError, TypeError):
            return jsonify({"error": "Invalid price format"}), 400
        
        if not data.get('image_url') or not data['image_url'].strip():
            return jsonify({"error": "Image URL is required"}), 400
        
        if not data['image_url'].startswith(('http://', 'https://')):
            return jsonify({"error": "Image URL must start with http:// or https://"}), 400
        
        if data.get('description') and len(data['description']) > 200:
            return jsonify({"error": "Description should not exceed 200 characters"}), 400
        
        # Require owner_id (user_id) for product ownership
        if not data.get('owner_id'):
            return jsonify({"error": "owner_id is required"}), 400
        
        # Remove id field if present (MongoDB will generate _id)
        if 'id' in data:
            del data['id']
            
        result = current_app.db.items.insert_one(data)
        
        # Get the inserted item
        inserted_item = current_app.db.items.find_one({'_id': result.inserted_id})
        serialized_item = serialize_item(inserted_item)
        
        return jsonify(serialized_item), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 500