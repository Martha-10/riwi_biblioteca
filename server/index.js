import cors from "cors"
import express from "express"
import { pool } from "./conection_db.js"

const app = express()

// CORS mejorado - permite cualquier origen en desarrollo
app.use(cors({
    origin: true,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS']
}))

app.use(express.json()) // permite que Express interprete automáticamente el body en JSON cuando recibes una petición POST o PUT.

// Endpoint de prueba
app.get('/', (req, res) => {
    res.json({ message: "Server is running! 🚀" });
});

app.get('/loans', async (req, res) => {
    try {
        const [rows] = await pool.query(`
        SELECT 
            p.id_loan,
            p.id_user,
            p.isbn,
            p.loan_date,
            p.return_date,
            p.state,
            u.full_name AS user,
            l.title AS book
        FROM loans p
        LEFT JOIN users u ON p.id_user = u.id_user
        LEFT JOIN books l ON p.isbn = l.isbn
        `);

        res.json(rows);

    } catch (error) {
        res.status(500).json({
            status: 'error',
            endpoint: req.originalUrl,
            method: req.method,
            message: error.message
        });
    }
});

app.get('/loans/:id_loan', async (req, res) => {
    try {
        const { id_loan } = req.params

        const [rows] = await pool.query(`
        SELECT 
            p.id_loan,
            p.id_user,
            p.isbn,
            p.loan_date,
            p.return_date,
            p.state,
            u.full_name AS user,
            l.title AS book
        FROM loans p
        LEFT JOIN users u ON p.id_user = u.id_user
        LEFT JOIN books l ON p.isbn = l.isbn WHERE p.id_loan = ?
        `, [id_loan]);

        res.json(rows[0]);
    } catch (error) {
        res.status(500).json({
            status: 'error',
            endpoint: req.originalUrl,
            method: req.method,
            message: error.message
        });
    }
});

app.post('/loans', async (req, res) => {
    try {
        console.log('📝 Received POST request:', req.body); // Debug log

        const {
            id_user,
            isbn,
            loan_date,
            return_date,
            state
        } = req.body

        const query = `
        INSERT INTO loans 
        (id_user, isbn, loan_date, return_date, state)
        VALUES (?, ?, ?, ?, ?)
        `
        const values = [
            id_user,
            isbn,
            loan_date,
            return_date,
            state
        ]

        const [result] = await pool.query(query, values)

        res.status(201).json({
            message: "Loan created successfully",
            id: result.insertId
        })
    } catch (error) {
        console.error('❌ POST Error:', error); // Debug log
        res.status(500).json({
            status: 'error',
            endpoint: req.originalUrl,
            method: req.method,
            message: error.message
        });
    }
})

app.put('/loans/:id_loan', async (req, res) => {
    try {
        const { id_loan } = req.params

        const {
            id_user,
            isbn,
            loan_date,
            return_date,
            state
        } = req.body

        const query = `
        UPDATE loans SET 
            id_user = ?,
            isbn = ?,
            loan_date = ?,
            return_date = ?,
            state = ?
        WHERE id_loan = ?
        `
        const values = [
            id_user,
            isbn,
            loan_date,
            return_date,
            state,
            id_loan
        ]

        const [result] = await pool.query(query, values)

        if (result.affectedRows != 0) {
            return res.json({ message: "Loan updated successfully" })
        }
    } catch (error) {
        res.status(500).json({
            status: 'error',
            endpoint: req.originalUrl,
            method: req.method,
            message: error.message
        });
    }
})

app.delete('/loans/:id_loan', async (req, res) => {
    try {
        const { id_loan } = req.params

        const query = `DELETE FROM loans WHERE id_loan = ?`
        const values = [id_loan]

        const [result] = await pool.query(query, values)

        if (result.affectedRows != 0) {
            return res.json({ message: "Loan deleted successfully" })
        }
    } catch (error) {
        res.status(500).json({
            status: 'error',
            endpoint: req.originalUrl,
            method: req.method,
            message: error.message
        });
    }
})

//Inicio del servidor cuando este todo listo
app.listen(3000, () => {
    console.log("🚀 Server ready at http://localhost:3000");
    console.log("📊 Test the API at http://localhost:3000/loans");
})