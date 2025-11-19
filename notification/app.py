import os
from flask import Flask, request, jsonify
from dotenv import load_dotenv
import requests
import smtplib, ssl
from email.message import EmailMessage
import re

load_dotenv()
app = Flask(__name__)

# --- Config ---
GMAIL_SENDER_EMAIL = os.getenv('GMAIL_SENDER_EMAIL')
GMAIL_APP_PASSWORD = os.getenv('GMAIL_APP_PASSWORD')
WASMS_GATEWAY_URL = os.getenv('WASMS_GATEWAY_URL')  # e.g. http://192.168.1.5:8080/send

# --- Helpers ---
def is_email(contact):
    return re.match(r"[^@]+@[^@]+\.[^@]+", contact)

def mask_contact(contact):
    if is_email(contact):
        return contact.replaceAll("(?<=.{3}).(?=.*@)", "*")
    return contact[:2] + "*" * 6 + contact[-2:]

def generate_token():
    from random import randint
    return str(randint(100000, 999999))

# --- Routes ---
@app.route('/send-token', methods=['POST'])
def send_token():
    data = request.get_json()
    contact = data.get('contact')
    if not contact:
        return jsonify({"error": "Missing contact"}), 400

    token = generate_token()
    masked = mask_contact(contact)
    message = f"Your Fitzy App reset token is: {token}"

    try:
        if is_email(contact):
            # Send email
            em = EmailMessage()
            em['From'] = GMAIL_SENDER_EMAIL
            em['To'] = contact
            em['Subject'] = "Fitzy App Password Reset"
            em.set_content(message)

            context = ssl.create_default_context()
            with smtplib.SMTP_SSL('smtp.gmail.com', 465, context=context) as smtp:
                smtp.login(GMAIL_SENDER_EMAIL, GMAIL_APP_PASSWORD)
                smtp.send_message(em)
            print(f"Email sent to {contact}")
        else:
            # Send SMS via WaSMS
            sms_payload = {
                "number": contact,
                "message": message
            }
            sms_response = requests.post(WASMS_GATEWAY_URL, json=sms_payload)
            sms_response.raise_for_status()
            print(f"SMS sent to {contact}")

        # Store token in memory (for demo only)
        app.config[f"TOKEN_{contact}"] = token
        return jsonify({"maskedContact": masked}), 200

    except Exception as e:
        print(f"Error sending token: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/verify-token', methods=['POST'])
def verify_token():
    data = request.get_json()
    contact = data.get('contact')
    token = data.get('token')

    stored = app.config.get(f"TOKEN_{contact}")
    if stored and stored == token:
        return jsonify({"status": "valid"}), 200
    return jsonify({"status": "invalid"}), 400

@app.route('/reset-password', methods=['POST'])
def reset_password():
    data = request.get_json()
    contact = data.get('contact')
    token = data.get('token')
    new_password = data.get('newPassword')

    stored = app.config.get(f"TOKEN_{contact}")
    if not stored or stored != token:
        return jsonify({"error": "Invalid or expired token"}), 400

    # Simulate password reset
    print(f"Password for {contact} reset to: {new_password}")
    app.config.pop(f"TOKEN_{contact}", None)
    return jsonify({"message": "Password reset successful"}), 200

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5001, debug=True)