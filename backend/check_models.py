import google.generativeai as genai

genai.configure(api_key="AIzaSyA1qDcn8LtFpGx6EqBnGd-c4VfhhF2YbzU")

print("Available models:\n")

for m in genai.list_models():
    methods = getattr(m, "supported_generation_methods", [])
    if "generateContent" in methods:
        print(m.name, "=>", methods)