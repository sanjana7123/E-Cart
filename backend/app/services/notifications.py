import requests
from flask import current_app
import urllib.parse

def send_telegram_message(message, image_url=None):
    try:
        token = current_app.config.get('TELEGRAM_BOT_TOKEN')
        chat_id = current_app.config.get('TELEGRAM_CHAT_ID')
        
        if not token or not chat_id:
            print("Telegram: Missing token or chat ID")
            return False
            
        if image_url:
            # Send message with photo and caption
            url = f"https://api.telegram.org/bot{token}/sendPhoto"
            
            # Validate and clean the image URL
            try:
                # Test if the URL is accessible and valid
                head_response = requests.head(image_url, timeout=5)
                if head_response.status_code == 200:
                    # Check content type to ensure it's an image
                    content_type = head_response.headers.get('content-type', '')
                    if content_type.startswith('image/'):
                        data = {
                            'chat_id': chat_id,
                            'caption': message,
                            'parse_mode': 'Markdown'
                        }
                        
                        # Use the image URL directly
                        files = None
                        params = {'photo': image_url}
                        
                        response = requests.post(url, data=data, params=params, timeout=15)
                        
                        if response.status_code == 200:
                            print("Telegram message with image sent successfully")
                            return True
                        else:
                            print(f"Telegram photo API error: {response.status_code} - {response.text}")
                            # Fall back to text message if image fails
                            return send_text_message(token, chat_id, message)
                    else:
                        print(f"Invalid image content type: {content_type}")
                        return send_text_message(token, chat_id, message)
                else:
                    print(f"Image URL not accessible: {head_response.status_code}")
                    return send_text_message(token, chat_id, message)
                    
            except Exception as img_error:
                print(f"Image URL validation failed: {img_error}")
                # Fall back to text message
                return send_text_message(token, chat_id, message)
        else:
            # Send text message only if no image
            return send_text_message(token, chat_id, message)
            
    except Exception as e:
        print(f"Telegram notification error: {e}")
        return False

def send_text_message(token, chat_id, message):
    """Helper function to send text-only messages"""
    try:
        url = f"https://api.telegram.org/bot{token}/sendMessage"
        data = {
            'chat_id': chat_id,
            'text': message,
            'parse_mode': 'Markdown'
        }
        
        response = requests.post(url, data=data, timeout=10)
        
        if response.status_code == 200:
            print("Telegram text message sent successfully")
            return True
        else:
            print(f"Telegram text API error: {response.status_code} - {response.text}")
            return False
    except Exception as e:
        print(f"Text message sending error: {e}")
        return False