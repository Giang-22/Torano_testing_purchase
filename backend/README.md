# 🛍️ Torano-Shop (Đồ Án Chuyên Ngành)

Hệ thống thương mại điện tử thời trang **Torano-Shop**, được tổ chức theo cấu trúc **Monorepo** gồm 2 phần tách biệt:
- **`backend/`**: RESTful API xây dựng bằng **Java 17**, **Spring Boot**, **Spring Data JPA**, **MySQL 8.0**.
- **`frontend/`**: Giao diện người dùng & quản trị xây dựng bằng **React + Vite (JavaScript)**.

Dự án đã được cấu hình sẵn **Docker Compose** (bao gồm **MySQL 8.0** + **phpMyAdmin**) tại thư mục gốc để các thành viên trong nhóm clone dự án về là có thể chạy ngay lập tức.

---

## 📁 1. Cấu trúc thư mục tổng thể

```text
Torano-Shop/
├── backend/              # Mã nguồn Backend (Java 17 + Spring Boot)
├── frontend/             # Mã nguồn Frontend (React + Vite)
├── docker-compose.yml    # Cấu hình Docker (MySQL 8.0 + phpMyAdmin)
├── .env.example          # Biến môi trường mẫu cho Docker & Backend
└── README.md             # Hướng dẫn cài đặt và chạy dự án cho nhóm
```

---

## 🛠️ 2. Yêu cầu cài đặt trên máy

1. **Java 17 (JDK 17)**: Dùng để chạy `backend`.
2. **Node.js (v18+ hoặc v20+)**: Dùng để chạy `frontend` (React).
3. **Docker Desktop**: Dùng để chạy MySQL 8.0 và phpMyAdmin.
4. **IDE**:
   - Mở thư mục `backend` bằng **IntelliJ IDEA** (nhớ chọn Project SDK là JDK 17).
   - Mở thư mục `frontend` bằng **VS Code** (hoặc dùng chung trên IntelliJ).

---

## 🚀 3. Hướng dẫn chạy dự án (3 bước sau khi Clone)

### Bước 1: Khởi động Database (MySQL + phpMyAdmin) bằng Docker
Mở Terminal tại thư mục gốc `Torano-Shop` và chạy:

```bash
docker compose up -d
```

- **MySQL 8.0** chạy tại cổng **`3307`** (database: `torano_shop_mock`).
- **phpMyAdmin** chạy tại: 👉 **[http://localhost:8082](http://localhost:8082)** *(Tự động đăng nhập thẳng vào Database, không cần nhập mật khẩu)*.

---

### Bước 2: Chạy Backend (`backend/`)
- **Cách 1 (Khuyên dùng trên IntelliJ IDEA)**:
  1. Trên IntelliJ IDEA, chọn **File -> Open** và chọn thư mục **`Torano-Shop/backend`** (mở trực tiếp thư mục `backend` sẽ giúp IntelliJ tự nhận diện Maven ngay lập tức).
  2. Mở file `src/main/java/com/quy/toranoshop/ToranoShopApplication.java` và bấm **Run (▶️)**.
- **Cách 2 (Bằng Terminal)**:
  ```powershell
  cd backend
  .\mvnw.cmd spring-boot:run
  ```
👉 Backend chạy tại: **[http://localhost:8080](http://localhost:8080)**

---

### Bước 3: Chạy Frontend (`frontend/`)
Mở Terminal tại thư mục `frontend` và chạy:

```bash
cd frontend
npm install
npm run dev
```

👉 Frontend React chạy tại: **[http://localhost:5173](http://localhost:5173)**

---

## 🤖 4. Cấu hình Gemini cho chatbot

Tạo Gemini API key trong [Google AI Studio](https://aistudio.google.com/app/apikey), rồi đặt key ở biến môi trường `GEMINI_API_KEY`. Không đặt key trong code frontend hoặc commit vào Git.

Khi chạy backend trực tiếp trên macOS/Linux:

```bash
cd backend
export GEMINI_API_KEY="API_KEY_CUA_BAN"
sh mvnw spring-boot:run
```

Có thể đặt thêm `GEMINI_MODEL` và `GEMINI_TIMEOUT_SECONDS`; mặc định model là `gemini-3.6-flash`, thời gian chờ là 45 giây. Model dùng mức suy luận thấp để phản hồi chat nhanh. Khi chạy trực tiếp trong backend, Spring Boot tự đọc `backend/.env`; khi chạy profile Docker Compose `full`, Compose chuyển các biến từ file `.env` cạnh `docker-compose.yml`.

Nếu chưa cấu hình key, các câu hỏi ngoài phạm vi và câu hỏi cần đăng nhập vẫn được xử lý; câu cần Gemini sẽ nhận thông báo chatbot đang bận.

---

## 🗄️ 4. Thông tin kết nối Database (Dành cho DataGrip / DBeaver / MySQL Workbench)

| Thông số | Giá trị mặc định | Ghi chú |
| :--- | :--- | :--- |
| **Host** | `localhost` | |
| **Port** | `3307` | Tránh trùng cổng 3306 của máy cá nhân |
| **Database** | `torano_shop_mock` | Tự động tạo khi khởi chạy |
| **Username (App)** | `torano_user` | Dùng trong `application.yaml` |
| **Password (App)** | `torano_pass` | Dùng trong `application.yaml` |
| **Root Username** | `root` | Quyền quản trị cao nhất |
| **Root Password** | `rootpassword` | |

> 💡 **Quản lý nhanh trên trình duyệt**: Chỉ cần mở **[http://localhost:8082](http://localhost:8082)** là vào thẳng giao diện **phpMyAdmin**.
