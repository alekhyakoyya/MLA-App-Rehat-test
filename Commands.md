### Force clean build by removing all containers,images and volume - 
docker-compose down -v; docker-compose rm -f; docker system prune -af

### Now rebuild and start the container
docker-compose build; docker-compose up

### Rebuild without cache
docker-compose build --no-cache

### building and running just one microservice
docker-compose build --no-cache frontend; docker-compose up analytics

### test auth service
.\gradlew.bat test