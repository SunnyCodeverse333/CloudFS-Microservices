# CloudFS – Distributed File Management System

CloudFS is a distributed file storage and management system built using a microservices architecture with Spring Boot. It simulates real-world cloud storage platforms by handling hierarchical file organization, secure access control, and cross-service communication.

---

## 🏗️ Architecture Overview

CloudFS is designed as a set of independent services communicating via well-defined APIs, with centralized security and routing handled by an API Gateway.

```text
Client (HTML/JS Frontend / Postman)
        │
        ▼
   API Gateway (JWT Validation & Routing)
        │
        ├────────► User Service
        ├────────► Folder Service
        ├────────► File Service
        └────────► Search Service
```

### Key Architectural Principles
- **Service Isolation:** Each microservice owns its own logic and responsibility
- **Centralized Security:** JWT validation handled at the gateway level
- **Loose Coupling:** Services communicate via OpenFeign (REST-based)
- **Separation of Concerns:** Metadata stored in DB, files stored on disk

---

## ✨ Core Features

### 📁 File & Folder Management
- Upload, download, rename, move, and delete files
- Support for deeply nested folder hierarchies
- Physical file storage with metadata indexing

---

###  Recursive Folder Engine
- Generate full folder trees using recursion
- Cascade operations (delete, move) across nested structures
- Ensures consistency between folder structure and stored files

---

### 🔍 Distributed Search
- Dedicated Search Service aggregates results from multiple services
- Supports partial and case-insensitive matching
- Demonstrates cross-service query orchestration

---

### ⭐ User Experience Features
- Star (favorite) files and folders
- Track recently accessed/modified items
- Organized retrieval using timestamps and flags

---

### 📊 Storage Management
- Calculates total storage usage per user
- Enforces upload limits using dynamic aggregation queries
- Prevents exceeding allocated storage quota

---

### 🔐 Security Model
- JWT-based authentication with stateless validation
- API Gateway extracts and injects `X-User-Id`
- All services enforce strict ownership checks
- Prevents cross-user data access

---

## 🔐 JWT Flow (Request Lifecycle)

1. Client authenticates via User Service → receives JWT  
2. Client sends request with `Authorization: Bearer <token>`  
3. API Gateway validates token and extracts userId  
4. Gateway injects `X-User-Id` header  
5. Downstream services process request using user context  

👉 Services never directly handle JWT — improving separation and performance

---

## 📦 Microservices Breakdown

### 🧑 User Service
- Handles authentication and user management
- Generates JWT tokens

---

### 📁 Folder Service
- Manages folder hierarchy
- Implements recursive tree generation
- Handles cascading delete operations

---

### 📄 File Service
- Handles file upload/download
- Stores files on disk
- Maintains metadata in database
- Enforces storage quotas

---

### 🔍 Search Service
- Aggregates results from File and Folder services
- Demonstrates distributed querying

---

### 🌐 API Gateway
- Central entry point
- Handles routing, CORS, and authentication
- Injects user identity into downstream services

---

## 🧠 Design Decisions

- **Gateway-based Authentication:**  
  Eliminates repeated JWT parsing across services

- **DB + File System Separation:**  
  Metadata in MySQL, actual files on disk (mimics object storage systems)

- **Synchronous Communication (Feign):**  
  Chosen for simplicity; can be extended to async messaging (Kafka)

- **Recursive Data Handling:**  
  Used for folder tree generation and cascading deletes

- **Stateless Services:**  
  Each service relies only on request context (scalable design)

---

## 🚀 Getting Started

### 🖥️ A Note on the Frontend
This project is strictly focused on backend engineering and microservices architecture. The HTML/JS frontend included in this repository was generated via AI/external tools purely to serve as a visual client to test and demonstrate the APIs.

### Prerequisites
- Java 17+
- MySQL
- Local Storage Directory: The File Service requires a local directory to exist on your machine to save physical files. Ensure D:\Storage exists (or update the app.storage.path in the File Service application.properties).

---

### Run Order

1. Eureka Service Registry (if enabled)
2. User Service
3. API Gateway
4. Folder Service
5. File Service
6. Search Service

---

## 💾 Storage Strategy

| Layer | Responsibility |
|------|---------------|
| MySQL | Metadata (files, folders, relationships) |
| Local Disk | Actual file storage |
| API Gateway | Security + routing |

---

##  Future Enhancements

- Trash system (soft delete & restore)
- File sharing via public links
- Pagination & sorting
- Streaming large file downloads
- Event-driven communication (Kafka)

---

## 📌 Summary

CloudFS demonstrates:
- Microservices architecture
- Secure API gateway design
- Distributed system coordination
- Recursive data handling
- Real-world backend engineering patterns
