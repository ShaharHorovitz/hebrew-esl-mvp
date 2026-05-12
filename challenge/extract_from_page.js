// Run this in the browser console to extract images and sentences from the challenge page
// Then paste the output back to use with the Python solver

(function() {
    // Extract all image URLs
    const images = [];

    // From <img> tags
    document.querySelectorAll('img').forEach(img => {
        const src = img.src || img.dataset.src;
        if (src && !src.startsWith('data:')) {
            images.push(src);
        }
    });

    // From background images
    document.querySelectorAll('[style*="background"]').forEach(el => {
        const match = el.style.backgroundImage.match(/url\(["']?(.*?)["']?\)/);
        if (match) images.push(match[1]);
    });

    // From canvas elements (if shapes are drawn on canvas)
    document.querySelectorAll('canvas').forEach((canvas, i) => {
        try {
            images.push(canvas.toDataURL('image/png'));
        } catch(e) {}
    });

    // Extract sentences/text
    const sentences = [];
    const seenText = new Set();

    // Look for text in common containers
    document.querySelectorAll('p, li, span, div, td').forEach(el => {
        const text = el.textContent.trim();
        // Shape descriptions are typically short sentences
        if (text.length > 10 && text.length < 200 && !seenText.has(text)) {
            // Check it's a leaf node (no child elements with same text)
            if (el.children.length === 0 || el.innerText.trim() === text) {
                seenText.add(text);
                sentences.push(text);
            }
        }
    });

    const result = { images, sentences };
    console.log('=== CHALLENGE DATA ===');
    console.log(JSON.stringify(result));
    console.log('Images found:', images.length);
    console.log('Sentences found:', sentences.length);

    // Also copy to clipboard
    navigator.clipboard.writeText(JSON.stringify(result)).then(() => {
        console.log('Data copied to clipboard!');
    }).catch(() => {
        console.log('Could not copy to clipboard. Copy the JSON above manually.');
    });

    return result;
})();
