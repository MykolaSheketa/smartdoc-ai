const STORAGE_AVAILABLE =
    typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';

/**
 * Safely reads a versioned JSON payload from localStorage.
 * Returns { status: 'missing' | 'ok' | 'corrupted', data } without throwing.
 */
export function readVersionedStorage(key, expectedVersion) {
    if (!STORAGE_AVAILABLE) {
        return { status: 'missing', data: null };
    }

    try {
        const raw = window.localStorage.getItem(key);
        if (raw === null) {
            return { status: 'missing', data: null };
        }

        const parsed = JSON.parse(raw);
        if (
            parsed === null ||
            typeof parsed !== 'object' ||
            parsed.version !== expectedVersion ||
            !('data' in parsed)
        ) {
            return { status: 'corrupted', data: null };
        }

        return { status: 'ok', data: parsed.data };
    } catch {
        return { status: 'corrupted', data: null };
    }
}

/**
 * Safely writes a versioned JSON payload to localStorage.
 * Returns true if persisted, false otherwise.
 */
export function writeVersionedStorage(key, version, data) {
    if (!STORAGE_AVAILABLE) {
        return false;
    }

    try {
        const payload = JSON.stringify({ version, data });
        window.localStorage.setItem(key, payload);
        return true;
    } catch {
        return false;
    }
}

/**
 * Safely removes a single key from localStorage.
 */
export function removeStorageKey(key) {
    if (!STORAGE_AVAILABLE) {
        return;
    }

    try {
        window.localStorage.removeItem(key);
    } catch {
        // Ignore storage errors when clearing a key
    }
}

const DRAFTS_STORAGE_KEY = 'smartdoc.drafts.v1';
const DRAFTS_STORAGE_VERSION = 1;

function readDraftsMap() {
    const result = readVersionedStorage(DRAFTS_STORAGE_KEY, DRAFTS_STORAGE_VERSION);
    if (
        result.status !== 'ok' ||
        result.data === null ||
        typeof result.data !== 'object' ||
        Array.isArray(result.data)
    ) {
        return {};
    }
    return result.data;
}

export function loadDraftFromStorage(draftKey) {
    if (!draftKey) return null;
    const drafts = readDraftsMap();
    const entry = drafts[draftKey];
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
        return null;
    }
    return {
        templateId: typeof entry.templateId === 'string' ? entry.templateId : '',
        title: typeof entry.title === 'string' ? entry.title : '',
        counterparty: typeof entry.counterparty === 'string' ? entry.counterparty : '',
        requisites: typeof entry.requisites === 'string' ? entry.requisites : '',
        status: entry.status === 'ready' ? 'ready' : 'draft',
        note: typeof entry.note === 'string' ? entry.note : '',
        useAiAutofill: Boolean(entry.useAiAutofill),
    };
}

export function saveDraftToStorage(draftKey, draft) {
    if (!draftKey) return false;
    const drafts = readDraftsMap();
    drafts[draftKey] = draft;
    return writeVersionedStorage(DRAFTS_STORAGE_KEY, DRAFTS_STORAGE_VERSION, drafts);
}

export function clearDraftFromStorage(draftKey) {
    if (!draftKey) return;
    const drafts = readDraftsMap();
    if (draftKey in drafts) {
        delete drafts[draftKey];
        writeVersionedStorage(DRAFTS_STORAGE_KEY, DRAFTS_STORAGE_VERSION, drafts);
    }
}

export function clearAllDraftsFromStorage() {
    removeStorageKey(DRAFTS_STORAGE_KEY);
}
