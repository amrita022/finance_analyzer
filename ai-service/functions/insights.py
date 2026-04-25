import json
import os
import urllib.request

def lambda_handler(event, context):
    cors_origin = os.environ.get('CORS_ORIGIN', '*')
    headers = {
        "Access-Control-Allow-Origin": cors_origin,
        "Access-Control-Allow-Headers": "Content-Type,Authorization",
        "Access-Control-Allow-Methods": "POST,OPTIONS"
    }
    try:
        body = json.loads(event.get("body", "{}"))
        expenses = body.get("expenses", [])
        monthly_income = body.get("monthlyIncome", 10000)

        if not expenses:
            return {"statusCode": 400, "headers": headers, "body": json.dumps({"error": "Expenses required"})}

        total = sum(e.get("amount", 0) for e in expenses)
        category_totals = {}
        for e in expenses:
            cat = e.get("category", "Other")
            category_totals[cat] = category_totals.get(cat, 0) + e.get("amount", 0)

        summary = "\n".join([f"{cat}: Rs.{amt}" for cat, amt in category_totals.items()])

        prompt = f"""You are a finance advisor for Indian college students.
Monthly income: Rs.{monthly_income}
Total spent: Rs.{total}
Spending by category:
{summary}

Give exactly 3 short saving tips for an Indian college student.
Format: start each tip with a dash (-). Max 15 words each. Include rupee amounts."""

        payload = json.dumps({
            "model": "deepseek/deepseek-r1-distill-llama-70b:free",
            "messages": [{"role": "user", "content": prompt}],
            "max_tokens": 200
        }).encode("utf-8")

        req = urllib.request.Request(
            "https://openrouter.ai/api/v1/chat/completions",
            data=payload,
            headers={
                "Content-Type": "application/json",
                "Authorization": f"Bearer {os.environ.get('OPENROUTER_API_KEY')}",
                "HTTP-Referer": "https://student-finance-app-amrita.s3-website.ap-south-1.amazonaws.com",
                "X-Title": "Student Finance Analyzer"
            }
        )

        with urllib.request.urlopen(req, timeout=25) as res:
            result = json.loads(res.read())
            tips = result["choices"][0]["message"]["content"].strip()

        return {
            "statusCode": 200,
            "headers": headers,
            "body": json.dumps({
                "insights": tips,
                "totalSpent": total,
                "categoryBreakdown": category_totals
            })
        }

    except json.JSONDecodeError:
        return {"statusCode": 400, "headers": headers, "body": json.dumps({"error": "Invalid JSON format"})}
    except urllib.error.HTTPError as e:
        # Log the actual error for debugging but don't expose it
        print(f"API Error: {str(e)}")
        return {"statusCode": 503, "headers": headers, "body": json.dumps({"error": "AI service unavailable"})}
    except Exception as e:
        # Log the actual error for debugging but don't expose it
        print(f"Unexpected error: {str(e)}")
        return {"statusCode": 500, "headers": headers, "body": json.dumps({"error": "An error occurred processing your request"})}
