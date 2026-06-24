import os
from flask import Flask, render_template, request, jsonify
from dotenv import load_dotenv
from analyzer import analyze_job_posting

load_dotenv()

app = Flask(__name__)


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/analyze", methods=["POST"])
def analyze():
    data = request.get_json()
    job_text = data.get("job_text", "").strip()

    if not job_text:
        return jsonify({"error": "No job posting text provided."}), 400

    if len(job_text) < 30:
        return jsonify({"error": "Job posting is too short to analyze."}), 400

    try:
        result = analyze_job_posting(job_text)
        return jsonify(result)
    except Exception as e:
        return jsonify({"error": f"Analysis failed: {str(e)}"}), 500


if __name__ == "__main__":
    if not os.getenv("GROQ_API_KEY"):
        print("WARNING: GROQ_API_KEY not set. Copy .env.example to .env and add your key.")
    app.run(debug=True, port=5000)
