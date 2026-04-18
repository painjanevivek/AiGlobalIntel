# A PRELIMINARY MINI PROJECT REPORT ON
## AI Global Intelligence Platform

---

**Page 1: Cover Page**
*(To be formatted in Word: Title = AI Global Intelligence Platform, Student Names, Roll Nos, etc.)*

---
**Page 2: Certificate Page**
*(To be formatted in Word: Guide Name, HOD signature, Institute details, etc.)*

---
**Page 3: Abstract**
The AI Global Intelligence Platform transforms a tactical intelligence dashboard into a production-grade, interactive GIS platform. The system implements a high-performance MapLibre GL engine with 3D globe capabilities to seamlessly integrate real-time intelligence and financial data layers. By combining choropleth maps, trade flow visualizations, and market node analysis, the platform provides a comprehensive, interactive tactical interface. A cohesive, modular, and scalable architecture ensures robust performance, allowing users to efficiently analyze global events and assess predictive risk.

---
**Page 4: Index**

| Chapter | Contents | Page No. |
| :--- | :--- | :--- |
| **1.** | **Introduction** | |
| | a. Problem Statement | |
| | b. Project Idea | |
| | c. Motivation | |
| | d. Scope | |
| | e. Literature Survey / Requirement Analysis | |
| **2.** | **Project Design** | |
| | a. H/W, S/W, resources, requirements & their detail explanation | |
| | b. Dataset Design | |
| | c. Hours estimation | |
| **3.** | **Module Description** | |
| | a. Block diagram with explanation of each module | |
| | b. Comparative study | |
| **4.** | **Results & Discussion** | |
| | a. Source code | |
| | b. Screenshots including GUI | |
| | c. Test cases | |
| **5.** | **Conclusion** | |
| | References | |

**List of Figures & Tables**

| Figure/Table No. | Figure/ Table Name | Page No. |
| :--- | :--- | :--- |
| 1 | Architecture Block Diagram | |
| 2 | Predictive Risk UI Screenshot | |
| 3 | Command Bar UI | |
| 4 | Map Layer Controls | |

---

## Chapter 1: Introduction

**a) Problem Statement**
Current tactical intelligence dashboards often lack the interactivity, high-performance rendering, and spatial coherence needed for modern real-time data analysis. There is a need for a production-grade GIS platform that fluidly meshes intelligence data with geographic visualizations using a specialized tactical theme.

**b) Project Idea**
The idea is to build a robust web-based GIS platform using modern frontend frameworks and a MapLibre GL engine with 3D globe support. The system will layer real-time intelligence such as predictive risks, trade flows, and market nodes on top of the geographical map. 

**c) Motivation**
Fast, reliable, and visually intuitive data analysis is critical in intelligence and global market analysis. A scalable solution combining multiple complex data layers on a 3D tactical globe visualization will empower decision-makers to react proactively.

**d) Scope**
The scope of this mini-project includes building the core MapLibre GL integration, implementing interactive UI components (Command Bar, Layer Controls, Predictive Risk Sidebar), and establishing structures for geographic data ingestion.

**e) Literature Survey / Requirement Analysis**
- **GIS Engines:** Evaluated Mapbox, Leaflet, and MapLibre GL. MapLibre GL was chosen for its open-source flexibility and 3D globe visualization capabilities.
- **Frontend Stack:** React, TypeScript, and modern styling libraries (Tailwind) were selected for type safety and rapid UI development.

## Chapter 2: Project Design

**a) H/W , S/W , resources, requirements & their detail explanation**
- **Hardware:** Standard developer machine (8GB+ RAM, Multi-core CPU).
- **Software/Frameworks:** Node.js, React (with TypeScript), MapLibre GL JS, Git for version control.
- **Editor:** Visual Studio Code.

**b) Dataset Design**
- GeoJSON datasets for map rendering.
- JSON structures for market nodes (e.g., coordinates, node weight/risk factor).
- Trade Flow data schemas (source coordinates, destination coordinates, trade volume).

**c) Hours estimation**
- Requirements & System Design: 15 Hours
- Environment Setup & Core Map Integration: 20 Hours
- UI Components (Sidebar, Command Bar, Controls): 25 Hours
- Data Binding & Visualizations: 20 Hours
- Testing & Documentation: 10 Hours
- **Total:** ~90 Hours

## Chapter 3: Module Description

**a) Block diagram with explanation of each module**
1. **Map Engine Module:** Manages the MapLibre GL instance, rendering the 3D globe and base map tiles.
2. **Layer Control Module (`LayerControls.tsx`):** Enables users to dynamically toggle choropleth layers, trade flow lines, and dynamic node markers.
3. **Command Interface (`CommandBar.tsx`):** A centralized search and action bar for rapid navigation and data filtering.
4. **Risk Analysis Module (`PredictiveRisk.tsx`):** A responsive sidebar component displaying detailed analytics, risk scores, and intelligence for selected regions.

**b) Comparative study**
Comparing traditional static 2D dashboards with our interactive 3D globe reveals that the 3D approach offers superior spatial context for global trade routes and macro-level intelligence, thereby significantly reducing cognitive load when analyzing cross-continental scenarios.

## Chapter 4: Results & Discussion

**a) Source code**
The core functionality is encapsulated in reusable React components located within the `apps/web/src/components` directory and backend APIs in `apps/api/src/`. *(Detailed source files can be appended here or linked via repository.)*

**b) Screenshots including GUI**
*(Insert screenshots of the interactive 3D globe, tactical purplish theme, and active layer controls here during final word document preparation.)*

**c) Test cases**
- **TC01:** Verify the 3D globe map loads successfully without console errors.
- **TC02:** Verify that toggling the 'Trade Flows' layer updates the map visibility immediately.
- **TC03:** Verify that invoking the command bar allows for correct regional search.
- **TC04:** Verify that selecting a region opens the predictive risk sidebar with the appropriate data metrics.

## Chapter 5: Conclusion
The project successfully demonstrates the feasibility of combining high-performance map rendering with tactical intelligence data in a web browser. The resulting AI Global Intelligence Platform offers an immersive ecosystem that enhances spatial data analysis and decision-making workflows.

## References
1. MapLibre GL JS Official Documentation.
2. React and TypeScript Development Guidelines.
3. Principles of Geographic Information Systems.

---
**Annexure:**

- Mini Project Plagiarism Report
*(Attach plagiarism report copy here)*

- Online Certification
*(Attach relevant online course completion certifications here)*
