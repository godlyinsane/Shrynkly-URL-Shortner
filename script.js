function shortenURL() {
    const urlInput = document.getElementById('urlInput');
    const result = document.getElementById('result');
    const shortURL = document.getElementById('shortURL');
    
    const userURL = urlInput.value.trim();
    
    if (!userURL) {
        alert('Please enter a URL!');
        return;
    }
    
    // Generate random short code
    const shortCode = Math.random().toString(36).substring(2, 8);
    const shortened = `short.ly/${shortCode}`;
    
    // Display result
    shortURL.textContent = shortened;
    result.classList.remove('hidden');
}

function copyURL() {
    const shortURL = document.getElementById('shortURL').textContent;
    navigator.clipboard.writeText(shortURL);
    alert('Copied to clipboard!');
}