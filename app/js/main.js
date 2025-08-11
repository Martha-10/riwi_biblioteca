const API_URL = "http://localhost:3000/loans";
const tableLoans = document.getElementById("tableLoans");
const loanForm = document.getElementById("loanForm");

// Cargar lista
async function loadLoans() {
    try {
        const res = await fetch(API_URL);
        const data = await res.json();

        tableLoans.innerHTML = "";
        data.forEach(p => {
            tableLoans.innerHTML += `
                <tr>
                    <td>${p.id_loan}</td>
                    <td>${p.user}</td>
                    <td>${p.book}</td>
                    <td>${p.loan_date}</td>
                    <td>${p.return_date}</td>
                    <td>${p.state}</td>
                    <td>
                        <button class="btn btn-warning btn-sm" onclick="editLoan(${p.id_loan})">Edit</button>
                        <button class="btn btn-danger btn-sm" onclick="deleteLoan(${p.id_loan})">Delete</button>
                    </td>
                </tr>
            `;
        });
    } catch (error) {
        console.error('Error loading loans:', error);
        tableLoans.innerHTML = '<tr><td colspan="7">Error loading data. Make sure the server is running.</td></tr>';
    }
}

// Guardar / Actualizar
loanForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const loan = {
        id_user: document.getElementById("id_user").value,
        isbn: document.getElementById("isbn").value,
        loan_date: document.getElementById("loan_date").value,
        return_date: document.getElementById("return_date").value,
        state: document.getElementById("state").value
    };

    const id_loan = document.getElementById("id_loan").value;

    try {
        let response;
        
        if (id_loan) {
            // UPDATE
            response = await fetch(`${API_URL}/${id_loan}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(loan)
            });
        } else {
            // CREATE
            console.log('📤 Sending loan data:', loan); // Debug log
            response = await fetch(API_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(loan)
            });
        }

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const result = await response.json();
        console.log('✅ Server response:', result); // Debug log

        loanForm.reset();
        document.getElementById("id_loan").value = ""; // Clear hidden field
        loadLoans();
        alert('Loan saved successfully!');
        
    } catch (error) {
        console.error('❌ Error saving loan:', error);
        
        if (error.message.includes('Failed to fetch')) {
            alert('❌ Cannot connect to server. Make sure:\n1. Server is running (node server/index.js)\n2. Server is on http://localhost:3000');
        } else {
            alert(`❌ Error: ${error.message}`);
        }
    }
});

// Edit
window.editLoan = async (id) => {
    try {
        const res = await fetch(`${API_URL}/${id}`);
        const p = await res.json();

        document.getElementById("id_loan").value = p.id_loan;
        document.getElementById("id_user").value = p.id_user;
        document.getElementById("isbn").value = p.isbn;
        document.getElementById("loan_date").value = p.loan_date.split("T")[0];
        document.getElementById("return_date").value = p.return_date.split("T")[0];
        document.getElementById("state").value = p.state;
    } catch (error) {
        console.error('Error loading loan for edit:', error);
        alert('Error loading loan data.');
    }
};

// Delete - CORREGIDO: era "deleteloan" ahora es "deleteLoan"
window.deleteLoan = async (id) => {
    if (confirm("¿Are you sure you want to delete this loan?")) {
        try {
            await fetch(`${API_URL}/${id}`, { method: "DELETE" });
            loadLoans();
        } catch (error) {
            console.error('Error deleting loan:', error);
            alert('Error deleting loan.');
        }
    }
};

// Inicializar
loadLoans();