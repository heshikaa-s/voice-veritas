// Voice Veritas — Backend API Layer

const BASE_URL = process.env.REACT_APP_API_URL || "http://127.0.0.1:5000";
const TIMEOUT_MS = 30000;

const fetchWithTimeout = (url, options = {}) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

    return fetch(url, { ...options, signal: controller.signal })
        .finally(() => clearTimeout(timer));
};


/**
 * Upload an audio file and get a fake/real prediction.
 *
 * @param {File} file - The audio file from the file input or drop zone
 * @returns {Promise<{result: string, confidence: number}>}
 * @throws {Error} with a user-friendly message on any failure
 */
export const uploadAudioAndPredict = async (file) => {
    const formData = new FormData();
    formData.append("audio", file);

    try {
        const response = await fetchWithTimeout(`${BASE_URL}/predict`, {
            method: "POST",
            body: formData,
        });

        if (!response.ok) {
            let serverMessage = "Unknown server error";
            try {
                const errorBody = await response.json();
                serverMessage = errorBody.error || serverMessage;
            } catch {
                serverMessage = response.statusText;
            }
            const error = new Error(serverMessage);
            error.status = response.status;
            throw error;
        }

        const data = await response.json();
        return data;

    } catch (error) {

        if (error.name === "AbortError") {
            throw new Error(
                "Request timed out. The server is taking too long. " +
                "Make sure the backend is running."
            );
        }

        if (error.status) {
            throw error;
        }

        throw new Error(
            "Cannot reach the server. " +
            "Make sure the Flask backend is running on port 5000."
        );
    }
};

export const checkBackendHealth = async () => {
    try {
        const response = await fetchWithTimeout(`${BASE_URL}/health`);
        return response.ok;
    } catch {
        return false;
    }
};