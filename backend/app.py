import requests
from flask import Flask, request, jsonify
from datetime import datetime
import base64
from requests.auth import HTTPBasicAuth

app = Flask(__name__)

# Safaricom Credentials
consumer_key = "YOUR_CONSUMER_KEY"
consumer_secret = "YOUR_CONSUMER_SECRET"
shortcode = "174379"  # Sandbox shortcode
passkey = "YOUR_PASSKEY"

# Generate Access Token
def get_access_token():
    url = "https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials"
    response = requests.get(url, auth=HTTPBasicAuth(consumer_key, consumer_secret))
    return response.json()['access_token']

# STK Push Request
@app.route('/api/donations/mpesa', methods=['POST'])
def stk_push():
    data = request.json
    phone = data.get('phone')
    amount = data.get('amount')
    name = data.get('name')
    message = data.get('message')

    access_token = get_access_token()
    timestamp = datetime.now().strftime('%Y%m%d%H%M%S')

    payload = {
        "BusinessShortCode": shortcode,
        "Password": base64.b64encode((shortcode + passkey + timestamp).encode()).decode(),
        "Timestamp": timestamp,
        "TransactionType": "CustomerPayBillOnline",
        "Amount": amount,
        "PartyA": phone,
        "PartyB": shortcode,
        "PhoneNumber": phone,
        "CallBackURL": "https://yourdomain.com/api/mpesa/callback",
        "AccountReference": name,
        "TransactionDesc": message or "Donation"
    }

    response = requests.post(
        "https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest",
        json=payload,
        headers={"Authorization": f"Bearer {access_token}"}
    )

    return jsonify(response.json())

# Callback endpoint
@app.route('/api/mpesa/callback', methods=['POST'])
def mpesa_callback():
    callback_data = request.json
    print("Received M-Pesa Callback:", callback_data)
    # TODO: Extract amount, name, phone, reference & save to DB
    return jsonify({"ResultCode": 0, "ResultDesc": "Accepted"})

if __name__ == '__main__':
    app.run(debug=True)
