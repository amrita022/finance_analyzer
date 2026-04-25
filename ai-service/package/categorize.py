import json
import os
from google import genai

def lambda_handler(event, context):
    try:
        headers = {
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Headers": "*",
            "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS"
        }

        body = json.loads(event.get("body", "{}"))
        description = body.get("description", "")

        if not description:
            return {
                "statusCode": 400,
                "headers": headers,
                "body": json.dumps({"error": "Description is required"})
            }

        client = genai.Client(api_key=os.environ.get("GEMINI_API_KEY"))

        prompt = f"""You are a finance categorizer for Indian college students.
Categorize this expense description into exactly one of these categories:
Food, Travel, Shopping, Education, Entertainment, Health, Other

Expense: "{description}"

Reply with just the category name, nothing else."""

        response = client.models.generate_content(
            model="gemini-2.0-flash-lite",
            contents=prompt
        )

        category = response.text.strip()
        valid = ["Food", "Travel", "Shopping", "Education", "Entertainment", "Health", "Other"]
        if category not in valid:
            category = "Other"

        return {
            "statusCode": 200,
            "headers": headers,
            "body": json.dumps({"category": category})
        }

    except Exception as e:
        return {
            "statusCode": 500,
            "headers": {
                "Access-Control-Allow-Origin": "*",
                "Access-Control-Allow-Headers": "*"
            },
            "body": json.dumps({"error": str(e)})
        }
