from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
import httpx
import os
from .. import models, schemas, auth
from ..database import get_db

router = APIRouter(prefix="/oauth", tags=["oauth"])

GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID")
GOOGLE_CLIENT_SECRET = os.getenv("GOOGLE_CLIENT_SECRET")
GITHUB_CLIENT_ID = os.getenv("GITHUB_CLIENT_ID")
GITHUB_CLIENT_SECRET = os.getenv("GITHUB_CLIENT_SECRET")

@router.get("/google")
async def google_login():
    """Redirect to Google OAuth"""
    if not GOOGLE_CLIENT_ID:
        raise HTTPException(status_code=501, detail="Google OAuth not configured")
    
    redirect_uri = "http://localhost:8000/oauth/google/callback"
    google_auth_url = (
        f"https://accounts.google.com/o/oauth2/auth?"
        f"client_id={GOOGLE_CLIENT_ID}&"
        f"redirect_uri={redirect_uri}&"
        f"scope=openid email profile&"
        f"response_type=code"
    )
    return {"auth_url": google_auth_url}

@router.get("/google/callback")
async def google_callback(code: str, db: Session = Depends(get_db)):
    """Handle Google OAuth callback"""
    if not GOOGLE_CLIENT_ID or not GOOGLE_CLIENT_SECRET:
        raise HTTPException(status_code=501, detail="Google OAuth not configured")
    
    # Exchange code for token
    async with httpx.AsyncClient() as client:
        token_response = await client.post(
            "https://oauth2.googleapis.com/token",
            data={
                "client_id": GOOGLE_CLIENT_ID,
                "client_secret": GOOGLE_CLIENT_SECRET,
                "code": code,
                "grant_type": "authorization_code",
                "redirect_uri": "http://localhost:8000/oauth/google/callback"
            }
        )
        
        if token_response.status_code != 200:
            raise HTTPException(status_code=400, detail="Failed to get access token")
        
        token_data = token_response.json()
        access_token = token_data.get("access_token")
        
        # Get user info
        user_response = await client.get(
            "https://www.googleapis.com/oauth2/v2/userinfo",
            headers={"Authorization": f"Bearer {access_token}"}
        )
        
        if user_response.status_code != 200:
            raise HTTPException(status_code=400, detail="Failed to get user info")
        
        user_data = user_response.json()
        
        # Find or create user
        user = db.query(models.User).filter(
            models.User.oauth_provider == "google",
            models.User.oauth_id == user_data["id"]
        ).first()
        
        if not user:
            # Check if email exists
            existing_user = db.query(models.User).filter(models.User.email == user_data["email"]).first()
            if existing_user:
                # Link OAuth to existing account
                existing_user.oauth_provider = "google"
                existing_user.oauth_id = user_data["id"]
                user = existing_user
            else:
                # Create new user
                user = models.User(
                    email=user_data["email"],
                    full_name=user_data.get("name"),
                    oauth_provider="google",
                    oauth_id=user_data["id"],
                    role=models.UserRole.STUDENT
                )
                db.add(user)
            
            db.commit()
            db.refresh(user)
        
        # Generate JWT token
        jwt_token = auth.create_access_token(data={"sub": user.email})
        
        return {
            "access_token": jwt_token,
            "token_type": "bearer",
            "user": {
                "id": user.id,
                "email": user.email,
                "full_name": user.full_name,
                "role": user.role.value
            }
        }

@router.get("/github")
async def github_login():
    """Redirect to GitHub OAuth"""
    if not GITHUB_CLIENT_ID:
        raise HTTPException(status_code=501, detail="GitHub OAuth not configured")
    
    redirect_uri = "http://localhost:8000/oauth/github/callback"
    github_auth_url = (
        f"https://github.com/login/oauth/authorize?"
        f"client_id={GITHUB_CLIENT_ID}&"
        f"redirect_uri={redirect_uri}&"
        f"scope=user:email"
    )
    return {"auth_url": github_auth_url}

@router.get("/github/callback")
async def github_callback(code: str, db: Session = Depends(get_db)):
    """Handle GitHub OAuth callback"""
    if not GITHUB_CLIENT_ID or not GITHUB_CLIENT_SECRET:
        raise HTTPException(status_code=501, detail="GitHub OAuth not configured")
    
    async with httpx.AsyncClient() as client:
        # Exchange code for token
        token_response = await client.post(
            "https://github.com/login/oauth/access_token",
            data={
                "client_id": GITHUB_CLIENT_ID,
                "client_secret": GITHUB_CLIENT_SECRET,
                "code": code
            },
            headers={"Accept": "application/json"}
        )
        
        if token_response.status_code != 200:
            raise HTTPException(status_code=400, detail="Failed to get access token")
        
        token_data = token_response.json()
        access_token = token_data.get("access_token")
        
        # Get user info
        user_response = await client.get(
            "https://api.github.com/user",
            headers={"Authorization": f"Bearer {access_token}"}
        )
        
        if user_response.status_code != 200:
            raise HTTPException(status_code=400, detail="Failed to get user info")
        
        user_data = user_response.json()
        
        # Get user email (GitHub might not return email in user endpoint)
        email_response = await client.get(
            "https://api.github.com/user/emails",
            headers={"Authorization": f"Bearer {access_token}"}
        )
        
        emails = email_response.json() if email_response.status_code == 200 else []
        primary_email = next((e["email"] for e in emails if e["primary"]), user_data.get("email"))
        
        if not primary_email:
            raise HTTPException(status_code=400, detail="No email found in GitHub account")
        
        # Find or create user
        user = db.query(models.User).filter(
            models.User.oauth_provider == "github",
            models.User.oauth_id == str(user_data["id"])
        ).first()
        
        if not user:
            existing_user = db.query(models.User).filter(models.User.email == primary_email).first()
            if existing_user:
                existing_user.oauth_provider = "github"
                existing_user.oauth_id = str(user_data["id"])
                user = existing_user
            else:
                user = models.User(
                    email=primary_email,
                    full_name=user_data.get("name") or user_data.get("login"),
                    oauth_provider="github",
                    oauth_id=str(user_data["id"]),
                    role=models.UserRole.STUDENT
                )
                db.add(user)
            
            db.commit()
            db.refresh(user)
        
        jwt_token = auth.create_access_token(data={"sub": user.email})
        
        return {
            "access_token": jwt_token,
            "token_type": "bearer",
            "user": {
                "id": user.id,
                "email": user.email,
                "full_name": user.full_name,
                "role": user.role.value
            }
        }