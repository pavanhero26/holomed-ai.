import sys
import os

# Ensure the backend root directory is in sys.path
backend_root = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if backend_root not in sys.path:
    sys.path.insert(0, backend_root)

# Import the FastAPI app defined in backend/main.py
from main import app  # noqa: F401
