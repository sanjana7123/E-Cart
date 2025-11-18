# routes/orders.py (update your existing function)
def is_valid_phone(phone):
    """STRICT phone validation - exactly 10 digits only"""
    import re
    
    # Remove ALL non-digit characters
    cleaned_phone = re.sub(r'\D', '', phone)
    
    pattern = r'^\d{10}$'
    
    return bool(re.match(pattern, cleaned_phone))