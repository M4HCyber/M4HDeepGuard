"""
M4HDeepGuard - Shared Flask extension instances.
Instantiated here (unbound) and initialized in the app factory to avoid
circular imports across services/repositories/models.
"""
from flask_sqlalchemy import SQLAlchemy
from flask_jwt_extended import JWTManager
from flask_cors import CORS
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
from flask_migrate import Migrate
import redis as redis_lib

db = SQLAlchemy()
jwt = JWTManager()
cors = CORS()
migrate = Migrate()
limiter = Limiter(key_func=get_remote_address)
redis_client = None  # initialized in create_app


def init_redis(app):
    global redis_client
    redis_client = redis_lib.from_url(app.config["REDIS_URL"], decode_responses=True)
    return redis_client


def get_redis():
    if redis_client is None:
        raise RuntimeError("Redis client not initialized. Call init_redis(app) first.")
    return redis_client
