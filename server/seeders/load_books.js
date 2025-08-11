/*se encarga de cargar los books a la base de datos*/
import fs from 'fs';
import path from 'path';
import csv from 'csv-parser';
import { pool } from "../conection_db.js"

export async function loadBooksToTheBaseData() {
    const routerFile = path.resolve('server/data/02_books.csv');
    const books = [];

    return new Promise((resolve, reject) => {
        fs.createReadStream(routerFile)
            .pipe(csv({ 
                separator: ';',
                skipEmptyLines: true,
                mapHeaders: ({ header }) => header.trim().replace(/^\uFEFF/, '') // Eliminar BOM
            }))
            .on("data", (row) => {
                // Limpiar los nombres de las columnas y valores
                const cleanRow = {};
                Object.keys(row).forEach(key => {
                    const cleanKey = key.trim().replace(/^\uFEFF/, '');
                    cleanRow[cleanKey] = row[key];
                });

                // Validar que los campos requeridos existan
                if (cleanRow.isbn && cleanRow.isbn.trim()) {
                    books.push([
                        cleanRow.isbn.trim(),
                        cleanRow.title ? cleanRow.title.trim() : 'Sin título',
                        cleanRow.year_of_publication || null,
                        cleanRow.author ? cleanRow.author.trim() : 'Autor desconocido'
                    ]);
                } else {
                    console.log('⚠️ Skipping row with missing ISBN:', cleanRow);
                }
            })
            .on('end', async () => {
                try {
                    if (books.length === 0) {
                        console.log('⚠️ No books to insert');
                        resolve();
                        return;
                    }

                    const sql = 'INSERT INTO books (isbn, title, year_of_publication, author) VALUES ?';
                    const [result] = await pool.query(sql, [books]);

                    console.log(`✅ You entered ${result.affectedRows} books.`);
                    resolve();
                } catch (error) {
                    console.error('❌ Error trying to enter books:', error.message);
                    console.error('Sample data:', books.slice(0, 3));
                    reject(error);
                }
            })
            .on('error', (err) => {
                console.error('❌ Error trying to read file CSV from books:', err.message);
                reject(err);
            });
    });
}