# **App Name**: AgroDoctor AI

## Core Features:

- Secure User Authentication: Enable extremely simple farmer login via phone number OTP or one-click Google authentication for immediate access to the dashboard.
- Crop Image Capture & Validation: Allow farmers to easily take a photo of their crop or upload an image. Includes voice instructions and automatic image quality detection (e.g., blurriness) with prompts for retaking if necessary.
- AI-Powered Disease Detection & Treatment Tool: Utilize a TensorFlow Lite model or a plant disease detection API to identify crop diseases, display confidence levels, and generate farmer-friendly treatment recommendations including cause, organic, chemical, and prevention tips.
- Farmer Community Forum: Provide a simple forum where farmers can post crop problems with images, ask questions, and engage by commenting on other posts, all powered by Cloud Firestore.
- Personalized Disease History: Allow farmers to access a history of their past crop scans, including details like crop name, detected disease, and date, stored and retrieved from Cloud Firestore.
- Offline-Friendly Experience: Implement an offline-friendly mechanism to inform users with slow internet connections, providing a message to wait or retry the action.

## Style Guidelines:

- Primary Color: A vibrant, natural green (#16A34A), evoking growth and agriculture, ensuring excellent contrast against lighter backgrounds.
- Background Color: Crisp white (#FFFFFF), offering a clean and unobtrusive canvas that highlights content and imagery.
- Accent Color: A bright, lively chartreuse green (#85CC38), analogous to the primary color but with higher brightness, used for important interactive elements and calls to action to create visual pop.
- Body and Headline Font: 'Poppins' (sans-serif), chosen for its precise, contemporary geometric style that enhances readability and contributes to a clean, modern aesthetic, suitable for both minimal text and large UI elements.
- Utilize clear, descriptive icons throughout the application to simplify navigation and convey information intuitively, especially for users with low technical literacy. Icons should maintain a modern, clean, and mobile-first aesthetic.
- Emphasize a mobile-first, responsive design with spacious layouts. Key interactive elements are presented as large, rounded cards and buttons to ensure ease of interaction and navigation for all users, particularly those with varying tech-savviness.
- Incorporate subtle and purposeful animations, especially for loading states (e.g., 'Analyzing Crop...'), to provide immediate user feedback and enhance perceived performance without overwhelming the user interface.