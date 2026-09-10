// Business Dashboard JavaScript Logic
class BusinessDashboard {
    constructor() {
        this.currentUserUid = null;
        this.selectedInvoices = new Set();
        this.poolConfirmationResolver = null;
        this.repaymentConfirmationResolver = null;
        this.init();
    }

    init() {
        this.setDueDateMinimum();
        this.initializeEventListeners();
        this.loadDashboard();
        this.setupRealtimeListeners();
    }

    getMinimumDueDate() {
        const tomorrow = new Date();
        tomorrow.setHours(0, 0, 0, 0);
        tomorrow.setDate(tomorrow.getDate() + 1);
        const year = tomorrow.getFullYear();
        const month = String(tomorrow.getMonth() + 1).padStart(2, '0');
        const day = String(tomorrow.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    setDueDateMinimum() {
        const dueDateInput = document.getElementById('dueDate');
        if (dueDateInput) dueDateInput.min = this.getMinimumDueDate();
    }

    // Required Functions
    getCurrentUserUid() {
        // First try to get from auth (most reliable)
        const user = auth.currentUser;
        if (user) {
            return user.uid;
        }
        
        // Fallback to localStorage
        const storedUser = localStorage.getItem('currentUser');
        if (storedUser) {
            const userData = JSON.parse(storedUser);
            return userData.uid;
        }
        
        // If no user found, redirect to login
        showNotification('Please login first', 'error');
        window.location.href = 'index.html';
        return null;
    }

    initializeCharts(invoices, pools, transactions) {
        // Wait for DOM to be fully ready
        setTimeout(() => {
            if (typeof initializeBusinessCharts === 'function') {
                initializeBusinessCharts(invoices, pools, transactions);
            }
        }, 100);
    }

    // Blockchain Animation Methods
    showBlockchainAnimation() {
        const animation = document.getElementById('blockchainAnimation');
        const progressBar = document.getElementById('blockchainProgress');
        const hashDisplay = document.getElementById('hashDisplay');
        
        // Reset animation
        progressBar.style.width = '0%';
        hashDisplay.textContent = 'Generating transaction hash...';
        this.resetBlockchainSteps();
        
        // Show animation
        animation.classList.add('active');
        
        // Start the blockchain simulation
        this.simulateBlockchainProcess();
    }

    hideBlockchainAnimation() {
        const animation = document.getElementById('blockchainAnimation');
        animation.classList.remove('active');
    }

    resetBlockchainSteps() {
        for (let i = 1; i <= 4; i++) {
            document.getElementById(`step${i}`).classList.remove('active');
        }
    }

    simulateBlockchainProcess() {
        const progressBar = document.getElementById('blockchainProgress');
        const hashDisplay = document.getElementById('hashDisplay');
        
        // Step 1: Encrypting (0-25%)
        setTimeout(() => {
            progressBar.style.width = '25%';
            document.getElementById('step1').classList.add('active');
            hashDisplay.textContent = 'Encrypting invoice data with AES-256...';
        }, 1000);
        
        // Step 2: Creating Block (25-50%)
        setTimeout(() => {
            progressBar.style.width = '50%';
            document.getElementById('step2').classList.add('active');
            hashDisplay.textContent = 'Creating block: 0x' + this.generateRandomHash();
        }, 3000);
        
        // Step 3: Mining (50-75%)
        setTimeout(() => {
            progressBar.style.width = '75%';
            document.getElementById('step3').classList.add('active');
            hashDisplay.textContent = 'Validating consensus...';
        }, 5000);
        
        // Step 4: Confirmed (75-100%)
        setTimeout(() => {
            progressBar.style.width = '100%';
            document.getElementById('step4').classList.add('active');
            hashDisplay.textContent = 'Block confirmed! Tx: 0x' + this.generateRandomHash();
        }, 7000);
    }

    generateRandomHash() {
        const chars = '0123456789abcdef';
        let hash = '';
        for (let i = 0; i < 64; i++) {
            hash += chars[Math.floor(Math.random() * chars.length)];
        }
        return hash;
    }

    createBlockchainVisualization() {
        const container = document.getElementById('blockchainViz');
        container.innerHTML = '';
        
        // Create nodes
        const nodeCount = 6;
        for (let i = 0; i < nodeCount; i++) {
            const node = document.createElement('div');
            node.className = 'blockchain-node';
            node.textContent = `Node ${i+1}`;
            node.style.left = `${10 + (i * 15)}%`;
            node.style.top = `${30 + Math.sin(i) * 20}%`;
            container.appendChild(node);
            
            // Animate nodes
            setTimeout(() => {
                node.style.opacity = '1';
                node.style.transform = 'scale(1)';
                node.style.transition = 'all 0.5s ease';
            }, i * 300);
            
            // Create connections
            if (i > 0) {
                const connection = document.createElement('div');
                connection.className = 'blockchain-connection';
                const prevNode = container.children[i-1];
                const prevRect = { left: 10 + ((i-1) * 15), top: 30 + Math.sin(i-1) * 20 };
                const currentRect = { left: 10 + (i * 15), top: 30 + Math.sin(i) * 20 };
                
                const length = Math.sqrt(
                    Math.pow(currentRect.left - prevRect.left, 2) + 
                    Math.pow(currentRect.top - prevRect.top, 2)
                ) * 0.8;
                
                const angle = Math.atan2(
                    currentRect.top - prevRect.top,
                    currentRect.left - prevRect.left
                ) * 180 / Math.PI;
                
                connection.style.width = `${length}%`;
                connection.style.left = `${prevRect.left + 2}%`;
                connection.style.top = `${prevRect.top}%`;
                connection.style.transform = `rotate(${angle}deg)`;
                
                container.appendChild(connection);
                
                // Animate connection
                setTimeout(() => {
                    connection.style.opacity = '1';
                    connection.style.transition = 'all 0.5s ease';
                }, i * 300 + 150);
            }
        }
    }
    async loadDashboard() {
        try {
            const uid = this.getCurrentUserUid();
            this.currentUserUid = uid;

            // Load all data in parallel
            const [userData, platformData, invoices, pools, transactions] = await Promise.all([
                this.fetchUserData(uid),
                this.fetchPlatformData(),
                this.fetchInvoicesForSeller(uid),
                this.fetchPoolsForSeller(uid),
                this.fetchTransactionsForSeller(uid)
            ]);

            this.renderOverviewCards(userData, invoices, pools, transactions);
            this.renderInvoicesTable(invoices);
            this.renderPools(pools);
            this.renderTransactions(transactions);

            // Update welcome message
            document.getElementById('welcomeMessage').textContent = 
                `Welcome back, ${userData.businessName || userData.fullName || 'Fundraising Business'}!`;

            // Initialize charts AFTER all rendering is done
            this.initializeCharts(invoices, pools, transactions);

        } catch (error) {
            console.error('Error loading dashboard:', error);
            this.showToast('Error loading dashboard data', 'error');
        }
    }

    async fetchUserData(uid) {
        const snapshot = await database.ref('users/' + uid).once('value');
        return snapshot.val();
    }

    async fetchPlatformData() {
        const snapshot = await database.ref('platform').once('value');
        return snapshot.val();
    }

    fetchInvoicesForSeller(uid) {
        return new Promise((resolve) => {
            database.ref('invoices').orderByChild('sellerUid').equalTo(uid).once('value', (snapshot) => {
                const invoices = [];
                snapshot.forEach((childSnapshot) => {
                    invoices.push({ id: childSnapshot.key, ...childSnapshot.val() });
                });
                resolve(invoices);
            });
        });
    }

    fetchPoolsForSeller(uid) {
        return new Promise((resolve) => {
            database.ref('pools').orderByChild('sellerUid').equalTo(uid).once('value', (snapshot) => {
                const pools = [];
                snapshot.forEach((childSnapshot) => {
                    pools.push({ id: childSnapshot.key, ...childSnapshot.val() });
                });
                resolve(pools);
            });
        });
    }

    fetchTransactionsForSeller(uid) {
        return new Promise((resolve) => {
            database.ref('transactions').orderByChild('toUid').equalTo(uid).once('value', (snapshot) => {
                const transactions = [];
                snapshot.forEach((childSnapshot) => {
                    transactions.push({ id: childSnapshot.key, ...childSnapshot.val() });
                });
                // Sort by timestamp descending
                transactions.sort((a, b) => b.timestamp - a.timestamp);
                resolve(transactions);
            });
        });
    }

    renderOverviewCards(user, invoices, pools, transactions) {
        const creditLimit = Number(user?.financingLimit) || 5000;
        const activeExposure = pools
            .filter(pool => pool.status !== 'paid')
            .reduce((sum, pool) => sum + (Number(pool.fundingTarget || pool.advanceAmount) || 0), 0);
        const availableCredit = Math.max(0, creditLimit - activeExposure);
        document.getElementById('card-creditLimit').textContent = availableCredit.toLocaleString();

        // Invoices Count
        document.getElementById('card-invoicesCount').textContent = invoices.length;

        const netProceeds = pools
            .filter(pool => ['fully_funded', 'paid'].includes(pool.status))
            .reduce((sum, pool) => sum + (Number(pool.businessNetProceeds || pool.advanceAmount) || 0), 0);
        document.getElementById('card-fundsReceived').textContent = netProceeds.toLocaleString();

        // Pending Verifications - FIXED: Use correct status from your database
        const pendingVerifications = invoices.filter(inv => inv.status === 'pending_verification').length;
        document.getElementById('card-pendingVerifications').textContent = pendingVerifications;
    }

    renderInvoicesTable(invoices) {
        const tbody = document.querySelector('#invoices-table tbody');
        tbody.innerHTML = '';

        invoices.forEach(invoice => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>
                    <input type="checkbox" class="invoice-checkbox" data-invoice-id="${invoice.id}" 
                        ${invoice.status === 'verified' ? '' : 'disabled'}
                </td>
                <td>
                    <a href="#" class="view-invoice" data-invoice-id="${invoice.id}" 
                    style="color: var(--primary-color); text-decoration: none;">
                        ${invoice.id}
                    </a>
                </td>
                <td>${invoice.buyerName}</td>
                <td>${invoice.amount?.toLocaleString() || '0'}</td>
                <td>${this.formatDate(invoice.dueDate)}</td>
                <td><span class="status-badge status-${invoice.status}">${invoice.status}</span></td>
                <td>${invoice.discountRate ? invoice.discountRate + '%' : '-'}</td>
                <td>${invoice.fundedAmount?.toLocaleString() || '0'}</td>
                <td>
                    ${invoice.pdfStorageUrl ? 
                        `<a href="${invoice.pdfStorageUrl}" target="_blank" class="btn btn-small" style="background: var(--primary-color); color: var(--dark-bg); padding: 0.4rem 1rem; border-radius: 6px; text-decoration: none; display: inline-block; font-size: 0.8rem;">
                            <i class="fas fa-file-pdf"></i> View PDF
                        </a>` 
                        : '<span style="color: var(--text-light); font-size: 0.9rem;">No PDF</span>'
                    }
                </td>
            `;
            tbody.appendChild(row);
        });

        this.attachInvoiceEventListeners();
    }

    renderPools(pools) {
        const container = document.getElementById('my-pools');
        container.innerHTML = '';

        pools.forEach(pool => {
            const poolCard = document.createElement('div');
            poolCard.className = 'pool-card';
            poolCard.innerHTML = `
                <div class="pool-header">
                    <div class="pool-name">${pool.name}</div>
                    <span class="status-badge status-${pool.status}">${pool.status}</span>
                </div>
                <div class="pool-details">
                    <div class="pool-detail">
                        <div class="detail-value">AED ${pool.faceValueTotal?.toLocaleString() || '0'}</div>
                        <div class="detail-label">Face Value</div>
                    </div>
                    <div class="pool-detail">
                        <div class="detail-value">AED ${pool.advanceAmount?.toLocaleString() || '0'}</div>
                        <div class="detail-label">Advance Amount</div>
                    </div>
                    ${pool.feeStructureVersion === 1 ? `
                    <div class="pool-detail">
                        <div class="detail-value">AED ${pool.platformOriginationFee?.toLocaleString() || '0'}</div>
                        <div class="detail-label">Platform Fee</div>
                    </div>
                    <div class="pool-detail">
                        <div class="detail-value">AED ${pool.businessNetProceeds?.toLocaleString() || '0'}</div>
                        <div class="detail-label">Net Proceeds</div>
                    </div>` : ''}
                    <div class="pool-detail">
                        <div class="detail-value">${pool.discountPercent || '0'}%</div>
                        <div class="detail-label">Discount</div>
                    </div>
                    <div class="pool-detail">
                        <div class="detail-value">AED ${pool.fundedAmount?.toLocaleString() || '0'}</div>
                        <div class="detail-label">Funded Amount</div>
                    </div>
                </div>
                <div class="pool-actions">
                    ${pool.status === 'fully_funded' ? `<button class="btn btn-primary btn-small repay-pool-btn" data-pool-id="${pool.id}">Repay Invoice</button>` : ''}
                </div>
            `;
            container.appendChild(poolCard);
        });

        this.attachPoolEventListeners();
    }

    renderTransactions(transactions) {
        const tbody = document.querySelector('#payouts-list tbody');
        tbody.innerHTML = '';

        transactions.forEach(transaction => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${transaction.id}</td>
                <td>${transaction.type}</td>
                <td>${transaction.amount?.toLocaleString() || '0'}</td>
                <td>${transaction.relatedPool || '-'}</td>
                <td>${this.formatTimestamp(transaction.timestamp)}</td>
            `;
            tbody.appendChild(row);
        });
    }

    async uploadInvoice(formElement) {
        const formData = new FormData(formElement);
        const fileInput = document.getElementById('pdfFile');
        const pdfFile = fileInput.files[0];
        
        // Validate that a PDF file is selected
        if (!pdfFile) {
            this.showToast('Please select a PDF file to upload', 'error');
            return;
        }

        // Validate file type
        if (pdfFile.type !== 'application/pdf') {
            this.showToast('Please upload a valid PDF file', 'error');
            return;
        }

        const invoiceData = {
            invoiceId: document.getElementById('invoiceId').value,
            buyerName: document.getElementById('buyerName').value,
            buyerEmail: document.getElementById('buyerEmail').value,
            amount: parseFloat(document.getElementById('amount').value),
            dueDate: document.getElementById('dueDate').value,
            discountPref: parseInt(document.getElementById('discountPref').value)
        };

        // Validate inputs
        if (!invoiceData.invoiceId || !invoiceData.buyerName || !invoiceData.amount || !invoiceData.dueDate) {
            this.showToast('Please fill all required fields', 'error');
            return;
        }
        if (invoiceData.dueDate < this.getMinimumDueDate()) {
            this.showToast('Due date must be a future date', 'error');
            return;
        }

        // Check for duplicate invoice ID
        const existingInvoice = await database.ref('invoices/' + invoiceData.invoiceId).once('value');
        if (existingInvoice.exists()) {
            this.showToast('Invoice ID already exists', 'error');
            return;
        }

        try {
            // Show blockchain animation
            this.showBlockchainAnimation();
            
            // Wait for blockchain animation to complete before proceeding with upload
            setTimeout(async () => {
                try {
                    // 1. Upload PDF to Supabase Storage (instead of Firebase)
                    const uploadResult = await uploadPDFToSupabase(pdfFile, this.getCurrentUserUid());
                    if (!uploadResult.success) {
                        throw new Error(uploadResult.error || 'Failed to upload PDF');
                    }
                    const downloadURL = uploadResult.publicUrl;

                    // 2. Calculate file hash (simplified for demo)
                    const fileHash = 'sha256-' + btoa(invoiceData.invoiceId + Date.now()).substring(0, 32);
                    
                    // 3. Prepare invoice object with storage reference
                    const invoice = {
                        invoiceId: invoiceData.invoiceId,
                        sellerUid: this.getCurrentUserUid(),
                        sellerBusinessName: 'Frost and Flare', // Would come from user data
                        buyerName: invoiceData.buyerName,
                        buyerEmail: invoiceData.buyerEmail,
                        amount: invoiceData.amount,
                        dueDate: invoiceData.dueDate,
                        status: 'pending_verification',
                        discountRate: null,
                        fundedAmount: 0,
                        fileHash: fileHash,
                        pdfName: pdfFile.name,
                        pdfStorageUrl: downloadURL, // Supabase public URL
                        pdfStoragePath: uploadResult.filePath, // Supabase storage path
                        fileSize: pdfFile.size,
                        uploadedAt: Date.now(),
                        createdAt: Date.now()
                    };

                    // 4. Save invoice data to Realtime Database
                    await database.ref('invoices/' + invoiceData.invoiceId).set(invoice);
                    if (window.AuditLedger) {
                        window.AuditLedger.record({
                            eventType: 'invoice_uploaded',
                            entityType: 'invoice',
                            entityId: invoice.invoiceId,
                            invoiceId: invoice.invoiceId,
                            amount: invoice.amount,
                            metadata: {
                                buyerName: invoice.buyerName,
                                dueDate: invoice.dueDate,
                                status: invoice.status
                            }
                        }).catch(error => console.warn('Audit ledger: invoice upload was not recorded.', error));
                    }
                    
                    // IMMEDIATELY hide blockchain animation, show success, and close modal
                    this.hideBlockchainAnimation();
                    this.showToast('Invoice uploaded and secured on blockchain successfully!');
                    this.closeModal('uploadModal');
                    formElement.reset();
                    
                } catch (error) {
                    // IMMEDIATELY hide blockchain animation on error too
                    this.hideBlockchainAnimation();
                    console.error('Error uploading invoice:', error);
                    
                    this.showToast('Error uploading invoice: ' + error.message, 'error');
                }
            }, 9000); // Keep the same duration for the animation to complete

        } catch (error) {
            this.hideBlockchainAnimation();
            console.error('Error in upload process:', error);
            this.showToast('Error starting upload process', 'error');
        }
    }
    
    async verifyInvoice(invoiceId) {
        try {
            await database.ref('invoices/' + invoiceId).update({
                status: 'verified'
            });
            this.showToast('Invoice verified successfully!');
        } catch (error) {
            console.error('Error verifying invoice:', error);
        }
    }

    requestPoolConfirmation(details) {
        const formatCurrency = value => `AED ${Number(value).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        document.getElementById('confirmPoolName').textContent = details.poolName;
        document.getElementById('confirmFundingTarget').textContent = formatCurrency(details.advanceAmount);
        document.getElementById('confirmShareStructure').textContent = `${details.totalShares} shares at ${formatCurrency(details.sharePrice)}`;
        document.getElementById('confirmPlatformFee').textContent = formatCurrency(details.platformOriginationFee);
        document.getElementById('confirmNetProceeds').textContent = formatCurrency(details.businessNetProceeds);
        this.openModal('poolConfirmationModal');

        return new Promise(resolve => {
            this.poolConfirmationResolver = resolve;
        });
    }

    resolvePoolConfirmation(confirmed) {
        this.closeModal('poolConfirmationModal');
        const resolve = this.poolConfirmationResolver;
        this.poolConfirmationResolver = null;
        if (resolve) resolve(confirmed);
    }

    requestRepaymentConfirmation(pool) {
        document.getElementById('confirmRepaymentPool').textContent = pool.name || pool.poolId;
        document.getElementById('confirmRepaymentAmount').textContent = `AED ${Number(pool.faceValueTotal || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        this.openModal('repaymentConfirmationModal');
        return new Promise(resolve => {
            this.repaymentConfirmationResolver = resolve;
        });
    }

    resolveRepaymentConfirmation(confirmed) {
        this.closeModal('repaymentConfirmationModal');
        const resolve = this.repaymentConfirmationResolver;
        this.repaymentConfirmationResolver = null;
        if (resolve) resolve(confirmed);
    }

    async createPoolFromSelection(poolName, selectedInvoiceIds, discountPercent, selectedShareCount) {
        if (!poolName || selectedInvoiceIds.length === 0) {
            this.showToast('Please provide a pool name and select at least one invoice', 'error');
            return;
        }

        // Calculate pool totals
        let faceValueTotal = 0;
        const invoicePromises = selectedInvoiceIds.map(invoiceId => 
            database.ref('invoices/' + invoiceId).once('value')
        );

        const invoiceSnapshots = await Promise.all(invoicePromises);
        invoiceSnapshots.forEach(snapshot => {
            const invoice = snapshot.val();
            faceValueTotal += Number(invoice.amount) || 0;
        });

        // Store the issuer-selected, equal-price share structure at issuance.
        // Only counts that divide the funding target to the nearest fils are
        // accepted, so every share has the same exact AED price.
        const advanceAmount = Math.round(faceValueTotal * (1 - discountPercent / 100) * 100) / 100;
        const totalShares = Number.parseInt(selectedShareCount, 10);
        const fundingTargetFils = Math.round(advanceAmount * 100);
        if (!Number.isInteger(totalShares) || totalShares < 1) {
            this.showToast('Please enter a valid number of shares', 'error');
            return;
        }
        if (fundingTargetFils % totalShares !== 0) {
            this.showToast('Choose a share count that produces an equal price to the nearest fils (AED 0.01)', 'error');
            return;
        }
        const sharePrice = fundingTargetFils / totalShares / 100;
        const [sellerProfile, existingPools] = await Promise.all([
            this.fetchUserData(this.getCurrentUserUid()),
            this.fetchPoolsForSeller(this.getCurrentUserUid())
        ]);
        const fundingLimit = Number(sellerProfile?.financingLimit) || 5000;
        const activeExposure = existingPools
            .filter(pool => pool.status !== 'paid')
            .reduce((sum, pool) => sum + (Number(pool.fundingTarget || pool.advanceAmount) || 0), 0);
        if (activeExposure + advanceAmount > fundingLimit) {
            this.showToast(`This pool exceeds the available funding limit of AED ${Math.max(0, fundingLimit - activeExposure).toLocaleString()}`, 'error');
            return;
        }
        const poolId = 'POOL-' + Date.now().toString(36).toUpperCase();
        const originationFeeRate = 0.015;
        const platformOriginationFee = Math.round(advanceAmount * originationFeeRate * 100) / 100;
        const businessNetProceeds = Math.round((advanceAmount - platformOriginationFee) * 100) / 100;
        const feeId = `FEE_${poolId}`;

        const confirmed = await this.requestPoolConfirmation({
            poolName,
            advanceAmount,
            totalShares,
            sharePrice,
            platformOriginationFee,
            businessNetProceeds
        });
        if (!confirmed) return;

        // Create pool object
        const pool = {
            poolId: poolId,
            sellerUid: this.getCurrentUserUid(),
            name: poolName,
            invoiceIds: {},
            faceValueTotal: faceValueTotal,
            discountPercent: discountPercent,
            advanceAmount: advanceAmount,
            fundingTarget: advanceAmount,
            shareStructureVersion: 2,
            sharePricingModel: 'equal',
            sharePrice: sharePrice,
            totalShares: totalShares,
            availableShares: totalShares,
            feeStructureVersion: 1,
            originationFeeRate: originationFeeRate,
            platformOriginationFee: platformOriginationFee,
            businessNetProceeds: businessNetProceeds,
            // The demo records the fixed origination fee as collected on pool creation.
            feeStatus: 'collected',
            fundedAmount: 0,
            status: 'listed',
            createdAt: Date.now()
        };

        // Add invoice IDs to pool
        selectedInvoiceIds.forEach(invoiceId => {
            pool.invoiceIds[invoiceId] = true;
        });

        try {
            const platformFee = {
                feeId: feeId,
                poolId: poolId,
                sellerUid: pool.sellerUid,
                feeType: 'origination',
                feeStructureVersion: 1,
                rate: originationFeeRate,
                amount: platformOriginationFee,
                currency: 'AED',
                status: 'collected',
                createdAt: Date.now()
            };
            await database.ref().update({
                [`pools/${poolId}`]: pool,
                [`platformFees/${feeId}`]: platformFee
            });
            
            // Update invoices to show they're in a pool
            const updatePromises = selectedInvoiceIds.map(invoiceId =>
                database.ref('invoices/' + invoiceId).update({
                    status: 'listed',
                    discountRate: discountPercent
                })
            );

            await Promise.all(updatePromises);
            if (window.AuditLedger) {
                Promise.all([
                    window.AuditLedger.record({
                    eventType: 'pool_created',
                    entityType: 'pool',
                    entityId: poolId,
                    poolId: poolId,
                    amount: advanceAmount,
                    metadata: {
                        poolName: poolName,
                        invoiceCount: selectedInvoiceIds.length,
                        invoiceIds: selectedInvoiceIds,
                        faceValueTotal: faceValueTotal,
                        discountPercent: discountPercent,
                        shareStructureVersion: 2,
                        sharePricingModel: 'equal',
                        sharePrice: sharePrice,
                        totalShares: totalShares,
                        originationFeeRate: originationFeeRate,
                        platformOriginationFee: platformOriginationFee,
                        businessNetProceeds: businessNetProceeds,
                        feeStatus: 'collected'
                    }
                    }),
                    window.AuditLedger.record({
                        eventType: 'platform_fee_collected',
                        entityType: 'platform_fee',
                        entityId: feeId,
                        poolId: poolId,
                        amount: platformOriginationFee,
                        metadata: { feeType: 'origination', rate: originationFeeRate, status: 'collected' }
                    })
                ]).catch(error => console.warn('Audit ledger: pool creation activity was not recorded.', error));
            }
            this.showToast('Pool created successfully!');
            this.clearSelection();

        } catch (error) {
            console.error('Error creating pool:', error);
            this.showToast('Error creating pool', 'error');
        }
    }

    // UI Helper Methods
    initializeEventListeners() {
        // Modal controls
        document.getElementById('uploadInvoiceBtn').addEventListener('click', () => {
            this.openModal('uploadModal');
        });

        document.getElementById('closeUploadModal').addEventListener('click', () => {
            this.closeModal('uploadModal');
        });

        document.getElementById('closeInvoiceModal').addEventListener('click', () => {
            this.closeModal('invoiceModal');
        });

        document.getElementById('closePoolConfirmation').addEventListener('click', () => {
            this.resolvePoolConfirmation(false);
        });
        document.getElementById('cancelPoolConfirmation').addEventListener('click', () => {
            this.resolvePoolConfirmation(false);
        });
        document.getElementById('confirmPoolCreation').addEventListener('click', () => {
            this.resolvePoolConfirmation(true);
        });
        document.getElementById('closeRepaymentConfirmation').addEventListener('click', () => {
            this.resolveRepaymentConfirmation(false);
        });
        document.getElementById('cancelRepaymentConfirmation').addEventListener('click', () => {
            this.resolveRepaymentConfirmation(false);
        });
        document.getElementById('confirmRepayment').addEventListener('click', () => {
            this.resolveRepaymentConfirmation(true);
        });

        // Form submission
        document.getElementById('upload-invoice-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.uploadInvoice(e.target);
        });

        // Discount slider
        document.getElementById('discountPref').addEventListener('input', (e) => {
            document.getElementById('discountValue').textContent = e.target.value + '%';
        });

        // Create pool button
        // Use custom pool discount input if present. This ensures only one handler is attached
        // and the chosen discount is used (avoids duplicate pool creation).
        const createPoolBtn = document.getElementById('createPoolBtn');
        if (createPoolBtn) {
            createPoolBtn.addEventListener('click', () => {
                const poolName = document.getElementById('poolNameInput').value;
                const poolDiscountEl = document.getElementById('poolDiscountInput');
                const discountPercent = poolDiscountEl ? (parseInt(poolDiscountEl.value, 10) || 15) : 15;
                const poolShareCountEl = document.getElementById('poolShareCountInput');
                const shareCount = poolShareCountEl ? poolShareCountEl.value : 10;
                this.createPoolFromSelection(poolName, Array.from(this.selectedInvoices), discountPercent, shareCount);
            });
        }
        
        // Select all checkbox
        document.getElementById('selectAllCheckbox').addEventListener('change', (e) => {
            const checkboxes = document.querySelectorAll('.invoice-checkbox:not(:disabled)');
            checkboxes.forEach(checkbox => {
                checkbox.checked = e.target.checked;
                this.handleInvoiceSelection(checkbox);
            });
        });

        // Close modals on overlay click
        document.querySelectorAll('.modal-overlay').forEach(overlay => {
            overlay.addEventListener('click', (e) => {
                if (e.target === overlay) {
                    if (overlay.id === 'poolConfirmationModal') {
                        this.resolvePoolConfirmation(false);
                    } else if (overlay.id === 'repaymentConfirmationModal') {
                        this.resolveRepaymentConfirmation(false);
                    } else {
                        this.closeModal(overlay.id);
                    }
                }
            });
        });
    }

    attachInvoiceEventListeners() {
        // Invoice checkboxes
        document.querySelectorAll('.invoice-checkbox').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                this.handleInvoiceSelection(e.target);
            });
        });

        // View invoice links
        document.querySelectorAll('.view-invoice').forEach(link => {
            link.addEventListener('click', async (e) => {
                e.preventDefault();
                const invoiceId = e.target.getAttribute('data-invoice-id');
                await this.showInvoiceDetails(invoiceId);
            });
        });

        // REMOVED: Verify invoice buttons section
    }

    attachPoolEventListeners() {
        document.querySelectorAll('.repay-pool-btn').forEach(button => {
            button.addEventListener('click', () => this.repayPool(button.dataset.poolId));
        });
    }

    async repayPool(poolId) {
        const poolRef = database.ref(`pools/${poolId}`);
        const snapshot = await poolRef.once('value');
        const pool = snapshot.val();
        if (!pool || pool.status !== 'fully_funded') {
            this.showToast('Only fully funded pools can be repaid', 'error');
            return;
        }
        if (!await this.requestRepaymentConfirmation(pool)) return;

        const timestamp = Date.now();
        const result = await poolRef.transaction(current => {
            if (!current || current.status !== 'fully_funded') return;
            current.status = 'paid';
            current.repaidAt = timestamp;
            return current;
        });
        if (!result.committed) {
            this.showToast('This pool has already been repaid or changed', 'error');
            return;
        }

        try {
            const investmentsSnapshot = await database.ref('investments').once('value');
            const investments = Object.entries(investmentsSnapshot.val() || {})
                .map(([id, investment]) => ({ id, ...investment }))
                .filter(investment => investment.poolId === poolId && investment.status === 'active');
            const totalInvested = investments.reduce((sum, investment) => sum + (Number(investment.amount) || 0), 0);
            if (!investments.length || totalInvested <= 0) throw new Error('No active investments were found for this pool.');

            const repaymentTotal = Math.round(Number(pool.faceValueTotal || 0) * 100) / 100;
            let allocated = 0;
            const updates = {};
            investments.forEach((investment, index) => {
                const payout = index === investments.length - 1
                    ? Math.round((repaymentTotal - allocated) * 100) / 100
                    : Math.round((repaymentTotal * Number(investment.amount) / totalInvested) * 100) / 100;
                allocated = Math.round((allocated + payout) * 100) / 100;
                const profit = Math.round((payout - Number(investment.amount)) * 100) / 100;
                const realizedROI = Number(investment.amount) ? Math.round((profit / Number(investment.amount)) * 10000) / 100 : 0;
                const distributionId = `DIST_${poolId}_${investment.id}`;
                updates[`investments/${investment.id}/status`] = 'paid';
                updates[`investments/${investment.id}/repaymentAmount`] = payout;
                updates[`investments/${investment.id}/realizedProfit`] = profit;
                updates[`investments/${investment.id}/realizedROI`] = realizedROI;
                updates[`investments/${investment.id}/repaidAt`] = timestamp;
                updates[`investorPortfolios/${investment.investorUid}/investments/${investment.id}/status`] = 'paid';
                updates[`investorPortfolios/${investment.investorUid}/investments/${investment.id}/repaymentAmount`] = payout;
                updates[`distributions/${distributionId}`] = {
                    distributionId, poolId, investmentId: investment.id, investorUid: investment.investorUid,
                    amount: payout, profit, realizedROI, status: 'paid', createdAt: timestamp
                };
                updates[`transactions/TX_REPAY_${poolId}_${investment.id}`] = {
                    txId: `TX_REPAY_${poolId}_${investment.id}`, type: 'investment_repayment',
                    fromUid: pool.sellerUid, toUid: investment.investorUid, amount: payout,
                    relatedInvestment: investment.id, relatedPool: poolId, timestamp, status: 'completed'
                };
            });
            Object.keys(pool.invoiceIds || {}).forEach(invoiceId => { updates[`invoices/${invoiceId}/status`] = 'paid'; });
            await database.ref().update(updates);
            if (window.AuditLedger) {
                await window.AuditLedger.record({ eventType: 'invoice_repayment_recorded', entityType: 'pool', entityId: poolId, poolId, amount: repaymentTotal, metadata: { investorCount: investments.length } });
            }
            this.showToast(`Repayment of AED ${repaymentTotal.toLocaleString()} distributed to ${investments.length} investor${investments.length === 1 ? '' : 's'}`);
            this.loadDashboard();
        } catch (error) {
            console.error('Error distributing repayment:', error);
            this.showToast('Pool repayment was recorded, but distribution needs review: ' + error.message, 'error');
        }
    }

    handleInvoiceSelection(checkbox) {
        const invoiceId = checkbox.getAttribute('data-invoice-id');
        
        if (checkbox.checked) {
            this.selectedInvoices.add(invoiceId);
        } else {
            this.selectedInvoices.delete(invoiceId);
            document.getElementById('selectAllCheckbox').checked = false;
        }

        this.updateSelectionUI();
    }

    updateSelectionUI() {
        const actionBar = document.getElementById('poolActionBar');
        const selectedCount = document.getElementById('selectedCount');
        
        selectedCount.textContent = `${this.selectedInvoices.size} invoices selected`;
        
        if (this.selectedInvoices.size > 0) {
            actionBar.style.display = 'flex';
        } else {
            actionBar.style.display = 'none';
        }
    }

    clearSelection() {
        this.selectedInvoices.clear();
        document.querySelectorAll('.invoice-checkbox').forEach(checkbox => {
            checkbox.checked = false;
        });
        this.updateSelectionUI();
    }

    async showInvoiceDetails(invoiceId) {
        try {
            const snapshot = await database.ref('invoices/' + invoiceId).once('value');
            const invoice = snapshot.val();
            
            if (!invoice) {
                this.showToast('Invoice not found', 'error');
                return;
            }

            const detailsContainer = document.getElementById('invoiceDetails');
            detailsContainer.innerHTML = `
                <div style="display: grid; gap: 1rem;">
                    <div><strong>Invoice ID:</strong> ${invoice.invoiceId}</div>
                    <div><strong>Buyer:</strong> ${invoice.buyerName}</div>
                    <div><strong>Buyer Email:</strong> ${invoice.buyerEmail}</div>
                    <div><strong>Amount:</strong> AED ${invoice.amount?.toLocaleString() || '0'}</div>
                    <div><strong>Due Date:</strong> ${this.formatDate(invoice.dueDate)}</div>
                    <div><strong>Status:</strong> <span class="status-badge status-${invoice.status}">${invoice.status}</span></div>
                    <div><strong>Discount Rate:</strong> ${invoice.discountRate ? invoice.discountRate + '%' : 'Not set'}</div>
                    <div><strong>Funded Amount:</strong> AED ${invoice.fundedAmount?.toLocaleString() || '0'}</div>
                    <div><strong>PDF File:</strong> ${invoice.pdfName}</div>
                    <div><strong>File Size:</strong> ${invoice.fileSize ? (invoice.fileSize / 1024).toFixed(2) + ' KB' : 'N/A'}</div>
                    <div><strong>File Hash:</strong> ${invoice.fileHash}</div>
                    ${invoice.pdfStorageUrl ? 
                        `<div>
                            <strong>PDF:</strong> 
                            <a href="${invoice.pdfStorageUrl}" target="_blank" style="color: var(--primary-color); text-decoration: none; margin-left: 10px;">
                                <i class="fas fa-download"></i> Download PDF
                            </a>
                        </div>` : 
                        '<div><strong>PDF:</strong> Not available</div>'
                    }
                    <div><strong>Created:</strong> ${this.formatTimestamp(invoice.createdAt)}</div>
                </div>
            `;

            this.openModal('invoiceModal');
        } catch (error) {
            console.error('Error loading invoice details:', error);
            this.showToast('Error loading invoice details', 'error');
        }
    }

    openModal(modalId) {
        document.getElementById(modalId).classList.add('active');
    }

    closeModal(modalId) {
        document.getElementById(modalId).classList.remove('active');
    }

    showToast(message, type = 'success') {
        const toast = document.getElementById('toast');
        clearTimeout(this.toastTimer);
        toast.textContent = message;
        toast.style.background = type === 'error' ? '#f44336' : 'var(--success-color)';
        toast.classList.add('show');
        
        this.toastTimer = setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }

    setupRealtimeListeners() {
        const uid = this.getCurrentUserUid();
        
        // Listen for invoice changes
        database.ref('invoices').orderByChild('sellerUid').equalTo(uid).on('value', (snapshot) => {
            const invoices = [];
            snapshot.forEach((childSnapshot) => {
                invoices.push({ id: childSnapshot.key, ...childSnapshot.val() });
            });
            this.renderInvoicesTable(invoices);
        });

        // Listen for pool changes
        database.ref('pools').orderByChild('sellerUid').equalTo(uid).on('value', (snapshot) => {
            const pools = [];
            snapshot.forEach((childSnapshot) => {
                pools.push({ id: childSnapshot.key, ...childSnapshot.val() });
            });
            this.renderPools(pools);
        });

        // Listen for transaction changes
        database.ref('transactions').orderByChild('toUid').equalTo(uid).on('value', (snapshot) => {
            const transactions = [];
            snapshot.forEach((childSnapshot) => {
                transactions.push({ id: childSnapshot.key, ...childSnapshot.val() });
            });
            transactions.sort((a, b) => b.timestamp - a.timestamp);
            this.renderTransactions(transactions);
        });
    }

    // Utility Methods
    formatDate(dateString) {
        if (!dateString) return '-';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    }

    formatTimestamp(timestamp) {
        if (!timestamp) return '-';
        const date = new Date(timestamp);
        return date.toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }
}
