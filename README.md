# 🌊 DRIFT: Against the Flow

A flood navigation and disaster reporting website for the Philippines. DRIFT helps communities check flood risk by barangay, find safer routes, report flooding, and prepare for emergencies, even when offline.

🎓 Built by students of **PHINMA University of Pangasinan** (CITE, Class of 2026) in Dagupan City.

## ✨ Features

- 🗺️ **Live map and safe route search** (Leaflet map on the home page)
- 🚨 **Flash Alerts** by barangay, with Normal, Moderate and Critical risk levels
- 📝 **Report Flood**: submit real-time reports of local flood conditions
- 📴 **Offline Survival**: export critical safety info as a CSV for offline use
- 📞 **Emergency Hub**: hotlines and emergency contacts
- 📖 **System Guide**: step-by-step walkthrough of how to use the system
- 👤 **Accounts**: sign in, profile photo and username, **My Reports**, and **My Team**
- 💎 **Pro plans page** (Basic and DRIFT Pro) shown when the free trial ends
- 🛠️ **Admin dashboard**: overview, assistance, flood reports and user management
- 👥 **Team pages** for each member of the group
- 📱 **Mobile responsive**: all pages are designed to work on phones, tablets and desktops

## 🧰 Tech Stack

- 🌐 HTML, CSS and vanilla JavaScript (no build step)
- 📍 [Leaflet](https://leafletjs.com/) for the map
- 🎨 [Font Awesome](https://fontawesome.com/) for icons
- 🔤 [Inter](https://fonts.google.com/specimen/Inter) font from Google Fonts

## 🚀 Getting Started

No installation is needed.

1. Download or clone this repository.
2. Open `index.html` in your browser.

For the best experience, use the **Live Server** extension in VS Code (right-click `index.html` and choose **Open with Live Server**).

🌍 An internet connection is needed for the map, icons and fonts, which load from CDNs.

## 📁 Project Structure

```
GUI Website DR/
├── index.html              Home page
├── css/
│   ├── style.css           Main site styles
│   └── admin.css           Admin dashboard styles
├── js/
│   └── script.js           Main site logic
├── pages/
│   ├── landing.html        Loading / splash screen
│   ├── login.html          Sign in / sign up
│   ├── pro.html            Pricing plans
│   ├── admin/
│   │   ├── login.html      Admin sign in
│   │   └── dashboard.html  Admin dashboard
│   └── team/               One page per team member
├── assets/images/          Logos, guide screenshots and team photos
└── desktop-app/
    └── FloodLense2.java    Separate Java Swing desktop prototype
```

## 📌 Notes

- 💾 Accounts, reports and settings are stored in the browser's `localStorage`. This is a front-end project with no backend or database, so data stays on each device and is not shared between users.
- 🔗 The admin dashboard reads the same browser storage, so it only shows reports made in that same browser.
- ☕ `desktop-app/FloodLense2.java` is a standalone prototype and is not part of the website. It expects an `images.json` file that is not included in this repository.

## 👥 Team

🏫 BSITI-02, PHINMA University of Pangasinan

| | Name |
|---|---|
| 👨‍💻 | Jordan Escaño |
| 👩‍💻 | Stephanie Corpuz |
| 👨‍💻 | Troy Denver Aquino |
| 👨‍💻 | John Kyle Iglesias |
| 👨‍💻 | Ace Gozo |
