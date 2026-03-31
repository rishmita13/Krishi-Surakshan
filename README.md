# AgroDoctor AI 🌾
> **Crop Health in Your Pocket**

AgroDoctor AI is a precision agriculture platform designed to empower farmers with instant, expert-level agricultural advice. By combining advanced Generative AI with intuitive user interfaces, AgroDoctor helps farmers detect diseases, identify pests, and optimize their harvests.

---

## 🚀 Core Features

### 🩺 AI Doctor Report (Crop Scan)
Farmers can take a photo of a leaf or crop, and our AI Pathologist generates a structured "Medical Report."
- **Instant Diagnosis**: Detects diseases like Early Blight, Rust, or Mosaic Virus.
- **Health Score**: Provides a 0-100 score of the plant's current health.
- **Dual Prescriptions**: Offers both Organic and Chemical treatment options.
- **Prevention**: Practical tips to ensure the disease doesn't return.

### 🐜 Precision Pest Detection
Identify thousands of insect species instantly.
- **Bounding Boxes**: Visually highlights pests directly on the captured image.
- **Severity Assessment**: Categorizes damage as Low, Moderate, or High.
- **Action Plan**: Provides a prioritized 1-2-3 action list (Safest, Alternative, Emergency).

### 🧠 Smart AI Advisor
A data-driven consultant that understands your specific land.
- **Land-Size Calculations**: Estimates water (liters), fertilizer (kg), and budget (INR) based on your farm size.
- **Seasonal Context**: Tailors advice according to Monsoon, Winter, or Summer conditions.
- **Critical Warnings**: Alerts farmers to fungal risks based on local humidity and temperature.

### 🌿 Fertilizer Planning
Custom nutritional schedules for over 15+ major Indian crops.
- **NPK Breakdown**: Explains the role of Nitrogen, Phosphorus, and Potassium.
- **Application Steps**: Step-by-step guides on when and how to apply nutrients.
- **Organic Alternatives**: Encourages sustainable farming with natural manure suggestions.

### 🏛️ Government Schemes
Access to real-world Indian agricultural support systems.
- **National Programs**: Integrated data for PM-Kisan, Fasal Bima Yojana, Soil Health Cards, and PM-KUSUM.
- **AI Explanation**: The assistant explains complex policy jargon in simple farmer-friendly language.

### 🗣️ Multilingual Voice Assistant
Conversational support in **English, हिन्दी (Hindi), and বাংলা (Bengali)**.
- **Hands-Free**: Farmers can use voice commands to navigate or ask questions.
- **Text-to-Speech**: Every AI analysis can be read aloud, with instant Hindi translation toggles.

---

## 🛠️ Technical Stack

- **Framework**: Next.js 15 (App Router)
- **AI Engine**: Google Genkit powered by **Gemini 1.5 Flash**
- **Database**: Firebase Firestore (Real-time synchronization)
- **Authentication**: Firebase Auth (Phone & Google Login)
- **UI Components**: Shadcn UI & Tailwind CSS
- **Icons**: Lucide React
- **Animations**: Framer Motion

---

## 📱 Getting Started

1. **Clone the repository**
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Configure Environment**:
   Ensure your `.env` file contains your Genkit/Gemini API credentials.
4. **Run Development Server**:
   ```bash
   npm run dev
   ```
5. **Open the app**: Navigate to `http://localhost:9002` (or your forwarded port).

---

## 🌍 Impact
AgroDoctor AI aims to bridge the gap between scientific agricultural research and ground-level farming. By providing localized, high-precision advice, we help reduce crop loss, optimize chemical usage, and increase the economic stability of farming families.

**AgroDoctor AI • Helping Farmers Grow Better**