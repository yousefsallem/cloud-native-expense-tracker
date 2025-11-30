#!/bin/bash
# Clear all users from the database (for testing purposes)
# Uses the MySQL client inside the db container

DB_CONTAINER=cloud-native-expense-tracker-db-1
MYSQL_USER=admin
MYSQL_PASSWORD=change-me-in-secrets
MYSQL_DB=expense_tracker

docker exec -i $DB_CONTAINER mysql -u$MYSQL_USER -p$MYSQL_PASSWORD $MYSQL_DB -e "DELETE FROM users;"
