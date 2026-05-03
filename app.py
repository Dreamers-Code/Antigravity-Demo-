import os
import bleach
from flask import Flask, render_template, request, jsonify, make_response
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
import google.generativeai as genai
from dotenv import load_dotenv

# Optional GCP integrations
try:
    from google.cloud import secretmanager
    from google.cloud import translate_v2 as translate
    import firebase_admin
    from firebase_admin import credentials, firestore
    GCP_AVAILABLE = True
except ImportError:
    GCP_AVAILABLE = False

load_dotenv()

app = Flask(__name__)
app.secret_key = os.environ.get('FLASK_SECRET_KEY', 'dev_fallback_secret')

# Configure HTTPS-safe cookies if in production
if os.environ.get('FLASK_ENV') == 'production':
    app.config.update(
        SESSION_COOKIE_SECURE=True,
        SESSION_COOKIE_HTTPONLY=True,
        SESSION_COOKIE_SAMESITE='Lax',
    )

# Rate limiter setup
limiter = Limiter(
    get_remote_address,
    app=app,
    default_limits=["200 per day", "50 per hour"],
    storage_uri="memory://"
)

def get_secret(secret_id, fallback_env_var):
    if GCP_AVAILABLE and os.environ.get('GCP_PROJECT_ID'):
        try:
            client = secretmanager.SecretManagerServiceClient()
            project_id = os.environ.get('GCP_PROJECT_ID')
            name = f"projects/{project_id}/secrets/{secret_id}/versions/latest"
            response = client.access_secret_version(request={"name": name})
            return response.payload.data.decode("UTF-8")
        except Exception as e:
            print(f"Warning: Failed to fetch secret {secret_id} from GCP: {e}")
            return os.environ.get(fallback_env_var)
    return os.environ.get(fallback_env_var)

# Initialize Gemini
gemini_api_key = get_secret("gemini-api-key", "GEMINI_API_KEY")
if gemini_api_key:
    genai.configure(api_key=gemini_api_key)

# Initialize Firebase
db = None
if GCP_AVAILABLE and not firebase_admin._apps:
    try:
        firebase_admin.initialize_app()
        db = firestore.client()
    except Exception as e:
        print(f"Warning: Failed to initialize Firebase: {e}")

@app.after_request
def add_security_headers(response):
    response.headers['Cache-Control'] = 'public, max-age=3600' if 'static' in request.path else 'no-store'
    return response

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/chat', methods=['POST'])
@limiter.limit("10 per minute")
def chat():
    if not request.is_json:
        return jsonify({"error": "Invalid JSON"}), 400
    
    user_input = request.json.get('message', '')
    
    # Input sanitization
    sanitized_input = bleach.clean(user_input)
    if not sanitized_input:
        return jsonify({"error": "Empty or invalid message"}), 400
        
    try:
        model = genai.GenerativeModel('gemini-flash-latest')
        # Prompt engineering to keep it educational
        prompt = f"You are an educational election assistant. Explain the following in simple terms, related to elections: {sanitized_input}"
        response = model.generate_content(prompt)
        return jsonify({"response": response.text})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/quiz', methods=['GET'])
def quiz():
    # Return sample quiz data
    quiz_data = {
        "questions": [
            {
                "phase": "Announcement",
                "question": "Who announces the election dates in India?",
                "options": ["The President", "Election Commission of India", "Prime Minister", "Chief Justice"],
                "answer": 1
            },
            {
                "phase": "Voting Day",
                "question": "What does EVM stand for?",
                "options": ["Election Voting Machine", "Electronic Voting Machine", "Electrical Voting Mechanism", "Electronic Voter Module"],
                "answer": 1
            }
        ]
    }
    return jsonify(quiz_data)

@app.route('/api/leaderboard', methods=['GET', 'POST'])
def leaderboard():
    if request.method == 'POST':
        if not db:
            return jsonify({"status": "simulated", "message": "Score saved (Firebase not configured)"}), 200
        
        data = request.json
        score = data.get('score', 0)
        try:
            db.collection('leaderboard').add({
                'score': score,
                'timestamp': firestore.SERVER_TIMESTAMP
            })
            return jsonify({"status": "success"})
        except Exception as e:
            return jsonify({"error": str(e)}), 500
    else:
        if not db:
            return jsonify({"scores": []})
        try:
            scores_ref = db.collection('leaderboard').order_by('score', direction=firestore.Query.DESCENDING).limit(10)
            results = [{"score": doc.to_dict().get('score')} for doc in scores_ref.stream()]
            return jsonify({"scores": results})
        except Exception as e:
            return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=int(os.environ.get('PORT', 8080)))
