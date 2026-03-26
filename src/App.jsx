import { useState, useCallback, useEffect } from 'react'
import './App.css'

function App() {
  // State for password configuration
  const [length, setLength] = useState(12);
  const [includeUppercase, setIncludeUppercase] = useState(true);
  const [includeLowercase, setIncludeLowercase] = useState(true);
  const [includeNumbers, setIncludeNumbers] = useState(true);
  const [includeSymbols, setIncludeSymbols] = useState(false);
  const [password, setPassword] = useState("");
  const [copied, setCopied] = useState(false);
  const [savedPasswords, setSavedPasswords] = useState(() => {
    // Load from localStorage on initial render
    const saved = localStorage.getItem("saved_passwords");
    return saved ? JSON.parse(saved) : [];
  });
  const [saveStatus, setSaveStatus] = useState(""); // Feedback for user

  // Logic to generate password
  const generatePassword = useCallback(() => {
    let charset = "";
    if (includeUppercase) charset += "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    if (includeLowercase) charset += "abcdefghijklmnopqrstuvwxyz";
    if (includeNumbers) charset += "0123456789";
    if (includeSymbols) charset += "!@#$%^&*()_+~`|}{[]:;?><,./-=";

    // If no character set is selected, don't generate anything
    if (charset === "") {
      setPassword("");
      return;
    }

    let generatedPassword = "";
    for (let i = 0; i < length; i++) {
      const randomIndex = Math.floor(Math.random() * charset.length);
      generatedPassword += charset[randomIndex];
    }
    setPassword(generatedPassword);
    setCopied(false); // Reset copy status when new password is generated
  }, [length, includeUppercase, includeLowercase, includeNumbers, includeSymbols]);

  // Generate a password on first load
  useEffect(() => {
    generatePassword();
  }, [generatePassword]);

  // Persistent storage: Save to localStorage whenever savedPasswords changes
  useEffect(() => {
    localStorage.setItem("saved_passwords", JSON.stringify(savedPasswords));
  }, [savedPasswords]);

  // Copy to clipboard functionality
  const copyToClipboard = (textToCopy = password) => {
    if (textToCopy === "") return;
    window.navigator.clipboard.writeText(textToCopy);
    
    // If copying from history, we'll handle feedback locally there
    // If copying the main password, set the global copied state
    if (textToCopy === password) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Save functionality
  const savePassword = () => {
    if (!password) return;
    
    // Don't save if already in history (prevent duplicates)
    if (savedPasswords.some(item => item.value === password)) {
      setSaveStatus("Already saved!");
      setTimeout(() => setSaveStatus(""), 2000);
      return;
    }

    const newSave = {
      id: Date.now(),
      value: password,
      timestamp: new Date().toLocaleString()
    };
    
    setSavedPasswords([newSave, ...savedPasswords]);
    setSaveStatus("Saved!");
    setTimeout(() => setSaveStatus(""), 2000);
  };

  const deletePassword = (id) => {
    setSavedPasswords(savedPasswords.filter(item => item.id !== id));
  };

  const clearHistory = () => {
    if (window.confirm("Are you sure you want to clear all saved passwords?")) {
      setSavedPasswords([]);
    }
  };

  return (
    <div className="app-container">
      <div className="card">
        <h1>Password Generator</h1>
        
        {/* Password Display Section */}
        <div className="password-display">
          <input 
            type="text" 
            value={password} 
            placeholder="Generated Password" 
            readOnly 
          />
          <button 
            onClick={() => copyToClipboard()}
            className={copied ? "copy-btn copied" : "copy-btn"}
          >
            {copied ? "Copied!" : "Copy"}
          </button>
          <button 
            onClick={savePassword}
            className={`save-btn ${saveStatus ? 'saved' : ''}`}
            disabled={!password}
          >
            {saveStatus || "Save"}
          </button>
        </div>

        {/* Configuration Section */}
        <div className="config-section">
          <div className="range-container">
            <label>Length: {length}</label>
            <input 
              type="range" 
              min={6} 
              max={30} 
              value={length} 
              onChange={(e) => setLength(e.target.value)}
            />
          </div>

          <div className="options-container">
            <div className="option">
              <input 
                type="checkbox" 
                id="uppercase" 
                checked={includeUppercase} 
                onChange={() => setIncludeUppercase(!includeUppercase)} 
              />
              <label htmlFor="uppercase">Uppercase Letters</label>
            </div>

            <div className="option">
              <input 
                type="checkbox" 
                id="lowercase" 
                checked={includeLowercase} 
                onChange={() => setIncludeLowercase(!includeLowercase)} 
              />
              <label htmlFor="lowercase">Lowercase Letters</label>
            </div>

            <div className="option">
              <input 
                type="checkbox" 
                id="numbers" 
                checked={includeNumbers} 
                onChange={() => setIncludeNumbers(!includeNumbers)} 
              />
              <label htmlFor="numbers">Include Numbers</label>
            </div>

            <div className="option">
              <input 
                type="checkbox" 
                id="symbols" 
                checked={includeSymbols} 
                onChange={() => setIncludeSymbols(!includeSymbols)} 
              />
              <label htmlFor="symbols">Include Symbols</label>
            </div>
          </div>
        </div>

        {/* Generate Button */}
        <button className="generate-btn" onClick={generatePassword}>
          Generate New Password
        </button>

        {/* History Section */}
        {savedPasswords.length > 0 && (
          <div className="history-section">
            <div className="history-header">
              <h2>Recent History</h2>
              <button 
                className="clear-all-btn" 
                onClick={clearHistory}
              >
                Clear All
              </button>
            </div>
            
            <div className="history-list">
              {savedPasswords.map((item) => (
                <div key={item.id} className="history-item">
                  <div className="item-info">
                    <span className="saved-value">{item.value}</span>
                    <span className="saved-date">{item.timestamp}</span>
                  </div>
                  <div className="item-actions">
                    <button 
                      className="history-copy-btn"
                      onClick={() => {
                        copyToClipboard(item.value);
                        // Brief toast-like feedback could go here
                      }}
                      title="Copy"
                    >
                      📋
                    </button>
                    <button 
                      className="history-delete-btn"
                      onClick={() => deletePassword(item.id)}
                      title="Delete"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default App
