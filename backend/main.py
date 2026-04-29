from fastapi import FastAPI
from pydantic import BaseModel
from pymongo import MongoClient
from datetime import datetime
from fastapi.middleware.cors import CORSMiddleware
from bson import ObjectId
import google.generativeai as genai
import time
# ✅ API KEY CONFIG
genai.configure(api_key="AIzaSyA1qDcn8LtFpGx6EqBnGd-c4VfhhF2YbzU")

app = FastAPI()
last_call_time = 0
# ✅ CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ✅ DB CONNECTION
mongo_client = MongoClient("mongodb://localhost:27017")
db = mongo_client["finance_db"]
collection = db["expenses"]

# ✅ MODEL
class Expense(BaseModel):
    amount: float
    category: str
    note: str

# ✅ ROUTES
@app.get("/")
def home():
    return {"message": "Backend running"}

@app.post("/add-expense")
def add_expense(expense: Expense):
    data = expense.dict()
    data["date"] = datetime.now().strftime("%Y-%m")
    collection.insert_one(data)
    return {"message": "Expense saved"}

@app.get("/expenses")
def get_expenses():
    data = []
    for item in collection.find():
        item["_id"] = str(item["_id"])
        data.append(item)
    return data

@app.get("/monthly")
def monthly(month: str):
    data = []
    for item in collection.find({"date": month}):
        item["_id"] = str(item["_id"])
        data.append(item)
    return data

@app.delete("/delete/{id}")
def delete_expense(id: str):
    collection.delete_one({"_id": ObjectId(id)})
    return {"message": "Deleted"}

@app.put("/update/{id}")
def update_expense(id: str, expense: Expense):
    collection.update_one(
        {"_id": ObjectId(id)},
        {"$set": expense.dict()}
    )
    return {"message": "Updated"}

# 🔥 CHAT FIXED
@app.post("/chat")
def chat(query: dict):
    try:
        global last_call_time

        import time
        now = time.time()

        # 🚨 RATE LIMIT CONTROL
        if now - last_call_time < 10:
            return {"response": "Wait 10 seconds before asking again "}

        last_call_time = now

        user_query = query.get("message")

        expenses = list(collection.find())

        summary = ""
        for item in expenses:
            summary += f"{item['category']} - ₹{item['amount']}\n"

        prompt = f"""
You are a smart financial assistant.

Analyze the user's expenses and answer in a **very clean and structured format**.

Follow this format strictly:

1. Short Summary (2-3 lines)
2. Key Insights (bullet points)
3. Suggestions (bullet points)
4. Action Plan (numbered steps)

Keep everything:
- Simple
- Easy to read
- In points (NOT big paragraphs)
- Use ₹ where needed

User expenses:
{summary}

Question:
{user_query}
"""

        # 🔥 MODEL (WORKING ONE FROM YOUR SYSTEM)
        model = genai.GenerativeModel("models/gemini-3-flash-preview")

        # ⏳ SMALL DELAY (avoid spam)
        time.sleep(2)

        response = model.generate_content(prompt)

        return {"response": response.text}

    except Exception as e:
        return {"response": str(e)}