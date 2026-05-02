function showSection(section) {
    document.querySelectorAll('section').forEach(s => s.style.display = 'none');
    document.getElementById(section + '-section').style.display = 'block';
        // Remove active class from all nav links
    document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
    
    // Add active class to clicked nav link
    document.querySelector(`.nav-link[onclick="showSection('${section}')"]`).classList.add('active');
}

document.addEventListener('DOMContentLoaded', () => {
    // Default to itinerary section being active
    showSection('itinerary');
});

// === Itinerary ===
// async function generateItinerary() {
//     const dest = document.getElementById('destination').value;
//     const days = parseInt(document.getElementById('days').value);
//     const interests = document.getElementById('interests').value.split(',');
//     const res = await fetch('/itinerary', {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ destination: dest, days, interests })
//     });
//     const data = await res.json();
//     const list = document.getElementById('itinerary-result');
//     list.innerHTML = data.itinerary.map(d =>
//         `<li class="list-group-item"><strong>Day ${d.day}:</strong> ${d.activity}<br>🍽️ ${d.food}<br><small>${d.tip}</small></li>`
//     ).join('');
// }
// new itinerary function with loading state
// async function generateItinerary() {
//     const button = document.querySelector('button[onclick="generateItinerary()"]');
//     const dest = document.getElementById('destination').value;
//     const days = parseInt(document.getElementById('days').value);
//     const interests = document.getElementById('interests').value.split(',');

//     if (!dest) return; // Basic validation

//     setButtonLoading(button, true); // Enable loading state
//     try {
//         const res = await fetch('/itinerary', {
//             method: 'POST',
//             headers: { 'Content-Type': 'application/json' },
//             body: JSON.stringify({ destination: dest, days, interests })
//         });
//         const data = await res.json();
//         const list = document.getElementById('itinerary-result');
//         list.innerHTML = data.itinerary.map(d =>
//             `<li class="list-group-item"><strong>Day ${d.day}:</strong> ${d.activity}<br>🍽️ ${d.food}<br><small>${d.tip}</small></li>`
//         ).join('');
//     } catch (error) {
//         console.error('Itinerary generation failed:', error);
//         // Optionally show error to user
//         const list = document.getElementById('itinerary-result');
//         list.innerHTML = '<li class="list-group-item text-danger">Failed to generate itinerary. Please try again.</li>';
//     } finally {
//         setButtonLoading(button, false); // Disable loading state
//     }
// }

// === Weather ===
async function getWeather() {
    const city = document.getElementById('city').value;
    const res = await fetch(`/weather?city=${city}`);
    const data = await res.json();
    const div = document.getElementById('weather-result');
    const forecastDiv = document.getElementById('forecast-result');
    forecastDiv.innerHTML = "";

    if (data.error) {
        div.innerHTML = `<p class="text-danger">${data.error}</p>`;
        return;
    }

    div.innerHTML = `
        <img src="https://openweathermap.org/img/wn/${data.icon}@2x.png">
        <h5>${data.city}</h5>
        <p>${data.description}</p>
        <p><strong>${data.temperature}°C</strong></p>
    `;
}

async function getForecast() {
    const city = document.getElementById('city').value;
    const res = await fetch(`/forecast?city=${city}`);
    const data = await res.json();
    const div = document.getElementById('forecast-result');
    const current = document.getElementById('weather-result');
    current.innerHTML = "";

    if (data.error) {
        div.innerHTML = `<p class="text-danger">${data.error}</p>`;
        return;
    }

    div.innerHTML = `
        <h5 class="text-center text-success mb-3">5-Day Forecast for ${data.city}</h5>
        ${data.forecast.map(f => `
            <div class="col-md-2 col-6">
                <div class="card shadow-sm text-center p-2">
                    <h6>${f.date}</h6>
                    <img src="https://openweathermap.org/img/wn/${f.icon}@2x.png" width="60">
                    <p class="mb-1">${f.desc}</p>
                    <strong>${f.temp}°C</strong>
                </div>
            </div>
        `).join('')}
    `;
}


// // === Chatbot with source label ===
// async function sendMessage() {
//     const input = document.getElementById('user-input');
//     const chat = document.getElementById('chatbox');
//     const msg = input.value.trim();
//     if (!msg) return;

//     // Show user message
//     chat.innerHTML += `<div class="user-msg">${msg}</div>`;
//     input.value = '';
//     chat.scrollTop = chat.scrollHeight;

//     // Show loading indicator while waiting for AI reply
//     const loadingMsg = document.createElement('div');
//     loadingMsg.className = 'bot-msg';
//     loadingMsg.textContent = 'Typing...';
//     chat.appendChild(loadingMsg);
//     chat.scrollTop = chat.scrollHeight;

//     try {
//         const response = await fetch('http://localhost:5000/api/chatbot', {
//             method: 'POST',
//             headers: { 'Content-Type': 'application/json' },
//             body: JSON.stringify({ query: msg })
//         });

