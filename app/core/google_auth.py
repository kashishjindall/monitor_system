from google.oauth2 import id_token
from google.auth.transport import requests
from fastapi import HTTPException
from app.core.config import GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET
import urllib.request
import urllib.parse
import json
from app.core.config import GOOGLE_CLIENT_ID

# For authorization code flow (backend exchange)
GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token"

def verify_google_token(token: str):
    """Verify Google ID token (client-side flow)"""
    try:
        # Specify the CLIENT_ID of the app that accesses the backend:
        id_info = id_token.verify_oauth2_token(token, requests.Request(), GOOGLE_CLIENT_ID)
        return id_info
    except ValueError:
        # Invalid token
        raise HTTPException(status_code=401, detail="Invalid Google token")


def exchange_google_code(code: str, redirect_uri: str):
    """Exchange authorization code for tokens (backend flow)"""
    try:
        token_request = {
            "code": code,
            "client_id": GOOGLE_CLIENT_ID,
            "client_secret": GOOGLE_CLIENT_SECRET,
            "redirect_uri": redirect_uri,
            "grant_type": "authorization_code",
        }
        
        # Make request to Google token endpoint
        data = urllib.parse.urlencode(token_request).encode('utf-8')
        
        request = urllib.request.Request(
            GOOGLE_TOKEN_URL,
            data=data,
            method='POST'
        )
        request.add_header('Content-Type', 'application/x-www-form-urlencoded')
        
        with urllib.request.urlopen(request) as response:
            token_response = json.loads(response.read())
        
        # Extract ID token and verify it
        if 'id_token' not in token_response:
            raise HTTPException(status_code=401, detail="No ID token in Google response")
        
        id_token_str = token_response['id_token']
        
        # Verify the ID token
        id_info = verify_google_token(id_token_str)
        
        return {
            "email": id_info.get("email"),
            "name": id_info.get("name"),
            "provider_id": id_info.get("sub"),
            "access_token": token_response.get("access_token")
        }
        
    except urllib.error.HTTPError as e:
        error_body = e.read().decode('utf-8')
        raise HTTPException(status_code=401, detail=f"Google token exchange failed: {error_body}") 
    except Exception as e:
        raise HTTPException(status_code=401, detail=f"Failed to exchange Google code: {str(e)}")

