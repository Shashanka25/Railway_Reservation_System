<div align="center">
  <h1>🚆 IRCTE</h1>
  <p><b>Modern Railway Reservation System</b></p>
  <p><i>A next-generation web application designed to provide a premium, high-speed train booking experience.</i></p>
</div>

---

## 🌟 Overview

**IRCTE** (Indian Railway Catering and Tourism Experience) is built to elevate the standard booking process. It is a demonstration: trains, fares and tickets are examples, nothing is charged, and it is not affiliated with IRCTC or Indian Railways. Powered by Next.js and Tailwind CSS, it offers a seamless, cinematic user interface for searching routes, selecting classes, and choosing seats. 

## ✨ Features

### 🔍 Dynamic Search Flow
Search for trains with destination, date, and class preferences. URL-synchronized parameters ensure your search state perfectly persists across page reloads.

### 💺 Interactive Seat Selection
Features visual layout mapping of train coaches. The interface automatically adapts the layout based on travel class (e.g., 2x2 grid for Executive Chair Car, and 2+3 layout for Sleeper classes).

### ⚙️ Context-Aware Engine & UI
* **Seat Preference Engine:** Context-aware dropdowns offer smart selections like Aisle/Window options for Chair Cars, and Lower/Middle/Upper/Side options for Sleeper classes.
* **Algorithmic Distance Calculation:** Uses string hashing to dynamically generate consistent distances and trip durations based on your selected departure and arrival stations.
* **🎬 Cinematic UI/UX:** Built with the latest Tailwind CSS v4, featuring glassmorphism, smooth micro-animations, dynamic gradients, and responsive "Bento Box" layouts.

## 🛠️ Tech Stack

| Category | Technology |
| :--- | :--- |
| **Framework** | Next.js (App Router) |
| **Library** | React 19 |
| **Styling** | Tailwind CSS v4 |
| **Language** | TypeScript |

## 🚀 Getting Started

First, install the project dependencies:

```bash
npm install
```

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3015](http://localhost:3015) with your browser to see the result.

## Project Structure

- `src/app/page.tsx`: The stunning landing page featuring the hero section and initial search form.
- `src/app/search/page.tsx`: Search results page displaying available trains, dynamic journey durations, and class availability.
- `src/app/seat-selection/page.tsx`: The interactive seat mapper and trip summary sidebar, complete with preference selection.
- `src/app/review/page.tsx`: Passenger details and the demo checkout.
- `src/app/ticket/page.tsx`: The ticket with its QR code, ready to print or save as a PDF.
- `src/lib/booking.ts`: Trains, fares, seats and the trip that travels between the pages in the URL.
- `src/lib/useBooking.ts`: The last booking, kept until the browser tab is closed.
- `src/app/globals.css`: Global Tailwind directives and CSS variables.

## 📄 License

MIT License

---

## 💡 Author

Shashanka Biswas

---

## ⭐ Support

If you like this project, give it a ⭐ on GitHub!

