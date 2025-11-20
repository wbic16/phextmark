import { Phext, Coordinate } from './phext.js';

// Access the UI element where results will be displayed
const resultsDiv = document.getElementById('results');
const runLogicBtn = document.getElementById('runLogicBtn');


/**
 * Utility function to handle API calls with exponential backoff.
 * @param {Function} apiCall - The function to execute.
 * @param {number} maxRetries - Maximum number of retries.
 * @param {number} delay - Initial delay in milliseconds.
 */
function withExponentialBackoff(apiCall, maxRetries = 5, delay = 1000) {
    return new Promise((resolve, reject) => {
        const attempt = (retryCount) => {
            try {
                // Execute the asynchronous Chrome API call, which typically uses callbacks or promises
                apiCall(resolve, reject);
            } catch (error) {
                if (retryCount < maxRetries) {
                    const nextDelay = delay * Math.pow(2, retryCount);
                    setTimeout(() => attempt(retryCount + 1), nextDelay);
                } else {
                    reject(new Error(`API call failed after ${maxRetries} retries: ${error.message}`));
                }
            }
        };
        attempt(0);
    });
}

/**
 * Main function to execute the custom bookmark logic.
 */
async function exploreBookmarks() {
    resultsDiv.innerHTML = '<p class="text-yellow-600">Loading bookmarks...</p>';
    runLogicBtn.disabled = true;

    try {
        // Use the chrome.bookmarks API to get the entire bookmark tree
        const bookmarkTree = await withExponentialBackoff((resolve, reject) => {
            // Note: chrome.bookmarks API is asynchronous and often uses callbacks.
            // We wrap it in a Promise for modern async/await syntax.
            if (typeof chrome.bookmarks.getTree === 'function') {
                chrome.bookmarks.getTree(function(tree) {
                    if (chrome.runtime.lastError) {
                        return reject(new Error(chrome.runtime.lastError.message));
                    }
                    resolve(tree);
                });
            } else {
                 reject(new Error("chrome.bookmarks.getTree is not available. Check manifest permissions."));
            }
        });

        // 1. Pass the raw data to your custom, browser-compatible library.        
		const filteredBookmarks = processBookmarks(bookmarkTree);
        const timestamp = 0;
		
		console.error(filteredBookmarks);

        // 2. Display the results
        if (filteredBookmarks.length > 0) {
            let html = `<ul class="mt-2 list-disc list-inside">${filteredBookmarks}</ul>`;
            resultsDiv.innerHTML = html;
        } else {
            resultsDiv.innerHTML = `<p class="text-red-600">No bookmarks matched your custom filter at ${timestamp}.</p>`;
        }

    } catch (error) {
        console.error("Error executing bookmark logic:", error);
        resultsDiv.innerHTML = `<p class="text-red-800 font-bold">Error: Failed to access bookmarks.</p><p class="text-sm text-red-600">${error.message}</p>`;
    } finally {
        runLogicBtn.disabled = false;
    }
}

var phext = new Phext();
function processBookmarks(bookmarkTree)
{
	var coord1 = new Coordinate("1.1.1/1.1.1/1.1.1");
	var coord2 = new Coordinate("5.4.2/4.4.7/8.1.9");
	var buffer = "";
	buffer = phext.insert("Hello World", coord1, buffer);
	buffer = phext.insert("Test Two", coord2, buffer);
	
	return "Loaded " + phext.navmap(window.url, buffer);
}

// Attach event listener to the button
runLogicBtn.addEventListener('click', exploreBookmarks);

// Optional: Run on load for immediate feedback
document.addEventListener('DOMContentLoaded', () => {
    resultsDiv.innerHTML = '<p class="text-gray-500">Welcome, to the Exocortex.</p>';
});