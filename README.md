# 🌍 AI Travel Assistant

A smart, AI-powered travel planning application that helps users generate personalized travel itineraries, check real-time weather, and get travel advice through an interactive chatbot.

## ✨ Features

- **🧭 AI-Powered Itinerary Generator**: Generate customized multi-day travel itineraries based on destination and interests using Google Gemini AI
- **🌤️ Real-Time Weather**: Check current weather conditions and 5-day forecasts for any city via OpenWeatherMap API
- **🤖 AI Chat Assistant**: Stream-based chatbot providing travel advice, packing tips, safety information, and cultural insights
- **📱 Responsive UI**: Clean, bootstrap-based interface with intuitive navigation
- **🎯 Multi-Interest Support**: Create itineraries tailored to specific interests (food, culture, adventure, etc.)

## 🛠️ Tech Stack

- **Backend**: Flask (Python)
- **Frontend**: HTML5, CSS3, Bootstrap 5, Vanilla JavaScript
- **AI Models**: Google Gemini 2.5 Flash (via google-generativeai and langchain)
- **APIs**: 
  - OpenWeatherMap (weather & forecast)
  - Google Generative AI (itinerary & chatbot)
- **Streaming**: Server-sent events (SSE) for real-time chatbot responses
- **CORS**: Flask-CORS for cross-origin requests

## 📋 Requirements

- Python 3.8+
- API Keys:
  - **Google Generative AI API Key** (for Gemini models)
  - **OpenWeatherMap API Key** (for weather data)

## 🚀 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd AI-Travel-Assistent
   ```

2. **Create and activate a virtual environment**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Set up environment variables**
   Create a `.env` file in the root directory:
   ```
   GEMINI_API_KEY=your_google_generative_ai_key
   OPENWEATHER_API_KEY=your_openweather_api_key
   ```

5. **Run the application**
   ```bash
   python app.py
   ```
   The app will be available at `http://localhost:5000`

## 📖 Usage Guide

### 1. Generate Travel Itinerary
- Navigate to the **Itinerary** tab
- Enter destination name
- Specify number of days (1-30)
- Add interests (e.g., "food, culture, adventure")
- Click "Generate Itinerary"
- Receive daily breakdown with activities, food recommendations, and travel tips

### 2. Check Weather
- Navigate to the **Weather** tab
- Enter city name
- Click **Current** for today's weather or **5-Day Forecast** for extended outlook
- View temperature, conditions, and weather icons

### 3. Chat with AI Assistant
- Navigate to the **Chatbot** tab
- Ask travel questions (e.g., "What should I pack for Tokyo?", "Best street food in Bangkok?")
- Receive streamed responses with practical travel advice

## 🔧 API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/` | GET | Home page |
| `/itinerary` | POST | Generate travel itinerary |
| `/weather` | GET | Get current weather |
| `/forecast` | GET | Get 5-day weather forecast |
| `/api/chatbot` | GET | Stream chatbot responses |

### Request/Response Examples

**Generate Itinerary (POST /itinerary)**
```json
Request:
{
  "destination": "Bangkok",
  "days": 3,
  "interests": ["food", "culture"]
}

Response:
{
  "destination": "Bangkok",
  "itinerary": [
    {
      "day": 1,
      "activity": "Explore Grand Palace and Buddhist temples",
      "food": "Try Pad Thai and Tom Yum soup",
      "tip": "Wear respectful clothing at temples"
    }
  ]
}
```

**Get Weather (GET /weather?city=London)**
```json
{
  "city": "London",
  "temperature": 15.5,
  "description": "Partly cloudy",
  "icon": "02d"
}
```

**Chatbot (GET /api/chatbot?query=What%20to%20pack%20for%20Leh)**
- Returns Server-Sent Events (SSE) stream with real-time AI responses

## 📁 Project Structure

```
AI-Travel-Assistent/
├── app.py                      # Flask backend application
├── requirements.txt            # Python dependencies
├── README.md                   # This file
├── templates/
│   ├── index.html             # Main application page
│   ├── itinerary.html         # Itinerary component (optional)
│   ├── weather.html           # Weather component (optional)
│   └── chatbot.html           # Chatbot component (optional)
└── static/
    ├── css/
    │   └── styles.css         # Custom styling
    └── js/
        └── main.js            # Client-side JavaScript logic
```

## 🔑 Environment Variables

| Variable | Description |
|----------|-------------|
| `GEMINI_API_KEY` | Google Generative AI API key for Gemini models |
| `OPENWEATHER_API_KEY` | OpenWeatherMap API key for weather data |

## 🐛 Fallback Behavior

- **Itinerary**: If Gemini API fails, generates a rule-based itinerary with generic travel advice
- **Weather**: Returns error if city not found
- **Chatbot**: Returns error message if streaming fails

## 🚧 Future Enhancements

- [ ] User authentication and saved itineraries
- [ ] Database for storing user preferences and history
- [ ] Multi-language support
- [ ] Hotel/flight recommendations
- [ ] Budget estimation for trips
- [ ] Map integration for destinations
- [ ] Image gallery for destinations
- [ ] Mobile app version

## ⚙️ Configuration Notes

- Gemini model: `gemini-2.5-flash` (latest, optimized for speed)
- Weather forecast: Limited to next 5-6 days
- Chatbot max tokens: 512
- Streaming enabled for real-time chatbot responses

## 📝 License

This project is created by Devagya Sharma.

## 🤝 Contributing

Feel free to fork and submit pull requests for improvements!

---

**Happy Travels! 🌍✈️**
