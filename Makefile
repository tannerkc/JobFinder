.PHONY: start stop logs clean rebuild

start:
	docker compose up -d --build

stop:
	docker compose down

logs:
	docker compose logs -f

clean:
	docker compose down -v

rebuild:
	docker compose down
	docker compose up -d --build --force-recreate
