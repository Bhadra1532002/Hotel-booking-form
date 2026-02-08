// Set today's date as minimum for check-in
document.addEventListener('DOMContentLoaded', function() {
    initializeForm();
});

function initializeForm() {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('checkin').min = today;
    document.getElementById('checkout').min = today;
    
    // Set default check-in to tomorrow and check-out to day after tomorrow
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dayAfterTomorrow = new Date();
    dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 2);
    
    document.getElementById('checkin').valueAsDate = tomorrow;
    document.getElementById('checkout').valueAsDate = dayAfterTomorrow;
    
    // Initial updates
    updateStayDuration();
    updateGuestTotal();
    updateSummary();
    
    // Add event listeners
    document.getElementById('checkin').addEventListener('change', function() {
        validateDates();
        updateSummary();
    });
    
    document.getElementById('checkout').addEventListener('change', function() {
        validateDates();
        updateSummary();
    });
    
    document.getElementById('roomType').addEventListener('change', updateSummary);
    
    document.getElementById('adults').addEventListener('input', function() {
        updateGuestTotal();
        updateSummary();
    });
    
    document.getElementById('children').addEventListener('input', function() {
        updateGuestTotal();
        updateSummary();
    });
    
    document.getElementById('bookingForm').addEventListener('submit', handleSubmit);
    document.getElementById('resetBtn').addEventListener('click', resetForm);
    
    // Format phone number input
    document.getElementById('phone').addEventListener('input', function(e) {
        formatPhoneNumber(e.target);
    });
    
    // Clear error when user starts typing in phone field
    document.getElementById('phone').addEventListener('focus', function() {
        this.style.borderColor = '';
    });
}

// Format phone number as user types
function formatPhoneNumber(input) {
    // Get current cursor position
    const cursorPosition = input.selectionStart;
    
    // Remove all non-digit characters except +
    let value = input.value.replace(/[^\d+]/g, '');
    
    // If starts with 91 without +, add +
    if (value.startsWith('91') && !value.startsWith('+')) {
        value = '+' + value;
    }
    
    // If doesn't start with +91, add it
    if (!value.startsWith('+91')) {
        value = '+91' + value.replace(/\D/g, '');
    }
    
    // Keep only + and digits, limit to 13 characters (+91 + 10 digits)
    value = value.substring(0, 13);
    
    // Format as +91 XXXXX XXXXX after 10 digits are entered
    if (value.length > 3) {
        const digits = value.substring(3); // Get digits after +91
        if (digits.length > 5) {
            value = '+91 ' + digits.substring(0, 5) + ' ' + digits.substring(5, 10);
        } else if (digits.length > 0) {
            value = '+91 ' + digits;
        }
    }
    
    // Update the input value
    input.value = value;
    
    // Restore cursor position (approximate)
    const newCursorPosition = Math.min(cursorPosition, value.length);
    input.setSelectionRange(newCursorPosition, newCursorPosition);
}

// Validate Indian phone number
function isValidIndianPhone(phone) {
    if (!phone) return false;
    
    // Remove all spaces for validation
    const cleanPhone = phone.replace(/\s/g, '');
    
    // Must start with +91
    if (!cleanPhone.startsWith('+91')) {
        return false;
    }
    
    // Total length should be 13 (+91 + 10 digits)
    if (cleanPhone.length !== 13) {
        return false;
    }
    
    // Check if the part after +91 are all digits
    const digitsPart = cleanPhone.substring(3);
    return /^\d{10}$/.test(digitsPart);
}

