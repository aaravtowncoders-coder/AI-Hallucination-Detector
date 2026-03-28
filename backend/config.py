import os
from dotenv import load_dotenv

load_dotenv()

GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
GROQ_MODEL = "llama-3.3-70b-versatile"
APP_VERSION = "1.0.0"
MAX_CLAIMS = 10
MAX_WORDS = 5000
MIN_WORDS = 20
