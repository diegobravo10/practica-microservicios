# ==============================
# Paso 1: Build
# ==============================
FROM maven:3.9.4-eclipse-temurin-17 AS build

WORKDIR /app

COPY pom.xml .
COPY src ./src

RUN mvn clean package -DskipTests

# ==============================
# Paso 2: Runtime
# ==============================
FROM eclipse-temurin:17-jre

WORKDIR /app

# Copiar toda la app de Quarkus
COPY --from=build /app/target/quarkus-app/ /app/

EXPOSE 8083

CMD ["java", "-jar", "quarkus-run.jar"]
