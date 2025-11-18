from flask import Blueprint, request, jsonify, current_app
from app.models.user import User
import random
import string
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import os
import time

bp = Blueprint('auth', __name__)

# Store OTPs temporarily (in production, use Redis)
otp_storage = {}
email_verification = {}

def generate_otp():
    return ''.join(random.choices(string.digits, k=6))

def send_email(to_email, subject, body):
    """Send email using SMTP"""
    try:
        # Email configuration from environment variables
        smtp_server = os.getenv('SMTP_SERVER', 'smtp.gmail.com')
        smtp_port = int(os.getenv('SMTP_PORT', 587))
        email_address = os.getenv('EMAIL_ADDRESS')
        email_password = os.getenv('EMAIL_PASSWORD')
        
        if not all([email_address, email_password]):
            print("Email credentials not configured")
            return False

        # Create message
        msg = MIMEMultipart()
        msg['From'] = email_address
        msg['To'] = to_email
        msg['Subject'] = subject
        
        msg.attach(MIMEText(body, 'html'))
        
        # Send email
        with smtplib.SMTP(smtp_server, smtp_port) as server:
            server.starttls()
            server.login(email_address, email_password)
            server.send_message(msg)
        
        return True
    except Exception as e:
        print(f"Email sending failed: {e}")
        return False

@bp.route('/auth/send-otp', methods=['POST'])
def send_otp():
    try:
        data = request.json
        email = data.get('email')
        purpose = data.get('purpose', 'registration')  # 'registration' or 'password_reset'
        
        if not email:
            return jsonify({"error": "Email is required"}), 400
        
        # Generate OTP
        otp = generate_otp()
        expiration = int(time.time()) + 600  # 10 minutes
        
        if purpose == 'registration':
            email_verification[email] = {
                'otp': otp,
                'expires': expiration,
                'verified': False
            }
        else:
            otp_storage[email] = {
                'otp': otp,
                'expires': expiration
            }
        
        # Send OTP via email
        if purpose == 'registration':
            subject = "Verify Your Email Address"
            body = f"""
            <html>
                <body>
                    <h2>Email Verification</h2>
                    <p>Your OTP for email verification is: <strong>{otp}</strong></p>
                    <p>This OTP will expire in 10 minutes.</p>
                    <p>If you didn't request this, please ignore this email.</p>
                </body>
            </html>
            """
        else:
            subject = "Password Reset OTP"
            body = f"""
            <html>
                <body>
                    <h2>Password Reset Request</h2>
                    <p>Your OTP for password reset is: <strong>{otp}</strong></p>
                    <p>This OTP will expire in 10 minutes.</p>
                    <p>If you didn't request a password reset, please ignore this email.</p>
                </body>
            </html>
            """
        
        email_sent = send_email(email, subject, body)
        
        if email_sent:
            return jsonify({
                "success": True,
                "message": "OTP sent successfully"
            }), 200
        else:
            return jsonify({"error": "Failed to send OTP email"}), 500
            
    except Exception as e:
        return jsonify({"error": f"Failed to send OTP: {str(e)}"}), 500

@bp.route('/auth/verify-otp', methods=['POST'])
def verify_otp():
    try:
        data = request.json
        email = data.get('email')
        otp = data.get('otp')
        purpose = data.get('purpose', 'registration')
        
        if not email or not otp:
            return jsonify({"error": "Email and OTP are required"}), 400
        
        if purpose == 'registration':
            stored_data = email_verification.get(email)
            if not stored_data:
                return jsonify({"error": "OTP not found or expired"}), 400
            
            if stored_data['expires'] < time.time():
                del email_verification[email]
                return jsonify({"error": "OTP expired"}), 400
            
            if stored_data['otp'] == otp:
                email_verification[email]['verified'] = True
                return jsonify({
                    "success": True,
                    "message": "Email verified successfully"
                }), 200
            else:
                return jsonify({"error": "Invalid OTP"}), 400
                
        else:  # password reset
            stored_data = otp_storage.get(email)
            if not stored_data:
                return jsonify({"error": "OTP not found or expired"}), 400
            
            if stored_data['expires'] < time.time():
                del otp_storage[email]
                return jsonify({"error": "OTP expired"}), 400
            
            if stored_data['otp'] == otp:
                return jsonify({
                    "success": True,
                    "message": "OTP verified successfully"
                }), 200
            else:
                return jsonify({"error": "Invalid OTP"}), 400
                
    except Exception as e:
        return jsonify({"error": f"OTP verification failed: {str(e)}"}), 500

@bp.route('/auth/forgot-password', methods=['POST'])
def forgot_password():
    try:
        data = request.json
        email = data.get('email')
        
        if not email:
            return jsonify({"error": "Email is required"}), 400
        
        # Check if user exists
        user_model = User(current_app.sql_db)
        user = user_model.get_user_by_email(email)
        
        if not user:
            return jsonify({"error": "User not found"}), 404
        
        # Send OTP for password reset
        return send_otp()
        
    except Exception as e:
        return jsonify({"error": f"Password reset failed: {str(e)}"}), 500

