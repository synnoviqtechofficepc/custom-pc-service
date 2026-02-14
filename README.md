# PC Builder Pro - Custom Gaming PCs & Components 🖥️

**PC Builder Pro** (formerly *CUSTOM PC BUILDER*) is a premium, high-performance web platform designed to empower enthusiasts and professionals to build their dream computers. It combines a sophisticated hardware configurator with an intelligent compatibility engine and a modern, accessible user interface.

## 🚀 Key Features

### 🛠️ Advanced PC Configurator
A multi-category selection system that allows users to pick every component of their build, including:
- **Processor (CPU)**: Filtered by brand and performance tier.
- **Graphics Card (GPU)**: Real-time selection for gaming and workstations.
- **Motherboard**: Automatically filtered based on CPU choice.
- **Memory (RAM)**: Support for DDR4 and DDR5 validation.
- **Storage, PSU, Case, and Cooling**: Full ecosystem selection.

### 🧠 Intelligent Compatibility Engine
The core of the application ensures that every build is technically sound:
- **Socket Matching**: Validates compatibility between CPU and Motherboard (e.g., LGA1700, AM5).
- **Power Estimation**: Calculates total wattage and compares it against the PSU capacity using an 80% safety load rule.
- **RAM Verification**: Checks if the motherboard supports the selected RAM type.

### 📊 Performance & Analytics
- **Performance Forecasting**: Categorizes builds into "Gaming", "Productivity", and "Workstation" tiers based on component synergy.
- **Real-time Price Calculation**: Dynamically updates the total cost as components are added or removed.

### 🌓 Premium User Experience
- **Global Theme Persistence**: Seamlessly toggle between **Dark** and **Light** modes.
- **RTL Support**: Full Right-to-Left layout support for global accessibility.
- **Responsive Design**: Optimized for everything from mobile phones up to 4K monitors.

---

## 📂 Project Structure & Significance

| File Group | Key Files | Significance |
| :--- | :--- | :--- |
| **Core HTML** | `index.html` | The landing page showcasing featured builds and services. |
| | `products.html` | The main shop interface for exploring components. |
| | `dashboard.html` | User-specific area for tracking orders and saved builds. |
| **Configurator Engine**| `configure.js` | The "brain" of the app; handles selection logic and compatibility. |
| **Cart & Checkout** | `cart.js` | Manages the shopping cart, shipping calculations, and order flow. |
| | `payment.html` | Secure interface for processing orders. |
| **Design System** | `style.css` | Core layout and design tokens (HSL colors, typography). |
| | `home.css` | Specific styles for the high-impact landing page. |
| | `theme-override.css`| Advanced CSS for Dark Mode and RTL overrides. |
| **UI Control** | `theme.js` / `java.js` | Handlers for theme toggling, RTL switching, and LocalStorage persistence. |
| | `main.js` | Global utility functions and navigation management. |

---

## 🛠️ Technologies Used

- **Frontend**: Semantic HTML5, Vanilla CSS3 (Custom Design System).
- **Logic**: Vanilla JavaScript (ES6+).
- **Persistence**: LocalStorage API for session management and build recovery.
- **Performance**: `IntersectionObserver` for lazy loading components and images.
- **Iconography**: Font Awesome 6.4.0 integration.

---

## 📦 Installation & Setup

### 1. Direct Launch
Simply open `index.html` in any modern web browser (Chrome, Firefox, Edge, Safari).

### 2. Local Server (Recommended)
For the best experience (handling dynamic imports and local storage cleanly), use a local server:
- **VS Code**: Use the **Live Server** extension.


---

## 🗺️ Future Roadmap
- **Live Price Sync**: Integration with external APIs for real-time pricing from retailers.
- **Community Gallery**: Allow users to share their builds and get community feedback.
- **Custom Build Export**: Generate PDF or JSON invoices/build lists for offline use.
## 📆 Individual Contributions – Day by Day

Day 1 – Planning & Structuring
Harish G K: Collaborated with Muthuraj to explore structural approaches. Drafted initial project structure. Participated in review session with team lead.

Muthuraj S: Worked alongside Harish to define the application architecture. Proposed alternative layouts and refinements. Contributed to the final structure approved by Abishek.

Abishek Srivatsan: Reviewed the proposed structure. Provided feedback and guidance. Approved the final architecture.

Day 2 – Building the Foundation
Harish G K: Developed the complete HTML skeleton based on the approved structure. Ensured semantic markup and accessibility foundations.

Muthuraj S: Built the entire CSS stylesheet from scratch. Implemented responsive design and visual styling. Aligned styles with the HTML structure.

Abishek Srivatsan: Monitored progress and offered technical clarifications.

Day 3 – Feature Implementation & Debugging
Harish G K: Implemented all core features listed in the project structure. Focused on maximising functionality (e.g., interactive elements, data handling). Integrated features with the HTML/CSS foundation.

Muthuraj S: Dedicated the day to debugging runtime errors. Fixed cross‑browser inconsistencies. Resolved layout and script issues.

Abishek Srivatsan: Led the end‑of‑day project evaluation. Assessed feature completeness and quality. Highlighted areas for final polish.

Day 4 – Final Enhancements & Verification
Harish G K: Added a dynamic theme change feature (light/dark mode). Ensured theme persistence and smooth toggling.

Muthuraj S: Implemented full RTL (Right‑to‑Left) support for multilingual accessibility. Adjusted CSS and layout for RTL compatibility.

Abishek Srivatsan: Conducted the final verification of the entire project. Validated all features, responsiveness, and RTL/theme integration.
---
© 2024 PC Builder Pro. Built with passion for PC enthusiasts.
