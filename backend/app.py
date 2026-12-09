from flask import Flask, jsonify
import os
from pathlib import Path
from dotenv import load_dotenv
from flask_cors import CORS
from flask_session import Session
from sqlalchemy import inspect, text
from auth.signin import signin_bp
from auth.signup import signup_bp
from gemini import gemini_bp
from connection import db

def load_dotenv_config():
    load_dotenv(dotenv_path=Path(__file__).with_name(".env"))
    session_secret_key = os.getenv("SESSION_SECRET_KEY")

    if not session_secret_key or len(session_secret_key) < 32:
        raise RuntimeError(
            "SESSION_SECRET_KEY must be configured with at least 32 characters"
        )

    return session_secret_key


def normalize_database_url(database_url):
    if database_url.startswith("postgres://"):
        return database_url.replace("postgres://", "postgresql+psycopg://", 1)
    if database_url.startswith("postgresql://"):
        return database_url.replace("postgresql://", "postgresql+psycopg://", 1)
    return database_url


app = Flask(__name__)
app.config["SECRET_KEY"] = load_dotenv_config()
app.config["SESSION_PERMANENT"] = True
app.config["PERMANENT_SESSION_LIFETIME"] = 60 * 60 * 8
app.config["SESSION_COOKIE_HTTPONLY"] = True
app.config["SESSION_COOKIE_SAMESITE"] = os.getenv(
    "SESSION_COOKIE_SAMESITE", "Lax"
).strip().capitalize()
if app.config["SESSION_COOKIE_SAMESITE"] not in {"Lax", "Strict", "None"}:
    raise RuntimeError("SESSION_COOKIE_SAMESITE must be Lax, Strict, or None")

session_cookie_secure = os.getenv("SESSION_COOKIE_SECURE", "true").strip().lower()
if session_cookie_secure not in {"true", "false"}:
    raise RuntimeError("SESSION_COOKIE_SECURE must be true or false")
app.config["SESSION_COOKIE_SECURE"] = session_cookie_secure == "true"
if (
    app.config["SESSION_COOKIE_SAMESITE"] == "None"
    and not app.config["SESSION_COOKIE_SECURE"]
):
    raise RuntimeError("SESSION_COOKIE_SECURE must be true when SameSite is None")

database_url = os.getenv("DATABASE_URL")
if not database_url:
    raise RuntimeError("DATABASE_URL must be configured in the .env file")

app.config["SQLALCHEMY_DATABASE_URI"] = normalize_database_url(database_url)
app.config["SQLALCHEMY_ENGINE_OPTIONS"] = {
    "pool_pre_ping": True,
    "pool_recycle": 300,
    "pool_size": 1,
    "max_overflow": 0,
    "connect_args": {"prepare_threshold": None},
}
db.init_app(app)
app.config["SESSION_TYPE"] = "sqlalchemy"
app.config["SESSION_SQLALCHEMY"] = db
app.config["SESSION_SQLALCHEMY_TABLE"] = "flask_sessions"
Session(app)

def ensure_conversation_schema():
    db.create_all()

    inspector = inspect(db.engine)
    conversation_columns = {
        column["name"]
        for column in inspector.get_columns("conversations")
    }

    if "session_id" not in conversation_columns:
        db.session.execute(text(
            "ALTER TABLE conversations "
            "ADD COLUMN session_id VARCHAR(36)"
        ))
        db.session.commit()

        inspector = inspect(db.engine)

    foreign_keys = inspector.get_foreign_keys("conversations")
    has_session_fk = any(
        foreign_key.get("constrained_columns") == ["session_id"]
        and foreign_key.get("referred_table") == "conversation_sessions"
        for foreign_key in foreign_keys
    )

    if (
        not has_session_fk
        and db.engine.dialect.name == "postgresql"
    ):
        db.session.execute(text(
            "ALTER TABLE conversations "
            "ADD CONSTRAINT conversations_session_id_fkey "
            "FOREIGN KEY (session_id) "
            "REFERENCES conversation_sessions(id)"
        ))
        db.session.commit()


with app.app_context():
    ensure_conversation_schema()

cors_origins = [
    origin.strip().rstrip("/")
    for origin in os.getenv(
        "CORS_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173",
    ).split(",")
    if origin.strip()
]
if not cors_origins or "*" in cors_origins:
    raise RuntimeError("CORS_ORIGINS must contain explicit allowed origins")

CORS(app, origins=cors_origins, supports_credentials=True)


@app.get("/health")
def health():
    db.session.execute(text("SELECT 1"))
    return jsonify({"status": "ok"})

app.register_blueprint(signin_bp)
app.register_blueprint(signup_bp)
app.register_blueprint(gemini_bp)

if __name__ == "__main__":
    app.run(debug=False)