@bp.route('/auth/reset-password', methods=['POST'])
def reset_password():
    try:
        data = request.json
        email = data.get('email')
        new_password = data.get('newPassword')
        otp = data.get('otp')
        
        if not all([email, new_password, otp]):
            return jsonify({"error": "Email, OTP and new password are required"}), 400
        
        # Verify OTP first
        stored_data = otp_storage.get(email)
        if not stored_data or stored_data['otp'] != otp:
            return jsonify({"error": "Invalid or expired OTP"}), 400
        
        if stored_data['expires'] < time.time():
            del otp_storage[email]
            return jsonify({"error": "OTP expired"}), 400
        
        # Update password
        user_model = User(current_app.sql_db)
        success = user_model.update_password(email, new_password)
        
        if success:
            # Clean up OTP
            del otp_storage[email]
            return jsonify({
                "success": True,
                "message": "Password reset successfully"
            }), 200
        else:
            return jsonify({"error": "Failed to reset password"}), 500
            
    except Exception as e:
        return jsonify({"error": f"Password reset failed: {str(e)}"}), 500

@bp.route('/auth/check-email-verified', methods=['POST'])
def check_email_verified():
    try:
        data = request.json
        email = data.get('email')
        
        if not email:
            return jsonify({"error": "Email is required"}), 400
        
        stored_data = email_verification.get(email)
        if stored_data and stored_data['verified']:
            return jsonify({"verified": True}), 200
        else:
            return jsonify({"verified": False}), 200
            
    except Exception as e:
        return jsonify({"error": f"Verification check failed: {str(e)}"}), 500

@bp.route('/auth/register', methods=['POST'])
def register():
    try:
        data = request.json
        
        # Check if email is verified
        email = data.get('email')
        stored_data = email_verification.get(email)
        if not stored_data or not stored_data['verified']:
            return jsonify({"error": "Email not verified"}), 400
        
        # Validation
        required_fields = ['firstName', 'lastName', 'email', 'phone', 'password', 'role',
                          'securityQuestion1', 'securityAnswer1', 
                          'securityQuestion2', 'securityAnswer2', 
                          'securityQuestion3', 'securityAnswer3']
        
        for field in required_fields:
            if not data.get(field):
                return jsonify({"error": f"{field} is required"}), 400
        
        # Validate role
        if data.get('role') not in ['customer', 'entrepreneur']:
            return jsonify({"error": "Role must be either 'customer' or 'entrepreneur'"}), 400
        
        # Email validation
        if not is_valid_email(data['email']):
            return jsonify({"error": "Invalid email format"}), 400
        
        # Phone validation
        if not is_valid_phone(data['phone']):
            return jsonify({"error": "Phone must be 10 digits"}), 400
        
        # Password validation
        if len(data['password']) < 6:
            return jsonify({"error": "Password must be at least 6 characters"}), 400
        
        # Name validation
        if data['firstName'].lower() == data['lastName'].lower():
            return jsonify({"error": "First and last names cannot be the same"}), 400
        
        # Security questions validation
        questions = [
            data['securityQuestion1'],
            data['securityQuestion2'],
            data['securityQuestion3']
        ]
        if len(set(questions)) < 3:
            return jsonify({"error": "All security questions must be different"}), 400
        
        # Create user
        user_model = User(current_app.sql_db)
        user_data = user_model.create_user(data)
        
        # Clean up verification data
        if email in email_verification:
            del email_verification[email]
        
        return jsonify({
            "success": True,
            "message": "User registered successfully",
            "user": user_data
        }), 201
        
    except Exception as e:
        error_msg = str(e)
        if "Email already registered" in error_msg:
            return jsonify({"error": "Email already registered"}), 400
        return jsonify({"error": f"Registration failed: {error_msg}"}), 500

@bp.route('/auth/login', methods=['POST'])
def login():
    try:
        data = request.json
        
        # Validation
        if not data.get('email') or not data.get('password'):
            return jsonify({"error": "Email and password are required"}), 400
        
        # Authenticate user
        user_model = User(current_app.sql_db)
        user = user_model.authenticate_user(data['email'], data['password'])
        
        if user:
            return jsonify({
                "success": True,
                "message": "Login successful",
                "user": user
            }), 200
        else:
            return jsonify({"error": "Invalid email or password"}), 401
            
    except Exception as e:
        return jsonify({"error": f"Login failed: {str(e)}"}), 500

@bp.route('/auth/user/<int:user_id>', methods=['GET'])
def get_user(user_id):
    try:
        user_model = User(current_app.sql_db)
        user = user_model.get_user_by_id(user_id)
        
        if user:
            return jsonify({"user": user}), 200
        else:
            return jsonify({"error": "User not found"}), 404
            
    except Exception as e:
        return jsonify({"error": f"Failed to get user: {str(e)}"}), 500

@bp.route('/auth/verify-security-answers', methods=['POST'])
def verify_security_answers():
    try:
        data = request.json
        
        if not data.get('email') or not data.get('answers') or len(data['answers']) != 3:
            return jsonify({"error": "Email and 3 answers are required"}), 400
        
        user_model = User(current_app.sql_db)
        user = user_model.get_user_by_email(data['email'])
        
        if not user:
            return jsonify({"error": "User not found"}), 404
        
        is_verified = user_model.verify_security_answers(user['id'], data['answers'])
        
        if is_verified:
            return jsonify({"success": True, "message": "Security answers verified"}), 200
        else:
            return jsonify({"error": "Security answers do not match"}), 401
            
    except Exception as e:
        return jsonify({"error": f"Verification failed: {str(e)}"}), 500

def is_valid_email(email):
    """Basic email validation"""
    import re
    return bool(re.match(r'^\S+@\S+\.\S+$', email))

def is_valid_phone(phone):
    """Phone validation"""
    import re
    cleaned = re.sub(r'\D', '', phone)
    return len(cleaned) == 10