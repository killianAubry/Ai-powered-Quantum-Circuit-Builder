import requests
import os
from dotenv import load_dotenv
from pathlib import Path

env_path = Path(__file__).resolve().parent / ".env"
load_dotenv(dotenv_path=env_path)

OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY")

SYSTEM_PROMPT = """
You are a quantum circuit generator specialized in Qiskit.

Return ONLY valid JSON:
{
  "number_of_qubits": integer,
  "gates": [
    {
      "type": "h | x | y | z | rx | ry | rz | cx | cz",
      "target": integer,
      "control": integer (optional),
      "angle": float (required for rx, ry, rz)
    }
  ],
  "measurement": {
    "measure_all": boolean
  }
}
No explanations. JSON only.
"""

def query_llm(user_goal):
    response = requests.post(
        "https://openrouter.ai/api/v1/chat/completions",
        headers={
            "Authorization": f"Bearer {OPENROUTER_API_KEY}",
            "Content-Type": "application/json",
        },
        json={
            "model": "mistralai/mistral-7b-instruct",
            "messages": [
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": user_goal}
            ],
            "temperature": 0.2,
        }
    )

    print("STATUS:", response.status_code)
    print("RAW TEXT:", response.text)

    data = response.json()

    return data["choices"][0]["message"]["content"]
