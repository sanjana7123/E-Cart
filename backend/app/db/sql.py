import pyodbc
import os
from flask import current_app

class SQLDatabase:
    def __init__(self):
        self.connection = None
        self.cursor = None
    
    def init_app(self, app):
        try:
            server = os.getenv('SQL_SERVER', 'DESKTOP-A9J9HU0\\SQLEXPRESS01')
            database = os.getenv('SQL_DATABASE', 'ecommerce')
            
            # Windows Authentication connection string
            connection_string = f"""
                DRIVER={{ODBC Driver 17 for SQL Server}};
                SERVER={server};
                DATABASE={database};
                Trusted_Connection=yes;
            """
            
            self.connection = pyodbc.connect(connection_string)
            self.cursor = self.connection.cursor()
            print("✅ SQL Server connected successfully with Windows Authentication!")
            
            # Initialize tables
            self.create_tables()
            
        except Exception as e:
            print(f"❌ SQL Server connection failed: {e}")
            raise e
    
    def create_tables(self):
        """Create necessary tables if they don't exist"""
        create_users_table = """
        IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='users' AND xtype='U')
        CREATE TABLE users (
            id INT IDENTITY(1,1) PRIMARY KEY,
            first_name NVARCHAR(50) NOT NULL,
            middle_name NVARCHAR(50),
            last_name NVARCHAR(50) NOT NULL,
            email NVARCHAR(100) UNIQUE NOT NULL,
            phone NVARCHAR(15) NOT NULL,
            password_hash NVARCHAR(255) NOT NULL,
            role NVARCHAR(20) DEFAULT 'customer',
            created_at DATETIME2 DEFAULT GETDATE(),
            updated_at DATETIME2 DEFAULT GETDATE()
        )
        """
        
        # Add role column if table exists but column doesn't
        add_role_column = """
        IF EXISTS (SELECT * FROM sysobjects WHERE name='users' AND xtype='U')
        AND NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('users') AND name = 'role')
        BEGIN
            ALTER TABLE users ADD role NVARCHAR(20) DEFAULT 'customer'
        END
        """
        
        create_security_questions_table = """
        IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='security_questions' AND xtype='U')
        CREATE TABLE security_questions (
            id INT IDENTITY(1,1) PRIMARY KEY,
            user_id INT FOREIGN KEY REFERENCES users(id),
            question NVARCHAR(255) NOT NULL,
            answer_hash NVARCHAR(255) NOT NULL,
            question_order INT NOT NULL,
            created_at DATETIME2 DEFAULT GETDATE()
        )
        """
        
        try:
            self.cursor.execute(create_users_table)
            self.cursor.execute(add_role_column)
            self.cursor.execute(create_security_questions_table)
            self.connection.commit()
            print("✅ Database tables created/verified successfully!")
        except Exception as e:
            print(f"❌ Error creating tables: {e}")
            raise e
    
    def execute_query(self, query, params=None):
        """Execute a query and return results"""
        try:
            if params:
                self.cursor.execute(query, params)
            else:
                self.cursor.execute(query)
            
            if query.strip().upper().startswith('SELECT'):
                return self.cursor.fetchall()
            else:
                self.connection.commit()
                return True
                
        except Exception as e:
            print(f"❌ Query execution error: {e}")
            self.connection.rollback()
            raise e
    
    def get_last_insert_id(self):
        """Get the last inserted ID"""
        self.cursor.execute("SELECT SCOPE_IDENTITY()")
        return self.cursor.fetchone()[0]

# Create global instance
sql_db = SQLDatabase()