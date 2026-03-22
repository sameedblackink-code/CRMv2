# 🚀 CRM Portability & Deployment Guide

This guide details exactly how to move your **Customize CRM v2** from this machine to your office laptop or any other device while keeping all your **Live Leads, Users, and Settings** intact.

---

## 🛠️ Phase 1: Preparation (Current Machine)

### 1. Export your Live Database
Since your CRM uses **PostgreSQL**, the data lives in the database service, not just the files. You must export it to a file.
Open your terminal and run:
```powershell
pg_dump -U postgres crm > crm_backup.sql
```
*Note: This will create a `crm_backup.sql` file in your root project directory.*

### 2. Copying to USB
Copy the entire `Customize CRM v2` folder to your USB drive, **EXCLUDING** these heavy folders to save time and space:
*   `node_modules/` (System will rebuild this)
*   `.next/` (System will rebuild this)

---

## 💻 Phase 2: Setup (New/Office Laptop)

### 1. Prerequisites
Ensure the following are installed:
1.  **Node.js** (LTS version)
2.  **PostgreSQL** (Create a database named `crm`)
3.  **Git** (Recommended)

### 2. Restore the Database
Copy the folder from USB to your local drive. Open a terminal in that folder and run:
```powershell
psql -U postgres -d crm -f crm_backup.sql
```
*This imports all your Leads, Organizations, Deals, and Audit Logs exactly as they were.*

### 3. Initialize the Application
Run these commands in order:
```powershell
# 1. Install dependencies
npm install

# 2. Sync Prisma schema
npx prisma generate

# 3. Start the CRM
npm run dev
```

---

## 🛡️ Critical Configuration Check
Verify that your `.env` file on the new machine matches your local setup:
*   `DATABASE_URL`: Ensure the password matches your new PostgreSQL installation.
*   `NEXTAUTH_SECRET`: Keep this the same as your current file.

---

## 🏁 You are Ready!
Your CRM is now fully portable. Simply repeat the `pg_dump` and `psql` steps whenever you want to sync the latest data between your home and office.

**Need Help?** Just ask Antigravity!
