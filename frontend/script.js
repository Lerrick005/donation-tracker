const API_BASE_URL = 'http://127.0.0.1:5000/api/donations';

const donationForm = document.getElementById('donationForm');
const donationsTableBody = document.getElementById('donationsTableBody');
const totalAmountElement = document.getElementById('totalAmount');
const loadingMessage = document.getElementById('loadingMessage');
const noDonationsMessage = document.getElementById('noDonationsMessage');
const donationsTable = document.getElementById('donationsTable');

// Format currency in KES
function formatCurrency(amount) {
    return `KES ${amount}`;
}

// Format date
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleString();
}

// Load donations and total
async function loadDonations() {
    try {
        loadingMessage.classList.remove('hidden');
        donationsTable.classList.add('hidden');
        noDonationsMessage.classList.add('hidden');

        const [donationsResponse, totalResponse] = await Promise.all([
            fetch(API_BASE_URL),
            fetch(`${API_BASE_URL}/total`)
        ]);

        if (!donationsResponse.ok || !totalResponse.ok) {
            throw new Error('Failed to fetch data');
        }

        const donations = await donationsResponse.json();
        const totalData = await totalResponse.json();

        totalAmountElement.textContent = formatCurrency(totalData.totalAmount);

        updateDonationsTable(donations);

    } catch (error) {
        console.error('Error loading donations:', error);
        alert('Error loading donations. Please try again.');
    } finally {
        loadingMessage.classList.add('hidden');
    }
}

// Update table
function updateDonationsTable(donations) {
    if (!donations || donations.length === 0) {
        noDonationsMessage.classList.remove('hidden');
        donationsTable.classList.add('hidden');
        return;
    }

    donationsTable.classList.remove('hidden');
    noDonationsMessage.classList.add('hidden');

    donationsTableBody.innerHTML = donations.map(donation => `
        <tr>
            <td>${donation.name}</td>
            <td>${formatCurrency(donation.amount)}</td>
            <td>${donation.message || 'No message'}</td>
            <td>${formatDate(donation.date)}</td>
        </tr>
    `).join('');
}

// Handle form submit
donationForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const formData = new FormData(donationForm);
    const donationData = {
        name: formData.get('name').trim(),
        amount: parseFloat(formData.get('amount')),
        message: formData.get('message').trim()
    };

    if (!donationData.name || donationData.amount <= 0) {
        alert('Enter a valid name and amount');
        return;
    }

    try {
        const response = await fetch(API_BASE_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(donationData)
        });

        if (!response.ok) throw new Error('Failed to submit donation');

        donationForm.reset();
        await loadDonations();
        alert('Thank you for your donation!');

    } catch (error) {
        console.error(error);
        alert('Error submitting donation. Please try again.');
    }
});

document.addEventListener('DOMContentLoaded', loadDonations);
