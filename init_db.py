#!/usr/bin/env python3
"""
Database initialization script
Run this to create all database tables
"""

from database import init_db

if __name__ == "__main__":
    print("Initializing database...")
    init_db()
    print("Database initialized successfully!")
    print("Tables created:")
    print("  - users")
    print("  - scrape_history")
