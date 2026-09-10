/*
 * Demo audit ledger for InvoiceX.
 *
 * Entries are append-only from the application's UI and are hash-linked to make
 * the timeline easy to review. This is not a server-enforced or tamper-proof
 * financial ledger: production immutability requires trusted backend code.
 */
(function initialiseAuditLedger() {
    const LEDGER_PATH = 'auditLedger';
    let writeQueue = Promise.resolve();

    function fallbackHash(value) {
        let hash = 2166136261;
        for (let index = 0; index < value.length; index += 1) {
            hash ^= value.charCodeAt(index);
            hash = Math.imul(hash, 16777619);
        }
        return `fnv1a-${(hash >>> 0).toString(16).padStart(8, '0')}`;
    }

    async function createHash(value) {
        if (window.crypto && window.crypto.subtle && window.TextEncoder) {
            const bytes = new TextEncoder().encode(value);
            const digest = await window.crypto.subtle.digest('SHA-256', bytes);
            return `sha256-${Array.from(new Uint8Array(digest))
                .map(byte => byte.toString(16).padStart(2, '0')).join('')}`;
        }
        return fallbackHash(value);
    }

    async function getLatestHash(database) {
        const snapshot = await database.ref(LEDGER_PATH)
            .orderByChild('timestamp')
            .limitToLast(1)
            .once('value');
        let previousHash = 'GENESIS';
        snapshot.forEach(child => {
            previousHash = child.val().hash || previousHash;
        });
        return previousHash;
    }

    async function writeEntry(details) {
        if (!window.firebase || !firebase.database) {
            throw new Error('Firebase Database is not available for audit logging.');
        }

        const database = firebase.database();
        const actor = firebase.auth ? firebase.auth().currentUser : null;
        const entryRef = database.ref(LEDGER_PATH).push();
        const timestamp = Date.now();
        const entry = {
            ledgerId: entryRef.key,
            eventType: details.eventType,
            entityType: details.entityType,
            entityId: details.entityId,
            poolId: details.poolId || null,
            invoiceId: details.invoiceId || null,
            investmentId: details.investmentId || null,
            amount: Number.isFinite(details.amount) ? details.amount : null,
            shares: Number.isFinite(details.shares) ? details.shares : null,
            actorUid: actor ? actor.uid : 'system',
            actorEmail: actor ? actor.email : null,
            timestamp,
            createdAt: new Date(timestamp).toISOString(),
            previousHash: await getLatestHash(database),
            metadata: details.metadata || {}
        };

        entry.hash = await createHash(JSON.stringify(entry));
        await entryRef.set(entry);
        return entry;
    }

    // Serialise writes in this browser session so consecutive entries retain a
    // consistent previous-hash link even when an action produces two events.
    function record(details) {
        const write = writeQueue.then(() => writeEntry(details));
        writeQueue = write.catch(() => undefined);
        return write;
    }

    async function listBy(field, value) {
        if (!window.firebase || !firebase.database || !value) return [];
        const snapshot = await firebase.database().ref(LEDGER_PATH)
            .orderByChild(field)
            .equalTo(value)
            .once('value');
        const entries = [];
        snapshot.forEach(child => entries.push(child.val()));
        return entries.sort((first, second) => first.timestamp - second.timestamp);
    }

    window.AuditLedger = {
        record,
        listForPool: poolId => listBy('poolId', poolId),
        listForInvoice: invoiceId => listBy('invoiceId', invoiceId)
    };
}());
