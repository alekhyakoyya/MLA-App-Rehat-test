### Force clean build by removing all containers,images and volume - 
docker-compose down -v; docker-compose rm -f; docker system prune -af

### Now rebuild and start the container
docker-compose build --no-cache; docker-compose up

### building and running just one microservice
docker-compose build --no-cache analytics; docker-compose up analytics