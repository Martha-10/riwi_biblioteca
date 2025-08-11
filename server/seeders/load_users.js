/*se encarga de cargar los users a la base de datos*/
import fs from 'fs';
import path from 'path';
import csv from 'csv-parser';
import { pool } from "../conection_db.js"

export async function loadUsersToTheBaseData() {
    const routerFile = path.resolve('server/data/01_users.csv');
    const users = [];

    return new Promise((resolve, reject) => {
        fs.createReadStream(routerFile)
            .pipe(csv({ 
                separator: ';',
                skipEmptyLines: true,
                mapHeaders: ({ header }) => header.trim().replace(/^\uFEFF/, '') // Eliminar BOM
            }))
            .on("data", (row) => {
                // Limpiar los nombres de las columnas
                const cleanRow = {};
                Object.keys(row).forEach(key => {
                    const cleanKey = key.trim().replace(/^\uFEFF/, '');
                    cleanRow[cleanKey] = row[key];
                });

                // Validar que los campos requeridos existan
                if (cleanRow.id_user && cleanRow.full_name && cleanRow.identification_number) {
                    users.push([
                        parseInt(cleanRow.id_user),
                        cleanRow.full_name.trim(),
                        cleanRow.identification_number.trim(),
                        cleanRow.email ? cleanRow.email.trim() : null,
                        cleanRow.phone_number ? cleanRow.phone_number.trim() : null
                    ]);
                } else {
                    console.log('⚠️ Skipping row with missing required fields:', cleanRow);
                }
            })
            .on('end', async () => {
                try {
                    if (users.length === 0) {
                        console.log('⚠️ No users to insert');
                        resolve();
                        return;
                    }

                    const sql = 'INSERT INTO users (id_user, full_name, identification_number, email, phone_number) VALUES ?';
                    const [result] = await pool.query(sql, [users]);

                    console.log(`✅ You entered ${result.affectedRows} users.`);
                    resolve();
                } catch (error) {
                    console.error('❌ Error trying to enter users:', error.message);
                    console.error('Sample data:', users.slice(0, 3));
                    reject(error);
                }
            })
            .on('error', (err) => {
                console.error('❌ Error trying to read the file CSV from users:', err.message);
                reject(err);
            });
    });
}