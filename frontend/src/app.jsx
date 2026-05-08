import { useState, useEffect } from 'react'

function App() {
    const [apiStatus, setApiStatus] = useState('Checking...')

    useEffect(() => {
        fetch(`${import.meta.env.VITE_API_URL}/health`)
            .then(res => res.json())
            .then(data => setApiStatus(`API: ${data.status}`))
            .catch(() => setApiStatus('API: Not connected (start backend)'))
    }, [])

    return (
        <div style={{ textAlign: 'center', marginTop: '50px' }}>
            <h1>🎬 Movie-Picker</h1>
            <p>A movie recommender that actually learns your taste</p>
            <p>{apiStatus}</p>
        </div>
    )
}

export default App