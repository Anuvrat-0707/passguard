# PassGuard: Threat & Breach Analyzer

PassGuard is a premium, client-side cybersecurity tool built as a responsive web application. It evaluates password strength, estimates brute-force cracking times against various attacker profiles, identifies weak patterns, and securely checks passwords against a database of compromised credentials without exposing the password.

---

## Key Features

1.  **Shannon Entropy Calculator:** Computes the mathematical randomness (entropy in bits) of a password based on character class variety (lowercase, uppercase, numbers, and symbols) and length.
2.  **Attacker Crack Time Estimator:** Translates abstract entropy scores into real-world timeframes (seconds, days, years, eons) against three attacker tiers:
    *   **Consumer Desktop:** 10 Million guesses/second.
    *   **Dedicated GPU Rig:** 100 Billion guesses/second (e.g., offline cluster using Hashcat).
    *   **Government Supercomputer:** 10 Trillion guesses/second.
3.  **Secure Zero-Knowledge Breach Checking ($k$-Anonymity):**
    *   Hashes the password using SHA-1 locally in the browser.
    *   Sends only the **first 5 characters** of the hash to the HaveIBeenPwned API.
    *   Retrieves matching prefixes and compares the remaining 35 characters locally in the browser memory, ensuring the password is never exposed to the network.
4.  **Security Integrity Checks:** Real-time auditing for length requirements, character class variety, common sequential/repeating keyboard patterns, and comparisons against a database of highly common passwords.
5.  **Dual-Mode Cryptographic Generator:** Generates secure credentials using cryptographically secure random numbers (`window.crypto.getRandomValues`):
    *   *Random Password:* Customizable length, character classes, and placement shuffling.
    *   *Memorable Passphrase:* Generates readable, secure passphrases using a 100-word secure dictionary (Diceware style).
6.  **Contextual Recommendations:** Dynamically displays security warnings and recommendations based on identified password weaknesses.

---

## Technical Stack

*   **HTML5:** Semantic architecture with clear testing IDs.
*   **CSS3:** Dark-theme glassmorphism layout, utilizing HSL color systems, custom visual elements (sliders, checkbox inputs), and responsive grids.
*   **JavaScript (ES6):** Client-side calculations, Web Crypto API integration, and asynchronous fetch handling with debouncing.
*   **Lucide Icons:** Used for high-quality, lightweight icon rendering.

---

## Setup & Running Locally

1.  Navigate to the project directory:
    ```bash
    cd C:\Users\Anuvrat Saxena\.gemini\antigravity\scratch\passguard
    ```
2.  Run a local static web server (e.g., using Python):
    ```bash
    python -m http.server 8000
    ```
3.  Open your browser and visit: **http://localhost:8000**
