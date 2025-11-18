import hashlib
import secrets
from datetime import datetime

class User:
    def __init__(self, sql_db):
        self.db = sql_db
    
    def hash_password(self, password):
        """Hash password using SHA-256"""
        return hashlib.sha256(password.encode()).hexdigest()
    
    def hash_answer(self, answer):
        """Hash security answer"""
        return hashlib.sha256(answer.lower().strip().encode()).hexdigest()
    
    def create_user(self, user_data):
        """Create a new user in SQL database"""
        try:
            # Check if email already exists
            check_email_query = "SELECT id FROM users WHERE email = ?"
            existing_user = self.db.execute_query(check_email_query, (user_data['email'],))
            
            if existing_user:
                raise Exception("Email already registered")
            
            # Insert user
            role = user_data.get('role', 'customer')
            if role not in ['customer', 'entrepreneur']:
                role = 'customer'
            
            insert_user_query = """
            INSERT INTO users (first_name, middle_name, last_name, email, phone, password_hash, role)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """
            
            password_hash = self.hash_password(user_data['password'])
            
            self.db.execute_query(
                insert_user_query,
                (
                    user_data['firstName'],
                    user_data.get('middleName', ''),
                    user_data['lastName'],
                    user_data['email'],
                    user_data['phone'],
                    password_hash,
                    role
                )
            )
            
            # Get the new user ID
            user_id = self.db.get_last_insert_id()
            
            # Insert security questions
            insert_question_query = """
            INSERT INTO security_questions (user_id, question, answer_hash, question_order)
            VALUES (?, ?, ?, ?)
            """
            
            # Question 1
            self.db.execute_query(
                insert_question_query,
                (
                    user_id,
                    user_data['securityQuestion1'],
                    self.hash_answer(user_data['securityAnswer1']),
                    1
                )
            )
            
            # Question 2
            self.db.execute_query(
                insert_question_query,
                (
                    user_id,
                    user_data['securityQuestion2'],
                    self.hash_answer(user_data['securityAnswer2']),
                    2
                )
            )
            
            # Question 3
            self.db.execute_query(
                insert_question_query,
                (
                    user_id,
                    user_data['securityQuestion3'],
                    self.hash_answer(user_data['securityAnswer3']),
                    3
                )
            )
            
            return {
                'id': user_id,
                'firstName': user_data['firstName'],
                'middleName': user_data.get('middleName', ''),
                'lastName': user_data['lastName'],
                'email': user_data['email'],
                'phone': user_data['phone'],
                'role': role
            }
            
        except Exception as e:
            raise e
    
    def authenticate_user(self, email, password):
        """Authenticate user login"""
        try:
            query = """
            SELECT id, first_name, middle_name, last_name, email, phone, password_hash, role 
            FROM users 
            WHERE email = ?
            """
            
            result = self.db.execute_query(query, (email,))
            
            if not result:
                return None
            
            user = result[0]
            stored_hash = user[6]  # password_hash is at index 6
            input_hash = self.hash_password(password)
            
            if stored_hash == input_hash:
                return {
                    'id': user[0],
                    'firstName': user[1],
                    'middleName': user[2] or '',
                    'lastName': user[3],
                    'email': user[4],
                    'phone': user[5],
                    'role': user[7] if len(user) > 7 else 'customer'
                }
            else:
                return None
                
        except Exception as e:
            print(f"Authentication error: {e}")
            return None
    
    def get_user_by_id(self, user_id):
        """Get user by ID"""
        try:
            query = """
            SELECT id, first_name, middle_name, last_name, email, phone, role
            FROM users 
            WHERE id = ?
            """
            
            result = self.db.execute_query(query, (user_id,))
            
            if not result:
                return None
            
            user = result[0]
            return {
                'id': user[0],
                'firstName': user[1],
                'middleName': user[2] or '',
                'lastName': user[3],
                'email': user[4],
                'phone': user[5],
                'role': user[6] if len(user) > 6 else 'customer'
            }
                
        except Exception as e:
            print(f"Get user error: {e}")
            return None
    
    def verify_security_answers(self, user_id, answers):
        """Verify security answers for password reset"""
        try:
            query = """
            SELECT question_order, answer_hash 
            FROM security_questions 
            WHERE user_id = ? 
            ORDER BY question_order
            """
            
            results = self.db.execute_query(query, (user_id,))
            
            if len(results) != 3:
                return False
            
            for i, (question_order, stored_hash) in enumerate(results):
                input_hash = self.hash_answer(answers[i])
                if stored_hash != input_hash:
                    return False
            
            return True
            
        except Exception as e:
            print(f"Security answers verification error: {e}")
            return False
        
    def update_password(self, email, new_password):
        """Update user password"""
        try:
            hashed_password = self.hash_password(new_password)
            query = "UPDATE users SET password_hash = ? WHERE email = ?"
            # execute_query() already commits automatically
            self.db.execute_query(query, (hashed_password, email))
            return True
        except Exception as e:
            print(f"Password update error: {e}")
            return False


    def get_user_by_email(self, email):
        """Get user by email"""
        try:
            query = "SELECT id, first_name, last_name, email, phone FROM users WHERE email = ?"
            result = self.db.execute_query(query, (email,))
            if not result:
                return None
            user = result[0]
            return {
                'id': user[0],
                'firstName': user[1],
                'lastName': user[2],
                'email': user[3],
                'phone': user[4]
            }
        except Exception as e:
            print(f"Get user by email error: {e}")
            return None
     
    