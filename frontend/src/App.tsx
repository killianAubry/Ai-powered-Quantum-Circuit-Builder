import { useState } from 'react'
import { Send, Play, Plus, X } from 'lucide-react'
import './App.css'

interface Gate {
  type: string
  target: number
  control?: number
  angle?: number
}

interface CircuitSpec {
  number_of_qubits: number
  gates: Gate[]
  measurement: {
    measure_all: boolean
  }
}

const AVAILABLE_GATES = ['h', 'x', 'y', 'z', 'cx', 'cz']

function App() {
  const [numQubits, setNumQubits] = useState(3)
  const [gates, setGates] = useState<Gate[]>([])
  const [chatInput, setChatInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [results, setResults] = useState<any>(null)
  const [selectedQubit, setSelectedQubit] = useState<number | null>(null)
  const [showGateMenu, setShowGateMenu] = useState(false)
  const [menuPosition, setMenuPosition] = useState({ x: 0, y: 0 })
  const [aiMessage, setAiMessage] = useState<string>('')

  const handleQubitClick = (qubitIndex: number, event: React.MouseEvent) => {
    setSelectedQubit(qubitIndex)
    setShowGateMenu(true)
    setMenuPosition({ x: event.clientX, y: event.clientY })
  }

  const addGate = (gateType: string) => {
    if (selectedQubit === null) return

    const newGate: Gate = {
      type: gateType,
      target: selectedQubit,
      ...(gateType === 'cx' || gateType === 'cz' ? { control: selectedQubit === 0 ? 1 : 0 } : {})
    }

    setGates([...gates, newGate])
    setShowGateMenu(false)
    setSelectedQubit(null)
  }

  const removeGate = (index: number) => {
    setGates(gates.filter((_, i) => i !== index))
  }

  const handleAIGenerate = async () => {
    if (!chatInput.trim()) return
    
    setIsLoading(true)
    setAiMessage('')
    
    try {
      const response = await fetch('http://localhost:8000/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_goal: chatInput })
      })
      
      const data = await response.json()
      
      try {
        // Try to parse JSON from the response
        let circuit;
        const rawResponse = data.raw_response;
        
        // Remove markdown code blocks if present
        const jsonMatch = rawResponse.match(/```json\s*([\s\S]*?)\s*```/) || 
                         rawResponse.match(/```\s*([\s\S]*?)\s*```/);
        
        if (jsonMatch) {
          circuit = JSON.parse(jsonMatch[1]);
        } else {
          circuit = JSON.parse(rawResponse);
        }
        
        // Update circuit builder with AI-generated circuit
        setNumQubits(circuit.number_of_qubits)
        setGates(circuit.gates)
        setAiMessage(`✓ Generated circuit with ${circuit.gates.length} gates on ${circuit.number_of_qubits} qubits`)
        setResults(null) // Clear previous results
      } catch (e) {
        setAiMessage(`⚠ AI response received but couldn't parse circuit. Response: ${data.raw_response}`)
      }
    } catch (error) {
      setAiMessage(`✗ Error: ${error}`)
    } finally {
      setIsLoading(false)
      setChatInput('')
    }
  }

  const runCircuit = async () => {
    const spec: CircuitSpec = {
      number_of_qubits: numQubits,
      gates,
      measurement: { measure_all: true }
    }

    try {
      const response = await fetch('http://localhost:8000/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(spec)
      })
      
      const data = await response.json()
      setResults(data)
    } catch (error) {
      alert(`Error: ${error}`)
    }
  }

  const renderCircuit = () => {
    return (
      <div className="relative min-h-[400px]">
        <div className="space-y-20">
          {Array.from({ length: numQubits }).map((_, qubitIndex) => (
            <div key={qubitIndex} className="relative flex items-center group">
              {/* Qubit label */}
              <div className="w-20 text-right pr-6 text-sm text-[#b8c6db]/60 font-mono">
                q[{qubitIndex}]
              </div>
              
              {/* Horizontal line - clickable */}
              <div 
                className="flex-1 h-1 bg-[#b8c6db]/20 relative cursor-pointer hover:bg-[#b8c6db]/30 transition rounded-full"
                onClick={(e) => handleQubitClick(qubitIndex, e)}
              >
                {/* Gates on this qubit */}
                {gates.map((gate, gateIndex) => {
                  if (gate.target === qubitIndex || gate.control === qubitIndex) {
                    const position = (gateIndex + 1) * (100 / (gates.length + 2))
                    const isControl = gate.control === qubitIndex
                    const isTarget = gate.target === qubitIndex
                    
                    return (
                      <div
                        key={gateIndex}
                        className="absolute transform -translate-x-1/2 -translate-y-1/2 group/gate"
                        style={{ left: `${position}%` }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        {isControl && (
                          <div className="w-4 h-4 bg-[#b8c6db] rounded-full border-2 border-[#0f172a]"></div>
                        )}
                        {isTarget && gate.control === undefined && (
                          <div className="relative">
                            <div className="w-12 h-12 bg-[#b8c6db]/10 backdrop-blur-md border border-[#b8c6db]/30 rounded flex items-center justify-center text-xs font-mono text-[#b8c6db]">
                              {gate.type.toUpperCase()}
                            </div>
                            <button
                              onClick={() => removeGate(gateIndex)}
                              className="absolute -top-2 -right-2 w-5 h-5 bg-red-500/80 rounded-full opacity-0 group-hover/gate:opacity-100 transition flex items-center justify-center"
                            >
                              <X size={12} />
                            </button>
                          </div>
                        )}
                        {isTarget && gate.control !== undefined && (
                          <div className="relative">
                            <div className="w-12 h-12 bg-[#b8c6db]/10 backdrop-blur-md rounded-full border-2 border-[#b8c6db]/30 flex items-center justify-center text-sm text-[#b8c6db] translate-x-5%">
                              ⊕
                            </div>
                            <button
                              onClick={() => removeGate(gateIndex)}
                              className="absolute -top-2 -right-2 w-5 h-5 bg-red-500/80 rounded-full opacity-0 group-hover/gate:opacity-100 transition flex items-center justify-center"
                            >
                              <X size={12} />
                            </button>
                          </div>
                        )}
                      </div>
                    )
                  }
                  return null
                })}
                
                {/* Vertical connectors for controlled gates */}
                {gates.map((gate, gateIndex) => {
                  if (gate.control !== undefined) {
                    const position = (gateIndex + 1) * (100 / (gates.length + 2))
                    const minQubit = Math.min(gate.control, gate.target)
                    const maxQubit = Math.max(gate.control, gate.target)
                    
                    if (qubitIndex === minQubit) {
                      const height = (maxQubit - minQubit) * 80
                      return (
                        <div
                          key={`connector-${gateIndex}`}
                          className="absolute w-1 bg-[#b8c6db]/40 rounded-full"
                          style={{ 
                            left: `${position}%`,
                            height: `${height}px`,
                            top: '0'
                          }}
                        ></div>
                      )
                    }
                  }
                  return null
                })}

                {/* Add gate indicator */}
                <div className="absolute right-0 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition">
                  <Plus size={16} className="text-[#b8c6db]/50" />
                </div>
              </div>
              
              {/* Bloch sphere */}
              <div className="ml-12 w-28 h-28 border-2 border-[#b8c6db]/20 rounded-full relative flex items-center justify-center bg-[#b8c6db]/5 backdrop-blur-sm">
                <div className="w-2 h-2 bg-[#b8c6db]/60 rounded-full animate-pulse"></div>
                <div className="absolute inset-0 border-2 border-[#b8c6db]/10 rounded-full animate-spin" style={{ animationDuration: '3s' }}></div>
                <div className="absolute bottom-2 text-[10px] text-[#b8c6db]/40 font-mono">|0⟩</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="h-screen bg-[#0f172a] text-[#b8c6db] overflow-hidden flex flex-col">
      {/* Header */}
      <header className="border-b border-[#b8c6db]/10 bg-[#b8c6db]/5 backdrop-blur-md">
        <div className="px-8 py-4 flex items-center justify-between">
          <h1 className="text-lg font-light tracking-widest text-[#b8c6db]/80 uppercase">
            Quantum Simulator
          </h1>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <label className="text-xs text-[#b8c6db]/60">Qubits:</label>
              <input
                type="number"
                min="1"
                max="8"
                value={numQubits}
                onChange={(e) => setNumQubits(parseInt(e.target.value))}
                className="w-16 bg-[#b8c6db]/5 border border-[#b8c6db]/20 rounded px-3 py-1 text-sm focus:outline-none focus:border-[#b8c6db]/40 backdrop-blur-md"
              />
            </div>
            <button
              onClick={runCircuit}
              disabled={gates.length === 0}
              className="flex items-center gap-2 bg-[#b8c6db]/10 hover:bg-[#b8c6db]/20 disabled:opacity-30 disabled:cursor-not-allowed border border-[#b8c6db]/20 px-4 py-2 rounded backdrop-blur-md transition text-sm"
            >
              <Play size={14} />
              Run
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 overflow-auto p-8 space-y-6">
        {/* Circuit Diagram */}
        <div className="bg-[#b8c6db]/5 backdrop-blur-md border border-[#b8c6db]/10 rounded-xl p-8">
          <div className="mb-8">
            <h2 className="text-xs font-light text-[#b8c6db]/60 tracking-wider uppercase mb-2">
              Circuit Diagram
            </h2>
            <p className="text-xs text-[#b8c6db]/40">Click on qubit lines to add gates</p>
          </div>
          
          {renderCircuit()}
        </div>

        {/* Results */}
        {results && (
          <div className="bg-[#b8c6db]/5 backdrop-blur-md border border-[#b8c6db]/10 rounded-xl p-8">
            <h2 className="text-xs font-light text-[#b8c6db]/60 tracking-wider uppercase mb-4">
              Results
            </h2>
            <div className="font-mono text-xs text-[#b8c6db]/70 whitespace-pre overflow-x-auto mb-4">
              {results.diagram}
            </div>
            <div className="flex flex-wrap gap-2">
              {Object.entries(results.counts).map(([state, count]) => (
                <div key={state} className="bg-[#b8c6db]/10 border border-[#b8c6db]/20 rounded px-3 py-2 backdrop-blur-md">
                  <span className="text-[#b8c6db]/80 font-mono text-xs">{state}</span>
                  <span className="text-[#b8c6db]/50 ml-2 text-xs">{count as number}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* AI Chat */}
        <div className="bg-[#b8c6db]/5 backdrop-blur-md border border-[#b8c6db]/10 rounded-xl p-8">
          <h2 className="text-xs font-light text-[#b8c6db]/60 tracking-wider uppercase mb-4">
            AI Assistant
          </h2>
          
          {aiMessage && (
            <div className={`mb-4 p-3 rounded-lg text-xs ${
              aiMessage.startsWith('✓') 
                ? 'bg-green-500/10 border border-green-500/20 text-green-400' 
                : aiMessage.startsWith('⚠')
                ? 'bg-yellow-500/10 border border-yellow-500/20 text-yellow-400'
                : 'bg-red-500/10 border border-red-500/20 text-red-400'
            }`}>
              {aiMessage}
            </div>
          )}
          
          <div className="flex gap-3">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && !isLoading && handleAIGenerate()}
              placeholder="Describe the quantum circuit you want to build..."
              className="flex-1 bg-[#b8c6db]/5 border border-[#b8c6db]/20 rounded px-4 py-3 focus:outline-none focus:border-[#b8c6db]/40 transition placeholder-[#b8c6db]/30 text-sm backdrop-blur-md"
              disabled={isLoading}
            />
            <button
              onClick={handleAIGenerate}
              disabled={isLoading || !chatInput.trim()}
              className="bg-[#b8c6db]/10 hover:bg-[#b8c6db]/20 disabled:opacity-30 disabled:cursor-not-allowed border border-[#b8c6db]/20 px-6 rounded transition flex items-center gap-2 text-sm backdrop-blur-md"
            >
              {isLoading ? (
                <span className="animate-pulse">...</span>
              ) : (
                <>
                  <Send size={14} />
                  Generate
                </>
              )}
            </button>
          </div>
          
          <div className="mt-4 text-xs text-[#b8c6db]/40">
            <p>Try: "Create a Bell state" or "Make a 3-qubit GHZ state"</p>
          </div>
        </div>
      </div>

      {/* Gate Selection Menu */}
      {showGateMenu && (
        <>
          <div 
            className="fixed inset-0 z-40" 
            onClick={() => setShowGateMenu(false)}
          ></div>
          <div
            className="fixed z-50 bg-[#b8c6db]/10 backdrop-blur-xl border border-[#b8c6db]/20 rounded-lg p-2 shadow-2xl"
            style={{ left: menuPosition.x, top: menuPosition.y }}
          >
            <div className="text-xs text-[#b8c6db]/60 mb-2 px-2">Select Gate</div>
            <div className="grid grid-cols-3 gap-1">
              {AVAILABLE_GATES.map((gate) => (
                <button
                  key={gate}
                  onClick={() => addGate(gate)}
                  className="px-3 py-2 bg-[#b8c6db]/10 hover:bg-[#b8c6db]/20 border border-[#b8c6db]/20 rounded transition font-mono text-xs"
                >
                  {gate.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default App