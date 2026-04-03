import asyncio
import httpx
from datetime import date

BASE_URL = "http://localhost:8000"

async def test_auth_and_rbac():
    async with httpx.AsyncClient(base_url=BASE_URL) as client:
        # 1. Login as admin
        print("Testing Admin login...")
        login_resp = await client.post("/auth/login", json={"email": "admin@finance.com", "password": "admin123"})
        assert login_resp.status_code == 200, f"Login failed: {login_resp.text}"
        tokens = login_resp.json()
        admin_token = tokens["access_token"]
        headers = {"Authorization": f"Bearer {admin_token}"}

        # 2. Add a record as admin
        print("Testing record creation as admin...")
        record_data = {
            "amount": 250.00,
            "type": "expense",
            "category": "Groceries",
            "date": str(date.today()),
            "notes": "Weekly groceries"
        }
        create_resp = await client.post("/records/", json=record_data, headers=headers)
        assert create_resp.status_code == 201, f"Admin couldn't create record: {create_resp.text}"
        record_id = create_resp.json()["id"]

        # 3. Login as viewer
        print("Testing Viewer login...")
        viewer_login = await client.post("/auth/login", json={"email": "viewer@finance.com", "password": "viewer123"})
        viewer_token = viewer_login.json()["access_token"]
        viewer_headers = {"Authorization": f"Bearer {viewer_token}"}

        # 4. Try to create a record as viewer (should be forbidden)
        print("Testing RBAC: Viewer should be forbidden from creating records...")
        forbidden_resp = await client.post("/records/", json=record_data, headers=viewer_headers)
        assert forbidden_resp.status_code == 403, f"Viewer should be forbidden (403), but got {forbidden_resp.status_code}"

        # 5. Viewer can read records
        print("Testing Viewer can read records...")
        read_resp = await client.get("/records/", headers=viewer_headers)
        assert read_resp.status_code == 200, f"Viewer couldn't read records: {read_resp.text}"

        # 6. Admin can read all users
        print("Testing Admin can list users...")
        users_resp = await client.get("/users/", headers=headers)
        assert users_resp.status_code == 200, f"Admin couldn't list users: {users_resp.text}"

        # 7. Viewer cannot read all users
        print("Testing RBAC: Viewer should be forbidden from listing users...")
        users_forb_resp = await client.get("/users/", headers=viewer_headers)
        assert users_forb_resp.status_code == 403, f"Viewer should be forbidden from listing users (403), but got {users_forb_resp.status_code}"

        print("All automated tests passed successfully!")

if __name__ == "__main__":
    try:
        asyncio.run(test_auth_and_rbac())
    except AssertionError as e:
        print(f"Test Assertion Error: {e}")
    except Exception as e:
        print(f"Connection Error: {e}. Make sure the server is running at {BASE_URL}")
