/**
 * Browser storage for fictional demo data only.
 * Base64 is reversible obfuscation, not encryption or an integrity check.
 * A production system must replace these local repositories with authenticated,
 * authorized backend services. Never use this store for real patient data.
 */

// Version marker for backwards-compatible demo storage; not a secret.
const OBFUSCATION_SALT = 'sakinah_dev_v1_salt';

class SecureStore {
    /**
     * Serialize and obfuscate a value before writing to localStorage.
     */
    setItem(key, value) {
        try {
            const stringValue = JSON.stringify(value);
            const obfuscated = this._obfuscate(stringValue);
            localStorage.setItem(key, obfuscated);
        } catch (e) {
            // Do not log the value itself — it may contain PII
            console.error('[SecureStore] Write error for key:', key, e.name);
        }
    }

    /**
     * Read and deserialize a value from localStorage.
     */
    getItem(key) {
        try {
            const raw = localStorage.getItem(key);
            if (!raw) return null;
            const deobfuscated = this._deobfuscate(raw);
            if (deobfuscated === null) return null;
            return JSON.parse(deobfuscated);
        } catch (e) {
            console.error('[SecureStore] Read error for key:', key, e.name);
            return null;
        }
    }

    removeItem(key) {
        localStorage.removeItem(key);
    }

    /** @private */
    _obfuscate(text) {
        // Use TextEncoder to safely handle Unicode (Arabic, etc.) before base64
        const bytes = new TextEncoder().encode(OBFUSCATION_SALT + text);
        const binStr = Array.from(bytes, b => String.fromCharCode(b)).join('');
        return btoa(binStr);
    }

    /** @private */
    _deobfuscate(encoded) {
        try {
            const binStr = atob(encoded);
            const bytes = Uint8Array.from(binStr, ch => ch.charCodeAt(0));
            const raw = new TextDecoder().decode(bytes);
            if (!raw.startsWith(OBFUSCATION_SALT)) {
                console.warn('[SecureStore] Invalid demo storage version.');
                return null;
            }
            return raw.slice(OBFUSCATION_SALT.length);
        } catch {
            return null;
        }
    }
}

export const secureStore = new SecureStore();
