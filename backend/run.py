#!/usr/bin/env python
"""
Entry point for running the FastAPI backend from the backend directory.
This script ensures proper module resolution for the app package.
"""
import sys
import os

# Add the backend directory to Python path so 'app' module can be found
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

if __name__ == "__main__":
    import uvicorn
    from app.core.config import APP_PORT
    
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=APP_PORT,
        reload=True
    )
