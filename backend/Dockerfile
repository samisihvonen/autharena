FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /workspace
COPY pom.xml .
COPY src ./src
RUN mvn -B -DskipTests package

FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /workspace/target/auth-arena-backend-2.0.0.jar app.jar
USER 65532:65532
EXPOSE 8080
ENTRYPOINT ["java","-jar","/app/app.jar"]