// Validate dates
function validateDates() {
    const checkinInput = document.getElementById('checkin');
    const checkoutInput = document.getElementById('checkout');
    const checkinError = document.getElementById('checkin-error');
    const checkoutError = document.getElementById('checkout-error');
    
    const checkin = new Date(checkinInput.value);
    const checkout = new Date(checkoutInput.value);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Reset errors
    checkinError.textContent = '';
    checkoutError.textContent = '';
    checkinInput.style.borderColor = '';
    checkoutInput.style.borderColor = '';
    
    let isValid = true;
    
    // Validate check-in date
    if (checkin < today) {
        checkinError.textContent = 'Check-in date cannot be in the past';
        checkinInput.style.borderColor = '#dc2626';
        isValid = false;
    }
    
    // Validate check-out date
    if (checkout <= checkin) {
        checkoutError.textContent = 'Check-out date must be after check-in date';
        checkoutInput.style.borderColor = '#dc2626';
        isValid = false;
    }
    
    // Update checkout min date based on checkin
    if (checkinInput.value) {
        const minCheckout = new Date(checkin);
        minCheckout.setDate(minCheckout.getDate() + 1);
        document.getElementById('checkout').min = minCheckout.toISOString().split('T')[0];
        
        // If current checkout is invalid, update it
        if (checkout <= checkin && checkoutInput.value) {
            minCheckout.setDate(minCheckout.getDate() + 1);
            checkoutInput.valueAsDate = minCheckout;
        }
    }
    
    updateStayDuration();
    return isValid;
}

// Calculate and display stay duration
function updateStayDuration() {
    const checkinInput = document.getElementById('checkin');
    const checkoutInput = document.getElementById('checkout');
    
    const checkin = new Date(checkinInput.value);
    const checkout = new Date(checkoutInput.value);
    
    if (checkinInput.value && checkoutInput.value && checkout > checkin) {
        const timeDiff = checkout.getTime() - checkin.getTime();
        const dayDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
        
        document.getElementById('stay-duration').innerHTML = 
            `<i class="fas fa-clock"></i> Stay duration: <strong>${dayDiff}</strong> night${dayDiff !== 1 ? 's' : ''}`;
    } else {
        document.getElementById('stay-duration').innerHTML = 
            '<i class="fas fa-clock"></i> Select dates to calculate your stay duration';
    }
}

// Update guest total
function updateGuestTotal() {
    const adults = parseInt(document.getElementById('adults').value) || 0;
    const children = parseInt(document.getElementById('children').value) || 0;
    const total = adults + children;
    
    document.getElementById('guest-total').innerHTML = 
        `<i class="fas fa-users"></i> Total guests: <strong>${total}</strong> (${adults} adults, ${children} children)`;
    updateSummary();
}

