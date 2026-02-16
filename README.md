# AI-Powered Quantum Circuit Builder

A modern, minimalistic quantum circuit simulator powered by AI and Qiskit. Build quantum circuits visually or describe them in natural language and let AI generate them for you.

## Features

- 🎨 **Visual Circuit Builder** - Click on qubit lines to add gates interactively
- 🤖 **AI-Powered Generation** - Describe circuits in natural language and let AI build them
- ⚛️ **Qiskit Integration** - Runs real quantum simulations using Qiskit Aer
- 🎯 **Real-time Results** - See circuit diagrams and measurement outcomes instantly
- 🌐 **Modern UI** - Clean, glass-morphism design with full-screen layout

## Tech Stack

### Frontend
- React + TypeScript
- Tailwind CSS
- Vite
- Lucide Icons

### Backend
- FastAPI (Python)
- Qiskit + Qiskit Aer
- OpenRouter API (for AI generation)

## Prerequisites

- Python 3.10+
- Node.js 16+
- npm or yarn

## Installation

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install Python dependencies:
```bash
pip install -r requirements.txt
```

3. Create a `.env` file in the backend directory:
```env
OPENROUTER_API_KEY=your_api_key_here
```

4. Start the backend server:
```bash
uvicorn main:app --reload
```

The backend will run on `http://localhost:8000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:5173`

## Usage

### Manual Circuit Building

1. Click on any qubit line in the circuit diagram
2. Select a gate from the popup menu (H, X, Y, Z, CX, CZ)
3. Gates will appear on the circuit
4. Hover over gates to see the remove button
5. Click "Run" to execute the circuit and see results

### AI-Powered Circuit Generation

1. Type a natural language description in the AI Assistant box
   - Example: "Create a Bell state"
   - Example: "Make a 3-qubit GHZ state"
2. Click "Generate" or press Enter
3. The AI will automatically build the circuit for you
4. Click "Run" to execute and see the results

## Supported Gates

- **Single-qubit gates**: H (Hadamard), X, Y, Z
- **Two-qubit gates**: CX (CNOT), CZ (Controlled-Z)

## Project Structure

```
QAI/
├── backend/
│   ├── agent.py          # AI agent for circuit generation
│   ├── main.py           # FastAPI server
│   ├── qiskit_engine.py  # Quantum circuit execution
│   └── requirements.txt  # Python dependencies
├── frontend/
│   ├── src/
│   │   ├── App.tsx       # Main React component
│   │   ├── main.tsx      # React entry point
│   │   └── index.css     # Global styles
│   ├── package.json      # Node dependencies
│   └── vite.config.ts    # Vite configuration
└── README.md
```

## API Endpoints

### POST `/generate`
Generate a quantum circuit from natural language description.

**Request:**
```json
{
  "user_goal": "Create a Bell state"
}
```

**Response:**
```json
{
  "raw_response": "{\"number_of_qubits\": 2, \"gates\": [...]}"
}
```

### POST `/run`
Execute a quantum circuit and return results.

**Request:**
```json
{
  "number_of_qubits": 2,
  "gates": [
    {"type": "h", "target": 0},
    {"type": "cx", "control": 0, "target": 1}
  ],
  "measurement": {"measure_all": true}
}
```

**Response:**
```json
{
  "diagram": "circuit diagram as text",
  "counts": {"00": 512, "11": 512}
}
```

## License

MIT

## Contributing

Pull requests are welcome! Feel free to contribute new features, gates, or improvements.

## Acknowledgments

- Built with [Qiskit](https://qiskit.org/)
- AI powered by [OpenRouter](https://openrouter.ai/)
- UI inspired by modern quantum computing platforms
