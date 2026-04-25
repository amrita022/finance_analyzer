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
        expenses = body.get("expenses", [])
        monthly_income = body.get("monthlyIncome", 10000)

        if not expenses:
            return {
                "statusCode": 400,
                "headers": headers,
                "body": json.dumps({"error": "Expenses are required"})
            }

        total = sum(e.get("amount", 0) for e in expenses)
        category_totals = {}
        for e in expenses:
            cat = e.get("category", "Other")
            category_totals[cat] = category_totals.get(cat, 0) + e.get("amount", 0)

        summary = "\n".join([f"{cat}: Rs.{amt}" for cat, amt in category_totals.items()])

        client = genai.Client(api_key=os.environ.get("GEMINI_API_KEY"))

        prompt = f"""You are a personal finance advisor for Indian college students.
Monthly income: Rs.{monthly_income}
Total spent: Rs.{total}
Spending by category:
{summary}

Give 3 short, practical saving tips specific to an Indian college student.
Each tip should be on a new line starting with a dash (-).
Keep each tip under 15 words. Be specific with rupee amounts where possible."""

        response = client.models.generate_content(
            model="gemini-2.0-flash-lite",
            contents=prompt
        )

        tips = response.text.strip()

        return {
            "statusCode": 200,
            "headers": headers,
            "body": json.dumps({
                "insights": tips,
                "totalSpent": total,
                "categoryBreakdown": category_totals
            })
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
