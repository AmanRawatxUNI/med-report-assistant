FROM python:3.11-slim

WORKDIR /app

COPY ./app /app/app

RUN pip install --upgrade pip && \
    pip install fastapi uvicorn[standard] sqlalchemy psycopg2-binary python-jose[cryptography] passlib[bcrypt] python-multipart pillow opencv-python email-validator

CMD ["python", "-m", "uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"]
