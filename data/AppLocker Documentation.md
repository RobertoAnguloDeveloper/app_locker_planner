# **App Locker: Complete Project Documentation**

* **Project:** App Locker  
* **Technology Stack:** Flutter with Dart  
* **Target Platform:** Android API 28 (Pie) to 35  
* **Document Version:** 1.0  
* **Date:** October 4, 2025  
* **Location:** Cartagena Province, Bolivar, Colombia

## **1\. Project Overview**

### **1.1. Purpose**

The App Locker project aims to develop a secure and user-friendly Android application using Flutter. The core purpose is to allow a device administrator to lock specific applications, granting access only after successful authentication via a numerical PIN. The application is designed with robust controls to prevent unauthorized uninstallation or termination by standard users.

### **1.2. Key Objectives**

* **Selective Locking:** Allow administrators to choose which apps to lock.  
* **Secure Access:** Implement a reliable PIN-based authentication screen.  
* **Tamper Resistance:** Utilize the native Android Device Administrator API to prevent unauthorized uninstallation or force-stopping.  
* **Audit Trails:** Log critical security events like uninstallation attempts.  
* **High Performance:** Ensure minimal impact on device battery and performance.  
* **Intuitive UI/UX:** Provide a clean, simple, and easy-to-configure user experience.

## **2\. Functional Requirements**

| ID | Requirement Description |
| :---- | :---- |
| **FR-1** | The system shall display a list of all installed applications on the device. |
| **FR-2** | The administrator shall be able to select one or more applications to be locked. |
| **FR-3** | The system shall intercept the launch of a locked application and display a PIN entry screen. |
| **FR-4** | The system shall grant access to the application only after the correct PIN is entered. |
| **FR-5** | If an incorrect PIN is entered, the system shall deny access and show an error message. |
| **FR-6** | The list of locked applications shall persist even after the device is restarted. |
| **FR-7** | The administrator must set a numerical PIN during the initial app setup. |
| **FR-8** | The system shall provide a secure interface for the administrator to change the PIN. |
| **FR-9** | The system shall implement a temporary lockout (e.g., 30 seconds) after 5 consecutive incorrect PIN entries. |
| **FR-10** | The system shall offer a secure PIN recovery option (e.g., security question). |
| **FR-11** | The system shall request activation as a "Device Administrator" on first launch. |
| **FR-12** | The system shall explain why Device Administrator permission is necessary. |
| **FR-13** | While active as a Device Administrator, the app shall prevent its own uninstallation. |
| **FR-14** | While active, the "Force Stop" action on the app shall be prevented for non-admin users. |
| **FR-15** | The app shall provide a PIN-protected option to deactivate its Device Administrator status. |
| **FR-16** | The system shall save log entries to a local folder named al\_logs. |
| **FR-17** | A log shall be created with the tag "Uninstalled at" and a timestamp when Device Admin status is deactivated. |
| **FR-18** | A log shall be created with the tag "Force Stopped at" and a timestamp on the next app restart after a force-stop. |

## **3\. Non-Functional Requirements**

| ID | Category | Requirement Description |
| :---- | :---- | :---- |
| **NFR-1** | UI/UX | The user interface shall be intuitive, clean, and adhere to modern Material Design guidelines. |
| **NFR-2** | Performance | The background service must consume minimal system resources (CPU, RAM, battery). |
| **NFR-3** | Performance | The PIN lock screen must appear instantly (\< 500ms) upon launching a locked app. |
| **NFR-4** | Security | The administrator PIN must be securely stored using strong hashing and Flutter's secure storage solutions. |
| **NFR-5** | Reliability | The app's background monitoring service must start automatically on device boot. |
| **NFR-6** | Compatibility | The application must be fully functional on Android devices from **API Level 28 (Android 9\)** to **API Level 35**. |

## **4\. Architecture & Design (Flutter)**

The project will follow a layered architecture to ensure separation of concerns, testability, and maintainability.

### **4.1. Component Chart**

* **Presentation Layer (Widgets):** Responsible for the UI.  
  * **Screens/Pages:** HomeScreen, LockScreen, SettingsScreen.  
  * **Common Widgets:** Reusable UI components like AppListItem, PinEntryPad.  
* **Application / State Management Layer:** Handles the business logic and state.  
  * **BLoC / Provider / Riverpod:** State management solutions like AppLockBloc and AuthBloc.  
  * **Services:** Background logic like AppMonitorService.  
* **Domain Layer:** Contains the core business models and repository contracts.  
  * **Models:** Data structures like AppInfo.dart.  
  * **Repositories (Abstract):** Defines contracts like i\_settings\_repository.dart.  
* **Infrastructure Layer:** Implements data handling and interaction with external services.  
  * **Platform Channels:** Communicates with native Android code for Device Admin API and app monitoring.  
  * **Data Sources:** Manages data persistence using Shared Preferences, Secure Storage, and the local file system.

### **4.2. Project Folder Structure**

app\_locker\_flutter/  
├── lib/  
│   ├── main.dart  
│   └── src/  
│       ├── presentation/  
│       │   ├── screens/  
│       │   └── widgets/  
│       ├── application/  
│       │   ├── blocs/  
│       │   └── services/  
│       ├── domain/  
│       │   ├── models/  
│       │   └── repositories/  
│       └── infrastructure/  
│           ├── datasources/  
│           └── repositories\_impl/  
├── assets/  
├── test/  
├── pubspec.yaml  
└── README.md  
