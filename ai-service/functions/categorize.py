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
        description = body.get("description", "")

        if not description:
            return {"statusCode": 400, "headers": headers, "body": json.dumps({"error": "Description required"})}

        prompt = f"""Categorize this expense into exactly one of: Food, Travel, Shopping, Education, Entertainment, Health, Other
Expense: "{description}"
Reply with just the category name only."""

        payload = json.dumps({
            "model": "deepseek/deepseek-r1-distill-llama-70b:free",
            "messages": [{"role": "user", "content": prompt}],
            "max_tokens": 10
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
            category = result["choices"][0]["message"]["content"].strip()

        valid = ["Food", "Travel", "Shopping", "Education", "Entertainment", "Health", "Other"]
        category = next((v for v in valid if v.lower() in category.lower()), "Other")

        return {"statusCode": 200, "headers": headers, "body": json.dumps({"category": category})}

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
