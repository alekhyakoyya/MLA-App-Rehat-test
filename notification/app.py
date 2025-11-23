import os
import smtplib, ssl
from email.message import EmailMessage
from flask import Flask, request, jsonify
from dotenv import load_dotenv
import re

load_dotenv()
app = Flask(__name__)

# --- Config ---
GMAIL_SENDER_EMAIL = os.getenv('GMAIL_SENDER_EMAIL')
GMAIL_APP_PASSWORD = os.getenv('GMAIL_APP_PASSWORD')
WASMS_GATEWAY_URL = os.getenv('WASMS_GATEWAY_URL')

# --- Helper function ---
def is_email(contact):
    return re.match(r"[^@]+@[^@]+\.[^@]+", contact)

def mask_contact(contact):
    if is_email(contact):
        return re.sub(r"(?<=.{3}).(?=.*@)", "*", contact)
    return contact[:2] + "*" * 6 + contact[-2:]

def generate_token():
    from random import randint
    return str(randint(100000, 999999))

# --- Routes ---
@app.route('/send-email', methods=['POST'])
def send_email():
    data = request.get_json()
    to_email = data.get('to_email')
    subject = data.get('subject')
    message = data.get('message')

    if not all([to_email, subject, message]):
        return jsonify({"error": "Missing to_email, subject, or message"}), 400

    try:
        if is_email(to_email):
            em = EmailMessage()
            em['From'] = GMAIL_SENDER_EMAIL
            em['To'] = to_email
            em['Subject'] = subject
            em.set_content(message)

            context = ssl.create_default_context()
            with smtplib.SMTP_SSL('smtp.gmail.com', 465, context=context) as smtp:
                smtp.login(GMAIL_SENDER_EMAIL, GMAIL_APP_PASSWORD)
                smtp.send_message(em)
            print(f"Email sent to {to_email}")
            return jsonify({"message": "Email sent successfully"}), 200
        else:
            return jsonify({"error": "Invalid email format"}), 400

    except Exception as e:
        print(f"Error sending token: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/send-sms', methods=['POST'])
def send_sms():
    data = request.get_json()
    to_number = data.get('to_number')
    message = data.get('message')

    if not all([to_number, message]):
        return jsonify({"error": "Missing to_number or message"}), 400

    if not WASMS_GATEWAY_URL:
        print("SMS sending failed: WASMS_GATEWAY_URL is not configured.")
        return jsonify({"error": "SMS service is not configured"}), 503

    try:
        sms_payload = {
            "number": to_number,
            "message": message
        }
        sms_response = requests.post(WASMS_GATEWAY_URL, json=sms_payload)
        sms_response.raise_for_status()  # Raises an exception for 4xx/5xx responses
        print(f"SMS sent to {to_number}")
        return jsonify({"message": "SMS sent successfully"}), 200
    except Exception as e:
        print(f"Error sending SMS: {e}")
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5001, debug=True)