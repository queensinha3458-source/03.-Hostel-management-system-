<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0D9488&height=200&section=header&text=StayEase&fontSize=60&fontColor=ffffff&desc=Hostel%20Management%20System&descAlignY=62" width="100%" alt="StayEase — Hostel Management System" />

**Rooms, residents, check-ins and rent, all managed right in your browser.**

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)

[Features](#-features) • [How It Works](#-how-it-works) • [Quick Start](#-quick-start) • [Roadmap](#-roadmap)

</div>

---

## ✨ Features

<table>
<tr>
<td width="50%" valign="top">

### 📊 Dashboard
Total, occupied and available beds, active residents, collected and pending rent, plus the five latest rent records.

</td>
<td width="50%" valign="top">

### 🛏 Rooms
Add, edit, delete and search rooms with type, capacity and monthly rent. Occupied rooms cannot be deleted.

</td>
</tr>
<tr>
<td valign="top">

### 👥 Residents
Add, edit, delete and search residents. Checked-in residents must be checked out before deletion.

</td>
<td valign="top">

### 🔑 Check-In / Out
Assign residents only to rooms with free beds, record the check-in date and check out in one click.

</td>
</tr>
<tr>
<td valign="top">

### 💳 Rent & Fees
Add monthly bills, track Paid and Pending status and mark bills as paid. Amounts are in ৳.

</td>
<td valign="top">

### 🎨 Experience
Light and dark themes, mobile-friendly layout, JSON backup and restore, and demo data reset.

</td>
</tr>
</table>

---

## 🔄 How It Works

```mermaid
flowchart LR
    A[🛏 Add Room] --> C[🔑 Check-In]
    B[👤 Add Resident] --> C
    C --> D[🧾 Add Monthly Bill]
    D --> E{Paid?}
    E -- Yes --> F[✅ Collected]
    E -- No --> G[⏳ Pending]
    C --> H[🚪 Check-Out]
```

---

## 🚀 Quick Start

No installation or build step is needed.

```bash
git clone https://github.com/queensinha3458-source/03.-Hostel-management-system-.git
cd 03.-Hostel-management-system-
```

Open `index.html` in a modern browser. Sample data is loaded on first run.

<details>
<summary><b>🌐 Deploy with GitHub Pages</b></summary>
<br>

1. Go to **Settings → Pages**.
2. Choose **Deploy from a branch**.
3. Select `main` and `/ (root)`, then click **Save**.

</details>

<details>
<summary><b>📁 Project Structure</b></summary>
<br>

| File         | Purpose                        |
|--------------|--------------------------------|
| `index.html` | Layout, views and modals       |
| `style.css`  | Themes and responsive styles   |
| `script.js`  | App logic, rendering, storage  |
| `README.md`  | Documentation                  |

</details>

<details>
<summary><b>⚠️ Known Limitations</b></summary>
<br>

- Data stays in the current browser (`localStorage`). Clearing site data removes it.
- There is no login or user role system.
- The theme choice resets on reload.
- Input and imported files are not sanitized, so only import backups you trust.
- Dates are calculated in UTC, so they may differ from your local date.
- Duplicate room numbers, resident IDs and monthly bills are not blocked.
- Bill amounts are entered manually, not filled from the room rent.

</details>

---

## 🎯 Roadmap

- [ ] Sanitize user input and imported data
- [ ] Block duplicate rooms, IDs and bills
- [ ] Auto-fill bill amounts from room rent
- [ ] Use local time for dates
- [ ] Add authentication, backend and database

---

<div align="center">

### 🤝 Contributions are welcome

Fork the repository, create a branch and open a pull request.

**Made by [queensinha3458-source](https://github.com/queensinha3458-source)**

⭐ Star this repository if you find it useful

</div>
