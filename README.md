# 🌾 AI-Based Integrated Agricultural Support & Crop Recommendation System

![CropAI Banner](static/images/banner.png)

[![Flask](https://img.shields.io/badge/Flask-000000?style=for-the-badge&logo=flask&logoColor=white)](https://flask.palletsprojects.com/)
[![Gemini AI](https://img.shields.io/badge/Google%20Gemini-4285F4?style=for-the-badge&logo=google&logoColor=white)](https://deepmind.google/technologies/gemini/)
[![ISRO Bhuvan](https://img.shields.io/badge/ISRO%20Bhuvan-FF6600?style=for-the-badge&logo=isro&logoColor=white)](https://bhuvan.nrsc.gov.in/)
[![NASA Earth](https://img.shields.io/badge/NASA%20Earth-0B3D91?style=for-the-badge&logo=nasa&logoColor=white)](https://api.nasa.gov/)

**AI Crop-AI** is a comprehensive agricultural intelligence platform designed to empower farmers with data-driven insights. Leveraging state-of-the-art AI and satellite data, it provides real-time recommendations for crop selection, pest detection, and soil health management.

---

## 🚀 Core Features

### 🤖 Multilingual AI Chatbot
A specialized agricultural assistant powered by **Google Gemini 1.5 Flash**. It supports multiple languages (English, Hindi, Punjabi) to help farmers with immediate advice on fertilizers, irrigation, and crop protection.

### 📍 Soil Report Analysis
Integrated with **ISRO BHUVAN** satellite data to provide hyper-local soil nutrient analysis (N-P-K levels, pH, Organic Carbon) for specific geographical coordinates.

### ⛅ Weather Insight
Real-time meteorological monitoring using **OpenWeatherMap** and **NASA Earth** APIs. Provides 5-day precipitation forecasts and calculates the agricultural impact on current field conditions.

### 🔍 Pest & Disease Detection
Computer vision-powered analysis (via **Plant.id**) to identify crop diseases from uploaded photos and suggest biological or chemical treatments.

---

## 🛠️ Tech Stack & Integration

### Backend (Python/Flask)
The core logic resides in a robust Flask environment serving both RESTful APIs and dynamic templates.

```python
@app.route('/api/chat', methods=['POST'])
def api_chat():
    # Multi-lingual AI Assistant Logic
    requested_lang = data.get('language', 'en-US')
    model = genai.GenerativeModel('gemini-1.5-flash')
    # ... system prompt handles agricultural constraints ...
    return jsonify({'response': response.text})
```

### Satellite Data Pipelines
Direct integration with global and national spatial data centers.

```javascript
// ISRO BHUVAN Integration for Soil Data
const wmsUrl = `${BHUVAN_BASE_URL}?` +
    `SERVICE=WMS&REQUEST=GetFeatureInfo&` +
    `LAYERS=soil&BBOX=${lon-0.01},${lat-0.01},${lon+0.01},${lat+0.01}`;
```

---

## ⚙️ Installation & Setup

1. **Clone the repository**:
   ```bash
   git clone https://github.com/Aryanraj2400/ai-crop-recommend.git
   cd crop-ai
   ```

2. **Configure Environment Variables**:
   Create a `.env` file in the root directory:
   ```env
   GEMINI_API_KEY=your_gemini_key
   OPENWEATHER_API_KEY=your_weather_key
   NASA_API_KEY=your_nasa_key
   PLANT_ID_API_KEY=your_plantid_key
   SUPABASE_URL=your_supabase_url
   SUPABASE_ANON_KEY=your_supabase_key
   ```

3. **Install Dependencies**:
   ```bash
   python3 -m venv .venv
   source .venv/bin/activate
   pip install -r requirements.txt
   ```

4. **Run the Application**:
   ```bash
   bash run.sh
   ```

---

## 📄 License
This project is for educational and agricultural research purposes. Designed with ❤️ for the farming community.
