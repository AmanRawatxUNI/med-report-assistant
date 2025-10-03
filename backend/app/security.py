from fastapi import HTTPException, status, Depends
from .auth import get_current_user

def role_required(roles):
    def decorator(user = Depends(get_current_user)):
        if user.role not in roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Insufficient role privileges",
            )
        return user
    return decorator
