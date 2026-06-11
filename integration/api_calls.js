// Integration: API Calls
// JavaScript module for communicating with Smart Dustbin backend

class DustbinAPI {
    constructor(baseURL = 'http://localhost:3000/api') {
        this.baseURL = baseURL;
        this.timeout = 5000;
    }

    /**
     * Generic fetch wrapper with error handling
     */
    async _request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const defaultOptions = {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            timeout: this.timeout
        };

        try {
            const response = await fetch(url, { ...defaultOptions, ...options });
            if (!response.ok) {
                throw new Error(`HTTP Error: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error(`API Error (${endpoint}):`, error);
            throw error;
        }
    }

    // ========== DUSTBIN OPERATIONS ==========

    /**
     * Get dustbin capacity
     */
    async getCapacity() {
        // Use system status to retrieve capacity information
        const status = await this.getSystemStatus();
        return status.capacity;
    }

    /**
     * Unlock dustbin lid
     */
    async unlockDustbin() {
        throw new Error('Unlock dustbin endpoint not implemented in backend');
    }

    /**
     * Lock dustbin lid
     */
    async lockDustbin() {
        throw new Error('Lock dustbin endpoint not implemented in backend');
    }

    /**
     * Get dustbin status
     */
    async getStatus() {
        throw new Error('Dustbin status endpoint not implemented in backend');
    }

    /**
     * Notify that dustbin is empty
     */
    async notifyEmpty() {
        throw new Error('Notify empty endpoint not implemented in backend');
    }

    // ========== USER MANAGEMENT ==========

    /**
     * Get list of active users
     */
    async getActiveUsers() {
        return this._request('/users/active');
    }

    /**
     * Register new user
     */
    async registerUser(userData) {
        return this._request('/users/register', {
            method: 'POST',
            body: JSON.stringify(userData)
        });
    }

    /**
     * Get user profile
     */
    async getUserProfile(userID) {
        return this._request(`/users/${userID}`);
    }

    /**
     * Update user profile
     */
    async updateUserProfile(userID, userData) {
        return this._request(`/users/${userID}`, {
            method: 'PUT',
            body: JSON.stringify(userData)
        });
    }

    // ========== AUTHENTICATION ==========

    /**
     * Authenticate with fingerprint
     */
    async authenticateFingerprint(fingerprintData) {
        return this._request('/auth/fingerprint', {
            method: 'POST',
            body: JSON.stringify({ fingerprint: fingerprintData })
        });
    }

    /**
     * Login with credentials
     */
    async login(email, password) {
        return this._request('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });
    }

    /**
     * Logout user
     */
    async logout() {
        return this._request('/auth/logout', {
            method: 'POST'
        });
    }

    // ========== SYSTEM STATUS ==========

    /**
     * Get system status
     */
    async getSystemStatus() {
        // Updated to match backend route
        return this._request('/system');
    }
    /**
     * Get system logs
     */
    async getSystemLogs(limit = 100) {
        return this._request(`/system/logs?limit=${limit}`);
    }

    /**
     * Get hardware stats
     */
    async getHardwareStats() {
        return this._request('/system/hardware');
    }

    // ========== ANALYTICS ==========

    /**
     * Get usage statistics
     */
    async getUsageStats(startDate, endDate) {
        return this._request(`/analytics/usage?start=${startDate}&end=${endDate}`);
    }

    /**
     * Get access logs
     */
    async getAccessLogs(limit = 50) {
        return this._request(`/analytics/access?limit=${limit}`);
    }
}

// Export for use in browser
if (typeof module !== 'undefined' && module.exports) {
    module.exports = DustbinAPI;
}
