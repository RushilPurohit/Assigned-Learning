# EmployeeHub

EmployeeHub is a responsive employee directory built with React, Vite, and React Router. It uses local sample data and does not require a backend.

## Run locally

```sh
npm install
npm run dev
```

## Features

- Browse the employee directory and see the total employee count.
- Search by employee name, email, department, or designation.
- View employee contact, job, joining date, and salary details.
- Add and edit employee records with required-field validation.
- Delete employees after confirming the action.

The sample records are in `src/data/employees.js`. Changes made while the app is running are held in React state and reset to the sample data when the page is reloaded.
