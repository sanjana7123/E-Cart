from flask import Flask
from flask_cors import CORS
from dotenv import load_dotenv
import os

def create_app():
    app = Flask(__name__)
    CORS(app)

    # Load .env file
    load_dotenv()

    # Set all configurations
    app.config['MONGODB_URI'] = os.getenv('MONGODB_URI')
    app.config['TELEGRAM_BOT_TOKEN'] = os.getenv('TELEGRAM_BOT_TOKEN')
    app.config['TELEGRAM_CHAT_ID'] = os.getenv('TELEGRAM_CHAT_ID')
    app.config['TWILIO_SID'] = os.getenv('TWILIO_SID')
    app.config['TWILIO_TOKEN'] = os.getenv('TWILIO_TOKEN')
    app.config['TWILIO_FROM'] = os.getenv('TWILIO_FROM')
    app.config['SQL_SERVER'] = os.getenv('SQL_SERVER', 'DESKTOP-A9J9HU0\SQLEXPRESS01')
    app.config['SQL_DATABASE'] = os.getenv('SQL_DATABASE', 'ecommerce')

    # Initialize MongoDB
    from app.db.mongo import init_db
    init_db(app)

    # Initialize SQL Server (with better error handling)
    app.sql_db = None
    try:
        from app.db.sql import sql_db
        sql_db.init_app(app)
        app.sql_db = sql_db
        print("✅ SQL Server initialized successfully")
    except Exception as e:
        print(f"⚠️  SQL Server connection failed: {e}")
        print("⚠️  Authentication will use MongoDB instead")
        # Ensure sql_db is None to indicate SQL is not available
        app.sql_db = None

    # Register blueprints
    from app.routes import items, orders, auth
    app.register_blueprint(items.bp, url_prefix='/api')
    app.register_blueprint(orders.bp, url_prefix='/api')
    app.register_blueprint(auth.bp, url_prefix='/api')

    return app