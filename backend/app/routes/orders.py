# routes/orders.py
from flask import Blueprint, request, jsonify, current_app
from bson import ObjectId
from datetime import datetime

bp = Blueprint('orders', __name__)

def is_valid_phone(phone):
    """Basic phone validation"""
    import re
    return bool(re.match(r'^\+?1?\d{9,15}$', phone))

def serialize_doc(doc):
    """Convert MongoDB document to JSON serializable format"""
    if doc is None:
        return None
    if '_id' in doc:
        doc['_id'] = str(doc['_id'])
    return doc

@bp.route('/orders', methods=['POST'])
def create_order():
    try:
        data = request.json
        
        # Basic validation - only check if fields exist and are not empty
        required_fields = ['customer_name', 'phone', 'address', 'items', 'total']
        for field in required_fields:
            if field not in data or not data[field]:
                return jsonify({"error": f"{field.replace('_', ' ').title()} is required"}), 400
        
        if not data['items']:
            return jsonify({"error": "Order must contain at least one item"}), 400
        
        if not is_valid_phone(data['phone']):
            return jsonify({"error": "Please enter a valid phone number"}), 400
        
        # Calculate expected delivery date (7 days from now)
        from datetime import timedelta
        expected_delivery = datetime.utcnow() + timedelta(days=7)
        
        # Prepare order document
        order_data = {
            'customer_name': data['customer_name'].strip(),
            'phone': data['phone'].strip(),
            'address': data['address'].strip(),
            'items': data['items'],
            'total': float(data['total']),
            'timestamp': datetime.utcnow(),
            'expected_delivery_date': expected_delivery,
            'status': 'pending',
            'user_id': data.get('user_id')  # Add user_id if provided
        }
        
        # Save order to database
        result = current_app.db.orders.insert_one(order_data)
        order_id = str(result.inserted_id)
        
        # Build notification message
        items_text = "\n".join([
            f"• {item.get('name', 'Unknown')} - ${item.get('price', 0)}" 
            for item in data['items']
        ])
        
        msg = f"""
*New Order #{order_id[-6:]}*
*Customer:* {data['customer_name']}
*Phone:* {data['phone']}
*Address:* {data['address']}

*Items:*
{items_text}

*Total:* ${data['total']}
"""
        
        # Send Telegram notification only if properly configured
        try:
            from ..services.notifications import send_telegram_message
            
            # Check if Telegram is properly configured
            token = current_app.config.get('TELEGRAM_BOT_TOKEN')
            chat_id = current_app.config.get('TELEGRAM_CHAT_ID')
            
            if token and chat_id and token != 'your_telegram_bot_token' and chat_id != 'your_chat_id':
                image_url = data['items'][0].get('image_url') if data['items'] else None
                send_telegram_message(msg.strip(), image_url)
                print("Telegram notification sent successfully")
            else:
                print("Telegram not configured - skipping notification")
                
        except Exception as e:
            print(f"Telegram notification failed: {e}")
        
        return jsonify({
            "success": True, 
            "order_id": order_id,
            "message": "Order created successfully"
        }), 201
        
    except Exception as e:
        return jsonify({"error": f"Failed to create order: {str(e)}"}), 500

@bp.route('/orders/user/<int:user_id>', methods=['GET'])
def get_user_orders(user_id):
    """Get all orders for a specific user"""
    try:
        orders = list(current_app.db.orders.find({'user_id': user_id}).sort('timestamp', -1))
        serialized_orders = [serialize_doc(order) for order in orders]
        return jsonify(serialized_orders), 200
    except Exception as e:
        return jsonify({"error": f"Failed to get orders: {str(e)}"}), 500