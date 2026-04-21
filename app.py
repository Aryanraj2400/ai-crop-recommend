from flask import Flask, render_template, request, jsonify
import os
import base64
from dotenv import load_dotenv

load_dotenv()

import requests
import google.generativeai as genai

app = Flask(__name__, template_folder='templates')

@app.route('/')
def homepage():
    return render_template('homepage.html')

@app.route('/homepage.html')
def homepage_redirect():
    return render_template('homepage.html')

@app.route('/login.html')
def login():
    return render_template('login.html')

@app.route('/services.html')
def services():
    return render_template('services.html')

@app.route('/weather-insight.html')
def weather_insight():
    return render_template('weather-insight.html')

@app.route('/soil-report.html')
def soil_report():
    return render_template('soil-report.html')

@app.route('/about-us.html')
def about_us():
    return render_template('about-us.html')

@app.route('/profile.html')
def profile():
    return render_template('profile.html')

@app.route('/pest-disease.html')
def pest_disease():
    return render_template('pest-disease.html')


@app.route('/api/pest-disease-detect', methods=['POST'])
def api_pest_disease_detect():
    """
    Proxy endpoint that sends the uploaded image to the plant.id (plant.health) API
    to detect possible pests and diseases on the crop.

    Configure your API key in an environment variable:
        PLANT_ID_API_KEY=<your_key_here>
    """
    if 'image' not in request.files:
        return jsonify({'error': 'No image file uploaded.'}), 400

    image = request.files['image']
    if image.filename == '':
        return jsonify({'error': 'No image file selected.'}), 400

    api_key = os.getenv('PLANT_ID_API_KEY') or os.getenv('PLANTID_API_KEY')
    if not api_key:
        return jsonify({'error': 'Plant disease API key is not configured on the server.'}), 500

    try:
        img_bytes = image.read()
        img_b64 = base64.b64encode(img_bytes).decode('ascii')

        # Minimal payload for health assessment – using plant.id v3 health_assessment endpoint.
        payload = {
            'images': [img_b64],
            'health': 'only',
            'similar_images': False,
        }

        response = requests.post(
            'https://api.plant.id/v3/health_assessment',
            headers={'Api-Key': api_key},
            json=payload,
            timeout=20,
        )

        if response.status_code != 200:
            return jsonify({
                'error': 'External plant disease API returned an error.',
                'status_code': response.status_code,
            }), 502

        data = response.json()
        result = data.get('result') or {}
        is_healthy_info = result.get('is_healthy') or {}
        is_healthy = bool(is_healthy_info.get('binary'))

        disease_block = result.get('disease') or {}
        raw_suggestions = disease_block.get('suggestions') or []

        top_suggestions = []
        for s in raw_suggestions[:3]:
            details = s.get('details') or {}
            treatment = details.get('treatment') or {}

            treatment_parts = []
            for key in ['biological', 'chemical', 'prevention']:
                vals = treatment.get(key)
                if vals:
                    # Join list of strings into a readable sentence.
                    treatment_parts.append(
                        f"{key.capitalize()}: " + '; '.join(vals)
                    )

            top_suggestions.append({
                'name': details.get('local_name') or s.get('name'),
                'probability': s.get('probability', 0.0),
                'description': details.get('description', ''),
                'common_names': details.get('common_names') or [],
                'treatment_summary': ' '.join(treatment_parts),
            })

        return jsonify({
            'is_healthy': is_healthy,
            'top_suggestions': top_suggestions,
        })
    except Exception:
        # Avoid leaking internal errors to client; just return a generic message.
        return jsonify({'error': 'Failed to analyze image with the disease API.'}), 500

@app.route('/crop-recommendation.html')
def crop_recommendation():
    return render_template('crop-recommendation.html')

@app.route('/yield-prediction.html')
def yield_prediction():
    return render_template('yield-prediction.html')

@app.route('/api/config')
def api_config():
    """Serve public Supabase credentials to the frontend."""
    return jsonify({
        'supabase_url': os.getenv('SUPABASE_URL', ''),
        'supabase_anon_key': os.getenv('SUPABASE_ANON_KEY', ''),
    })

@app.route('/api/weather-config')
def weather_config():
    """Serve weather API keys from environment variables."""
    return jsonify({
        'openweather_api_key': os.getenv('OPENWEATHER_API_KEY', ''),
        'nasa_api_key': os.getenv('NASA_API_KEY', ''),
    })

@app.route('/api/chat', methods=['POST'])
def api_chat():
    """
    Endpoint for the AI Agriculture Assistant (Chatbot).
    Expects JSON: { "message": "user text", "language": "en-US" }
    """
    data = request.json
    if not data or 'message' not in data:
        return jsonify({'error': 'No message provided.'}), 400

    user_message = data['message']
    requested_lang = data.get('language', 'en-US')
    
    # We try to get the API key from environment
    gemini_api_key = os.getenv('GEMINI_API_KEY')
    if not gemini_api_key:
        return jsonify({'error': 'Gemini API key is not configured on the server.'}), 500

    try:
        genai.configure(api_key=gemini_api_key)
        # Using gemini-2.5-flash as it's the currently available fast model
        model = genai.GenerativeModel('gemini-2.5-flash')
        
        system_prompt = f"""You are an expert agricultural assistant named 'Crop AI Assistant'. 
You help farmers with crop recommendations, disease detection, weather impact on crops, fertilizers, and general farming advice.
Important rules:
1. You MUST ALWAYS respond entirely in the language corresponding to this language code: '{requested_lang}'. Even if the user asks a question in English, you must translate your agricultural answer into the requested language (e.g. Hindi or Punjabi).
2. Keep your answers concise, practical, and easy to understand for a farmer.
3. Do not provide information outside of agriculture and farming. If asked about unrelated topics, politely steer the conversation back to farming."""

        prompt = f"{system_prompt}\\n\\nUser: {user_message}\\nAssistant:"
        
        response = model.generate_content(prompt)
        
        return jsonify({
            'response': response.text
        })
    except Exception as e:
        print(f"Chatbot API error: {e}")
        return jsonify({'error': 'Failed to process chat message.'}), 500

if __name__ == '__main__':
    print("\n" + "="*50)
    print("🌱 AI Crop Recommendation Server Starting...")
    print("="*50)
    PORT = 5001
    print("\n📍 Server running at: http://localhost:" + str(PORT))
    print("📄 Available pages:")
    print("   - Homepage: http://localhost:" + str(PORT) + "/")
    print("   - Services: http://localhost:" + str(PORT) + "/services.html")
    print("   - Weather Insight: http://localhost:" + str(PORT) + "/weather-insight.html")
    print("   - Soil Report: http://localhost:" + str(PORT) + "/soil-report.html")
    print("   - About Us: http://localhost:" + str(PORT) + "/about-us.html")
    print("   - Profile: http://localhost:" + str(PORT) + "/profile.html")
    print("   - Pest & Disease: http://localhost:" + str(PORT) + "/pest-disease.html")
    print("   - Crop Recommendation: http://localhost:" + str(PORT) + "/crop-recommendation.html")
    print("   - Yield Prediction: http://localhost:" + str(PORT) + "/yield-prediction.html")
    print("   - Login: http://localhost:" + str(PORT) + "/login.html")
    print("\n⚠️  Press CTRL+C to stop the server")
    print("="*50 + "\n")
    app.run(debug=True, host='0.0.0.0', port=PORT)
