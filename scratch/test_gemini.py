import asyncio
import os
from pathlib import Path
from dotenv import load_dotenv

# Path logic same as gemini_client.py
ROOT_DIR = Path(__file__).resolve().parents[1]
load_dotenv(ROOT_DIR / ".env")

import sys
sys.path.append(str(ROOT_DIR / "backend"))

from gemini_client import gemini_client

async def test():
    print(f"Testing with key: {os.getenv('GEMINI_API_KEY')[:10]}...")
    info = await gemini_client.get_bone_info("Femur")
    if info:
        print("Success!")
        print(info)
    else:
        print("Failed to get info.")

if __name__ == "__main__":
    asyncio.run(test())
