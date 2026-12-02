# ==============================================================================
# Stage 1: Build ứng dụng bằng Maven & JDK 17
# ==============================================================================
FROM eclipse-temurin:17-jdk-alpine AS builder
WORKDIR /app

# Copy Maven wrapper và pom.xml trước để tận dụng Docker Layer Caching (tải thư viện nhanh hơn)
COPY .mvn/ .mvn/
COPY mvnw pom.xml ./
RUN chmod +x mvnw && ./mvnw dependency:go-offline -B

# Copy mã nguồn và đóng gói file .jar
COPY src ./src
RUN ./mvnw clean package -DskipTests -B

# ==============================================================================
# Stage 2: Chạy ứng dụng bằng JRE 17 gọn nhẹ
# ==============================================================================
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app

ENV TZ=Asia/Ho_Chi_Minh

COPY --from=builder /app/target/*.jar app.jar

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar"]
