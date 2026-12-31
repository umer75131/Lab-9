# Student CRUD

Umer Nasem, 23FA-030-ST

React, Express and MySQL app with search, messages and indexes.

## How to run

    mysql -u root -p < backend/database.sql

    cd backend
    npm install
    (set the DB_PASSWORD environment variable to your MySQL password)
    npm start

    cd frontend      (second terminal)
    npm install
    npm start

## Notes

- `node benchmark.js` in the backend folder compares query time with and without the index.

Suggested commit message: `feat: MySQL + Full Stack App with CRUD Operations`
