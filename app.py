from flask import Flask, render_template, request, jsonify, Response
from flask_cors import CORS
import json
import requests
import google.generativeai as genai
from langchain_core.messages import HumanMessage
from langchain_google_genai import ChatGoogleGenerativeAI
import os

app = Flask(__name__)
CORS(app)

API_KEY = os.getenv("OPENWEATHER_API_KEY")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

# Confgiure Gen AI[Gemini]
genai.configure(api_key=GEMINI_API_KEY)

os.environ["GOOGLE_API_KEY"] = GEMINI_API_KEY #for genai

# Simple rule-based dataset for common travel questions
QA_DB = {
    "best street food in bangkok": "Try Pad Thai on Thip Samai and mango sticky rice near Siam.",
    "what to pack for leh in december": "Thermal wear, heavy jacket, moisturizer, trekking shoes, lip balm.",
    "is it safe to visit x place at night": "Stick to well-lit, busy areas. Avoid isolated streets and check local advisories."
}


# === Dummy AI / Itinerary Logic ===
@app.route('/')
def home():
    return render_template('index.html')


# ========== AI Itinerary Generator ==========
@app.route("/itinerary", methods=["POST"])
def generate_itinerary():
    data = request.get_json()
    destination = data.get("destination")
    days = data.get("days", 3)
    interests = data.get("interests", [])

    if not destination:
        return jsonify({"error": "Destination is required"}), 400

    prompt = f"""
    You are an AI travel planner. Create a {days}-day travel itinerary for {destination}.
    The traveler is interested in {', '.join(interests)}.
    For each day, provide:
    - Main activity
    - Recommended food
    - Travel tip (short and practical)
    Return a JSON list with this structure:
    [
      {{ "day": 1, "activity": "...", "food": "...", "tip": "..." }},
      ...
    ]
    """

    try:
        import google.generativeai as genai
        genai.configure(api_key=os.getenv("GEMINI_API_KEY"))
        model = genai.GenerativeModel("gemini-2.5-flash")  # ✅ use latest model
        response = model.generate_content(prompt)
        text = response.text.strip()
        # print("Gemini API response:", text)

        import json, re
        try:
            itinerary = json.loads(text)
        except:
            # Try to extract valid JSON from mixed text
            match = re.search(r'\[.*\]', text, re.S)
            itinerary = json.loads(match.group(0)) if match else None

        if not itinerary:
            raise ValueError("Invalid AI response")

    except Exception as e:
        print("Gemini API error:", e)
        # Fallback itinerary (rule-based)
        itinerary = [
            {
                "day": i,
                "activity": f"Explore {destination}'s famous sights (Day {i})",
                "food": "Try local cuisine and street food.",
                "tip": "Carry cash, stay hydrated, and plan early for popular spots."
            }
            for i in range(1, days + 1)
        ]
    return jsonify({"destination": destination, "itinerary": itinerary})

@app.route("/weather", methods=["GET"])
def weather():
    city = request.args.get("city")
    if not city:
        return jsonify({"error": "City name is required"}), 400

    url = f"https://api.openweathermap.org/data/2.5/weather?q={city}&appid={API_KEY}&units=metric"
    response = requests.get(url)
    if response.status_code != 200:
        return jsonify({"error": "City not found"}), 404

    data = response.json()
    return jsonify({
        "city": data["name"],
        "temperature": data["main"]["temp"],
        "description": data["weather"][0]["description"],
        "icon": data["weather"][0]["icon"]
    })

# ========== FORECAST WEATHER ==========
@app.route("/forecast", methods=["GET"])
def forecast():
    city = request.args.get("city")
    if not city:
        return jsonify({"error": "City name is required"}), 400

    # Get city coordinates first
    geo_url = f"https://api.openweathermap.org/data/2.5/weather?q={city}&appid={API_KEY}"
    geo_res = requests.get(geo_url).json()
    if geo_res.get("cod") != 200:
        return jsonify({"error": "City not found"}), 404

    lat = geo_res["coord"]["lat"]
    lon = geo_res["coord"]["lon"]

    # Use 5-day forecast API (3-hour intervals)
    forecast_url = f"https://api.openweathermap.org/data/2.5/forecast?lat={lat}&lon={lon}&appid={API_KEY}&units=metric"
    res = requests.get(forecast_url).json()

    daily_forecast = {}
    for entry in res["list"]:
        date = entry["dt_txt"].split(" ")[0]
        if date not in daily_forecast:
            daily_forecast[date] = {
                "temp": entry["main"]["temp"],
                "desc": entry["weather"][0]["description"],
                "icon": entry["weather"][0]["icon"]
            }

    forecast_list = [
        {"date": d, "temp": v["temp"], "desc": v["desc"], "icon": v["icon"]}
        for d, v in daily_forecast.items()
    ]

    return jsonify({
        "city": geo_res["name"],
        "forecast": forecast_list[:6]  # limit to next ~5–6 days
    })

@app.route("/api/chatbot", methods=["GET"])
def chatbot_stream():
    query = request.args.get("query", "").strip()
    if not query:
        return Response("data: " + json.dumps({"error": "No query provided"}) + "\n\n",
                        mimetype="text/event-stream")

    try:
        prompt = f"""
        You are a friendly AI travel assistant.
        Give concise, practical travel advice for sightseeing, food, packing, safety, and culture.
        User question: "{query}"
        """

        model = ChatGoogleGenerativeAI(
            model="gemini-2.5-flash",
            temperature=0.7,
            max_output_tokens=512,
            streaming=True,
            google_api_key=GEMINI_API_KEY
        )

        message = HumanMessage(content=prompt)
        response_stream = model.stream([message])

        def stream():
            yielded = False
            try:
                for chunk in response_stream:
                    if chunk.content:
                        yielded = True
                        yield f"data: {json.dumps({'text': chunk.content})}\n\n"
                if not yielded:
                    yield f"data: {json.dumps({'text': 'No response generated.'})}\n\n"
            except Exception as e:
                yield f"data: {json.dumps({'error': str(e)})}\n\n"

        return Response(stream(), mimetype="text/event-stream")

    except Exception as e:
        return Response("data: " + json.dumps({"error": str(e)}) + "\n\n",
                        mimetype="text/event-stream")

if __name__ == '__main__':
    app.run(debug=True)