// Update booking summary
function updateSummary() {
    // Room type
    const roomSelect = document.getElementById('roomType');
    const selectedRoom = roomSelect.options[roomSelect.selectedIndex];
    const roomText = selectedRoom.text || 'Not selected';
    document.getElementById('summary-room').textContent = roomText.replace(/ - ₹[0-9,]+/g, '');
    
    // Dates
    const checkin = document.getElementById('checkin').value;
    const checkout = document.getElementById('checkout').value;
    
    if (checkin && checkout) {
        const checkinDate = new Date(checkin).toLocaleDateString('en-IN', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
        const checkoutDate = new Date(checkout).toLocaleDateString('en-IN', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
        document.getElementById('summary-dates').textContent = 
            `${checkinDate} to ${checkoutDate}`;
    } else {
        document.getElementById('summary-dates').textContent = 'Not selected';
    }
    
    // Guests
    const adults = parseInt(document.getElementById('adults').value) || 0;
    const children = parseInt(document.getElementById('children').value) || 0;
    document.getElementById('summary-guests').textContent = `${adults + children}`;
    
    // Calculate total price
    calculateTotal();
}

// Calculate total price in Indian Rupees
function calculateTotal() {
    const roomSelect = document.getElementById('roomType');
    const roomPriceMap = {
        'deluxe': 8999,
        'premium': 12999,
        'suite': 18999,
        'presidential': 25999,
        'family': 15999
    };
    
    const roomType = roomSelect.value;
    const checkinInput = document.getElementById('checkin');
    const checkoutInput = document.getElementById('checkout');
    
    let roomCharges = 0;
    let stayDuration = 0;
    
    if (roomType && checkinInput.value && checkoutInput.value) {
        const checkin = new Date(checkinInput.value);
        const checkout = new Date(checkoutInput.value);
        
        if (checkout > checkin) {
            const timeDiff = checkout.getTime() - checkin.getTime();
            stayDuration = Math.ceil(timeDiff / (1000 * 3600 * 24));
            const nightlyRate = roomPriceMap[roomType] || 0;
            roomCharges = nightlyRate * stayDuration;
        }
    }
    
    const tax = roomCharges * 0.18; // 18% GST
    const serviceFee = 500;
    const total = roomCharges + tax + serviceFee;
    
    // Update summary display with Indian formatting
    document.getElementById('summary-duration').textContent = `${stayDuration} night${stayDuration !== 1 ? 's' : ''}`;
    document.getElementById('summary-room-charges').innerHTML = `<span class="currency">₹${formatIndianCurrency(roomCharges)}</span>`;
    document.getElementById('summary-tax').innerHTML = `<span class="currency">₹${formatIndianCurrency(tax)}</span>`;
    document.getElementById('summary-fee').innerHTML = `<span class="currency">₹${formatIndianCurrency(serviceFee)}</span>`;
    document.getElementById('summary-total').innerHTML = `<span class="currency">₹${formatIndianCurrency(total)}</span>`;
    
    return total;
}

// Format currency in Indian style (with commas)
function formatIndianCurrency(amount) {
    // Round to nearest integer
    amount = Math.round(amount);
    
    // Convert to string and add commas
    return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

// Show notification
function showNotification(message, type = 'success') {
    // Create notification element if it doesn't exist
    let notification = document.getElementById('notification');
    if (!notification) {
        notification = document.createElement('div');
        notification.id = 'notification';
        notification.style.cssText = `
            position: fixed;
            top: 30px;
            right: 30px;
            padding: 20px 25px;
            border-radius: 10px;
            color: white;
            font-weight: 500;
            box-shadow: 0 10px 25px rgba(0,0,0,0.2);
            opacity: 0;
            transform: translateX(100px);
            transition: all 0.5s cubic-bezier(0.68, -0.55, 0.265, 1.55);
            z-index: 1000;
            max-width: 400px;
        `;
        document.body.appendChild(notification);
    }
    
    // Set message and style
    notification.textContent = message;
    notification.className = '';
    notification.classList.add(type === 'success' ? 'success-notification' : 'error-notification');
    
    // Set background based on type
    if (type === 'success') {
        notification.style.background = 'linear-gradient(to right, #138808, #16a34a)';
    } else {
        notification.style.background = 'linear-gradient(to right, #dc2626, #b91c1c)';
    }
    
    // Show notification
    setTimeout(() => {
        notification.style.opacity = '1';
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // Hide after 5 seconds
    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transform = 'translateX(100px)';
    }, 5000);
}

// Handle form submission - SIMULATED PAYMENT (No actual redirection)
function handleSubmit(event) {
    event.preventDefault();
    
    // Validate all required fields
    if (!validateDates()) {
        showNotification('Please fix the date errors before submitting', 'error');
        return;
    }
    
    const roomType = document.getElementById('roomType').value;
    if (!roomType) {
        showNotification('Please select a room type', 'error');
        document.getElementById('roomType').focus();
        return;
    }
    
    // Validate personal information
    const fullName = document.getElementById('fullName').value.trim();
    const email = document.getElementById('email').value.trim();
    const phone = document.getElementById('phone').value.trim();
    
    if (!fullName) {
        showNotification('Please enter your full name', 'error');
        document.getElementById('fullName').focus();
        return;
    }
    
    if (!email || !isValidEmail(email)) {
        showNotification('Please enter a valid email address', 'error');
        document.getElementById('email').focus();
        return;
    }
    
    // Indian phone validation
    if (!phone || !isValidIndianPhone(phone)) {
        showNotification('Please enter a valid Indian mobile number (+91 followed by 10 digits)', 'error');
        document.getElementById('phone').focus();
        document.getElementById('phone').style.borderColor = '#dc2626';
        return;
    }
    
    // Get all form data
    const bookingData = {
        checkin: document.getElementById('checkin').value,
        checkout: document.getElementById('checkout').value,
        roomType: document.getElementById('roomType').options[document.getElementById('roomType').selectedIndex].text,
        roomTypeValue: document.getElementById('roomType').value,
        adults: document.getElementById('adults').value,
        children: document.getElementById('children').value,
        fullName: fullName,
        email: email,
        phone: phone,
        specialRequests: document.getElementById('specialRequests').value,
        total: calculateTotal(),
        stayDuration: getStayDuration(),
        bookingId: generateBookingId(),
        timestamp: new Date().toISOString()
    };
    
    // Store booking data temporarily
    sessionStorage.setItem('currentBooking', JSON.stringify(bookingData));
    
    // Show payment simulation modal
    showPaymentModal(bookingData);
}

// Show payment modal instead of redirecting
function showPaymentModal(bookingData) {
    // Create modal overlay
    const overlay = document.createElement('div');
    overlay.id = 'paymentOverlay';
    overlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0,0,0,0.8);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 9999;
        padding: 20px;
    `;
    
    // Create modal content
    const modal = document.createElement('div');
    modal.style.cssText = `
        background: white;
        border-radius: 20px;
        padding: 40px;
        max-width: 500px;
        width: 100%;
        max-height: 90vh;
        overflow-y: auto;
        position: relative;
        border: 3px solid #D4AF37;
    `;
    
    // Format dates for display
    const checkinDate = new Date(bookingData.checkin).toLocaleDateString('en-IN', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    
    const checkoutDate = new Date(bookingData.checkout).toLocaleDateString('en-IN', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    
    modal.innerHTML = `
        <button id="closeModal" style="position: absolute; top: 15px; right: 15px; background: none; border: none; font-size: 24px; cursor: pointer; color: #666;">×</button>
        
        <div style="text-align: center; margin-bottom: 30px;">
            <div style="background: linear-gradient(135deg, #1a1a2e, #1e40af); color: white; padding: 25px; border-radius: 15px; margin-bottom: 20px;">
                <h2 style="color: #D4AF37; margin: 0 0 10px 0; font-family: 'Playfair Display', serif;">
                    <i class="fas fa-credit-card"></i> Secure Payment
                </h2>
                <p style="color: #cbd5e1; margin: 0;">Complete your booking with secure payment</p>
            </div>
            
            <div style="background: #f8fafc; padding: 20px; border-radius: 10px; margin-bottom: 20px; text-align: left;">
                <h3 style="color: #800000; margin-top: 0;">
                    <i class="fas fa-receipt"></i> Booking Summary
                </h3>
                <div style="display: grid; gap: 10px;">
                    <div style="display: flex; justify-content: space-between;">
                        <span style="color: #555;">Booking ID:</span>
                        <span style="font-weight: bold; color: #1e40af;">${bookingData.bookingId}</span>
                    </div>
                    <div style="display: flex; justify-content: space-between;">
                        <span style="color: #555;">Guest:</span>
                        <span style="font-weight: bold;">${bookingData.fullName}</span>
                    </div>
                    <div style="display: flex; justify-content: space-between;">
                        <span style="color: #555;">Room:</span>
                        <span>${bookingData.roomType}</span>
                    </div>
                    <div style="display: flex; justify-content: space-between;">
                        <span style="color: #555;">Dates:</span>
                        <span>${checkinDate} to ${checkoutDate}</span>
                    </div>
                    <div style="display: flex; justify-content: space-between;">
                        <span style="color: #555;">Duration:</span>
                        <span>${bookingData.stayDuration} night${bookingData.stayDuration !== 1 ? 's' : ''}</span>
                    </div>
                    <div style="display: flex; justify-content: space-between; border-top: 2px solid #e5e7eb; padding-top: 10px; margin-top: 10px; font-size: 1.2rem; font-weight: bold; color: #138808;">
                        <span>Total Amount:</span>
                        <span>₹${formatIndianCurrency(bookingData.total)}</span>
                    </div>
                </div>
            </div>
            
            <div style="background: #f0f9ff; padding: 20px; border-radius: 10px; margin-bottom: 25px; text-align: left;">
                <h4 style="color: #0369a1; margin-top: 0;">
                    <i class="fas fa-shield-alt"></i> Select Payment Method
                </h4>
                <div style="display: flex; flex-direction: column; gap: 10px;">
                    <label style="display: flex; align-items: center; gap: 10px; padding: 15px; border: 2px solid #d1d5db; border-radius: 8px; cursor: pointer;">
                        <input type="radio" name="paymentMethod" value="card" checked style="accent-color: #138808;">
                        <div style="flex: 1;">
                            <div style="font-weight: bold; color: #333;">Credit/Debit Card</div>
                            <div style="font-size: 0.9rem; color: #666;">Visa, Mastercard, RuPay</div>
                        </div>
                        <i class="fas fa-credit-card" style="color: #1e40af;"></i>
                    </label>
                    
                    <label style="display: flex; align-items: center; gap: 10px; padding: 15px; border: 2px solid #d1d5db; border-radius: 8px; cursor: pointer;">
                        <input type="radio" name="paymentMethod" value="upi" style="accent-color: #138808;">
                        <div style="flex: 1;">
                            <div style="font-weight: bold; color: #333;">UPI</div>
                            <div style="font-size: 0.9rem; color: #666;">Google Pay, PhonePe, Paytm</div>
                        </div>
                        <i class="fas fa-mobile-alt" style="color: #FF9933;"></i>
                    </label>
                    
                    <label style="display: flex; align-items: center; gap: 10px; padding: 15px; border: 2px solid #d1d5db; border-radius: 8px; cursor: pointer;">
                        <input type="radio" name="paymentMethod" value="netbanking" style="accent-color: #138808;">
                        <div style="flex: 1;">
                            <div style="font-weight: bold; color: #333;">Net Banking</div>
                            <div style="font-size: 0.9rem; color: #666;">All Indian Banks</div>
                        </div>
                        <i class="fas fa-university" style="color: #800000;"></i>
                    </label>
                </div>
            </div>
            
            <div style="display: flex; gap: 15px; justify-content: center;">
                <button id="confirmPayment" style="background: linear-gradient(135deg, #138808, #16a34a); color: white; border: none; padding: 16px 40px; border-radius: 10px; font-size: 1.1rem; font-weight: bold; cursor: pointer; display: flex; align-items: center; gap: 10px; transition: all 0.3s;">
                    <i class="fas fa-lock"></i> Confirm Payment
                </button>
                <button id="cancelPayment" style="background: white; color: #800000; border: 2px solid #800000; padding: 16px 30px; border-radius: 10px; font-size: 1rem; font-weight: bold; cursor: pointer; transition: all 0.3s;">
                    Cancel
                </button>
            </div>
            
            <div style="margin-top: 25px; padding: 15px; background: #fefce8; border-radius: 10px; border-left: 4px solid #FF9933;">
                <p style="margin: 0; color: #92400e; font-size: 0.9rem;">
                    <i class="fas fa-info-circle"></i> This is a demo payment gateway. No actual payment will be processed.
                </p>
            </div>
        </div>
    `;
    
    overlay.appendChild(modal);
    document.body.appendChild(overlay);
    
    // Add event listeners
    document.getElementById('closeModal').addEventListener('click', () => {
        document.body.removeChild(overlay);
    });
    
    document.getElementById('cancelPayment').addEventListener('click', () => {
        document.body.removeChild(overlay);
        showNotification('Payment cancelled. You can modify your booking.', 'error');
    });
    
    document.getElementById('confirmPayment').addEventListener('click', () => {
        simulatePaymentProcessing(bookingData);
    });
}

// Simulate payment processing
function simulatePaymentProcessing(bookingData) {
    const confirmBtn = document.getElementById('confirmPayment');
    const originalText = confirmBtn.innerHTML;
    
    // Show processing state
    confirmBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
    confirmBtn.disabled = true;
    
    // Simulate API call delay
    setTimeout(() => {
        // Show success message
        const modal = document.querySelector('#paymentOverlay > div');
        modal.innerHTML = `
            <div style="text-align: center; padding: 40px 20px;">
                <div style="width: 80px; height: 80px; background: #16a34a; color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 25px; font-size: 2.5rem;">
                    <i class="fas fa-check"></i>
                </div>
                
                <h2 style="color: #138808; margin-bottom: 15px; font-family: 'Playfair Display', serif;">
                    Payment Successful!
                </h2>
                
                <p style="color: #555; margin-bottom: 25px;">
                    Your booking at Royal Indian Hotels has been confirmed.
                </p>
                
                <div style="background: #f0f9ff; padding: 25px; border-radius: 15px; margin-bottom: 30px; text-align: left; border: 2px solid #dbeafe;">
                    <h3 style="color: #1e40af; margin-top: 0;">
                        <i class="fas fa-check-circle"></i> Booking Confirmed
                    </h3>
                    <div style="display: grid; gap: 12px;">
                        <div style="display: flex; justify-content: space-between;">
                            <span style="color: #555;">Booking ID:</span>
                            <span style="font-weight: bold; color: #1e40af; font-family: monospace;">${bookingData.bookingId}</span>
                        </div>
                        <div style="display: flex; justify-content: space-between;">
                            <span style="color: #555;">Amount Paid:</span>
                            <span style="font-weight: bold; color: #138808;">₹${formatIndianCurrency(bookingData.total)}</span>
                        </div>
                        <div style="display: flex; justify-content: space-between;">
                            <span style="color: #555;">Payment Mode:</span>
                            <span>Credit Card</span>
                        </div>
                        <div style="display: flex; justify-content: space-between;">
                            <span style="color: #555;">Transaction ID:</span>
                            <span style="font-family: monospace;">TXN${Math.random().toString(36).substr(2, 12).toUpperCase()}</span>
                        </div>
                    </div>
                </div>
                
                <div style="background: #fefce8; padding: 20px; border-radius: 10px; margin-bottom: 30px; border-left: 4px solid #FF9933;">
                    <h4 style="color: #92400e; margin-top: 0;">
                        <i class="fas fa-envelope"></i> Next Steps
                    </h4>
                    <p style="color: #92400e; margin: 0; font-size: 0.95rem;">
                        A confirmation email has been sent to <strong>${bookingData.email}</strong> with your booking details and e-receipt.
                    </p>
                </div>
                
                <div style="display: flex; gap: 15px; justify-content: center; flex-wrap: wrap;">
                    <button id="printReceipt" style="background: linear-gradient(135deg, #1e40af, #3730a3); color: white; border: none; padding: 14px 30px; border-radius: 10px; font-size: 1rem; font-weight: bold; cursor: pointer; display: flex; align-items: center; gap: 10px;">
                        <i class="fas fa-print"></i> Print Receipt
                    </button>
                    <button id="newBooking" style="background: white; color: #138808; border: 2px solid #138808; padding: 14px 30px; border-radius: 10px; font-size: 1rem; font-weight: bold; cursor: pointer; display: flex; align-items: center; gap: 10px;">
                        <i class="fas fa-plus"></i> New Booking
                    </button>
                    <button id="closeSuccess" style="background: white; color: #555; border: 2px solid #d1d5db; padding: 14px 30px; border-radius: 10px; font-size: 1rem; font-weight: bold; cursor: pointer;">
                        Close
                    </button>
                </div>
            </div>
        `;
        
        // Add event listeners for success modal
        document.getElementById('printReceipt').addEventListener('click', () => {
            printBookingConfirmation(bookingData);
        });
        
        document.getElementById('newBooking').addEventListener('click', () => {
            document.body.removeChild(overlay);
            resetForm();
            showNotification('Start a new booking!', 'success');
        });
        
        document.getElementById('closeSuccess').addEventListener('click', () => {
            document.body.removeChild(overlay);
        });
        
        // Show success notification
        showNotification('Booking confirmed! Check your email for details.', 'success');
        
        // Clear session storage
        sessionStorage.removeItem('currentBooking');
        
    }, 2000);
}

// Print booking confirmation
function printBookingConfirmation(bookingData) {
    const printWindow = window.open('', '_blank');
    const checkinDate = new Date(bookingData.checkin).toLocaleDateString('en-IN', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    const checkoutDate = new Date(bookingData.checkout).toLocaleDateString('en-IN', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    
    printWindow.document.write(`
        <html>
        <head>
            <title>Booking Confirmation - ${bookingData.bookingId}</title>
            <style>
                body { font-family: Arial, sans-serif; padding: 30px; color: #333; }
                .header { text-align: center; margin-bottom: 30px; border-bottom: 3px solid #FF9933; padding-bottom: 20px; }
                .hotel-name { color: #800000; font-size: 28px; font-weight: bold; margin-bottom: 10px; }
                .confirmation-title { color: #138808; font-size: 22px; margin: 15px 0; }
                .details { margin: 25px 0; }
                .detail-row { display: flex; justify-content: space-between; margin: 12px 0; padding: 8px 0; border-bottom: 1px dashed #ccc; }
                .total { font-weight: bold; font-size: 18px; border-top: 2px solid #000; padding-top: 15px; margin-top: 20px; }
                .footer { margin-top: 40px; text-align: center; color: #666; font-size: 14px; border-top: 1px solid #ccc; padding-top: 20px; }
                .thank-you { color: #138808; font-weight: bold; font-size: 16px; margin: 20px 0; }
                .contact-info { background: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0; }
                @media print {
                    .no-print { display: none !important; }
                }
            </style>
        </head>
        <body>
            <div class="header">
                <div class="hotel-name">Royal Indian Hotels</div>
                <div class="confirmation-title">BOOKING CONFIRMATION</div>
                <div>Confirmation ID: <strong>${bookingData.bookingId}</strong></div>
                <div>Date: ${new Date().toLocaleDateString('en-IN')}</div>
            </div>
            
            <div class="details">
                <div class="detail-row">
                    <span>Guest Name:</span>
                    <span><strong>${bookingData.fullName}</strong></span>
                </div>
                <div class="detail-row">
                    <span>Room Type:</span>
                    <span>${bookingData.roomType}</span>
                </div>
                <div class="detail-row">
                    <span>Check-in:</span>
                    <span>${checkinDate} (After 2:00 PM)</span>
                </div>
                <div class="detail-row">
                    <span>Check-out:</span>
                    <span>${checkoutDate} (Before 12:00 PM)</span>
                </div>
                <div class="detail-row">
                    <span>Stay Duration:</span>
                    <span>${bookingData.stayDuration} night${bookingData.stayDuration !== 1 ? 's' : ''}</span>
                </div>
                <div class="detail-row">
                    <span>Guests:</span>
                    <span>${parseInt(bookingData.adults) + parseInt(bookingData.children)} (${bookingData.adults} adults, ${bookingData.children} children)</span>
                </div>
                <div class="detail-row">
                    <span>Contact Email:</span>
                    <span>${bookingData.email}</span>
                </div>
                <div class="detail-row">
                    <span>Contact Phone:</span>
                    <span>${bookingData.phone}</span>
                </div>
                ${bookingData.specialRequests ? `
                <div class="detail-row">
                    <span>Special Requests:</span>
                    <span>${bookingData.specialRequests}</span>
                </div>
                ` : ''}
                <div class="detail-row total">
                    <span>Total Amount Paid:</span>
                    <span>₹${formatIndianCurrency(bookingData.total)}</span>
                </div>
            </div>
            
            <div class="thank-you">
                Thank you for choosing Royal Indian Hotels!
            </div>
            
            <div class="contact-info">
                <strong>For any queries, contact:</strong><br>
                Royal Indian Hotels Reservations<br>
                Phone: +91 11 2345 6789 | Email: reservations@royalindianhotels.com<br>
                Address: Connaught Place, New Delhi, India
            </div>
            
            <div class="footer">
                <p>This is an electronically generated receipt. No signature required.</p>
                <p>Printed on: ${new Date().toLocaleDateString('en-IN', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                })}</p>
            </div>
            
            <button class="no-print" onclick="window.print()" style="background: #138808; color: white; border: none; padding: 12px 25px; border-radius: 5px; cursor: pointer; font-size: 16px; margin-top: 20px;">Print this confirmation</button>
            <button class="no-print" onclick="window.close()" style="background: #666; color: white; border: none; padding: 12px 25px; border-radius: 5px; cursor: pointer; font-size: 16px; margin-top: 20px; margin-left: 10px;">Close window</button>
        </body>
        </html>
    `);
    printWindow.document.close();
}

// Helper function to validate email
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Get stay duration in nights
function getStayDuration() {
    const checkin = new Date(document.getElementById('checkin').value);
    const checkout = new Date(document.getElementById('checkout').value);
    
    if (checkin && checkout && checkout > checkin) {
        const timeDiff = checkout.getTime() - checkin.getTime();
        return Math.ceil(timeDiff / (1000 * 3600 * 24));
    }
    return 0;
}

// Generate random booking ID
function generateBookingId() {
    const prefix = 'RIH';
    const date = new Date();
    const dateStr = date.getFullYear().toString().substr(2) + 
                   (date.getMonth() + 1).toString().padStart(2, '0') + 
                   date.getDate().toString().padStart(2, '0');
    const random = Math.random().toString(36).substr(2, 6).toUpperCase();
    return `${prefix}${dateStr}${random}`;
}

// Reset form
function resetForm() {
    // Reset the form
    document.getElementById('bookingForm').reset();
    
    // Reset dates to defaults
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dayAfterTomorrow = new Date();
    dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 2);
    
    document.getElementById('checkin').valueAsDate = tomorrow;
    document.getElementById('checkout').valueAsDate = dayAfterTomorrow;
    
    // Clear errors
    document.querySelectorAll('.error-message').forEach(el => el.textContent = '');
    document.querySelectorAll('input, select, textarea').forEach(el => el.style.borderColor = '');
    
    // Reset summary
    document.getElementById('summary-room').textContent = 'Not selected';
    document.getElementById('summary-dates').textContent = 'Not selected';
    document.getElementById('summary-guests').textContent = '2';
    document.getElementById('summary-duration').textContent = '0 nights';
    document.getElementById('summary-room-charges').innerHTML = '<span class="currency">₹0</span>';
    document.getElementById('summary-tax').innerHTML = '<span class="currency">₹0</span>';
    document.getElementById('summary-fee').innerHTML = '<span class="currency">₹500</span>';
    document.getElementById('summary-total').innerHTML = '<span class="currency">₹0</span>';
    document.getElementById('stay-duration').innerHTML = '<i class="fas fa-clock"></i> Select dates to calculate your stay duration';
    document.getElementById('guest-total').innerHTML = '<i class="fas fa-users"></i> Total guests: 2';
    
    showNotification('Form has been reset. You can start a new booking.', 'success');
}