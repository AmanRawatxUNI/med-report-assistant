from fastapi import Request, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
import time
import hashlib
import hmac
import os
from typing import Dict, Optional
from datetime import datetime, timedelta

class SecurityMiddleware:
    def __init__(self):
        self.rate_limit_storage: Dict[str, list] = {}
        self.failed_attempts: Dict[str, int] = {}
        self.blocked_ips: Dict[str, datetime] = {}
        
    def rate_limit(self, request: Request, max_requests: int = 100, window_minutes: int = 15):
        """Rate limiting by IP address"""
        client_ip = request.client.host
        current_time = time.time()
        window_start = current_time - (window_minutes * 60)
        
        if client_ip not in self.rate_limit_storage:
            self.rate_limit_storage[client_ip] = []
        
        # Clean old requests
        self.rate_limit_storage[client_ip] = [
            req_time for req_time in self.rate_limit_storage[client_ip] 
            if req_time > window_start
        ]
        
        # Check if limit exceeded
        if len(self.rate_limit_storage[client_ip]) >= max_requests:
            raise HTTPException(status_code=429, detail="Rate limit exceeded")
        
        # Add current request
        self.rate_limit_storage[client_ip].append(current_time)
    
    def check_blocked_ip(self, request: Request):
        """Check if IP is temporarily blocked"""
        client_ip = request.client.host
        
        if client_ip in self.blocked_ips:
            if datetime.now() < self.blocked_ips[client_ip]:
                raise HTTPException(status_code=403, detail="IP temporarily blocked")
            else:
                del self.blocked_ips[client_ip]
    
    def record_failed_attempt(self, client_ip: str):
        """Record failed login attempt"""
        if client_ip not in self.failed_attempts:
            self.failed_attempts[client_ip] = 0
        
        self.failed_attempts[client_ip] += 1
        
        # Block IP after 5 failed attempts for 30 minutes
        if self.failed_attempts[client_ip] >= 5:
            self.blocked_ips[client_ip] = datetime.now() + timedelta(minutes=30)
            self.failed_attempts[client_ip] = 0
    
    def clear_failed_attempts(self, client_ip: str):
        """Clear failed attempts on successful login"""
        if client_ip in self.failed_attempts:
            del self.failed_attempts[client_ip]

class SecureHeaders:
    """Add security headers to responses"""
    
    @staticmethod
    def add_security_headers(response):
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["X-XSS-Protection"] = "1; mode=block"
        response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
        response.headers["Content-Security-Policy"] = "default-src 'self'"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        return response

class DataEncryption:
    """Data encryption utilities"""
    
    def __init__(self):
        self.secret_key = os.getenv("ENCRYPTION_KEY", "default-key-change-in-production").encode()
    
    def encrypt_sensitive_data(self, data: str) -> str:
        """Encrypt sensitive data using HMAC"""
        return hmac.new(self.secret_key, data.encode(), hashlib.sha256).hexdigest()
    
    def verify_data(self, data: str, encrypted: str) -> bool:
        """Verify encrypted data"""
        return hmac.compare_digest(self.encrypt_sensitive_data(data), encrypted)

class AuditLogger:
    """Audit logging for security events"""
    
    @staticmethod
    def log_security_event(event_type: str, user_id: Optional[int], ip_address: str, details: str):
        """Log security-related events"""
        timestamp = datetime.now().isoformat()
        log_entry = f"[{timestamp}] SECURITY: {event_type} | User: {user_id} | IP: {ip_address} | Details: {details}"
        
        # In production, this should write to a secure log file or database
        print(log_entry)
        
        # You could also store in database:
        # audit_log = AuditLog(
        #     action=event_type,
        #     user_id=user_id,
        #     ip_address=ip_address,
        #     details=details
        # )

# Global security instances
security_middleware = SecurityMiddleware()
data_encryption = DataEncryption()
audit_logger = AuditLogger()