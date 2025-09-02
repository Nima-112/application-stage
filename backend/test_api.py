import requests
import json

url = 'http://127.0.0.1:8000/api/v1/users/'
headers = {'Content-Type': 'application/json'}
data = {
    'email': 'test@example.com',
    'name': 'Test User',
    'role': 'CANDIDATE',
    'password': 'password123'
}

try:
    response = requests.post(url, headers=headers, json=data)
    print(f'Status Code: {response.status_code}')
    print(f'Response Headers: {response.headers}')
    print(f'Response Body: {response.text}')
    
    if response.status_code >= 400:
        print('\nError details:')
        try:
            error_data = response.json()
            print(json.dumps(error_data, indent=2))
        except:
            print(f'Could not parse error as JSON: {response.text}')
            
except Exception as e:
    print(f'Exception occurred: {e}')