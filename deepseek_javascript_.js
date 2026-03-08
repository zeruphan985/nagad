// Form submission handling
document.addEventListener('DOMContentLoaded', function() {
    // Handle ban progress updates
    const banProgress = document.getElementById('banProgress');
    if (banProgress) {
        const sessionId = banProgress.dataset.sessionId;
        updateBanProgress(sessionId);
    }

    // Handle form submission loading states
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
        form.addEventListener('submit', function() {
            const spinner = document.getElementById('loadingSpinner');
            if (spinner) {
                spinner.style.display = 'block';
            }
        });
    });

    // AJAX form submission for check user (optional)
    const checkUserForm = document.getElementById('checkUserForm');
    if (checkUserForm && checkUserForm.getAttribute('data-ajax') === 'true') {
        checkUserForm.addEventListener('submit', function(e) {
            e.preventDefault();
            checkUserAjax(this);
        });
    }
});

// Function to update ban progress
function updateBanProgress(sessionId) {
    const statusText = document.getElementById('statusText');
    const requestsSent = document.getElementById('requestsSent');
    const progressBar = document.getElementById('progressBar');
    const responsesList = document.getElementById('responsesList');

    function fetchStatus() {
        fetch(`/ban-status/${sessionId}`)
            .then(response => response.json())
            .then(data => {
                // Update status
                if (statusText) {
                    statusText.textContent = data.status || 'Unknown';
                }

                // Update requests count
                if (requestsSent) {
                    requestsSent.textContent = data.requests_sent || 0;
                }

                // Update progress bar
                if (progressBar) {
                    const percent = (data.requests_sent / data.total_requests) * 100;
                    progressBar.style.width = percent + '%';
                    progressBar.textContent = percent.toFixed(0) + '%';
                }

                // Update responses
                if (responsesList && data.responses) {
                    responsesList.innerHTML = '';
                    data.responses.forEach(response => {
                        const responseItem = document.createElement('div');
                        responseItem.className = 'response-item';
                        
                        if (response.error) {
                            responseItem.innerHTML = `
                                <strong>Request ${response.request_number}:</strong> 
                                <span style="color: #dc3545;">Error - ${response.error}</span>
                            `;
                        } else {
                            const statusColor = response.status_code === 200 ? '#28a745' : '#dc3545';
                            responseItem.innerHTML = `
                                <strong>Request ${response.request_number}:</strong> 
                                <span style="color: ${statusColor};">Status ${response.status_code}</span><br>
                                <small>${response.response_text || ''}</small>
                            `;
                        }
                        
                        responsesList.appendChild(responseItem);
                    });
                }

                // Continue polling if not completed
                if (data.status !== 'completed') {
                    setTimeout(fetchStatus, 1000);
                }
            })
            .catch(error => {
                console.error('Error fetching status:', error);
                setTimeout(fetchStatus, 2000);
            });
    }

    // Start polling
    fetchStatus();
}

// AJAX function for checking user (optional feature)
function checkUserAjax(form) {
    const formData = new FormData(form);
    const phoneNumber = formData.get('phone_number');
    
    const spinner = document.getElementById('loadingSpinner');
    if (spinner) spinner.style.display = 'block';
    
    fetch('/api/check-user', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ phone_number: phoneNumber })
    })
    .then(response => response.json())
    .then(data => {
        if (spinner) spinner.style.display = 'none';
        
        if (data.success) {
            displayUserInfo(data.data);
        } else {
            alert('Error: ' + data.error);
        }
    })
    .catch(error => {
        if (spinner) spinner.style.display = 'none';
        alert('Error: ' + error);
    });
}

// Function to display user info dynamically
function displayUserInfo(userInfo) {
    // Remove existing user info if any
    const existingInfo = document.querySelector('.user-info');
    if (existingInfo) {
        existingInfo.remove();
    }
    
    // Create new user info display
    const container = document.querySelector('.container');
    const infoDiv = document.createElement('div');
    infoDiv.className = 'user-info';
    
    infoDiv.innerHTML = `
        <h2>User Information</h2>
        <div class="info-grid">
            <div class="info-item">
                <span class="info-label">Name:</span>
                <span class="info-value">${userInfo.name || 'N/A'}</span>
            </div>
            <div class="info-item">
                <span class="info-label">User ID:</span>
                <span class="info-value">${userInfo.userId || 'N/A'}</span>
            </div>
            <div class="info-item">
                <span class="info-label">Status:</span>
                <span class="info-value status-${(userInfo.status || '').toLowerCase()}">${userInfo.status || 'N/A'}</span>
            </div>
            <div class="info-item">
                <span class="info-label">Phone:</span>
                <span class="info-value">${userInfo.msisdn || 'N/A'}</span>
            </div>
            <div class="info-item">
                <span class="info-label">Email:</span>
                <span class="info-value">${userInfo.email || 'N/A'}</span>
            </div>
            <div class="info-item">
                <span class="info-label">Date of Birth:</span>
                <span class="info-value">${userInfo.dateOfBirth || 'N/A'}</span>
            </div>
        </div>
    `;
    
    // Insert after the form
    const form = document.querySelector('.checker-form');
    if (form) {
        form.insertAdjacentElement('afterend', infoDiv);
    } else {
        container.appendChild(infoDiv);
    }
}

// Input validation
document.querySelectorAll('input[type="text"]').forEach(input => {
    input.addEventListener('input', function() {
        if (this.id === 'phone_number') {
            // Basic phone number validation
            const phoneRegex = /^01[3-9]\d{8}$/;
            if (this.value && !phoneRegex.test(this.value)) {
                this.style.borderColor = '#dc3545';
            } else {
                this.style.borderColor = '#28a745';
            }
        }
    });
});