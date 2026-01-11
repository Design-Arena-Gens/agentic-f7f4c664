'use client';

import { useState, useRef, useEffect } from 'react';
import axios from 'axios';

interface Message {
  id: string;
  type: 'user' | 'agent' | 'system';
  content: string;
  agent?: string;
  timestamp: Date;
}

interface Agent {
  id: string;
  name: string;
  description: string;
  status: 'idle' | 'running' | 'error';
  icon: string;
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'system',
      content: 'Multi-Agent CLI Platform initialized. Available agents: Firebase, AWS, Node.js, Spring Boot, Replicate AI, and Orchestrator.',
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [agents, setAgents] = useState<Agent[]>([
    { id: 'firebase', name: 'Firebase', description: 'Authentication, Database, Storage', status: 'idle', icon: '🔥' },
    { id: 'aws', name: 'AWS', description: 'S3, Lambda, EC2, DynamoDB', status: 'idle', icon: '☁️' },
    { id: 'nodejs', name: 'Node.js', description: 'Server, APIs, Scripts', status: 'idle', icon: '🟢' },
    { id: 'springboot', name: 'Spring Boot', description: 'Java Backend, REST APIs', status: 'idle', icon: '🍃' },
    { id: 'replicate', name: 'Replicate AI', description: 'ML Models, AI Generation', status: 'idle', icon: '🤖' },
    { id: 'orchestrator', name: 'Orchestrator', description: 'Multi-agent coordination', status: 'idle', icon: '🎯' },
  ]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await axios.post('/api/agent', {
        message: input,
        context: messages.slice(-10),
      });

      const agentMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'agent',
        content: response.data.response,
        agent: response.data.agent,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, agentMessage]);

      if (response.data.agentStatus) {
        setAgents((prev) =>
          prev.map((agent) =>
            agent.id === response.data.agent
              ? { ...agent, status: response.data.agentStatus }
              : agent
          )
        );
      }
    } catch (error) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'system',
        content: `Error: ${error instanceof Error ? error.message : 'Unknown error occurred'}`,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleCommand = (command: string) => {
    setInput(command);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 text-green-400">
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        <header className="mb-6 border-b border-green-800 pb-4">
          <h1 className="text-3xl font-bold mb-2 text-green-300">
            {'> '} Multi-Agent CLI Platform
          </h1>
          <p className="text-sm text-gray-400">
            Unified interface for Firebase, AWS, Node.js, Spring Boot, and Replicate AI
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Agents Panel */}
          <div className="lg:col-span-1">
            <div className="bg-gray-900 border border-green-800 rounded-lg p-4">
              <h2 className="text-lg font-semibold mb-4 text-green-300">Agents</h2>
              <div className="space-y-2">
                {agents.map((agent) => (
                  <div
                    key={agent.id}
                    className="bg-gray-800 border border-gray-700 rounded p-3 hover:border-green-600 transition-colors"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{agent.icon}</span>
                        <span className="font-medium text-sm">{agent.name}</span>
                      </div>
                      <span
                        className={`text-xs px-2 py-1 rounded ${
                          agent.status === 'idle'
                            ? 'bg-gray-700 text-gray-300'
                            : agent.status === 'running'
                            ? 'bg-green-900 text-green-300'
                            : 'bg-red-900 text-red-300'
                        }`}
                      >
                        {agent.status}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400">{agent.description}</p>
                  </div>
                ))}
              </div>

              <div className="mt-6">
                <h3 className="text-sm font-semibold mb-2 text-green-300">Quick Commands</h3>
                <div className="space-y-1">
                  <button
                    onClick={() => handleCommand('deploy to firebase')}
                    className="w-full text-left text-xs bg-gray-800 hover:bg-gray-700 px-2 py-1 rounded"
                  >
                    → Deploy to Firebase
                  </button>
                  <button
                    onClick={() => handleCommand('create AWS S3 bucket')}
                    className="w-full text-left text-xs bg-gray-800 hover:bg-gray-700 px-2 py-1 rounded"
                  >
                    → Create AWS S3 Bucket
                  </button>
                  <button
                    onClick={() => handleCommand('generate Spring Boot API')}
                    className="w-full text-left text-xs bg-gray-800 hover:bg-gray-700 px-2 py-1 rounded"
                  >
                    → Generate Spring Boot API
                  </button>
                  <button
                    onClick={() => handleCommand('run AI model with Replicate')}
                    className="w-full text-left text-xs bg-gray-800 hover:bg-gray-700 px-2 py-1 rounded"
                  >
                    → Run AI Model
                  </button>
                  <button
                    onClick={() => handleCommand('help')}
                    className="w-full text-left text-xs bg-gray-800 hover:bg-gray-700 px-2 py-1 rounded"
                  >
                    → Show Help
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Terminal Panel */}
          <div className="lg:col-span-3">
            <div className="bg-gray-900 border border-green-800 rounded-lg overflow-hidden flex flex-col h-[calc(100vh-200px)]">
              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3 font-mono text-sm">
                {messages.map((message) => (
                  <div key={message.id} className="animate-fadeIn">
                    <div className="flex items-start gap-2">
                      <span className="text-gray-500 text-xs mt-1">
                        {message.timestamp.toLocaleTimeString()}
                      </span>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          {message.type === 'user' && (
                            <span className="text-blue-400 font-semibold">user@cli:</span>
                          )}
                          {message.type === 'agent' && (
                            <span className="text-green-400 font-semibold">
                              {message.agent}@agent:
                            </span>
                          )}
                          {message.type === 'system' && (
                            <span className="text-yellow-400 font-semibold">system:</span>
                          )}
                        </div>
                        <div
                          className={`pl-4 ${
                            message.type === 'user'
                              ? 'text-blue-300'
                              : message.type === 'agent'
                              ? 'text-green-300'
                              : 'text-yellow-300'
                          }`}
                        >
                          {message.content}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                {loading && (
                  <div className="flex items-center gap-2 text-gray-400">
                    <div className="animate-pulse">Processing...</div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <form onSubmit={handleSubmit} className="border-t border-green-800 p-4 bg-gray-800">
                <div className="flex items-center gap-2">
                  <span className="text-green-400 font-mono">{'>'}</span>
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Enter command or query..."
                    className="flex-1 bg-transparent border-none outline-none text-green-300 font-mono"
                    disabled={loading}
                  />
                  <button
                    type="submit"
                    disabled={loading || !input.trim()}
                    className="px-4 py-2 bg-green-700 hover:bg-green-600 disabled:bg-gray-700 disabled:cursor-not-allowed rounded text-sm font-semibold transition-colors"
                  >
                    Execute
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
