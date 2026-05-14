import httpx
import asyncio
import json


BASE_URL = "http://127.0.0.1:8000"

async def test_endpoint(client, method, url, data=None, files=None):
    print(f"\nTesting {method} {url}...")
    try:
        if method == "GET":
            response = await client.get(url, timeout=30)
        else:
            if files:
                response = await client.post(url, data=data, files=files, timeout=60)
            elif data:
                if url.endswith("simplify"):
                    response = await client.post(url, data=data, timeout=60)
                else:
                    response = await client.post(url, json=data, timeout=60)
            else:
                response = await client.post(url, timeout=60)
        
        response.raise_for_status()
        result = response.json()
        print("SUCCESS:", "Valid JSON returned.")
        return True
    except Exception as e:
        import traceback
        print("FAILED:", str(e))
        traceback.print_exc()
        if hasattr(e, 'response') and e.response:
            print("Response:", e.response.text)
        return False

async def main():
    async with httpx.AsyncClient() as client:
        # 1. Health
        await test_endpoint(client, "GET", f"{BASE_URL}/health")
        
        # 2. Chat
        await test_endpoint(client, "POST", f"{BASE_URL}/api/chat", data={"message": "Hello tutor", "history": []})
        
        # 3. Quiz
        await test_endpoint(client, "POST", f"{BASE_URL}/api/quiz/generate", data={"topic": "Heart"})
        
        # 4. Xray (requires file)
        # Create dummy file
        with open("dummy_xray.jpg", "wb") as f:
            f.write(b"dummy image content")
        
        with open("dummy_xray.jpg", "rb") as f:
            await test_endpoint(client, "POST", f"{BASE_URL}/api/xray/analyze", files={"file": ("dummy_xray.jpg", f, "image/jpeg")})
            
        # 5. Notes
        await test_endpoint(client, "POST", f"{BASE_URL}/api/notes/simplify", data={"text": "The heart has 4 chambers."})

if __name__ == "__main__":
    asyncio.run(main())
