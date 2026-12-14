const safeStorage = (() => {

    function isObject(value) {

        return value !== null &&
            typeof value === "object" &&
            !Array.isArray(value);
    }

    function clone(value) {

        return JSON.parse(JSON.stringify(value));
    }

    // ==========================================
    // COMMON ID GENERATION
    // ==========================================

    let idCounter = 0;

    function generateId() {

        const cryptoAPI = globalThis.crypto;

        // Modern browsers

        if (
            cryptoAPI &&
            typeof cryptoAPI.randomUUID === "function"
        ) {

            try {

                return cryptoAPI.randomUUID();

            } catch (error) {

                console.warn("UUID fallback activated.");
            }
        }

        // Alternative secure random ID

        if (
            cryptoAPI &&
            typeof cryptoAPI.getRandomValues === "function"
        ) {

            try {

                const bytes = new Uint8Array(16);

                cryptoAPI.getRandomValues(bytes);

                bytes[6] = (bytes[6] & 0x0f) | 0x40;
                bytes[8] = (bytes[8] & 0x3f) | 0x80;

                const hex = Array.from(
                    bytes,
                    byte => byte.toString(16).padStart(2, "0")
                ).join("");

                return [
                    hex.slice(0, 8),
                    hex.slice(8, 12),
                    hex.slice(12, 16),
                    hex.slice(16, 20),
                    hex.slice(20)
                ].join("-");

            } catch (error) {

                console.warn("Random ID fallback activated.");
            }
        }

        // Last fallback for older browsers

        idCounter++;

        return [
            "cr",
            Date.now().toString(36),
            idCounter.toString(36),
            Math.random().toString(36).slice(2)
        ].join("-");

    }

    // ==========================================
    // SAFELY READ JSON DATA
    // ==========================================

    function read(key, fallback = null) {

        try {

            const raw = localStorage.getItem(key);

            if (raw === null) {

                return clone(fallback);
            }

            return JSON.parse(raw);

        } catch (error) {

            console.warn(
                `CareerRise: Unable to read ${key}`,
                error
            );

            return clone(fallback);
        }
    }

    // ==========================================
    // SAFELY LOAD ARRAY RECORDS
    // ==========================================

    function loadArray(
        key,
        fallback = [],
        validator = item =>
            isObject(item) &&
            Object.keys(item).length > 0
    ) {

        const data = read(key, fallback);

        if (!Array.isArray(data)) {

            console.warn(
                `CareerRise: Invalid array in ${key}`
            );

            return clone(fallback);
        }

        const validRecords = data.filter(item => {

            try {

                return validator(item);

            } catch {

                return false;
            }
        });

        if (validRecords.length !== data.length) {

            console.warn(
                `CareerRise: Invalid records skipped in ${key}`
            );
        }

        return validRecords;
    }

    // ==========================================
    // SAFELY LOAD OBJECT DATA
    // ==========================================

    function loadObject(
        key,
        fallback = {},
        validator = isObject
    ) {

        const data = read(key, fallback);

        try {

            if (isObject(data) && validator(data)) {

                return data;
            }

        } catch (error) {

            console.warn(
                `CareerRise: Validation failed for ${key}`,
                error
            );
        }

        return clone(fallback);
    }

    // ==========================================
    // SAFELY SAVE DATA
    // ==========================================

    function save(key, data) {

        try {

            const raw = JSON.stringify(data);

            if (typeof raw !== "string") {

                throw new Error("Invalid data.");
            }

            localStorage.setItem(key, raw);

            return true;

        } catch (error) {

            console.error(
                `CareerRise: Unable to save ${key}`,
                error
            );

            return false;
        }
    }

    // ==========================================
    // FIELD VALIDATION
    // ==========================================

    function hasFields(record, fields = []) {

        return isObject(record) &&
            fields.every(field =>
                Object.prototype.hasOwnProperty.call(
                    record,
                    field
                )
            );
    }

    function isText(value) {

        return typeof value === "string" &&
            value.trim().length > 0;
    }

    function isNumber(value) {

        return typeof value === "number" &&
            Number.isFinite(value);
    }

    function isNonNegativeNumber(value) {

        return isNumber(value) && value >= 0;
    }

    function isDate(value) {

        if (
            typeof value !== "string" ||
            !/^\d{4}-\d{2}-\d{2}$/.test(value)
        ) {

            return false;
        }

        const date = new Date(`${value}T00:00:00Z`);

        return !Number.isNaN(date.getTime()) &&
            date.toISOString().slice(0, 10) === value;
    }

    // ==========================================
    // PUBLIC FUNCTIONS
    // ==========================================

    return {

        generateId,
        read,
        loadArray,
        loadObject,
        save,
        isObject,
        hasFields,
        isText,
        isNumber,
        isNonNegativeNumber,
        isDate

    };

})();