//         const data = await response.json();
//         loadingMsg.remove(); // remove "Typing..." indicator

//         // Extract answer and source
//         const botReply = data.answer || "Sorry, I couldn't get a response.";
//         const source = data.source ? `Source: ${data.source}` : '';

//         // Add bot message with source label
//         chat.innerHTML += `
//             <div class="bot-msg">
//                 ${botReply} <span class="bot-source">(${source})</span>
//             </div>
//         `;
//         chat.scrollTop = chat.scrollHeight;
//     } catch (error) {
//         console.error('Error:', error);
//         loadingMsg.remove();
//         chat.innerHTML += `<div class="bot-msg">Oops! Something went wrong. Try again.</div>`;
//         chat.scrollTop = chat.scrollHeight;
//     }
// }

// === Chatbot with Gemini Streaming ===
// === Chatbot with Gemini Streaming and formatted output ===
async function sendMessage() {
    const input = document.getElementById('user-input');
    const chat = document.getElementById('chatbox');
    const msg = input.value.trim();
    if (!msg) return;

    // Show user message
    chat.innerHTML += `<div class="user-msg">${msg}</div>`;
    input.value = '';
    chat.scrollTop = chat.scrollHeight;

    // Bot message container
    const botMsg = document.createElement('div');
    botMsg.className = 'bot-msg';
    botMsg.innerHTML = '🤖<br>';
    chat.appendChild(botMsg);
    chat.scrollTop = chat.scrollHeight;

    // ========================
    // Formatter to clean AI text
    // ========================
    // function formatBotText(text) {
    //     return text
    //         .replace(/\* \*\*(.+?)\*\*/g, "• $1:")      // Markdown bullets -> •
    //         .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")     // Bold headers in HTML
    //         .replace(/\[Stream ended\]/gi, "")           // Remove stream end
    //         .replace(/\n{2,}/g, "<br>");                // Line breaks
    // }
    function formatBotText(text) {
        // 1. Remove stream end markers
        text = text.replace(/\[Stream ended\]/gi, "").trim();

        // 2. Convert Markdown Bolding: **text** to <b>text</b>
        text = text.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');

        // 3. Normalize lists: Ensure a line break and a clean bullet precedes any list item marker (* or -)
        // This replaces \n* or \n- with a clean <br>•, effectively creating a list.
        text = text.replace(/(\n|^)(\*|\-)\s/g, '<br>• ');

        // 4. Convert all remaining single or multiple newlines to <br> tags
        text = text.replace(/\n/g, '<br>');

        // 5. Cleanup: Remove any leading line breaks at the start of the message
        text = text.replace(/^(<br>)+/, '');

        return text;
    }

    // ========================
    // Streaming EventSource
    // ========================
    const eventSource = new EventSource(`/api/chatbot?query=${encodeURIComponent(msg)}`);

    eventSource.onmessage = (event) => {
        try {
            const data = JSON.parse(event.data);
            if (data.text) {
                botMsg.innerHTML += formatBotText(data.text);
                chat.scrollTop = chat.scrollHeight;
            } else if (data.error) {
                botMsg.innerHTML += `<br>⚠️ ${data.error}`;
                eventSource.close();
            }
        } catch (err) {
            console.error("Stream parse error:", err);
        }
    };

    eventSource.onerror = () => {
        eventSource.close();
    };
}

// Add this helper function at the top
function setButtonLoading(button, isLoading) {
    if (!button) return;
    if (isLoading) {
        button.disabled = true;
        button.classList.add('btn-loading');
        button.dataset.originalText = button.textContent;
        button.textContent = 'Generating...';
    } else {
        button.disabled = false;
        button.classList.remove('btn-loading');
        button.textContent = button.dataset.originalText || 'Generate Itinerary';
    }
}

// Replace your existing generateItinerary function
async function generateItinerary() {
    const button = document.querySelector('button[onclick="generateItinerary()"]');
    const dest = document.getElementById('destination').value;
    
    if (!dest) {
        alert('Please enter a destination');
        return;
    }

    setButtonLoading(button, true);

    try {
        const days = parseInt(document.getElementById('days').value);
        const interests = document.getElementById('interests').value.split(',');
        
        const res = await fetch('/itinerary', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ destination: dest, days, interests })
        });

        if (!res.ok) throw new Error('Failed to generate itinerary');

        const data = await res.json();
        const list = document.getElementById('itinerary-result');
        list.innerHTML = data.itinerary.map(d =>
            `<li class="list-group-item">
                <strong>Day ${d.day}:</strong> ${d.activity}<br>
                🍽️ ${d.food}<br>
                <small>${d.tip}</small>
            </li>`
        ).join('');
    } catch (error) {
        console.error('Itinerary error:', error);
        document.getElementById('itinerary-result').innerHTML = 
            '<li class="list-group-item text-danger">Failed to generate itinerary. Please try again.</li>';
    } finally {
        setButtonLoading(button, false);
    }
}